/**
 * GitHub Pages has no rewrite rules, so an address such as /search would answer with status 404 before the app starts.
 * This writes a real HTML file for each public route, with that page's own title, description and link preview, and
 * then 404.html (for anything else) and sitemap.xml.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const json = (p) => JSON.parse(read(p));
const home = 'https://ainanoorweb.github.io/wum-digital-library';
const site = (process.env.SITE_URL ?? home).replace(/\/$/, '');
const html = read('dist/index.html').replaceAll(home, site);
const { nav, meta } = json('src/i18n/en.json');
const esc = (s) => s.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');

const routes = [...read('src/config/nav.ts').matchAll(/\['(\w+)', '(\/[^']*)'\]/g)].map(([, key, path]) => ({
  path,
  title: nav[key],
  text: meta[key],
  hidden: path.startsWith('/my') || path === '/admin' || path === '/login',
}));
if (routes.length < 27) throw new Error(`Only ${routes.length} routes read from nav.ts`);
const pages = [
  ...routes.filter((r) => r.path !== '/'),
  ...json('src/data/subjects.json').map((s) => ({
    path: `/research-guides/${s.id}`,
    title: `${s.name.en} research guide`,
    text: `Where to look, what to type and what to read first in ${s.name.en}.`,
  })),
  ...json('src/data/books.json').map((b) => ({
    path: `/book/${b.id}`,
    title: `${b.titleLatin ?? b.title} by ${b.authorLatin ?? b.author}`,
    text: b.description.en,
  })),
  // Reader links get a file too, so opening one directly answers 200 rather than 404.
  ...[
    ...json('src/data/books.json').filter((b) => b.textId),
    ...json('src/data/theses.json').filter((x) => x.fullText),
    ...json('src/data/papers.json'),
  ].map((x) => ({ path: `/my/reader/${x.id}`, title: 'Reader', text: meta.home, hidden: true })),
];
const swap = (doc, re, value) => {
  if (!re.test(doc)) throw new Error(`index.html is missing ${re}`);
  return doc.replace(re, (_, a, b) => a + value + b);
};
for (const p of pages) {
  const title = esc(`${p.title} | WUM Digital Library`);
  const url = site + p.path;
  let doc = swap(html, /(<title>)[^<]*(<\/title>)/, title);
  doc = swap(doc, /(<meta\s+name="description"\s+content=")[^"]*(")/, esc(p.text));
  doc = swap(doc, /(<meta\s+property="og:title"\s+content=")[^"]*(")/, title);
  doc = swap(doc, /(<meta\s+property="og:description"\s+content=")[^"]*(")/, esc(p.text));
  doc = swap(doc, /(<meta\s+property="og:url"\s+content=")[^"]*(")/, url);
  doc = swap(doc, /(<link rel="canonical" href=")[^"]*(")/, url);
  if (p.hidden) doc = doc.replace('</head>', '<meta name="robots" content="noindex"></head>');
  const file = new URL(`../dist${p.path}.html`, import.meta.url).pathname;
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, doc);
}
const dist = (f) => new URL(`../dist/${f}`, import.meta.url);
writeFileSync(dist('index.html'), html);
// Search engines should skip unknown addresses, which all receive this file.
writeFileSync(dist('404.html'), html.replace('</head>', '<meta name="robots" content="noindex"></head>'));
const base = new URL(`${site}/`).pathname;
writeFileSync(
  dist('robots.txt'),
  read('public/robots.txt').replaceAll(home, site).replaceAll('/wum-digital-library/', base),
);
const urls = ['/', ...pages.filter((p) => !p.hidden).map((p) => p.path)];
writeFileSync(
  dist('sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${site}${u}</loc></url>`).join('\n')}\n</urlset>\n`,
);
console.log(`${pages.length} route pages, 404.html and sitemap.xml (${urls.length} addresses) written.`);
