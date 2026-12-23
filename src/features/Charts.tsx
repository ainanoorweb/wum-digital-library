import { useState, type ReactNode } from 'react';
import { useT } from '@/i18n';

export interface Point {
  label: string;
  full?: string;
  value: number;
}
interface ChartProps {
  title: string;
  note?: string;
  data: Point[];
  format: (n: number) => string;
  columns: [string, string];
}

function Frame({ title, note, data, format, columns, children }: ChartProps & { children: ReactNode }) {
  const { t } = useT();
  const [table, setTable] = useState(false);
  return (
    <figure className="card p-5 md:p-6">
      <figcaption className="mb-6 flex items-start justify-between gap-4">
        <span>
          <span className="font-display block text-2xl">{title}</span>
          {note && <span className="text-sm text-muted">{note}</span>}
        </span>
        <button
          type="button"
          className="btn btn-ghost btn-sm shrink-0"
          aria-pressed={table}
          onClick={() => setTable(!table)}
        >
          {t(table ? 'chart.chart' : 'chart.table')}
          <span className="sr-only">: {title}</span>
        </button>
      </figcaption>
      {table ? (
        <table className="table">
          <thead>
            <tr>
              <th scope="col">{columns[0]}</th>
              <th scope="col" className="text-end!">
                {columns[1]}
              </th>
            </tr>
          </thead>
          <tbody>
            {data.map((d) => (
              <tr key={d.label}>
                <td>{d.full ?? d.label}</td>
                <td className="text-end tabular-nums">{format(d.value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        children
      )}
    </figure>
  );
}
const tip =
  'pointer-events-none absolute z-10 whitespace-nowrap rounded-sm bg-ink px-3 py-1.5 text-sm text-parchment opacity-0 shadow-lg transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100';

/** One series of columns on a zero baseline. */
export function Columns({ max, ticks, ...p }: ChartProps & { max: number; ticks: number[] }) {
  const top = p.data.reduce((m, d, i) => (d.value > p.data[m].value ? i : m), 0);
  return (
    <Frame {...p}>
      <div className="relative ms-11 h-60">
        {ticks.map((n) => (
          <div
            key={n}
            aria-hidden
            className="absolute inset-x-0 border-t border-line"
            style={{ bottom: `${(n / max) * 100}%` }}
          >
            <span className="absolute -start-11 -translate-y-1/2 text-xs text-muted">{p.format(n)}</span>
          </div>
        ))}
        <ul className="absolute inset-0 flex">
          {p.data.map((d, i) => (
            <li
              key={d.label}
              tabIndex={0}
              aria-label={`${d.full ?? d.label}: ${p.format(d.value)}`}
              className="group relative flex h-full flex-1 items-end justify-center px-px focus-visible:outline-offset-0!"
            >
              <span
                className="block w-full max-w-6 rounded-t-[4px] bg-link transition-[height,filter] duration-700 group-hover:brightness-125"
                style={{ height: `${(d.value / max) * 100}%` }}
              />
              {i === top && (
                <span
                  aria-hidden
                  className="absolute text-sm font-semibold"
                  style={{ bottom: `calc(${(d.value / max) * 100}% + .25rem)` }}
                >
                  {p.format(d.value)}
                </span>
              )}
              <span
                aria-hidden
                className={`${tip} ${i > p.data.length / 2 ? 'end-0' : 'start-0'}`}
                style={{ bottom: `calc(${(d.value / max) * 100}% + 1.8rem)` }}
              >
                <strong>{p.format(d.value)}</strong> {d.full ?? d.label}
              </span>
            </li>
          ))}
        </ul>
      </div>
      <div aria-hidden className="ms-11 mt-2 flex text-center text-xs text-muted">
        {p.data.map((d) => (
          <span key={d.label} className="min-w-0 flex-1">
            {d.label}
          </span>
        ))}
      </div>
    </Frame>
  );
}
/** One series of horizontal bars, every bar labelled, so no axis is needed. */
export function Bars(p: ChartProps) {
  const max = Math.max(...p.data.map((d) => d.value));
  return (
    <Frame {...p}>
      <ul className="grid gap-3.5">
        {p.data.map((d) => (
          <li key={d.label} className="grid grid-cols-[8.5rem_1fr] items-center gap-3 text-sm">
            <span>{d.label}</span>
            <span className="flex items-center gap-2">
              <span
                aria-hidden
                className="block h-4 rounded-e-[4px] bg-link"
                style={{ width: `${(d.value / max) * 85}%` }}
              />
              <span className="font-semibold">{p.format(d.value)}</span>
            </span>
          </li>
        ))}
      </ul>
    </Frame>
  );
}
