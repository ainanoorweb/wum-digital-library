/**
 * Builds the SAMPLE data set in src/data/*.json. Every title, author, event and record below is invented
 * for the preview. To go live, replace the JSON files (same shape) or swap src/services for a real backend.
 */
import { writeFileSync } from 'node:fs';

const out = (name, rows) =>
  writeFileSync(new URL(`../src/data/${name}.json`, import.meta.url), JSON.stringify(rows, null, 1) + '\n');
const pad = (n, w = 3) => String(n).padStart(w, '0');
const rows = (s) =>
  s
    .trim()
    .split('\n')
    .map((l) => l.split('|').map((x) => x.trim()));
// Small deterministic PRNG so regenerating never reshuffles the catalogue.
const rng = (seed) => () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
};

// id | en | ur | hue | ddc start | keywords
const subjects = rows(`
english|English Literature|انگریزی ادب|#2346A8|820|novel,poetry,criticism,postcolonial,narrative
urdu|Urdu|اردو|#A8436A|891.439|ghazal,nazm,afsana,tanqeed,adab
saraiki|Saraiki|سرائیکی|#C65A3A|891.419|kafi,folk,dohra,wasaib,lok adab
islamic|Islamic Studies|علوم اسلامیہ|#1F7A6F|297|quran,hadith,seerah,fiqh,tasawwuf
economics|Economics|معاشیات|#8A6415|330|development,trade,labour,microfinance,inflation
business|Business Administration|بزنس ایڈمنسٹریشن|#3B5FA0|658|management,marketing,entrepreneurship,finance,strategy
psychology|Psychology|نفسیات|#7A3F78|150|cognition,wellbeing,therapy,behaviour,development
sociology|Sociology|سماجیات|#9A4A32|301|gender,family,community,migration,class
statistics|Statistics|شماریات|#2E6F8E|519.5|regression,sampling,inference,probability,survey
cs|Computer Science|کمپیوٹر سائنس|#1B3A8C|004|algorithms,programming,machine learning,data structures,software
it|Information Technology|انفارمیشن ٹیکنالوجی|#25807A|005.7|networks,databases,security,cloud,systems
chemistry|Chemistry|کیمیا|#8C5A12|540|organic,spectroscopy,catalysis,green chemistry,analysis
botany|Botany|نباتیات|#3D7A3A|580|plants,ecology,mango,ethnobotany,physiology
zoology|Zoology|حیوانیات|#7A5B2E|590|animals,entomology,wildlife,fisheries,parasitology
mathematics|Mathematics|ریاضی|#4A3F9A|510|algebra,topology,analysis,geometry,number theory
education|Education|تعلیم|#B04A2A|370|pedagogy,curriculum,assessment,literacy,teacher training
finearts|Fine Arts|فنون لطیفہ|#C04A6A|745|kashi,miniature,calligraphy,design,textile
homeec|Home Economics|ہوم اکنامکس|#6A6A20|640|nutrition,textiles,family,interior,child care
`).map(([id, en, ur, color, ddc, kw]) => ({ id, name: { en, ur }, color, ddc, keywords: kw.split(',') }));

