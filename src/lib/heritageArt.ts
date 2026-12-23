import type { HeritageItem } from '@/data/types';
import { seeded, starPoints } from './kashi';

/**
 * Draws the ORIGINAL PLACEHOLDER picture for a heritage record as an SVG string. The detail is drawn at 2400 x 3000
 * so that deep zoom has something to find. Replace with IIIF or DZI tiles once the archive is digitised.
 */
export const ART = { w: 2400, h: 3000 };
export function heritageArt(item: Pick<HeritageItem, 'type' | 'seed'>): string {
  const r = seeded(item.seed + 5);
  const pick = <T>(a: T[]) => a[Math.floor(r() * a.length)];
  const body =
    item.type === 'photo'
      ? photo(r, pick)
      : item.type === 'folk'
        ? folk(r, pick)
        : leaf(r, pick, item.type === 'poetry');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${ART.w}" height="${ART.h}" viewBox="0 0 ${ART.w} ${ART.h}">${body}</svg>`;
}
type R = () => number;
type Choose = <T>(a: T[]) => T;
const n = (v: number) => v.toFixed(0);

/** One line of invented pen strokes: sweeping bowls, uprights and dots. It imitates handwriting and spells nothing. */
function penLine(r: R, x0: number, x1: number, y: number, size: number, ink: string) {
  let x = x1,
    d = '',
    dots = '';
  while (x > x0 + size * 1.6) {
    const w = size * (0.9 + r() * 2.1);
    if (r() < 0.3)
      d += `M${n(x)} ${n(y - size * 1.5)}q${n(-size * 0.12)} ${n(size * 0.8)} ${n(-size * 0.05)} ${n(size * 1.5)}`;
    d += `M${n(x)} ${n(y - size * 0.25 * r())}c${n(-w * 0.1)} ${n(size * (0.5 + r() * 0.6))} ${n(-w * 0.8)} ${n(size * (0.6 + r() * 0.5))} ${n(-w)} ${n(-size * 0.2 * r())}`;
    const k = Math.floor(r() * 4);
    for (let i = 0; i < k; i++)
      dots += `<rect x="${n(x - w * 0.5 + i * size * 0.22)}" y="${n(y + (r() < 0.5 ? size * 0.85 : -size * 0.7))}" width="${n(size * 0.14)}" height="${n(size * 0.14)}" transform="rotate(45 ${n(x - w * 0.5 + i * size * 0.22)} ${n(y)})" fill="${ink}"/>`;
    x -= w + size * (0.25 + r() * 0.5);
  }
  return `<path d="${d}" fill="none" stroke="${ink}" stroke-width="${n(size * 0.17)}" stroke-linecap="round"/>${dots}`;
}
function border(inset: number, step: number, colors: string[], r: R) {
  let s = '';
  const cell = (x: number, y: number, i: number) => {
    s += `<polygon points="${starPoints(x, y, step * 0.52)}" fill="${colors[i % colors.length]}"/><polygon points="${starPoints(x, y, step * 0.3, 0.765, 0)}" fill="${colors[(i + 1) % colors.length]}"/><polygon points="${starPoints(x, y, step * 0.12)}" fill="#F6F0E3"/>`;
    for (let k = 0; k < 8; k++)
      s += `<circle cx="${n(x + Math.cos((k * Math.PI) / 4) * step * 0.21)}" cy="${n(y + Math.sin((k * Math.PI) / 4) * step * 0.21)}" r="${1 + r() * 2.5}" fill="#E9A93B"/>`;
  };
  const nx = Math.round((ART.w - 2 * inset) / step),
    ny = Math.round((ART.h - 2 * inset) / step);
  const sx = (ART.w - 2 * inset) / nx,
    sy = (ART.h - 2 * inset) / ny;
  for (let i = 0; i <= nx; i++) {
    cell(inset + i * sx, inset, i);
    cell(inset + i * sx, ART.h - inset, i);
  }
  for (let i = 1; i < ny; i++) {
    cell(inset, inset + i * sy, i);
    cell(ART.w - inset, inset + i * sy, i);
  }
  return s;
}
function paper(r: R, base: string) {
  let s = `<rect width="${ART.w}" height="${ART.h}" fill="${base}"/>`;
  for (let i = 0; i < 130; i++)
    s += `<circle cx="${n(r() * ART.w)}" cy="${n(r() * ART.h)}" r="${n(4 + r() ** 4 * 150)}" fill="#7a4a1c" opacity="${(0.02 + r() * 0.05).toFixed(3)}"/>`;
  return s;
}
function leaf(r: R, pick: Choose, verse: boolean) {
  const night = r() < 0.25;
  const base = night ? '#1b2146' : pick(['#ecdcb8', '#e8d4a8', '#efe2c6']);
  const ink = night ? '#efe2c6' : pick(['#2b1c12', '#1d2440']);
  const cols = pick([
    ['#2346A8', '#36B5A8'],
    ['#A8436A', '#E9A93B'],
    ['#C65A3A', '#2346A8'],
  ]);
  let s = paper(r, base) + border(190, 150, cols, r);
  s += `<rect x="310" y="310" width="1780" height="2380" fill="none" stroke="${cols[0]}" stroke-width="10"/><rect x="335" y="335" width="1730" height="2330" fill="none" stroke="#E9A93B" stroke-width="5"/>`;
  s += `<path d="M420 800V560Q800 380 1200 390Q1600 380 1980 560V800Z" fill="${cols[0]}"/>`;
  for (let i = 0; i < 9; i++)
    s += `<polygon points="${starPoints(560 + i * 160, 650, 74)}" fill="${cols[i % 2]}" stroke="#E9A93B" stroke-width="5"/><polygon points="${starPoints(560 + i * 160, 650, 38, 0.765, 0)}" fill="#F6F0E3"/>`;
  if (verse)
    for (let i = 0; i < 9; i++) {
      const y = 990 + i * 185;
      s +=
        penLine(r, 1260, 1950, y, 58, ink) +
        penLine(r, 430, 1130, y, 58, ink) +
        `<polygon points="${starPoints(1200, y - 10, 30)}" fill="${cols[1]}"/><circle cx="1200" cy="${y - 10}" r="9" fill="#F6F0E3"/>`;
    }
  else {
    for (let i = 0; i < 13; i++) s += penLine(r, 440, 1640, 950 + i * 132, 46, ink);
    for (let i = 0; i < 28; i++) s += penLine(r, 1700, 2010, 930 + i * 60, 17, cols[0]);
  }
  return s;
}
function skyline(r: R, y: number, fill: string) {
  let d = `M0 ${y}`;
  for (let x = 0; x < ART.w;) {
    const w = 60 + r() * 190,
      h = 40 + r() * 210;
    d += `V${n(y - h)}H${n(x + w)}`;
    x += w;
  }
  return `<path d="${d}V${ART.h}H0Z" fill="${fill}"/>`;
}
/** A tiered, domed shrine in the general manner of Multan's tomb architecture; not a portrait of a real building. */
function shrine(cx: number, y: number, s: number, brick: string, r: R) {
  const p = (v: number) => n(v * s);
  let o = `<g transform="translate(${cx} ${y})"><path d="M${p(-360)} 0L${p(-330)} ${p(-420)}H${p(330)}L${p(360)} 0Z" fill="${brick}"/><path d="M${p(-250)} ${p(-420)}V${p(-640)}H${p(250)}V${p(-420)}Z" fill="${brick}" stroke="#14162B" stroke-width="4"/><path d="M${p(-215)} ${p(-640)}C${p(-235)} ${p(-880)} ${p(-60)} ${p(-930)} 0 ${p(-1010)}C${p(60)} ${p(-930)} ${p(235)} ${p(-880)} ${p(215)} ${p(-640)}Z" fill="#F6F0E3"/><path d="M0 ${p(-1010)}v${p(-110)}" stroke="#E9A93B" stroke-width="${p(12)}"/><path d="M${p(-80)} 0V${p(-200)}Q0 ${p(-330)} ${p(80)} ${p(-200)}V0Z" fill="#14162B"/>`;
  for (const [yy, half, c] of [
    [-395, 320, '#2346A8'],
    [-440, 240, '#36B5A8'],
    [-615, 240, '#2346A8'],
  ] as const)
    for (let x = -half; x <= half; x += 26)
      o += `<polygon points="${starPoints(x * s, yy * s, 13 * s)}" fill="${c}"/>`;
  for (let i = 0; i < 260; i++)
    o += `<rect x="${p(-325 + r() * 640)}" y="${p(-370 + r() * 350)}" width="${p(16)}" height="${p(4)}" fill="#14162B" opacity=".18"/>`;
  for (const side of [-1, 1])
    o += `<path d="M${p(side * 360 - 38)} 0V${p(-500)}q${p(38)} ${p(-90)} ${p(76)} 0V0Z" fill="${brick}" stroke="#14162B" stroke-width="3"/><circle cx="${p(side * 360)}" cy="${p(-560)}" r="${p(26)}" fill="#F6F0E3"/>`;
  return o + '</g>';
}
function photo(r: R, pick: Choose) {
  const sky = pick([
    ['#f0c98a', '#c65a3a'],
    ['#d9d0bd', '#8a7a63'],
    ['#a9c9c4', '#3c6a78'],
  ]);
  let s = `<defs><linearGradient id="s" x2="0" y2="1"><stop stop-color="${sky[1]}"/><stop offset=".7" stop-color="${sky[0]}"/></linearGradient></defs><rect width="2400" height="3000" fill="#efe6d2"/><g transform="translate(130 130) scale(.8917 .8333)"><rect width="2400" height="3000" fill="url(#s)"/><circle cx="${n(500 + r() * 1400)}" cy="${n(480 + r() * 300)}" r="150" fill="#F6F0E3" opacity=".85"/>`;
  s +=
    skyline(r, 1750, '#7d4a35') +
    shrine(700 + r() * 1000, 2050, 1.35, '#b5623f', r) +
    skyline(r, 2180, '#4b2e2c');
  for (let i = 0; i < 90; i++)
    s += `<path d="M${n(r() * 2400)} ${n(2190 + r() * 120)}v-34q12 -18 24 0v34Z" fill="#E9A93B" opacity="${(0.4 + r() * 0.6).toFixed(2)}"/>`;
  s += `<rect y="2420" width="2400" height="580" fill="#a97a55"/>`;
  for (let i = 0; i < 46; i++) {
    const x = r() * 2400,
      y = 2500 + r() * 430,
      k = 0.6 + (y - 2500) / 430;
    s += `<g transform="translate(${n(x)} ${n(y)}) scale(${k.toFixed(2)})"><ellipse cx="22" cy="4" rx="44" ry="9" fill="#14162B" opacity=".25"/><path d="M-24 0Q-22 -96 0 -112Q22 -96 24 0Z" fill="${pick(['#2346A8', '#F6F0E3', '#A8436A', '#36B5A8', '#C65A3A', '#14162B'])}"/><circle cy="-120" r="14" fill="#6b4226"/></g>`;
  }
  for (let i = 0; i < 22; i++)
    s += `<path d="M${n(r() * 2400)} ${n(300 + r() * 900)}q18 -20 34 0q18 -20 34 0" fill="none" stroke="#14162B" stroke-width="5"/>`;
  return s + '</g>';
}
function folk(r: R, pick: Choose) {
  const bg = pick(['#C65A3A', '#2346A8', '#A8436A', '#1F7A6F']);
  let s = `<rect width="2400" height="3000" fill="${bg}"/>` + border(150, 175, ['#E9A93B', '#14162B'], r);
  s += `<path d="M420 2560V1150Q420 640 1200 400Q1980 640 1980 1150V2560Z" fill="#F6F0E3"/><circle cx="1200" cy="1020" r="250" fill="#E9A93B"/>`;
  for (let i = 0; i < 32; i++)
    s += `<path d="M1200 720l14 -70l-14 -60l-14 60Z" fill="#C65A3A" transform="rotate(${i * 11.25} 1200 1020)"/>`;
  s += `<polygon points="${starPoints(1200, 1020, 150)}" fill="#C65A3A"/><polygon points="${starPoints(1200, 1020, 70, 0.765, 0)}" fill="#F6F0E3"/>`;
  for (let i = 0; i < 7; i++) {
    const x = 560 + i * 214,
      c = ['#2346A8', '#A8436A', '#36B5A8', '#C65A3A'][i % 4],
      h = 460 + r() * 130;
    s += `<g transform="translate(${x} 2380)"><path d="M-92 0Q-80 ${n(-h * 0.8)} 0 ${n(-h)}Q80 ${n(-h * 0.8)} 92 0Z" fill="${c}"/><circle cy="${n(-h - 12)}" r="46" fill="#8a5a3a"/><path d="M-52 ${n(-h - 6)}Q0 ${n(-h - 110)} 52 ${n(-h - 6)}" fill="none" stroke="${c}" stroke-width="22"/><path d="M-30 ${n(-h - 62)}h60l-10 -50h-40Z" fill="#C65A3A" stroke="#14162B" stroke-width="4"/>`;
    for (let k = 0; k < 16; k++)
      s += `<polygon points="${starPoints(-50 + (k % 4) * 33, -40 - Math.floor(k / 4) * 66, 9)}" fill="#F6F0E3"/>`;
    s += '</g>';
  }
  return (
    s +
    `<path d="M420 2380Q1200 2300 1980 2380V2560H420Z" fill="#14162B"/>` +
    penLine(r, 620, 1780, 2490, 46, '#E9A93B')
  );
}
