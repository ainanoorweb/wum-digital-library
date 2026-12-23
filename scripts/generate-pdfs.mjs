/** Prints the two sample PDFs (a past paper and a thesis extract) to public/samples. Original text, run by hand: npm run pdfs */
import { mkdirSync, readFileSync } from 'node:fs';
import { chromium } from '@playwright/test';

const font = (p) =>
  `data:font/woff2;base64,${readFileSync(new URL(`../node_modules/${p}`, import.meta.url)).toString('base64')}`;
const css = `@font-face{font-family:F;src:url(${font('@fontsource-variable/fraunces/files/fraunces-latin-wght-normal.woff2')});font-weight:100 900}
body{font:12pt/1.6 F,serif;color:#14162B;margin:0}h1{font-size:25pt;line-height:1.15;margin:0 0 4mm}h2{font-size:15pt;margin:8mm 0 2mm}.bar{border-top:3mm solid #2346A8;border-bottom:1mm solid #36B5A8;margin-bottom:9mm;padding-top:1mm}
.note{color:#8c3518;font-weight:600}table{width:100%;margin:4mm 0 8mm;border-collapse:collapse}td{border-bottom:.3mm solid #999;padding:2mm 0}ol{padding-left:7mm}li{margin-bottom:4.5mm;break-inside:avoid}.next{break-before:page}`;
const doc = (title, body) =>
  `<!doctype html><html lang="en"><title>${title}</title><style>${css}</style><body><div class="bar"></div>${body}</body></html>`;
const paper = doc(
  'Sample past paper',
  `<p class="note">SAMPLE PAPER. Written for the website preview, not a real examination.</p>
<h1>Data Structures</h1><table><tr><td>Course: CS-201</td><td>Semester: 3</td></tr><tr><td>Time: 3 hours</td><td>Marks: 60</td></tr></table>
<h2>Section A: short answers</h2><ol><li>What does it mean to say that an operation takes amortised constant time? Give one example. (4)</li><li>State two differences between an array and a linked list. (4)</li><li>Why must a binary search run on sorted data? (4)</li><li>Define a hash collision and name one way to handle it. (4)</li><li>When would you choose a queue over a stack? (4)</li></ol>
<div class="next"></div><h2>Section B: answer any four</h2><ol start="6"><li>A library keeps returned books in a pile and shelves the most recent first. Which structure is this? Write the two operations it needs. (10)</li><li>Insert 41, 20, 65, 11, 29, 50, 72 into an empty binary search tree. Draw the tree and give its in-order traversal. (10)</li><li>Write pseudocode that reverses a singly linked list without using a second list. (10)</li><li>Campus paths connect six buildings. Show how breadth-first search finds the route with the fewest paths. (10)</li><li>Compare merge sort and quicksort on time, space and stability. (10)</li></ol>`,
);
const thesis = doc(
  'Sample thesis extract',
  `<p class="note">SAMPLE THESIS. Written for the website preview. The study described here did not take place.</p>
<h1>Reading Between Classes</h1><p>An example of how a full-text thesis opens in the library reader.</p>
<h2>Abstract</h2><p>This example describes how a researcher might study where students read when they have an hour free. It has the parts a reader expects: a question, a method, a finding and a list of limits. The findings are left blank on purpose, because no data was collected.</p>
<h2>1. The question</h2><p>Students often have gaps between classes. Some go to the reading hall and some stay outside. A study could ask what makes the hall an easy choice: distance, noise, light, or knowing that a seat is free.</p>
<div class="next"></div><h2>2. A possible method</h2><p>Count occupied seats on each floor every half hour for two weeks. Ask a small group of readers to keep a diary for the same days. Compare the counts with the diaries, and look for the hours when the two disagree.</p>
<h2>3. Findings</h2><p>In a real thesis, tables and discussion would follow here.</p><h2>4. Limits</h2><p>Two weeks is a short time, and a count of seats does not show what anyone was reading.</p>`,
);
mkdirSync(new URL('../public/samples', import.meta.url), { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage();
for (const [name, html] of [
  ['past-paper', paper],
  ['thesis', thesis],
]) {
  await page.setContent(html);
  await page.evaluate('document.fonts.ready.then(() => true)');
  await page.pdf({
    path: new URL(`../public/samples/${name}.pdf`, import.meta.url).pathname,
    format: 'A4',
    margin: { top: '18mm', bottom: '18mm', left: '20mm', right: '20mm' },
    tagged: true,
  });
}
await browser.close();
