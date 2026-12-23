import { ExternalLink } from 'lucide-react';
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { PageHead } from '@/components/layout/PageHead';
import { Empty, Failed, Loading, Status } from '@/components/ui';
import { useSubjects } from '@/components/ui/BookCard';
import { useService } from '@/hooks/useService';
import { useL, useT } from '@/i18n';
import { normalise } from '@/lib/text';
import { getResources } from '@/services/catalogue';

export default function EResources() {
  const { t } = useT();
  const l = useL();
  const [params] = useSearchParams();
  const [q, setQ] = useState(params.get('q') ?? '');
  const [subject, setSubject] = useState(params.get('subject') ?? '');
  const [open, setOpen] = useState(false);
  const { list, name } = useSubjects();
  const { data, error } = useService(getResources);
  const rows = (data ?? [])
    .filter(
      (r) =>
        (!subject || r.subjects.includes(subject)) &&
        (!open || r.access === 'open') &&
        normalise(`${r.name} ${r.description.en} ${r.description.ur}`).includes(normalise(q)),
    )
    .sort((a, b) => a.name.localeCompare(b.name));
  const letters = [...new Set(rows.map((r) => r.name[0].toUpperCase()))];
  return (
    <>
      <PageHead page="eresources">
        <Link to="/remote-access" className="link mt-4 inline-block font-semibold">
          {t('eres.remote')}
        </Link>
      </PageHead>
      <div className="wrap pb-10">
        <div className="grid gap-4 border-y py-5 md:grid-cols-[2fr_1fr_auto] md:items-end">
          <label>
            <span className="label">{t('eres.filter')}</span>
            <input
              type="search"
              className="field"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              dir="auto"
            />
          </label>
          <label>
            <span className="label">{t('search.subject')}</span>
            <select className="field" value={subject} onChange={(e) => setSubject(e.target.value)}>
              <option value="">{t('common.all')}</option>
              {list.map((s) => (
                <option key={s.id} value={s.id}>
                  {l(s.name)}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            className="chip min-h-[2.875rem]!"
            aria-pressed={open}
            onClick={() => setOpen(!open)}
          >
            {t('eres.openOnly')}
          </button>
        </div>
        <nav aria-label={t('eres.az')} className="mt-5 flex flex-wrap gap-1">
          {letters.map((c) => (
            <a
              key={c}
              href={`#az-${c}`}
              onClick={(e) => {
                e.preventDefault();
                document.getElementById(`az-${c}`)?.scrollIntoView();
              }}
              className="call grid size-9 place-items-center rounded-sm border hover:bg-sunken"
            >
              {c}
            </a>
          ))}
        </nav>
        {error && <Failed />}
        {!data && !error && <Loading className="mt-8 h-96" />}
        {data && !rows.length && (
          <div className="mt-8">
            <Empty title={t('eres.none')} />
          </div>
        )}
        {letters.map((c) => (
          <section
            key={c}
            id={`az-${c}`}
            aria-label={c}
            className="grid scroll-mt-24 gap-4 border-b py-6 md:grid-cols-[7rem_1fr]"
          >
            <h2 className="text-6xl! text-link">{c}</h2>
            <ul className="grid gap-8 lg:grid-cols-2">
              {rows
                .filter((r) => r.name[0].toUpperCase() === c)
                .map((r) => (
                  <li key={r.id}>
                    <h3>
                      <a
                        href={r.url}
                        target="_blank"
                        rel="noreferrer"
                        lang="en"
                        className="inline-flex items-center gap-2 hover:underline"
                      >
                        {r.name}
                        <ExternalLink aria-hidden className="size-4" />
                        <span className="sr-only">{t('common.newTab')}</span>
                      </a>
                    </h3>
                    <p className="mt-1">{l(r.description)}</p>
                    <p className="mt-1 text-sm text-muted">{r.subjects.map(name).join(', ')}</p>
                    <p className="mt-2">
                      <Status tone={r.access === 'open' ? 'ok' : 'gold'}>{t(`access.${r.access}`)}</Status>
                    </p>
                  </li>
                ))}
            </ul>
          </section>
        ))}
        <p className="mt-6 text-sm text-muted">{t('eres.note')}</p>
      </div>
    </>
  );
}