// Latin-script books: title | author
const latin = {
  english: `The Unposted Letters of Hussain Agahi|Farah Naqvi
Reading Against the River|Sana Mahmood
Monsoon Grammar: Essays on Pakistani English|Hira Qureshi
A Lantern for the Governess|Eleanor Whitcombe
Postcolonial Rooms: Women Writing the House|Nadia Saleem
The Short Story and the Bazaar|Rabia Tariq
Verse by Lamplight: An Anthology for Beginners|Amna Bukhari
Tragedy in Translation|Julian Harcastle`,
  islamic: `Women Scholars of the Hadith Tradition: An Introduction|Maryam Siddiqui
Ethics of Care in Muslim Thought|Zainab Hashmi
The Shrine and the City: Sufism in Southern Punjab|Khalid Rizvi`,
  economics: `The Cotton Economy of South Punjab|Saima Akram
Microfinance and Her Ledger|Iqra Javed
Prices, Bread and Policy|Omar Farooqi
Growth After the Harvest|Bushra Kanwal
A Student's Guide to Development Economics|Tahira Aziz
Informal Work, Invisible Women|Mehwish Gillani
Trade Winds: Pakistan and Its Neighbours|Daniel Ashworth
Econometrics Without Fear|Nida Shafiq`,
  business: `From Kitchen Table to Company|Ayesha Lodhi
Marketing in Two Languages|Komal Sheikh
The Honest Balance Sheet|Rukhsana Mirza
Leading Quietly: Women in Management|Sadia Pervaiz
Family Firms of Multan|Imran Khakwani
Supply Chains of the Mango Belt|Hafsa Noor
Principles of Organisational Behaviour for Pakistan|Peter Langford
Small Shop, Big Data|Anum Rasheed`,
  psychology: `The Listening Cure|Uzma Kazmi
Exam Anxiety and How to Befriend It|Sidra Haider
Minds in Transition: Adolescence in Pakistan|Fatima Yousaf
Memory, Mothers and Mourning|Laiba Anwar
Foundations of Cognitive Psychology: A Course Reader|Helen Marsden
Community Mental Health in the Wasaib|Shazia Batool
The Bilingual Brain|Mahnoor Abbasi
Research Methods in Psychology, Step by Step|Rida Fatima`,
  sociology: `Courtyards: Everyday Life in the Old City|Samina Gardezi
Daughters of the Canal Colonies|Asma Hayat
Reading Class in a Rickshaw|Bilal Mustafa
Marriage, Money and Migration|Noreen Akhtar
The Village Online|Zara Imtiaz
Social Theory from the South|Margaret Ellery
Who Fetches the Water?|Kiran Shahzadi
Sociology of the University Hostel|Madiha Rafiq`,
  statistics: `Counting Carefully|Aroosa Malik
Sampling the City|Tehmina Raza
Regression for Real People|Sobia Nawaz
Probability with Kites and Coins|Usman Chaudhry
Survey Design in Local Languages|Nimra Saeed
Statistical Inference: Worked Problems|Robert Kinsley
The Census Taker's Handbook|Shumaila Iqbal
Bayesian Thinking for Undergraduates|Maria Khalid`,
  cs: `Algorithms at the Loom|Hina Rehman
Programming in Python: A Gentle First Year|Areeba Shah
Data Structures Illustrated|Fiza Nadeem
Machine Learning for Nastaliq Script|Sumaira Latif
The Compiler's Apprentice|Thomas Verhaal
Software Engineering in Small Teams|Javeria Khan
Human-Computer Interaction for New Readers|Noor ul Ain
Discrete Structures and Kashi Patterns|Warda Zafar`,
  it: `Networks That Survive Load-Shedding|Saba Karim
Database Design by Example|Ammara Yaqoob
Cybersecurity for Women Online|Sehrish Alam
Cloud Systems: A Practical Primer|Graham Whitlock
The Offline-First Web|Maha Siddiqa
Digital Libraries: Planning and Practice|Naila Hameed
IT Project Management Casebook|Faisal Durrani
Internet of Fields: Sensors for Agriculture|Iram Shabbir`,
  chemistry: `Blue from Cobalt: The Chemistry of Glazes|Sadaf Munir
Organic Chemistry: Mechanisms First|Aliya Zaman
Green Chemistry in the Small Laboratory|Tayyaba Rauf
Spectroscopy, Peak by Peak|Henrik Solberg
The Chemistry of Everyday Dyes|Mahwish Ansari
Analytical Methods for Water Quality|Rizwana Bhatti
Catalysis: An Introductory Text|Shabnam Riaz
Physical Chemistry Problem Book|Ghazala Farid`,
  botany: `Mango: A Botanical Biography|Zunaira Khokhar
Healing Plants of the Cholistan|Safia Leghari
Desert Bloom: Ecology of the Thal|Muneeba Asif
Plant Physiology Laboratory Manual|Riffat Jabeen
Seeds, Soil and Stories|Lubna Waheed
Trees of the Multan Cantonment|Edward Penhallow
Fungi of Southern Punjab|Hajra Tahir
Introduction to Plant Genetics|Sumbal Arif`,
  zoology: `Birds over the Chenab|Kanwal Bashir
The Beekeeper's Zoology|Naheed Akbar
Insects of the Cotton Field|Farzana Dogar
Blind Dolphins: Life in the Indus|Misbah Rehan
Principles of Parasitology|Clara Winslade
Freshwater Fish of the Panjnad|Saira Mumtaz
Animal Behaviour Field Notebook|Eman Fayyaz
Comparative Anatomy Atlas for Students|Rabia Dilshad`,
  mathematics: `The Geometry of Kashi Tiles|Nazia Parveen
Linear Algebra, Slowly|Hooria Waseem
A First Walk in Topology|Anders Lindqvist
Numbers That Behave|Tooba Ejaz
Real Analysis Companion|Mehreen Aslam
Differential Equations for Life Scientists|Sundas Ilyas
Mathematics of Musical Scales|Beenish Ali`,
  education: `The Multilingual Classroom|Shaista Ghafoor
Chalk, Tablet, Phone|Rubina Naz
Teaching Girls Science|Arooj Fatima
Curriculum as Conversation|Miriam Haldane
Assessment Without Tears|Fouzia Manzoor
The First Year Teacher's Diary|Quratulain Haider
Inclusive Schools in Practice|Sumera Yasin`,
  finearts: `Kashi: The Blue Hands of Multan|Sheeba Naqqash
Miniature Painting: A Studio Manual|Zoya Mansoor
Ajrak, Phulkari, Chunri|Humaira Baloch
Colour and Clay|Lucien Marchetti
Calligraphy for the Left-Handed|Aiman Rasool
Truck Art and Other Highways|Danish Qamar
Drawing the Old City Gates|Mishal Abid`,
  homeec: `The Budget Kitchen: Nutrition for Families|Parveen Akhtar
Textiles from Field to Fabric|Shagufta Naseem
Early Childhood at Home|Anila Cheema
Clothing Construction: A Workbook|Rosalind Pike
Rooms That Breathe: Interiors for Hot Cities|Mahrukh Dar
Food Preservation in Summer|Yasmin Gulzar
Household Resource Management|Nasreen Bibi
Community Nutrition Casebook|Tabinda Safdar`,
};
// Nastaliq-script books: title | transliteration | author | author transliteration
const nastaliq = {
  urdu: `شہرِ خاک کی کہانیاں|Shehr-e-Khaak ki Kahaniyan|ثمینہ گردیزی|Samina Gardezi
نیلی اینٹیں|Neeli Eentein|عائشہ نقوی|Ayesha Naqvi
چراغ اور دریچہ|Charagh aur Dareecha|فرحت بخاری|Farhat Bukhari
اردو افسانہ: نئی آوازیں|Urdu Afsana: Nai Awazein|شازیہ بتول|Shazia Batool
خواب نگر کے خطوط|Khwab Nagar ke Khutoot|نورین اختر|Noreen Akhtar
غزل کا آنگن|Ghazal ka Aangan|زہرہ حیات|Zohra Hayat
تنقید کے زاویے|Tanqeed ke Zaviye|ڈاکٹر نسرین ملک|Nasreen Malik
عورت اور کہانی|Aurat aur Kahani|صبا کریم|Saba Karim
بارش کے بعد|Barish ke Baad|حنا رحمٰن|Hina Rehman
اردو زبان کی مختصر تاریخ|Urdu Zaban ki Mukhtasar Tareekh|خالد رضوی|Khalid Rizvi
نظم کی دوسری آواز|Nazm ki Doosri Awaz|مریم صدیقی|Maryam Siddiqui
آموں کے موسم میں|Aamon ke Mausam Mein|لبنیٰ وحید|Lubna Waheed
سفر نامہ چولستان|Safarnama Cholistan|بلال مصطفیٰ|Bilal Mustafa
لغت نویسی کے اصول|Lughat Navisi ke Usool|غزالہ فرید|Ghazala Farid
بچوں کا ادب|Bachon ka Adab|رخسانہ مرزا|Rukhsana Mirza
آپ بیتی کا فن|Aap Beeti ka Fun|کنول بشیر|Kanwal Bashir`,
  saraiki: `ریت دے گیت|Reet de Geet|سجاد وسیب|Sajjad Waseb
سرائیکی لوک کہانیاں|Saraiki Lok Kahaniyan|صفیہ لغاری|Safia Leghari
روہی دی خوشبو|Rohi di Khushboo|نذیر بلوچ|Nazir Baloch
کافی دا سفر|Kafi da Safar|حمیرا بلوچ|Humaira Baloch
سرائیکی زبان دا قاعدہ|Saraiki Zaban da Qaida|مسباح ریحان|Misbah Rehan
وسیب دیاں عورتاں|Waseb diyan Auratan|شگفتہ نسیم|Shagufta Naseem
دریا کنارے|Darya Kinare|عامر خاکوانی|Amir Khakwani
ڈوہڑے تے ماہیے|Dohray te Mahiye|پروین اختر|Parveen Akhtar`,
  islamic: `سیرتِ طیبہ کا مطالعہ|Seerat-e-Tayyiba ka Mutalia|زینب ہاشمی|Zainab Hashmi
اصولِ فقہ: ابتدائی کتاب|Usool-e-Fiqh: Ibtidai Kitab|عبدالقیوم سعید|Abdul Qayyum Saeed
تصوف اور ملتان|Tasawwuf aur Multan|طاہرہ عزیز|Tahira Aziz
قرآن فہمی کے اسباق|Quran Fehmi ke Asbaq|سمیرا یاسین|Sumera Yasin
مسلم خواتین اور علم|Muslim Khawateen aur Ilm|مہرین اسلم|Mehreen Aslam
اسلامی معاشیات کا تعارف|Islami Maashiyat ka Taaruf|عمر فاروقی|Omar Farooqi`,
};
const blurbs = [
  (s, k) =>
    `A clear, well-paced introduction to ${k[0]} and ${k[1]}, written for students meeting ${s} for the first time.`,
  (s, k) =>
    `Case studies from South Punjab bring ${k[2]} and ${k[3]} into focus. Each chapter closes with questions for discussion.`,
  (s, k) =>
    `A close look at ${k[1]} through the people who live with it, with notes on ${k[4]} and a generous reading list.`,
  (s, k) =>
    `Built around fieldwork and worked examples, this volume links ${k[3]} to ${k[0]} without losing the beginner.`,
];
const books = [];
for (const s of subjects) {
  const list = [
    ...(nastaliq[s.id]
      ? rows(nastaliq[s.id]).map(([t, tl, a, al]) => ({
          title: t,
          titleLatin: tl,
          author: a,
          authorLatin: al,
          language: s.id === 'saraiki' ? 'skr' : 'ur',
        }))
      : []),
    ...(latin[s.id] ? rows(latin[s.id]).map(([t, a]) => ({ title: t, author: a, language: 'en' })) : []),
  ];
  list.forEach((b, i) => {
    const n = books.length + 1;
    const r = rng(n * 7919);
    r();
    const base = parseFloat(s.ddc);
    const whole = Number.isInteger(base);
    const cls = whole
      ? `${pad(Math.floor(base) + (base >= 100 ? i : i % 3))}.${1 + Math.floor(r() * 8)}`
      : `${pad(Math.floor(base))}.${s.ddc.split('.')[1]}${i + 1}`;
    const name = (b.authorLatin ?? b.author).split(' ').pop();
    const year = 1996 + Math.floor(r() * 30);
    const katchery = 1 + Math.floor(r() * 4);
    const mattital = Math.floor(r() * 4);
    const isEbook = n % 3 === 0;
    books.push({
      id: `b${pad(n)}`,
      ...b,
      subject: s.id,
      year,
      publisher: ['Kashi House', 'Chenab Academic', 'Wasaib Press', 'Ink & Clay Books'][n % 4],
      edition: 1 + Math.floor(r() * 3),
      pages: 140 + Math.floor(r() * 380),
      isbn: `978-969-0000-${pad(n)}-${n % 10}`,
      callNumber: `${cls} ${name
        .replace(/[^A-Za-z]/g, '')
        .slice(0, 3)
        .toUpperCase()} ${year}`,
      format: isEbook ? 'ebook' : 'print',
      textId: isEbook
        ? b.language === 'en'
          ? ['the-tile-makers-daughter', 'how-to-read-a-shelf', 'notes-on-asking'][Math.floor(n / 3) % 3]
          : 'chiragh'
        : null,
      copies: {
        katchery: { total: katchery, available: Math.floor(r() * (katchery + 1)) },
        mattital: { total: mattital, available: Math.floor(r() * (mattital + 1)) },
      },
      description: {
        en: blurbs[i % 4](s.name.en, s.keywords),
        ur: `${s.name.ur} کے طلبہ کے لیے ایک واضح اور مفید کتاب، جس میں مقامی مثالیں، سوالات اور مزید مطالعے کی فہرست شامل ہے۔`,
      },
      keywords: s.keywords.filter((_, k) => (k + i) % 2 === 0),
      rating: Math.round((3.4 + r() * 1.5) * 10) / 10,
      addedDaysAgo: Math.floor(r() * 400),
      sample: true,
    });
  });
}
if (books.length !== 150) throw new Error(`Expected 150 books, got ${books.length}`);
[...books]
  .sort((a, b) => a.addedDaysAgo - b.addedDaysAgo)
  .slice(0, 14)
  .forEach((b, i) => (b.addedDaysAgo = i + 1));

