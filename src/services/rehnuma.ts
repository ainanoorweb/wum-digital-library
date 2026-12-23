import Fuse from 'fuse.js';
import type { Book, Faq, Lang, Resource } from '@/data/types';
import { cite, type CitationStyle } from '@/lib/citations';
import { isNastaliq, normalise } from '@/lib/text';
import { getBooks, getFaqs, getResources, getSubjects } from './catalogue';

export interface Reply {
  text: string;
  keywords?: string[];
  resources?: Resource[];
  books?: Book[];
  citations?: { style: CitationStyle; text: string }[];
  link?: { to: string; label: 'faq' | 'contact' | 'search' };
}
/**
 * Contract for the assistant. The preview answers with rules over local data. A future AI backend implements the
 * same method by calling a server route that holds the key. Never put an API key in frontend code.
 */
export interface RehnumaProvider {
  ask(message: string, lang: Lang): Promise<Reply>;
}

const say = {
  hello: {
    en: 'Salaam! Ask me about library rules, give me a research topic, or ask me to cite a book.',
    ur: 'السلام علیکم! لائبریری کے بارے میں پوچھیں، تحقیقی موضوع بتائیں یا کسی کتاب کا حوالہ بنوائیں۔',
  },
  cite: {
    en: 'Here is that book in three styles. Check the details against the title page.',
    ur: 'یہ اس کتاب کا حوالہ تین اسالیب میں ہے۔ تفصیلات سرورق سے ملا لیں۔',
  },
  whichBook: {
    en: 'Which book should I cite? Try: cite Algorithms at the Loom.',
    ur: 'کس کتاب کا حوالہ چاہیے؟ مثلاً لکھیں: حوالہ نیلی اینٹیں',
  },
  topic: {
    en: 'For that topic, start with these keywords and databases. Join similar words with OR and different ideas with AND.',
    ur: 'اس موضوع کے لیے ان کلیدی الفاظ اور ڈیٹا بیسز سے آغاز کریں۔ ملتے جلتے الفاظ کو OR اور الگ خیالات کو AND سے جوڑیں۔',
  },
  unknown: {
    en: 'I am a rule-based helper and I do not know that one. A librarian can answer it, or you can search the whole collection.',
    ur: 'میں قواعد پر مبنی مددگار ہوں اور یہ مجھے معلوم نہیں۔ لائبریرین سے پوچھیں یا پورے ذخیرے میں تلاش کریں۔',
  },
};
const CITE = /\b(cite|citation|reference|apa|mla|chicago)\b|حوالہ|حوالے/i;
const HELLO = /^(hi|hello|hey|salam|salaam|assalam.*|سلام|السلام.*|ہیلو)[\s!.?]*$/i;
const STOP = new Set(
  'a an the of on in for to and or my is are how do i can what about with research topic thesis find articles paper papers need want help me some keywords database databases suggest which where into effect effects impact study پر کے کی کا میں سے اور مجھے تحقیق موضوع'.split(
    ' ',
  ),
);

// Everyday topic words mapped to subjects and search vocabulary.
const topics: { words: string; subject: string; keywords: string[] }[] = [
  {
    words: 'water pollution groundwater arsenic پانی',
    subject: 'chemistry',
    keywords: ['groundwater', 'water quality', 'arsenic', 'remediation'],
  },
  {
    words: 'mango cotton crop agriculture farming farmer plant آم کپاس زراعت',
    subject: 'botany',
    keywords: ['cultivar', 'yield', 'horticulture', 'plant stress'],
  },
  {
    words: 'anxiety stress depression mental health students burnout ذہنی صحت',
    subject: 'psychology',
    keywords: ['mental health', 'academic stress', 'coping', 'social support'],
  },
  {
    words: 'women gender marriage family violence empowerment خواتین عورت صنف',
    subject: 'sociology',
    keywords: ['gender', 'women', 'household', 'empowerment'],
  },
  {
    words: 'inflation poverty jobs employment microfinance income trade مہنگائی غربت',
    subject: 'economics',
    keywords: ['poverty', 'labour market', 'microfinance', 'household income'],
  },
  {
    words: 'ai artificial intelligence machine learning neural nlp ocr مصنوعی ذہانت',
    subject: 'cs',
    keywords: ['machine learning', 'neural networks', 'classification', 'low-resource languages'],
  },
  {
    words: 'security phishing cloud network privacy hacking',
    subject: 'it',
    keywords: ['information security', 'phishing', 'network security', 'user awareness'],
  },
  {
    words: 'poem poetry ghazal nazm novel fiction شاعری غزل افسانہ ناول',
    subject: 'urdu',
    keywords: ['ghazal', 'Urdu poetry', 'narrative', 'literary criticism'],
  },
  {
    words: 'folk saraiki kafi sufi shrine سرائیکی کافی صوفی',
    subject: 'saraiki',
    keywords: ['Saraiki', 'folk literature', 'oral tradition', 'Sufi poetry'],
  },
  {
    words: 'school teacher teaching learning classroom reading literacy girls education اسکول تعلیم استاد',
    subject: 'education',
    keywords: ['pedagogy', 'teacher training', 'literacy', 'classroom practice'],
  },
  {
    words: 'marketing brand startup business entrepreneur company کاروبار',
    subject: 'business',
    keywords: ['entrepreneurship', 'brand trust', 'small business', 'women-owned firms'],
  },
  {
    words: 'tile pottery kashi textile design art کاشی مصوری',
    subject: 'finearts',
    keywords: ['glazed tile', 'craft heritage', 'ornament', 'conservation'],
  },
  {
    words: 'food diet nutrition iron child غذا',
    subject: 'homeec',
    keywords: ['nutrition', 'dietary intake', 'anaemia', 'adolescent girls'],
  },
  {
    words: 'insect bird animal bee mosquito wildlife جانور',
    subject: 'zoology',
    keywords: ['biodiversity', 'pollinators', 'vector ecology', 'habitat'],
  },
];

