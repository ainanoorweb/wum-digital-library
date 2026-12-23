import { Link } from 'react-router-dom';
import { PageHead } from '@/components/layout/PageHead';
import { Loading } from '@/components/ui';
import { useService } from '@/hooks/useService';
import { useL, useT } from '@/i18n';
import { starPoints } from '@/lib/kashi';
import { getBooks, getSubjects } from '@/services/catalogue';

export default function Guides() {
  const { t } = useT();
  const l = useL();
  const { data } = useService(getSubjects);
  const { data: books } = useService(getBooks);
  return (
    <>
      <PageHead page="guides" />
      <div className="wrap">
        {!data && <Loading className="h-96" />}
        <ul className="grid gap-px overflow-hidden rounded-md border bg-line sm:grid-cols-2 lg:grid-cols-3">
          {data?.map((s) => (
            <li key={s.id} className="bg-bg">
              <Link
                to={`/research-guides/${s.id}`}
                className="group flex h-full items-center gap-5 p-6 transition-colors hover:bg-surface"
              >
                <svg
                  viewBox="0 0 60 60"
                  className="size-16 shrink-0 transition-transform duration-700 ease-(--ease) group-hover:rotate-45"
                  aria-hidden
                >
                  <polygon points={starPoints(30, 30, 29)} fill={s.color} />
                  <polygon points={starPoints(30, 30, 15, 0.765, 0)} fill="var(--bg)" />
                </svg>
                <span>
                  <span className="font-display wonk block text-2xl leading-tight">{l(s.name)}</span>
                  <span className="call text-muted">{s.ddc}</span>
                  <span className="block text-sm text-muted">
                    {t('guides.count', { n: books?.filter((b) => b.subject === s.id).length ?? 0 })}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