const thesisTitles = rows(`
english|The Domestic Threshold: Space and Silence in Contemporary Pakistani Fiction
english|Code-Switching in the Classroom Talk of Multan's Colleges
english|Ecocritical Readings of the River in South Asian Short Stories
urdu|جنوبی پنجاب کی خواتین افسانہ نگار: ایک تنقیدی مطالعہ
urdu|اردو غزل میں شہر کا استعارہ
urdu|ملتان کے ادبی رسائل کا تحقیقی جائزہ
saraiki|سرائیکی لوک گیتاں وچ عورت دا کردار
saraiki|Oral Lullabies of the Wasaib: Collection and Analysis
islamic|خواتین کی دینی تعلیم میں مدارس کا کردار
islamic|Charity Endowments (Waqf) and Girls' Education in Multan
economics|Household Savings Behaviour among Women Home-Based Workers
economics|Cotton Price Volatility and Rural Welfare in South Punjab
economics|Digital Wallet Adoption by Small Retailers in Multan
business|Barriers to Finance for Women-Led Start-ups
business|Brand Trust in Local Mango Exports
psychology|Academic Burnout and Social Support among Hostel Students
psychology|Resilience in First-Generation University Women
psychology|Sleep, Screens and Attention in Undergraduates
sociology|Commuting While Female: Transport and Access to Higher Education
sociology|Changing Kinship in the Old City of Multan
statistics|Modelling Heatwave Days in Southern Punjab
statistics|A Comparison of Small-Area Estimators for District Literacy
cs|Recognition of Handwritten Nastaliq with Lightweight Networks
cs|A Saraiki-Urdu Parallel Corpus for Machine Translation
cs|Predicting Library Demand from Circulation Records
it|Offline-First Design for Low-Bandwidth Campuses
it|Phishing Awareness among University Staff
chemistry|Low-Cost Biochar for Arsenic Removal from Groundwater
chemistry|Natural Dyes from Pomegranate Rind: Fastness and Yield
chemistry|Lead-Free Glazes for Traditional Blue Pottery
botany|Salt Tolerance in Seedlings of Local Mango Cultivars
botany|Medicinal Plant Knowledge among Women of Cholistan
zoology|Pollinator Diversity in Multan's Orchards
zoology|Mosquito Breeding Sites in Urban Drains
mathematics|Symmetry Groups in Multani Kashi Patterns
mathematics|Numerical Schemes for Nonlinear Heat Transfer
education|Reading Fluency in Bilingual Primary Classrooms
education|Mentoring Novice Women Teachers: A Mixed-Methods Study
finearts|Reviving Block Printing: A Studio-Based Inquiry
homeec|Iron Intake and Meal Patterns of Adolescent Girls
`);
const first =
  'Ayesha,Fatima,Hira,Iqra,Maryam,Noor,Rabia,Sana,Zainab,Amna,Bushra,Kiran,Laiba,Mahnoor,Nimra,Saba,Tayyaba,Uzma,Warda,Zoya'.split(
    ',',
  );
