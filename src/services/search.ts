import Fuse from 'fuse.js';
import type { Lang } from '@/data/types';
import { normalise } from '@/lib/text';
import { getBooks, getPastPapers, getResources, getSubjects, getTheses } from './catalogue';

export type ResultType = 'book' | 'ebook' | 'thesis' | 'database' | 'paper';
export interface SearchResult {
  key: string;
  type: ResultType;
  id: string;
  title: string;
  author: string;
  subjects: string[];
  year: number | null;
  language: string;
  available: boolean;
  callNumber?: string;
  url?: string;
  detail: { en: string; ur: string };
}
interface Indexed extends SearchResult {
  hay: { title: string; author: string; subject: string; more: string };
}

async function buildIndex(): Promise<Indexed[]> {
  const [subjects, books, theses, resources, papers] = await Promise.all([
    getSubjects(),
    getBooks(),
    getTheses(),
    getResources(),
    getPastPapers(),
  ]);
  const names = Object.fromEntries(subjects.map((s) => [s.id, `${s.name.en} ${s.name.ur}`]));
  const make = (r: SearchResult, more = '', alt = ''): Indexed => ({
    ...r,
    hay: {
      title: normalise(`${r.title} ${alt}`),
      author: normalise(r.author),
      subject: normalise(r.subjects.map((s) => names[s] ?? s).join(' ')),
      more: normalise(more),
    },
  });
  return [
    ...books.map((b) =>
      make(
        {
          key: b.id,
          type: b.format === 'ebook' ? 'ebook' : 'book',
          id: b.id,
          title: b.title,
          author: b.author,
          subjects: [b.subject],
          year: b.year,
          language: b.language,
          available: b.format === 'ebook' || b.copies.katchery.available + b.copies.mattital.available > 0,
          callNumber: b.callNumber,
          detail: b.description,
        },
        `${b.callNumber} ${b.isbn} ${b.authorLatin ?? ''} ${b.keywords.join(' ')}`,
        b.titleLatin,
      ),
    ),
    ...theses.map((t) =>
      make(
        {
          key: t.id,
          type: 'thesis',
          id: t.id,
          title: t.title,
          author: t.author,
          subjects: [t.subject],
          year: t.year,
          language: t.language,
          available: t.fullText,
          detail: { en: t.abstract, ur: t.abstract },
        },
        `${t.supervisor} ${t.degree} ${t.keywords.join(' ')}`,
      ),
    ),
    ...resources.map((r) =>
      make(
        {
          key: r.id,
          type: 'database',
          id: r.id,
          title: r.name,
          author: '',
          subjects: r.subjects,
          year: null,
          language: 'en',
          available: r.access === 'open',
          url: r.url,
          detail: r.description,
        },
        `${r.description.en} ${r.description.ur}`,
      ),
    ),
    ...papers.map((p) =>
      make(
        {
          key: p.id,
          type: 'paper',
          id: p.id,
          title: p.course,
          author: p.code,
          subjects: [p.dept],
          year: p.year,
          language: 'en',
          available: true,
          detail: {
            en: `${p.code}, semester ${p.semester}, ${p.exam === 'mid' ? 'mid-term' : 'final'}`,
            ur: `${p.code}، سمسٹر ${p.semester}، ${p.exam === 'mid' ? 'مڈ ٹرم' : 'فائنل'}`,
          },
        },
        'past paper گزشتہ پرچہ',
      ),
    ),
  ];
}

export async function search(query: string): Promise<SearchResult[]> {
  const items = await buildIndex();
  const q = normalise(query);
  if (!q) return items;
  const fuse = new Fuse(items, {
    keys: [
      { name: 'hay.title', weight: 5 },
      { name: 'hay.author', weight: 3 },
      { name: 'hay.subject', weight: 2 },
      { name: 'hay.more', weight: 1 },
    ],
    threshold: 0.28,
    ignoreLocation: true,
    useExtendedSearch: false,
    minMatchCharLength: 2,
  });
  const whole = fuse.search(q).map((r) => r.item);
  const words = q.split(' ').filter((w) => w.length > 1);
  if (words.length < 2) return whole;
  // Then records that match every word separately, e.g. "sana reading river".
  const each = words.map((w) => new Set(fuse.search(w).map((r) => r.item.key)));
  const seen = new Set(whole.map((r) => r.key));
  return [...whole, ...items.filter((i) => !seen.has(i.key) && each.every((s) => s.has(i.key)))];
}

export interface Filters {
  type: string;
  subject: string;
  language: string;
  available: boolean;
  from: number;
}
export const applyFilters = (rows: SearchResult[], f: Filters) =>
  rows.filter(
    (r) =>
      (!f.type || r.type === f.type) &&
      (!f.subject || r.subjects.includes(f.subject)) &&
      (!f.language || r.language === f.language) &&
      (!f.available || r.available) &&
      (!f.from || (r.year !== null && r.year >= f.from)),
  );
/** Counts for one facet, taken over results filtered by all the *other* facets. */
export function facet(rows: SearchResult[], f: Filters, key: 'type' | 'subject' | 'language') {
  const counts: Record<string, number> = {};
  for (const r of applyFilters(rows, { ...f, [key]: '' }))
    for (const v of key === 'subject' ? r.subjects : [r[key]]) counts[v] = (counts[v] ?? 0) + 1;
  return counts;
}
export const pickLang = (l: Lang, v: { en: string; ur: string }) => v[l];
