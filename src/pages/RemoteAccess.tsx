import { Check, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHead } from '@/components/layout/PageHead';
import { Field, SampleNote } from '@/components/ui';
import { library } from '@/config/library';
import { useService } from '@/hooks/useService';
import { useT } from '@/i18n';
import { isIpv4 } from '@/lib/network';
import { getResources } from '@/services/catalogue';
import { detectPlace, placeOf, type Place } from '@/services/network';

export default function RemoteAccess() {
  const { t } = useT();
  const { data } = useService(getResources);
  const [place, setPlace] = useState<Place>('unknown');
  const [ip, setIp] = useState('');
  const [bad, setBad] = useState(false);
  useEffect(() => void detectPlace().then((r) => r.place !== 'unknown' && setPlace(r.place)), []);
  const rows = [...(data ?? [])].sort((a, b) =>
    a.access === b.access ? a.name.localeCompare(b.name) : a.access === 'open' ? -1 : 1,
  );
  const works = rows.filter((r) => place === 'campus' || r.access === 'open').length;
  return (
    <>
      <PageHead page="remote" />
      <div className="wrap grid gap-10 pb-12 lg:grid-cols-[1.1fr_1fr]">
        <section aria-labelledby="where" className="on-ink rounded-md p-6 md:p-9">
          <h2 id="where">{t('remote.where')}</h2>
          <p className="mt-2 text-muted">{t('remote.whereText')}</p>
          <div className="mt-5 flex flex-wrap gap-2">
            {(['campus', 'away'] as const).map((p) => (
              <button
                key={p}
                type="button"
                className="chip"
                aria-pressed={place === p}
                onClick={() => setPlace(p)}
              >
                {t(`remote.${p}`)}
              </button>
            ))}
          </div>
          <p role="status" className="font-display mt-6 min-h-20 text-2xl leading-snug">
            {t(`remote.${place}Result`, { n: works, total: rows.length })}
          </p>
          <form
            className="mt-4 border-t pt-5"
            onSubmit={(e) => {
              e.preventDefault();
              setBad(!isIpv4(ip));
              if (isIpv4(ip)) setPlace(placeOf(ip));
            }}
          >
            <Field
              label={t('remote.ip')}
              hint={t('remote.ipHint', { example: library.campusIpRanges[0].replace('0/24', '25') })}
              error={bad ? t('remote.ipBad') : undefined}
            >
              {(p) => (
                <span className="flex gap-2">
                  <input
                    {...p}
                    className="field call"
                    inputMode="decimal"
                    value={ip}
                    onChange={(e) => setIp(e.target.value)}
                  />
                  <button className="btn shrink-0">{t('remote.check')}</button>
                </span>
              )}
            </Field>
          </form>
        </section>
        <section aria-labelledby="steps">
          <h2 id="steps">{t('remote.steps')}</h2>
          <ol className="mt-5">
            {[1, 2, 3, 4].map((n) => (
              <li key={n} className="grid grid-cols-[3rem_1fr] border-t py-4">
                <span className="call text-2xl! text-link">{n}</span>
                <div>
                  <h3>{t(`remote.s${n}`)}</h3>
                  <p className="mt-1 text-muted">{t(`remote.s${n}Text`)}</p>
                </div>
              </li>
            ))}
          </ol>
          <Link to="/my/requests" className="btn mt-3">
            {t('remote.request')}
          </Link>
        </section>
      </div>
      <section aria-labelledby="tbl" className="wrap">
        <h2 id="tbl">{t('remote.table')}</h2>
        <div className="scroll-x mt-4">
          <table className="table min-w-[34rem]">
            <thead>
              <tr>
                <th scope="col">{t('type.database')}</th>
                <th scope="col">{t('remote.campus')}</th>
                <th scope="col">{t('remote.away')}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <th scope="row" className="text-base! text-text!">
                    <a href={r.url} target="_blank" rel="noreferrer" className="link" lang="en">
                      {r.name}
                    </a>
                  </th>
                  {[true, r.access === 'open'].map((yes, i) => (
                    <td key={i} className={yes ? 'text-ok' : 'text-clay'}>
                      <span className="inline-flex items-center gap-1.5 font-semibold">
                        {yes ? (
                          <Check aria-hidden className="size-4" />
                        ) : (
                          <X aria-hidden className="size-4" />
                        )}
                        {t(yes ? 'remote.works' : 'remote.blocked')}
                      </span>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <SampleNote className="mt-6">{t('remote.sample')}</SampleNote>
      </section>
    </>
  );
}