const last =
  'Akram,Bukhari,Gardezi,Hashmi,Javed,Khan,Leghari,Malik,Naqvi,Qureshi,Rasheed,Shah,Tariq,Yousaf'.split(',');
const person = (n) => `${first[(n * 7) % 20]} ${last[(n * 5) % 14]}`;
const theses = thesisTitles.map(([subject, title], i) => {
  const s = subjects.find((x) => x.id === subject);
  const urdu = /[\u0600-\u06FF]/.test(title);
  return {
    id: `t${pad(i + 1)}`,
    title,
    author: person(i + 3),
    supervisor: `Dr. ${person(i + 31)}`,
    subject,
    degree: i % 4 === 0 ? 'PhD' : 'MPhil',
    year: 2016 + ((i * 3) % 11),
    language: urdu ? 'ur' : 'en',
    fullText: i % 3 !== 1,
    abstract: urdu
      ? `یہ نمونہ خلاصہ ہے۔ اس مقالے میں ${s.name.ur} کے ایک اہم موضوع کا جائزہ لیا گیا ہے۔ مواد جنوبی پنجاب سے جمع کیا گیا اور نتائج مزید تحقیق کے لیے تجاویز پیش کرتے ہیں۔`
      : `Sample abstract. This study examines ${s.keywords[0]} and ${s.keywords[2]} in the context of South Punjab. Using a mixed design, it collects evidence from local participants or sites, reports the main patterns, and closes with recommendations for ${s.name.en.toLowerCase()} teaching and further research.`,
    keywords: s.keywords.slice(0, 4),
    sample: true,
  };
});

const research = [
  ...rows(`
cs|A Small Corpus for a Large Voice: Collecting Saraiki Speech|2024
botany|Water Use of Young Mango Orchards under Drip Irrigation|2023
finearts|Pattern Memory: How Kashi Artisans Teach|2025
psychology|Peer Support Circles on a Women's Campus|2024
chemistry|Cobalt Recovery from Glaze Workshop Waste|2022
economics|The Price of a Commute: Transport Costs and Enrolment|2025
sociology|Courtyard Conversations as Method|2021
education|Reading Aloud in Two Languages|2023
statistics|Estimating Literacy Where Surveys Stop|2022
mathematics|Star Polygons and the Tiles of Multan|2024
zoology|Solitary Bees of the Cantonment Gardens|2023
english|Letters as Archive in Women's Fiction|2022`).map(([subject, title, year], i) => ({
    id: `p${pad(i + 1)}`,
    type: 'paper',
    subject,
    title,
    author: `Dr. ${person(i + 60)}`,
    year: +year,
    note: { en: 'Faculty paper (sample record)', ur: 'فیکلٹی مقالہ (نمونہ اندراج)' },
  })),
  ...rows(`
english|Farah Naqvi|The Unposted Letters of Hussain Agahi|Novelist and former debating captain|ناول نگار اور سابقہ ڈیبیٹنگ کپتان
cs|Hina Rehman|Algorithms at the Loom|Software engineer who writes for beginners|سافٹ ویئر انجینئر، نئے سیکھنے والوں کے لیے لکھتی ہیں
finearts|Sheeba Naqqash|Kashi: The Blue Hands of Multan|Ceramic artist and archivist|سیرامک آرٹسٹ اور محفوظ کار
botany|Zunaira Khokhar|Mango: A Botanical Biography|Field botanist|ماہرِ نباتیات
sociology|Asma Hayat|Daughters of the Canal Colonies|Oral historian|زبانی تاریخ کی محقق
business|Ayesha Lodhi|From Kitchen Table to Company|Founder and mentor|کاروباری بانی اور رہنما
education|Rubina Naz|Chalk, Tablet, Phone|Teacher trainer|اساتذہ کی تربیت کار
urdu|زہرہ حیات|غزل کا آنگن|Poet and broadcaster|شاعرہ اور نشر کار`).map(
    ([subject, author, title, en, ur], i) => ({
      id: `a${pad(i + 1)}`,
      type: 'alumna',
      subject,
      author,
      title,
      year: 2008 + i * 2,
      note: { en, ur },
    }),
  ),
];

