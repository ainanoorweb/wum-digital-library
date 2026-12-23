/** Points of the eight-pointed kashi star. `inner` is the ratio of the inner to the outer radius. */
export function starPoints(cx: number, cy: number, r: number, inner = 0.765, rot = 22.5): string {
  return Array.from({ length: 16 }, (_, i) => {
    const a = ((i * 22.5 + rot) * Math.PI) / 180;
    const d = i % 2 ? r * inner : r;
    return `${(cx + d * Math.cos(a)).toFixed(2)},${(cy + d * Math.sin(a)).toFixed(2)}`;
  }).join(' ');
}
/** Small deterministic random source, so generated art is the same on every visit. */
export function seeded(seed: number) {
  let s = (seed * 2654435761) >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
export const hash = (s: string) => [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 7);
export const svgUrl = (svg: string) => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
/** Seamless star-and-cross tile field, as a CSS background. */
export const tileField = (line: string, opacity = 1) =>
  svgUrl(
    `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160"><g fill="none" stroke="${line}" stroke-opacity="${opacity}" stroke-width="1.2">${[
      [40, 40],
      [120, 40],
      [40, 120],
      [120, 120],
    ]
      .map(
        ([x, y]) =>
          `<polygon points="${starPoints(x, y, 43.3)}"/><polygon points="${starPoints(x, y, 23, 0.765, 0)}"/>`,
      )
      .join('')}</g></svg>`,
  );
