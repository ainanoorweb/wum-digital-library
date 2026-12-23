import { MyShell, useUser } from '@/components/layout/MyShell';
import { Empty, Status, T } from '@/components/ui';
import { RequestForm } from '@/features/RequestForm';
import { useService } from '@/hooks/useService';
import { useLang, useT } from '@/i18n';
import { formatDate } from '@/lib/time';
import { getRequests } from '@/services/community';

export default function Requests() {
  const { t } = useT();
  const lang = useLang();
  const user = useUser();
  const { data } = useService(() => getRequests(user.id), [user.id]);
  const steps = ['received', 'in-progress', 'done'] as const;
  return (
    <MyShell page="requests">
      <div className="grid gap-12 lg:grid-cols-[1fr_1.2fr]">
        <section aria-labelledby="new">
          <h2 id="new" className="mb-5 text-3xl!">
            {t('requests.new')}
          </h2>
          <RequestForm kinds={['purchase', 'ill', 'article', 'plagiarism', 'question']} />
        </section>
        <section aria-labelledby="track">
          <h2 id="track" className="text-3xl!">
            {t('requests.track')}
          </h2>
          {data?.length === 0 && (
            <div className="mt-4">
              <Empty title={t('requests.none')} />
            </div>
          )}
          <ul className="mt-3 divide-y border-y empty:hidden">
            {data?.map((r) => (
              <li key={r.id} className="py-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3>
                    <T>{r.title}</T>
                  </h3>
                  <Status tone={r.status === 'done' ? 'ok' : 'gold'}>{t(`requests.${r.status}`)}</Status>
                </div>
                <p className="text-sm text-muted">
                  {t(`request.${r.kind}`)}, {formatDate(r.createdAt, lang)},{' '}
                  <span className="call">{r.id.toUpperCase()}</span>
                </p>
                <div aria-hidden className="mt-3 flex gap-1.5">
                  {steps.map((s, i) => (
                    <span
                      key={s}
                      className={`h-1.5 grow ${i <= steps.indexOf(r.status) ? 'bg-turquoise' : 'bg-line'}`}
                    />
                  ))}
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </MyShell>
  );
}