// name | url | category | subjects | en | ur | access (campus = HEC IP-based, open = anywhere)
const resources = rows(`
ScienceDirect|https://www.sciencedirect.com|journals|chemistry,botany,zoology,mathematics,psychology|Elsevier journals and book chapters across science and social science.|سائنس اور سماجی علوم کے جرائد اور کتابی ابواب۔|campus
JSTOR|https://www.jstor.org|journals|english,sociology,economics,education,finearts|Deep archive of humanities and social science journals.|انسانی اور سماجی علوم کے جرائد کا وسیع ذخیرہ۔|campus
SpringerLink|https://link.springer.com|journals|mathematics,statistics,cs,botany,chemistry|Journals, books and proceedings in science and technology.|سائنس اور ٹیکنالوجی کے جرائد، کتب اور کانفرنس مقالات۔|campus
Wiley Online Library|https://onlinelibrary.wiley.com|journals|psychology,chemistry,business,education|Multidisciplinary journals with strong social science cover.|کثیر الشعبہ جرائد، سماجی علوم پر خاص توجہ۔|campus
Taylor & Francis Online|https://www.tandfonline.com|journals|education,sociology,english,homeec,business|Peer-reviewed journals in education, society and the arts.|تعلیم، سماج اور فنون کے مستند جرائد۔|campus
Emerald Insight|https://www.emerald.com|journals|business,economics,education|Management, marketing and library science journals.|مینجمنٹ، مارکیٹنگ اور لائبریری سائنس کے جرائد۔|campus
IEEE Xplore|https://ieeexplore.ieee.org|proceedings|cs,it,statistics|Computing and engineering papers and standards.|کمپیوٹنگ اور انجینئرنگ کے مقالات اور معیارات۔|campus
ACM Digital Library|https://dl.acm.org|proceedings|cs,it|Computer science conference papers and magazines.|کمپیوٹر سائنس کی کانفرنسوں کے مقالات اور رسائل۔|campus
ACS Publications|https://pubs.acs.org|journals|chemistry|Journals of the American Chemical Society.|امریکن کیمیکل سوسائٹی کے جرائد۔|campus
Royal Society of Chemistry|https://pubs.rsc.org|journals|chemistry|Chemical science journals, several of them open.|کیمیائی علوم کے جرائد، جن میں سے کچھ مفت ہیں۔|campus
Project MUSE|https://muse.jhu.edu|journals|english,urdu,sociology,finearts|Humanities journals and scholarly books.|انسانی علوم کے جرائد اور علمی کتابیں۔|campus
Cambridge Core|https://www.cambridge.org/core|journals|english,economics,mathematics,islamic|Cambridge journals and books.|کیمبرج کے جرائد اور کتابیں۔|campus
Oxford Academic|https://academic.oup.com|journals|islamic,economics,english,statistics|Oxford University Press journals.|آکسفورڈ یونیورسٹی پریس کے جرائد۔|campus
Sage Journals|https://journals.sagepub.com|journals|psychology,sociology,education,business|Social science and health journals.|سماجی علوم اور صحت کے جرائد۔|campus
ProQuest Ebook Central|https://ebookcentral.proquest.com|ebooks|english,business,education,cs,psychology|Academic e-books to read online.|آن لائن مطالعے کے لیے علمی ای کتابیں۔|campus
EBSCOhost|https://search.ebscohost.com|index|business,psychology,education,homeec|Article search across many publishers.|متعدد ناشرین کے مضامین کی تلاش۔|campus
Pakistan Research Repository|https://prr.hec.gov.pk|theses|english,urdu,islamic,chemistry,education|PhD and MPhil theses from Pakistani universities.|پاکستانی جامعات کے پی ایچ ڈی اور ایم فل مقالات۔|open
HEC Digital Library|https://www.digitallibrary.edu.pk|index|english,economics,cs,chemistry,sociology|The national programme that provides subscribed databases.|سبسکرائب شدہ ڈیٹا بیسز فراہم کرنے والا قومی پروگرام۔|open
DOAJ|https://doaj.org|journals|sociology,education,botany,cs,homeec|Directory of trustworthy open-access journals.|مستند مفت جرائد کی ڈائریکٹری۔|open
PubMed|https://pubmed.ncbi.nlm.nih.gov|index|zoology,botany,psychology,homeec|Biomedical and life science citations.|حیاتیاتی اور طبی تحقیق کے حوالہ جات۔|open
arXiv|https://arxiv.org|journals|mathematics,statistics,cs|Preprints in mathematics, computing and statistics.|ریاضی، کمپیوٹنگ اور شماریات کے پری پرنٹ۔|open
Project Gutenberg|https://www.gutenberg.org|ebooks|english,urdu|Free e-books that are out of copyright.|کاپی رائٹ سے آزاد مفت ای کتابیں۔|open
Rekhta|https://www.rekhta.org|ebooks|urdu,saraiki|Urdu poetry, dictionaries and digitised books.|اردو شاعری، لغات اور ڈیجیٹل کتابیں۔|open
Directory of Open Access Books|https://www.doabooks.org|ebooks|islamic,sociology,finearts,education,economics|Peer-reviewed scholarly books, free to read.|مفت پڑھنے کے لیے مستند علمی کتابیں۔|open
Internet Archive|https://archive.org|ebooks|urdu,saraiki,finearts,islamic,english|Scanned books, audio and historic material.|اسکین شدہ کتابیں، آڈیو اور تاریخی مواد۔|open
`).map(([name, url, category, subs, en, ur, access], i) => ({
  id: `r${pad(i + 1, 2)}`,
  name,
  url,
  category,
  subjects: subs.split(','),
  description: { en, ur },
  access,
}));

// Events are stored as day offsets from today so that the preview never looks out of date.
const events = rows(`
workshop|2|11:00|katchery|Finding articles in HEC databases|ایچ ای سی ڈیٹا بیسز میں مضامین کی تلاش|A hands-on hour with ScienceDirect, JSTOR and search operators.|سائنس ڈائریکٹ، جے اسٹور اور تلاش کے طریقوں پر عملی نشست۔
circle|4|12:00|mattital|Reading Circle: Neeli Eentein|مطالعہ حلقہ: نیلی اینٹیں|Bring one passage you would read aloud to a friend.|ایک اقتباس ساتھ لائیں جو آپ کسی سہیلی کو سنانا چاہیں۔
workshop|6|10:00|mattital|Citing without tears: APA 7|حوالہ نویسی: اے پی اے 7|Build a clean reference list from your own sources.|اپنے ذرائع سے درست فہرستِ حوالہ جات بنائیں۔
orientation|8|09:30|katchery|Library orientation for new MPhil scholars|نئی ایم فل اسکالرز کے لیے لائبریری تعارف|Cabins, databases and the thesis deposit process.|کیبن، ڈیٹا بیس اور مقالہ جمع کرانے کا طریقہ۔
talk|11|11:30|katchery|Author talk: writing from the old city|مصنفہ سے گفتگو: پرانے شہر سے لکھنا|A sample alumna event with questions from students.|سابقہ طالبہ کے ساتھ نمونہ تقریب، طالبات کے سوالات کے ساتھ۔
exhibition|14|09:00|katchery|Blue Hands: kashi pattern exhibition|نیلے ہاتھ: کاشی نقوش کی نمائش|Drawings and tile patterns by Fine Arts students.|فنون لطیفہ کی طالبات کے خاکے اور ٹائل نقوش۔
workshop|17|14:45|mattital|Research data in a spreadsheet, properly|اسپریڈ شیٹ میں تحقیقی ڈیٹا|Tidy tables, codebooks and backups.|صاف جدولیں، کوڈ بک اور بیک اپ۔
circle|20|12:00|katchery|Saraiki poetry hour|سرائیکی شاعری کی نشست|Listen, recite or simply sit in.|سنیں، سنائیں یا بس شریک ہوں۔
workshop|24|11:00|katchery|Avoiding plagiarism: reading a similarity report|سرقہ سے بچاؤ: مماثلت رپورٹ کو سمجھنا|What the percentage means and what to fix.|فیصد کا مطلب کیا ہے اور کیا درست کرنا ہے۔
talk|28|10:30|mattital|Careers in libraries and archives|لائبریری اور آرکائیو میں کیریئر|A conversation with working librarians.|لائبریرین خواتین کے ساتھ گفتگو۔
orientation|32|09:30|mattital|Library tour in Urdu and Saraiki|اردو اور سرائیکی میں لائبریری کا دورہ|A slow walk through every section.|ہر شعبے کا آرام سے دورہ۔
exhibition|39|09:00|mattital|Letters home: hostel life in writing|گھر کے نام خط: ہاسٹل کی زندگی|Student letters and photographs, shared with consent.|طالبات کے خطوط اور تصاویر، ان کی اجازت سے۔
`).map(([type, inDays, time, campus, te, tu, de, du], i) => ({
  id: `e${pad(i + 1, 2)}`,
  type,
  inDays: +inDays,
  time,
  campus,
  title: { en: te, ur: tu },
  description: { en: de, ur: du },
  seats: 20 + ((i * 7) % 30),
  sample: true,
}));

