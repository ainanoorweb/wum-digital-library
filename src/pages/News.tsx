import { PageHead } from '@/components/layout/PageHead';
import { Loading, SampleNote } from '@/components/ui';
import { useService } from '@/hooks/useService';
import { useL, useLang, useT } from '@/i18n';
import { tileField } from '@/lib/kashi';
import { addDays, formatDate } from '@/lib/time';
import { getNews } from '@/services/catalogue';

export default function News() {
  const { t } = useT();
  const l = useL();
  const lang = useLang();
  const { data } = useService(getNews);
  const [lead, ...rest] = data ?? [];
  const date = (n: number) => formatDate(addDays(new Date(), -n), lang);
  return (
    <>
      <PageHead page="news" />
      <div className="wrap">
        {!data && <Loading className="h-96" />}
        {lead && (
          <article className="relative isolate overflow-hidden rounded-md bg-cobalt p-7 text-white md:p-14">
            <div
              aria-hidden
              className="absolute inset-0 -z-10"
              style={{ backgroundImage: tileField('#36B5A8', 0.32), backgroundSize: '160px' }}
            />
            <p className="call">{date(lead.daysAgo)}</p>
            <h2 className="mt-3 max-w-[20ch] text-[clamp(2rem,4.6vw,4.2rem)]!">{l(lead.title)}</h2>
            <p className="mt-4 max-w-[58ch] text-lg">{l(lead.body)}</p>
          </article>
        )}
        <ul className="mt-10 grid gap-x-14 md:grid-cols-2">
          {rest.map((n) => (
            <li key={n.id} className="border-t py-6">
              <article>
                <p className="call text-muted">{date(n.daysAgo)}</p>
                <h2 className="mt-1 text-2xl!">{l(n.title)}</h2>
                <p className="mt-2 text-muted">{l(n.body)}</p>
              </article>
            </li>
          ))}
        </ul>
        <SampleNote>{t('common.sample')}</SampleNote>
      </div>
    </>
  );
}
