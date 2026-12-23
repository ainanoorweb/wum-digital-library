import { readFileSync, readdirSync } from 'node:fs';
import { expect, it } from 'vitest';
import en from '@/i18n/en.json';
import ur from '@/i18n/ur.json';

type Tree = { [k: string]: string | Tree };
const flat = (o: Tree, p = ''): [string, string][] =>
  Object.entries(o).flatMap(([k, v]) =>
    typeof v === 'string' ? [[p + k, v] as [string, string]] : flat(v, `${p}${k}.`),
  );
const EN = new Map(flat(en));
const UR = new Map(flat(ur));
const vars = (s: string) =>
  [...s.matchAll(/\{\{(\w+)\}\}/g)]
    .map((m) => m[1])
    .sort()
    .join();

it('has the same keys and variables in English and Urdu', () => {
  expect([...UR.keys()].sort()).toEqual([...EN.keys()].sort());
  for (const [k, v] of EN) expect(vars(UR.get(k)!), k).toBe(vars(v));
});
it('has every key that the code names', () => {
  const roots = new Set(Object.keys(en));
  const missing = new Set<string>();
  for (const f of readdirSync('src', { recursive: true, encoding: 'utf8' }).filter((x) => /\.tsx?$/.test(x)))
    for (const [, key] of readFileSync(`src/${f}`, 'utf8').matchAll(/['"`]([a-zA-Z0-9]+(?:\.[\w-]+)+)['"`]/g))
      if (!key.endsWith('.pdf') && roots.has(key.split('.')[0]) && !EN.has(key) && !EN.has(`${key}_other`))
        missing.add(`${f}: ${key}`);
  expect([...missing]).toEqual([]);
});
it('writes Urdu in Urdu script', () => {
  const latin = [...UR].filter(([, v]) => !/[\u0600-\u06FF]/.test(v)).map(([k]) => k);
  expect(latin).toEqual([]);
});