const news = rows(`
2|The preview of the new digital library is open|نئی ڈیجیٹل لائبریری کا پیش منظر دستیاب ہے|Try search, the Ilm Constellation and My Library with a demo account, then tell the library team what is missing.|تلاش، علم کہکشاں اور میری لائبریری کو ڈیمو اکاؤنٹ سے آزمائیں اور لائبریری ٹیم کو اپنی رائے دیں۔
5|Research cabins can now be requested online|تحقیقی کیبن کی آن لائن درخواست|MPhil and PhD scholars can pick a slot; the department head approves it in the same place.|ایم فل اور پی ایچ ڈی اسکالرز وقت منتخب کر سکتی ہیں اور صدرِ شعبہ وہیں منظوری دیتی ہیں۔
9|Fourteen new arrivals on the front shelf|سامنے کی شیلف پر چودہ نئی کتابیں|This month leans towards Fine Arts, Botany and new Urdu fiction.|اس ماہ فنون لطیفہ، نباتیات اور نئے اردو افسانے نمایاں ہیں۔
13|Library pages now read right to left in Urdu|لائبریری کے صفحات اب اردو میں بھی|Every menu, form and guide has an Urdu version set in Nastaliq.|ہر مینیو، فارم اور رہنما نستعلیق اردو میں دستیاب ہے۔
18|Gift a Book wishlist is live|کتاب تحفہ کریں: فہرست جاری|Fifteen titles that students asked for are waiting for a donor.|طالبات کی مانگی ہوئی پندرہ کتابیں عطیہ کنندگان کی منتظر ہیں۔
23|Exam season: quiet hours on the first floor|امتحانات: پہلی منزل پر خاموشی کے اوقات|Group work moves to the ground floor until exams end.|امتحانات کے اختتام تک گروپ ورک زیریں منزل پر ہوگا۔
30|Call for heritage material|ورثے کے مواد کی اپیل|Families with old photographs or manuscripts of Multan can contact the archive desk.|جن خاندانوں کے پاس ملتان کی پرانی تصاویر یا مخطوطات ہیں وہ آرکائیو ڈیسک سے رابطہ کریں۔
37|Reading Circles begin a new season|مطالعہ حلقوں کا نیا سلسلہ|Four circles, four books and one shared shelf of notes.|چار حلقے، چار کتابیں اور نوٹس کی ایک مشترکہ شیلف۔
44|Low-bandwidth Lite mode added|کم انٹرنیٹ کے لیے لائٹ موڈ|Turn it on from the accessibility panel to save data on mobile.|موبائل پر ڈیٹا بچانے کے لیے اسے رسائی پینل سے آن کریں۔
52|Past papers archive opens with sixty papers|گزشتہ پرچوں کا آرکائیو ساٹھ پرچوں کے ساتھ شروع|Sign in and filter by department, semester and year.|لاگ اِن کریں اور شعبہ، سمسٹر اور سال کے لحاظ سے تلاش کریں۔
`).map(([d, te, tu, be, bu], i) => ({
  id: `n${pad(i + 1, 2)}`,
  daysAgo: +d,
  title: { en: te, ur: tu },
  body: { en: be, ur: bu },
  sample: true,
}));

const staff = rows(`
Chief Librarian|چیف لائبریرین|Policy, collections and the library committee|پالیسی، ذخیرہ اور لائبریری کمیٹی|katchery
Deputy Librarian|ڈپٹی لائبریرین|Daily running of the Mattital campus library|مٹی تل کیمپس لائبریری کا روزمرہ انتظام|mattital
Digital Resources Librarian|ڈیجیٹل وسائل لائبریرین|HEC databases, remote access and this website|ایچ ای سی ڈیٹا بیس، ریموٹ رسائی اور یہ ویب سائٹ|katchery
Reference Librarian|ریفرنس لائبریرین|Research help, citations and workshops|تحقیقی مدد، حوالہ جات اور ورکشاپس|katchery
Cataloguer|کیٹلاگر|Call numbers, subjects and new arrivals|کال نمبر، موضوعات اور نئی کتابیں|katchery
Circulation Assistant|سرکولیشن اسسٹنٹ|Loans, returns, renewals and fines|اجراء، واپسی، تجدید اور جرمانے|mattital
Thesis and Archive Officer|مقالہ و آرکائیو افسر|Thesis deposit and the Multan Heritage Archive|مقالہ جمع کرانا اور ملتان ورثہ آرکائیو|katchery
IT Support|آئی ٹی سپورٹ|Accounts, computers and printing|اکاؤنٹس، کمپیوٹر اور پرنٹنگ|mattital
`).map(([en, ur, de, du, campus], i) => ({
  id: `s${i + 1}`,
  role: { en, ur },
  duties: { en: de, ur: du },
  campus,
  placeholder: true,
}));