export const ruleBased: RehnumaProvider = {
  async ask(message, uiLang) {
    const lang: Lang = isNastaliq(message) ? 'ur' : /[a-z]/i.test(message) ? 'en' : uiLang;
    const q = normalise(message);
    if (HELLO.test(q)) return { text: say.hello[lang] };

    const books = await getBooks();
    if (CITE.test(q)) {
      const title = q
        .replace(
          /\b(please|can you|cite|citation|reference|for|in|apa|mla|chicago|style|7|9|the book|book|of|me|give)\b|حوالہ|حوالے|کتاب|کا|بنائیں/gi,
          ' ',
        )
        .replace(/[?.:"']/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
      if (title.length < 2) return { text: say.whichBook[lang] };
      const rows = books.map((b) => ({ b, t: normalise(`${b.title} ${b.titleLatin ?? ''}`) }));
      const hit =
        rows.find((r) => r.t.includes(title))?.b ??
        new Fuse(rows, { keys: ['t'], threshold: 0.35, ignoreLocation: true }).search(title)[0]?.item.b;
      if (!hit) return { text: say.whichBook[lang] };
      return {
        text: say.cite[lang],
        books: [hit],
        citations: (['apa', 'mla', 'chicago'] as const).map((style) => ({ style, text: cite(hit, style) })),
      };
    }

    const words = q
      .replace(/[?.,!؟،]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 1 && !STOP.has(w));
    const faq = bestFaq(await getFaqs(), words);
    const topic = await matchTopic(words);
    if (faq && (!topic || faq.score >= topic.score))
      return { text: faq.faq.a[lang], link: { to: '/faq', label: 'faq' } };
    if (topic) {
      const resources = (await getResources())
        .filter((r) => r.subjects.includes(topic.subject))
        .sort((a, b) => (a.access === b.access ? 0 : a.access === 'open' ? 1 : -1));
      return {
        text: say.topic[lang],
        keywords: topic.keywords,
        resources: resources.slice(0, 3),
        books: books.filter((b) => b.subject === topic.subject).slice(0, 2),
        link: { to: `/search?q=${encodeURIComponent(topic.keywords[0])}`, label: 'search' },
      };
    }
    return { text: say.unknown[lang], link: { to: '/contact', label: 'contact' } };
  },
};
function bestFaq(faqs: Faq[], words: string[]) {
  let best: { faq: Faq; score: number } | null = null;
  for (const faq of faqs) {
    const keys = new Set(normalise(faq.keywords).split(' '));
    const score = words.filter((w) => keys.has(w) || keys.has(w.replace(/s$/, ''))).length;
    if (score > (best?.score ?? 0)) best = { faq, score };
  }
  return best;
}
async function matchTopic(words: string[]) {
  let best: { subject: string; keywords: string[]; score: number } | null = null;
  for (const t of topics) {
    const keys = new Set(normalise(t.words).split(' '));
    const score = words.filter((w) => keys.has(w) || keys.has(w.replace(/s$/, ''))).length;
    if (score > (best?.score ?? 0)) best = { subject: t.subject, keywords: t.keywords, score };
  }
  if (best) return best;
  for (const s of await getSubjects()) {
    const names = normalise(`${s.name.en} ${s.name.ur} ${s.keywords.join(' ')}`).split(' ');
    const score = words.filter((w) => names.includes(w)).length;
    if (score) return { subject: s.id, keywords: s.keywords, score };
  }
  return null;
}
export const rehnuma: RehnumaProvider = ruleBased;
