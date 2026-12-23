import { useState } from 'react';
import { PageHead } from '@/components/layout/PageHead';
import { Loading, SampleNote } from '@/components/ui';
import { toast } from '@/components/ui/toast';
import { useService } from '@/hooks/useService';
import { useL, useLang, useT } from '@/i18n';
import { eventDate } from '@/lib/events';
import { formatDate } from '@/lib/time';
import { getEvents } from '@/services/catalogue';
import { getRsvps, toggleRsvp } from '@/services/community';

const kinds = ['', 'workshop', 'talk', 'circle', 'orientation', 'exhibition'];
export default function Events() {
  const { t } = useT();
  const l = useL();
  const lang = useLang();
  const { data } = useService(getEvents);
  const { data: mine } = useService(getRsvps);
  const [kind, setKind] = useState('');
  const rows = data?.filter((e) => !kind || e.type === kind);
  return (
    <>
      <PageHead page="events" />
      <div className="wrap">
        <div role="group" aria-label={t('events.kind')} className="flex flex-wrap gap-2">
          {kinds.map((k) => (
            <button
              key={k}
              type="button"
              className="chip"
              aria-pressed={kind === k}
              onClick={() => setKind(k)}
            >
              {t(k ? `events.${k}` : 'common.all')}
            </button>
          ))}
        </div>
        {!data && <Loading className="mt-8 h-96" />}
        <ol className="mt-8">
          {rows?.map((e) => {
            const d = eventDate(e);
            const going = mine?.includes(e.id);
            return (
              <li
                key={e.id}
                className="grid gap-x-10 gap-y-3 border-t py-7 md:grid-cols-[9rem_1fr_auto] md:items-center"
              >
                <p className="call leading-none">
                  <span className="block text-6xl text-link">{formatDate(d, 'en', { day: '2-digit' })}</span>
                  <span className="mt-1 block">
                    {formatDate(d, lang, { weekday: 'long', month: 'short' })}
                  </span>
                </p>
                <div>
                  <h2 className="text-3xl!">{l(e.title)}</h2>
                  <p className="prose-w mt-1">{l(e.description)}</p>
                  <p className="mt-2 text-sm text-muted">
                    {t(`events.${e.type}`)}, <span className="call">{e.time}</span>, {t(`campus.${e.campus}`)}
                    , {t('events.seats', { n: e.seats - (going ? 1 : 0) })}
                  </p>
                </div>
                <button
                  type="button"
                  aria-pressed={going ?? false}
                  className={`btn ${going ? 'btn-ghost' : ''} justify-self-start`}
                  onClick={() =>
                    void toggleRsvp(e.id).then(() => toast(t(going ? 'events.cancelled' : 'events.done')))
                  }
                >
                  {t(going ? 'events.going' : 'events.join')}
                </button>
              </li>
            );
          })}
        </ol>
        <SampleNote>{t('events.sample')}</SampleNote>
      </div>
    </>
  );
}
