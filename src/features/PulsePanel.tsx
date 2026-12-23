import { useEffect, useState } from 'react';
import { useT } from '@/i18n';
import { getPulse, type Pulse } from '@/services/pulse';
import { Status } from '@/components/ui';

/** Re-reads the pulse every 30 seconds while the page is visible. */
export function usePulse() {
  const [pulse, setPulse] = useState<Pulse>();
  useEffect(() => {
    let live = true;
    const read = () => void (!document.hidden && getPulse().then((p) => live && setPulse(p)));
    read();
    const id = setInterval(read, 30_000);
    document.addEventListener('visibilitychange', read);
    return () => {
      live = false;
      clearInterval(id);
      document.removeEventListener('visibilitychange', read);
    };
  }, []);
  return pulse;
}
export function useDuration() {
  const { t } = useT();
  return (m: number) => (m >= 60 ? t('time.hm', { h: Math.floor(m / 60), m: m % 60 }) : t('time.m', { m }));
}
export function OpenStatus({ pulse }: { pulse: Pulse }) {
  const { t } = useT();
  const time = useDuration();
  const dot = { open: 'bg-turquoise', break: 'bg-saffron', closed: 'bg-terracotta' }[pulse.state];
  return (
    <p className="flex items-center gap-3">
      <span className={`size-3 shrink-0 rotate-45 ${dot}`} aria-hidden />
      <span>
        <strong>{t(`pulse.${pulse.state}`)}</strong>{' '}
        <span className="text-muted">
          {pulse.changesIn === null
            ? t('pulse.nextDay')
            : t(`pulse.${pulse.state}Until`, { time: time(pulse.changesIn) })}
        </span>
      </span>
    </p>
  );
}
/** Seat occupancy per floor. Each mark is one table of four seats. */
export function PulsePanel() {
  const { t } = useT();
  const pulse = usePulse();
  return (
    <section aria-labelledby="pulse-h" className="card min-h-[27rem] p-5 md:p-7">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="pulse-h" className="text-3xl!">
          {t('pulse.title')}
        </h2>
        <span className="text-sm text-muted">{t('pulse.simulated')}</span>
      </div>
      {pulse && (
        <>
          <div className="mt-3" aria-live="polite">
            <OpenStatus pulse={pulse} />
          </div>
          <ul className="mt-5 grid gap-x-10 gap-y-5 sm:grid-cols-2">
            {pulse.floors.map((f) => {
              const tables = Math.round(f.seats / 4);
              const full = Math.round(f.taken / 4);
              return (
                <li key={f.id}>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold">{t(`campus.${f.campus}`)}</p>
                      <p className="text-sm text-muted">{t(`floor.${f.level}`)}</p>
                    </div>
                    {pulse.state !== 'closed' && (
                      <Status tone={f.mood === 'busy' ? 'clay' : f.mood === 'steady' ? 'gold' : 'ok'}>
                        {t(`pulse.${f.mood}`)}
                      </Status>
                    )}
                  </div>
                  <div aria-hidden className="mt-2 flex flex-wrap gap-1">
                    {Array.from({ length: tables }, (_, i) => (
                      <span
                        key={i}
                        className={`size-4.5 rotate-45 scale-75 border ${i < full ? 'border-link bg-link' : 'border-(--line-strong)'}`}
                      />
                    ))}
                  </div>
                  <p className="mt-1 text-sm">
                    {t('pulse.free', { free: f.seats - f.taken, seats: f.seats })}
                  </p>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </section>
  );
}