const heritage = rows(`
manuscript|Illuminated opening leaf|منقش ابتدائی ورق|c. 18th century|A placeholder for a gilded first page, framed with an eight-point star.
manuscript|Physician's notebook, leaf 12|حکیم کی بیاض، ورق 12|c. 1840|Two columns of remedies with notes crowding the margin.
manuscript|Marriage contract with floral border|پھول دار حاشیے والا نکاح نامہ|c. 1890|A formal document whose border repeats a local vine pattern.
manuscript|Astronomical table|فلکیاتی جدول|c. 1790|Columns of figures below a drawn star chart.
manuscript|Letter from a shrine keeper|سجادہ نشین کا خط|c. 1865|A single sheet, folded in eight, with a seal at the foot.
poetry|Kafi, written for singing|گائی جانے والی کافی|c. 1900|A song leaf with the refrain set apart in turquoise.
poetry|Verses in praise of the river|دریا کی تعریف میں اشعار|c. 1875|Paired lines, each couplet closed by a small rosette.
poetry|Night prayer in rhyme|منظوم مناجاتِ شب|c. 1820|Written on ink-dark paper with a pale pen.
poetry|A pilgrim's couplets|زائر کے دوہے|c. 1910|Short couplets from a travelling notebook.
poetry|Elegy leaf|مرثیے کا ورق|c. 1885|Six stanzas inside a doubled frame.
folk|The well and the seven sisters|کنواں اور سات بہنیں|Recorded 1950s|Cover drawing for a Saraiki folk tale told by grandmothers.
folk|Riddles of the Rohi|روہی دیاں بجھارتاں|Recorded 1960s|A sheet of riddles with their answers hidden in the border.
folk|Lullaby of the camel road|اوٹھ راہ دی لوری|Recorded 1970s|A lullaby in four short verses.
folk|The potter who married the moon|چندر نال ویاہ کرن آلا کمہار|Recorded 1950s|An origin tale about why the city's tiles are blue.
folk|Harvest songs|واڈھی دے گیت|Recorded 1980s|Work songs arranged by month.
photo|Shrine at first light|صبح کے وقت مزار|c. 1930|Illustrated placeholder of a domed shrine above the old city.
photo|Clock tower and tongas|گھنٹہ گھر اور تانگے|c. 1945|Illustrated placeholder of the bazaar before the evening crowd.
photo|A gate of the walled city|فصیل شہر کا دروازہ|c. 1920|Illustrated placeholder of a brick gate and its arch.
photo|Kashi workshop yard|کاشی کے کارخانے کا صحن|c. 1955|Illustrated placeholder of tiles laid out to dry.
photo|Mango market at noon|دوپہر میں آم منڈی|c. 1960|Illustrated placeholder of baskets under a canvas roof.
`).map(([type, en, ur, date, de], i) => ({
  id: `h${pad(i + 1, 2)}`,
  type,
  title: { en, ur },
  date,
  description: { en: de, ur: 'یہ ایک نمونہ تصویر ہے۔ اصل مواد لائبریری کی اجازت سے شامل کیا جائے گا۔' },
  seed: i * 37 + 11,
  placeholder: true,
}));

const courses = rows(
  `
english|Introduction to Poetry|ENG-201;Literary Criticism|ENG-305;Linguistics I|ENG-210;Pakistani Fiction|ENG-402
cs|Programming Fundamentals|CS-101;Data Structures|CS-201;Operating Systems|CS-301;Artificial Intelligence|CS-405
economics|Microeconomics I|ECO-101;Macroeconomics|ECO-202;Development Economics|ECO-401;Econometrics|ECO-305
psychology|General Psychology|PSY-101;Social Psychology|PSY-203;Research Methods|PSY-301;Clinical Psychology|PSY-404
chemistry|Inorganic Chemistry|CHM-102;Organic Chemistry|CHM-201;Analytical Chemistry|CHM-303;Spectroscopy|CHM-402
mathematics|Calculus I|MTH-101;Linear Algebra|MTH-203;Real Analysis|MTH-301;Topology|MTH-403
`.replaceAll(';', '\u0001'),
).map((parts) => {
  const [dept, ...rest] = parts.join('|').split('|');
  return {
    dept,
    list: rest
      .join('|')
      .split('\u0001')
      .map((c) => c.split('|')),
  };
});
const papers = [];
for (const { dept, list } of courses)
  for (let k = 0; k < 10; k++) {
    const [course, code] = list[k % 4];
    papers.push({
      id: `pp${pad(papers.length + 1, 2)}`,
      dept,
      course,
      code,
      semester: (k % 4) * 2 + 1 + (k % 2),
      year: 2025 - (k % 5),
      exam: k % 3 === 0 ? 'mid' : 'final',
      pages: 2 + (k % 3),
      sample: true,
    });
  }

const wishlist = rows(`
finearts|The Glaze Notebook|Lucien Marchetti|4200
botany|Orchard Diseases: A Field Guide|Riffat Jabeen|3600
cs|Practical Neural Networks for Small Machines|Thomas Verhaal|6800
urdu|نئی نظم کا انتخاب|فرحت بخاری|1500
psychology|Counselling Skills Workbook|Helen Marsden|5200
mathematics|Combinatorics Through Pictures|Anders Lindqvist|4900
saraiki|سرائیکی لغت|نذیر بلوچ|2800
education|Phonics for Bilingual Children|Miriam Haldane|3100
homeec|Pattern Cutting for All Sizes|Rosalind Pike|3900
economics|Women and Work: A Data Atlas|Daniel Ashworth|7200
chemistry|Laboratory Safety Handbook|Henrik Solberg|2600
zoology|Field Guide to Punjab Butterflies|Clara Winslade|4400
sociology|Interviewing With Care|Margaret Ellery|3300
statistics|Data Visualisation for Researchers|Robert Kinsley|5900
islamic|تاریخِ خواتین محدثات|زینب ہاشمی|1900
`).map(([subject, title, author, price], i) => ({
  id: `w${pad(i + 1, 2)}`,
  subject,
  title,
  author,
  price: +price,
  wantedBy: 6 + ((i * 11) % 40),
  status: i % 6 === 4 ? 'pledged' : 'open',
  sample: true,
}));

