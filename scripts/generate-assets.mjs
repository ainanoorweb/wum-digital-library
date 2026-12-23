/** Renders favicon, app icons and the Open Graph image from original SVG. Runs before every build. */
import { readFileSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';

const root = new URL('../', import.meta.url);
const outlines = JSON.parse(readFileSync(new URL('scripts/share-outlines.json', root), 'utf8'));
const star = (cx, cy, R, r, rot = 22.5) =>
  Array.from({ length: 16 }, (_, i) => {
    const a = ((i * 22.5 + rot) * Math.PI) / 180;
    const d = i % 2 ? r : R;
    return `${(cx + d * Math.cos(a)).toFixed(1)},${(cy + d * Math.sin(a)).toFixed(1)}`;
  }).join(' ');
const mark = (c, s) => `
  <polygon points="${star(c, c, s, s * 0.76)}" fill="#2346A8"/>
  <polygon points="${star(c, c, s * 0.74, s * 0.56, 45)}" fill="#36B5A8"/>
  <polygon points="${star(c, c, s * 0.5, s * 0.38)}" fill="#F6F0E3"/>
  <polygon points="${star(c, c, s * 0.24, s * 0.18, 45)}" fill="#C65A3A"/>`;
const icon = (pad, bg) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">${bg}${mark(256, 256 - pad)}</svg>`;
const ink = '<rect width="512" height="512" fill="#14162B"/>';
writeFileSync(new URL('public/favicon.svg', root), icon(8, ''));
await sharp(Buffer.from(icon(24, ink)))
  .resize(192)
  .png()
  .toFile(new URL('public/brand/icon-192.png', root).pathname);
await sharp(Buffer.from(icon(24, ink)))
  .png()
  .toFile(new URL('public/brand/icon-512.png', root).pathname);
await sharp(Buffer.from(icon(80, ink)))
  .png()
  .toFile(new URL('public/brand/icon-maskable-512.png', root).pathname);

const word = (k, x, y, h, fill) => {
  const o = outlines[k];
  const [vx, vy, vw, vh] = o.viewBox.split(' ').map(Number);
  const s = h / vh;
  return {
    w: vw * s,
    svg: `<path transform="translate(${x} ${y}) scale(${s}) translate(${-vx} ${-vy})" d="${o.d}" fill="${fill}"/>`,
  };
};
let tiles = '';
for (let gx = 0; gx < 5; gx++)
  for (let gy = 0; gy < 5; gy++) {
    const cx = 760 + gx * 126,
      cy = 63 + gy * 126,
      on = (gx * 3 + gy * 5) % 4;
    tiles += `<polygon points="${star(cx, cy, 63, 46)}" fill="${['#2346A8', '#1C3A8E', '#36B5A8', '#2346A8'][on]}"/><polygon points="${star(cx, cy, 34, 25, 45)}" fill="${['#F6F0E3', '#36B5A8', '#14162B', '#E9A93B'][on]}"/>`;
  }
const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><defs><linearGradient id="g"><stop offset=".5" stop-color="#14162B"/><stop offset=".85" stop-color="#14162B" stop-opacity="0"/></linearGradient></defs>
<rect width="1200" height="630" fill="#14162B"/>${tiles}<rect width="1200" height="630" fill="url(#g)"/>
${word('line1', 72, 236, 82, '#F6F0E3').svg}${word('line2', 74, 350, 38, '#36B5A8').svg}${word('motto', 74, 500, 28, '#E9A93B').svg}</svg>`;
await sharp(Buffer.from(og)).png({ compressionLevel: 9 }).toFile(new URL('public/og.png', root).pathname);
console.log('Brand assets written.');
