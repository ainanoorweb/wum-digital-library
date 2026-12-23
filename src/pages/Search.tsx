import { ExternalLink } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { resultLink } from '@/components/layout/CommandPalette';
import { InkReveal } from '@/components/motion';
import { Empty, Failed, Loading, Status, T } from '@/components/ui';
import { useSubjects } from '@/components/ui/BookCard';
import { SearchBar } from '@/features/SearchBar';
import { useMeta } from '@/hooks/useMeta';
import { useService } from '@/hooks/useService';
import { useL, useT } from '@/i18n';
import { textAttrs } from '@/lib/text';
import { applyFilters, facet, search, type Filters, type SearchResult } from '@/services/search';

const PAGE = 20;
export default function Search() {
  const { t } = useT();
  const l = useL();
  const [params, setParams] = useSearchParams();
  const { name } = useSubjects();
  const q = params.get('q') ?? '';
  const f: Filters = {
    type: params.get('type') ?? '',
    subject: params.get('subject') ?? '',
    language: params.get('language') ?? '',
    available: params.get('available') === '1',
    from: Number(params.get('from')) || 0,
  };
  const sort = params.get('sort') ?? '';
  const [shown, setShown] = useState(PAGE);
  const { data, error } = useService(() => search(q), [q]);
  useMeta(q ? t('search.titleFor', { q }) : t('nav.search'), t('meta.search'));
  const set = (k: string, v: string) => {
    setShown(PAGE);
    setParams(
      (p) => {
        if (v) p.set(k, v);
        else p.delete(k);
        return p;
      },
      { replace: true, preventScrollReset: true },
    );
  };
  const rows = useMemo(() => {
    const r = applyFilters(data ?? [], f);
    if (sort === 'new') return [...r].sort((a, b) => (b.year ?? 0) - (a.year ?? 0));
    if (sort === 'title') return [...r].sort((a, b) => a.title.localeCompare(b.title));
    return r;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, params]);
  const filtered = f.type || f.subject || f.language || f.available || f.from;

  const Facet = ({ k, label }: { k: 'type' | 'subject' | 'language'; label: (v: string) => string }) => {
    const counts = Object.entries(facet(data ?? [], f, k)).sort((a, b) => b[1] - a[1]);
    return (
      <fieldset>
        <legend className="label">{t(`search.${k}`)}</legend>
        <ul className={k === 'subject' ? 'max-h-72 overflow-y-auto' : ''} data-lenis-prevent>
          {counts.map(([v, n]) => (
            <li key={v}>
              <label className="flex cursor-pointer items-center gap-2.5 py-1">
                <input
                  type="checkbox"
                  className="size-4.5 accent-(--link)"
                  checked={f[k] === v}
                  onChange={(e) => set(k, e.target.checked ? v : '')}
                />
                <span>{label(v)}</span>
                <span className="call ms-auto pe-2 text-muted">{n}</span>
              </label>
            </li>
          ))}
        </ul>
      </fieldset>
    );
  };
  const facets = (
    <div className="grid gap-7">
      <Facet k="type" label={(v) => t(`type.${v}`)} />
      <label className="flex items-center gap-2.5 font-semibold">
        <input
          type="checkbox"
          className="size-4.5 accent-(--link)"
          checked={f.available}
          onChange={(e) => set('available', e.target.checked ? '1' : '')}
        />
        {t('search.available')}
      </label>
      <div>
        <label className="label" htmlFor="from">
          {f.from ? t('search.since', { year: f.from }) : t('search.anyYear')}
        </label>
        <input
          id="from"
          type="range"
          min={1995}
          max={2026}
          value={f.from || 1995}
          onChange={(e) => set('from', Number(e.target.value) > 1995 ? e.target.value : '')}
          className="w-full accent-(--link)"
        />
      </div>
      <Facet k="language" label={(v) => t(`language.${v}`)} />
      <Facet k="subject" label={name} />
    </div>
  );
  const open = (r: SearchResult) =>
    r.url ? (
      <a
        href={r.url}
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-1.5 hover:underline"
      >
        <T>{r.title}</T>
        <ExternalLink aria-hidden className="size-4" />
      </a>
    ) : (
      <Link to={resultLink(r)} className="hover:underline">
        <T>{r.title}</T>
      </Link>
    );
  return (
    <>
      <div className="on-ink">
        <div className="wrap py-10 md:py-14">
          <InkReveal as="h1" className="text-[clamp(2.2rem,5vw,4.5rem)]!">
            {t('head.search')}
          </InkReveal>
          <div className="mt-6 max-w-4xl">
            <SearchBar key={q} initial={q} onSearch={(v) => set('q', v)} />
          </div>
        </div>
      </div>
      <div className="wrap grid gap-10 py-10 lg:grid-cols-[17rem_1fr]">
        <aside aria-label={t('search.filters')} className="hidden lg:block">
          {facets}
        </aside>
        <div className="min-w-0">
          <details className="card mb-5 p-4 lg:hidden">
            <summary className="font-semibold">{t('search.filters')}</summary>
            <div className="mt-4">{facets}</div>
          </details>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-3">
            <p role="status" className="font-semibold">
              {data ? t('search.count', { count: rows.length }) : t('common.loading')}
            </p>
            <div className="flex flex-wrap items-center gap-3">
              {!!filtered && (
                <button
                  type="button"
                  className="link"
                  onClick={() => setParams(q ? { q } : {}, { replace: true })}
                >
                  {t('search.clear')}
                </button>
              )}
              <label className="flex items-center gap-2 text-sm">
                {t('search.sort')}
                <select
                  className="field min-h-10! w-auto!"
                  value={sort}
                  onChange={(e) => set('sort', e.target.value)}
                >
                  <option value="">{t('search.best')}</option>
                  <option value="new">{t('search.newest')}</option>
                  <option value="title">{t('search.byTitle')}</option>
                </select>
              </label>
            </div>
          </div>
          {error && <Failed />}
          {!data && !error && <Loading className="mt-6 h-96" />}
          {data && !rows.length && (
            <div className="mt-8">
              <Empty title={t('search.none')}>
                <p>{t('search.noneHint')}</p>
                <Link to="/my/requests" className="btn mt-4">
                  {t('search.request')}
                </Link>
              </Empty>
            </div>
          )}
          <ul className="divide-y">
            {rows.slice(0, shown).map((r) => (
              <li key={r.key} className="grid gap-x-6 gap-y-1 py-5 sm:grid-cols-[7.5rem_1fr]">
                <div className="text-sm text-muted max-sm:flex max-sm:gap-3">
                  <p className="font-semibold text-text">{t(`type.${r.type}`)}</p>
                  {r.callNumber && <p className="call">{r.callNumber}</p>}
                </div>
                <div className="min-w-0">
                  <h2 className="text-[1.3rem]! leading-snug!">{open(r)}</h2>
                  <p className="text-sm text-muted">
                    {r.author && (
                      <>
                        <T>{r.author}</T>,{' '}
                      </>
                    )}
                    {r.year && `${r.year}, `}
                    {r.subjects.slice(0, 3).map(name).join(', ')}
                  </p>
                  <p className="mt-1 line-clamp-2" {...textAttrs(l(r.detail))}>
                    {l(r.detail)}
                  </p>
                  <p className="mt-2">
                    {r.type === 'thesis' ? (
                      <Status tone={r.available ? 'ok' : 'gold'}>
                        {t(r.available ? 'her.full' : 'her.abstractOnly')}
                      </Status>
                    ) : r.type === 'database' ? (
                      <Status tone={r.available ? 'ok' : 'gold'}>
                        {t(r.available ? 'access.open' : 'access.campus')}
                      </Status>
                    ) : r.type === 'book' ? (
                      <Status tone={r.available ? 'ok' : 'clay'}>
                        {t(r.available ? 'book.onShelf' : 'book.allOut')}
                      </Status>
                    ) : null}
                  </p>
                </div>
              </li>
            ))}
          </ul>
          {rows.length > shown && (
            <button
              type="button"
              className="btn btn-ghost mt-4 w-full"
              onClick={() => setShown(shown + PAGE)}
            >
              {t('search.more', { n: Math.min(PAGE, rows.length - shown) })}
            </button>
          )}
        </div>
      </div>
    </>
  );
}