const faqs = rows(`
hours|What are the library timings?|لائبریری کے اوقات کیا ہیں؟|The libraries open Monday to Friday, 8:00 to 16:00, with a prayer and lunch break from 13:30 to 14:30. They are closed on Saturday and Sunday.|لائبریریاں پیر سے جمعہ صبح 8 بجے سے شام 4 بجے تک کھلی ہیں۔ نماز اور کھانے کا وقفہ 1:30 سے 2:30 تک ہے۔ ہفتہ اور اتوار کو بند رہتی ہیں۔|timings open close hours time break prayer friday اوقات وقت کھلی بند
borrow|How many books can I borrow?|میں کتنی کتابیں لے سکتی ہوں؟|In this preview, undergraduates can borrow 3 books, MPhil and PhD scholars 5, and faculty 10. The library will confirm the final limits.|اس پیش منظر میں انڈر گریجویٹ طالبات 3، ایم فل اور پی ایچ ڈی اسکالرز 5 اور اساتذہ 10 کتابیں لے سکتی ہیں۔ حتمی حد لائبریری طے کرے گی۔|borrow limit issue how many books loan کتنی اجراء
renew|How do I renew a book?|کتاب کی تجدید کیسے کروں؟|Open My Library, find the book under On loan to you and choose Renew. You can renew twice, before the due date, unless another reader has placed a hold.|میری لائبریری کھولیں، موجودہ کتب میں کتاب تلاش کریں اور تجدید پر کلک کریں۔ اگر کسی اور نے کتاب محفوظ نہ کی ہو تو دو بار تجدید ہو سکتی ہے۔|renew extend due date تجدید مدت
fine|What is the fine for a late book?|دیر سے واپسی پر جرمانہ کتنا ہے؟|The preview uses a sample rate of Rs 5 per day per book. The library sets the real rate.|پیش منظر میں نمونہ شرح 5 روپے فی دن فی کتاب ہے۔ اصل شرح لائبریری طے کرتی ہے۔|fine late overdue penalty charge جرمانہ دیر
offcampus|Can I use HEC databases from home?|کیا میں گھر سے ایچ ای سی ڈیٹا بیس استعمال کر سکتی ہوں؟|HEC Digital Library access is based on the campus network, so subscribed databases open on campus only. The Remote Access Hub lists what works from anywhere and how to request an article.|ایچ ای سی ڈیجیٹل لائبریری کیمپس نیٹ ورک پر چلتی ہے، اس لیے سبسکرائب شدہ ڈیٹا بیس صرف کیمپس پر کھلتے ہیں۔ ریموٹ رسائی مرکز بتاتا ہے کہ کہیں سے بھی کیا کھلتا ہے اور مضمون کی درخواست کیسے کریں۔|home off campus remote access database hec vpn گھر کیمپس رسائی
cabin|Who can book a research cabin?|تحقیقی کیبن کون بک کر سکتا ہے؟|MPhil and PhD scholars can request a cabin. The department head approves it first, then the librarian confirms. Group rooms are open to every member.|ایم فل اور پی ایچ ڈی اسکالرز کیبن کی درخواست دے سکتی ہیں۔ پہلے صدرِ شعبہ منظوری دیتی ہیں، پھر لائبریرین تصدیق کرتی ہیں۔ گروپ روم ہر رکن کے لیے ہیں۔|cabin room book booking study کیبن کمرہ بکنگ
member|How do I become a member?|رکنیت کیسے حاصل کروں؟|Bring your university card and one photograph to the circulation desk, or complete the membership form there. Membership is free for enrolled students and staff.|یونیورسٹی کارڈ اور ایک تصویر لے کر سرکولیشن ڈیسک پر آئیں یا وہاں رکنیت فارم پُر کریں۔ طالبات اور عملے کے لیے رکنیت مفت ہے۔|member membership join register card رکنیت کارڈ
find|How do I find a book on the shelf?|شیلف پر کتاب کیسے تلاش کروں؟|Open the book's page and choose Find on shelf. The floor map lights up the shelf and draws the path from the entrance.|کتاب کا صفحہ کھولیں اور شیلف پر تلاش کریں کا انتخاب کریں۔ نقشہ شیلف کو روشن کرے گا اور داخلی دروازے سے راستہ دکھائے گا۔|find shelf locate call number map where شیلف نقشہ کہاں
thesis|How do I deposit my thesis?|میں اپنا مقالہ کیسے جمع کراؤں؟|Use Thesis Journey in My Library. It tracks the draft, similarity check, supervisor approval and library deposit in one timeline.|میری لائبریری میں مقالہ سفر استعمال کریں۔ یہ مسودہ، مماثلت جانچ، نگران کی منظوری اور لائبریری میں جمع کرانے کا ریکارڈ رکھتا ہے۔|thesis deposit submit dissertation مقالہ جمع
plagiarism|How do I get a plagiarism check?|سرقہ کی جانچ کیسے ہوگی؟|Request it from Thesis Journey or the Services page. The library runs the check and shares the similarity report with you and your supervisor.|مقالہ سفر یا خدمات کے صفحے سے درخواست دیں۔ لائبریری جانچ کر کے رپورٹ آپ اور آپ کی نگران کو بھیجے گی۔|plagiarism similarity turnitin check سرقہ مماثلت
ill|Can you get a book the library does not have?|کیا آپ ایسی کتاب منگوا سکتے ہیں جو یہاں نہیں؟|Yes. Send an interlibrary loan or a purchase suggestion from My Library, Requests, and follow its status there.|جی ہاں۔ میری لائبریری میں درخواستیں کھول کر بین الکتب خانہ اجراء یا خریداری کی تجویز بھیجیں اور وہیں صورتحال دیکھیں۔|ill interlibrary loan request purchase suggest article خریداری درخواست
lost|I lost a library book. What now?|مجھ سے کتاب گم ہو گئی ہے، اب کیا کروں؟|Tell the circulation desk as soon as you can. You can usually replace the same title or pay its current price.|جتنی جلدی ہو سکے سرکولیشن ڈیسک کو بتائیں۔ عموماً وہی کتاب یا اس کی موجودہ قیمت جمع کرائی جا سکتی ہے۔|lost damaged missing replace گم خراب
print|Can I print or photocopy?|کیا پرنٹ یا فوٹو کاپی ہو سکتی ہے؟|Yes, within copyright limits. Ask at the desk on either campus for current rates.|جی ہاں، کاپی رائٹ کی حد میں۔ موجودہ نرخ کے لیے کسی بھی کیمپس کے ڈیسک سے پوچھیں۔|print photocopy scan copy پرنٹ فوٹو کاپی
privacy|Who can see what I read?|میرا مطالعہ کون دیکھ سکتا ہے؟|Only you. In this preview all activity stays in your own browser, and you can clear it at any time.|صرف آپ۔ اس پیش منظر میں تمام سرگرمی آپ کے اپنے براؤزر میں رہتی ہے اور آپ اسے کسی بھی وقت مٹا سکتی ہیں۔|privacy history data see reading رازداری
`).map(([id, qe, qu, ae, au, k]) => ({ id, q: { en: qe, ur: qu }, a: { en: ae, ur: au }, keywords: k }));

for (const [n, d, want] of [
  ['theses', theses, 40],
  ['resources', resources, 25],
  ['events', events, 12],
  ['news', news, 10],
  ['staff', staff, 8],
  ['heritage', heritage, 20],
  ['papers', papers, 60],
  ['wishlist', wishlist, 15],
])
  if (d.length !== want) throw new Error(`${n}: expected ${want}, got ${d.length}`);

Object.entries({
  subjects,
  books,
  theses,
  research,
  resources,
  events,
  news,
  staff,
  heritage,
  papers,
  wishlist,
  faqs,
}).forEach(([k, v]) => out(k, v));
console.log('Sample data written.');
