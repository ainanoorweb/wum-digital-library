import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AccessControls } from '@/components/layout/AccessPanel';
import { Motto } from '@/components/layout/Footer';
import { PageHead } from '@/components/layout/PageHead';
import { InkReveal, SplitText } from '@/components/motion';
import { KashiStar, Modal, SampleNote } from '@/components/ui';
import { toast } from '@/components/ui/toast';
import { RequestForm } from '@/features/RequestForm';
import { useMeta } from '@/hooks/useMeta';
import { useService } from '@/hooks/useService';
import { useL, useT } from '@/i18n';
import { normalise } from '@/lib/text';
import { auth } from '@/services/auth';
import { getFaqs, getStaff } from '@/services/catalogue';
import { eraseMyData } from '@/services/community';

const Prose = ({ ns, items }: { ns: string; items: string[] }) => {
  const { t } = useT();
  return (
    <div className="wrap">
      {items.map((k) => (
        <section key={k} className="grid gap-x-12 gap-y-3 border-t py-8 md:grid-cols-[1fr_2fr]">
          <h2 className="text-3xl!">{t(`${ns}.${k}`)}</h2>
          <p className="prose-w text-lg">{t(`${ns}.${k}Text`)}</p>
        </section>
      ))}
    </div>
  );
};
export function About() {
  const { t } = useT();
  return (
    <>
      <PageHead page="about" />
      <div className="on-ink mb-6">
        <div className="wrap py-14">
          <SplitText
            text={t('about.lede')}
            className="font-display max-w-[24ch] text-[clamp(1.8rem,4vw,3.6rem)] leading-tight"
          />
          <Motto className="mt-10" />
        </div>
      </div>
      <Prose ns="about" items={['library', 'digital', 'brand', 'status']} />
    </>
  );
}
export function Staff() {
  const { t } = useT();
  const l = useL();
  const { data } = useService(getStaff);
  return (
    <>
      <PageHead page="staff" />
      <div className="wrap">
        <ul className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {data?.map((s, i) => (
            <li key={s.id}>
              <svg viewBox="0 0 200 220" className="w-full rounded-md bg-sunken" aria-hidden>
                <path
                  d="M30 220V96Q30 40 100 14Q170 40 170 96V220Z"
                  fill={['var(--cobalt)', 'var(--turquoise)', 'var(--terracotta)', 'var(--rosewood)'][i % 4]}
                />
                <path
                  d="M52 220Q50 158 78 146Q58 60 100 58Q142 60 122 146Q150 158 148 220Z"
                  fill="var(--parchment)"
                />
                <ellipse cx="100" cy="104" rx="21" ry="27" fill="var(--ink)" opacity=".18" />
              </svg>
              <h2 className="mt-4 text-2xl!">{l(s.role)}</h2>
              <p className="font-semibold text-clay">{t('staff.name')}</p>
              <p className="mt-1">{l(s.duties)}</p>
              <p className="text-sm text-muted">{t(`campus.${s.campus}`)}</p>
            </li>
          ))}
        </ul>
        <SampleNote className="mt-12">{t('staff.sample')}</SampleNote>
      </div>
    </>
  );
}
export function FaqPage() {
  const { t } = useT();
  const l = useL();
  const { data } = useService(getFaqs);
  const [q, setQ] = useState('');
  const rows = data?.filter((f) =>
    normalise(`${f.q.en} ${f.q.ur} ${f.a.en} ${f.a.ur} ${f.keywords}`).includes(normalise(q)),
  );
  return (
    <>
      <PageHead page="faq" />
      <div className="wrap max-w-5xl!">
        <label>
          <span className="label">{t('faq.find')}</span>
          <input
            type="search"
            dir="auto"
            className="field"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </label>
        <div className="mt-8 border-b">
          {rows?.map((f) => (
            <details key={f.id} className="group border-t">
              <summary className="flex list-none items-center justify-between gap-5 py-5 [&::-webkit-details-marker]:hidden">
                <h2 className="text-2xl!">{l(f.q)}</h2>
                <span className="shrink-0 transition-transform duration-500 group-open:rotate-45">
                  <KashiStar className="size-7" />
                </span>
              </summary>
              <p className="prose-w pb-6 text-lg">{l(f.a)}</p>
            </details>
          ))}
        </div>
        {rows?.length === 0 && <p className="mt-6">{t('faq.none')}</p>}
        <Link to="/contact" className="btn mt-8">
          {t('faq.ask')}
        </Link>
      </div>
    </>
  );
}
export function Contact() {
  const { t } = useT();
  const [params] = useSearchParams();
  return (
    <>
      <PageHead page="contact" />
      <div className="wrap grid gap-14 lg:grid-cols-[1.5fr_1fr]">
        <section aria-labelledby="ask">
          <h2 id="ask" className="mb-5">
            {t('contact.ask')}
          </h2>
          <RequestForm key={params.toString()} kinds={['question']} askContact />
        </section>
        <aside className="grid content-start gap-8">
          {(['desk', 'katchery', 'mattital'] as const).map((k) => (
            <div key={k} className="border-t pt-4">
              <h3 className="text-2xl!">{k === 'desk' ? t('contact.desk') : t(`campus.${k}`)}</h3>
              <p className="mt-1">{t(k === 'desk' ? 'contact.deskText' : `visit.${k}`)}</p>
            </div>
          ))}
          <SampleNote>{t('contact.sample')}</SampleNote>
        </aside>
      </div>
    </>
  );
}
export function Accessibility() {
  const { t } = useT();
  return (
    <>
      <PageHead page="accessibility" />
      <div className="wrap mb-12">
        <div className="card max-w-3xl p-6 md:p-8">
          <h2 className="mb-6 text-3xl!">{t('access.panel')}</h2>
          <AccessControls />
        </div>
      </div>
      <Prose ns="a11y" items={['keyboard', 'reader', 'motion', 'limits']} />
    </>
  );
}
export function Privacy() {
  const { t } = useT();
  const [ask, setAsk] = useState(false);
  return (
    <>
      <PageHead page="privacy" />
      <Prose ns="privacy" items={['what', 'where', 'reading', 'live']} />
      <div className="wrap">
        <button type="button" className="btn" onClick={() => setAsk(true)}>
          {t('privacy.erase')}
        </button>
      </div>
      <Modal
        open={ask}
        onClose={() => setAsk(false)}
        title={t('privacy.confirm')}
        className="w-[min(94vw,30rem)]"
      >
        <p>{t('privacy.confirmText')}</p>
        <div className="mt-6 flex gap-3">
          <button
            type="button"
            className="btn"
            onClick={() =>
              void eraseMyData()
                .then(() => auth.signOut())
                .then(() => {
                  setAsk(false);
                  toast(t('privacy.erased'));
                })
            }
          >
            {t('privacy.erase')}
          </button>
          <button type="button" className="btn btn-ghost" onClick={() => setAsk(false)}>
            {t('common.cancel')}
          </button>
        </div>
      </Modal>
    </>
  );
}
export function NotFound() {
  const { t } = useT();
  useMeta(t('notFound.title'));
  useEffect(() => {
    // Asks search engines not to keep mistyped addresses.
    const m = document.createElement('meta');
    m.name = 'robots';
    m.content = 'noindex';
    document.head.append(m);
    return () => m.remove();
  }, []);
  return (
    <div className="wrap flex flex-col items-start gap-5 py-24">
      <KashiStar className="size-28" />
      <InkReveal as="h1">{t('notFound.title')}</InkReveal>
      <p className="prose-w text-lg text-muted">{t('notFound.text')}</p>
      <div className="flex flex-wrap gap-3">
        <Link to="/search" className="btn">
          {t('nav.search')}
        </Link>
        <Link to="/" className="btn btn-ghost">
          {t('nav.home')}
        </Link>
      </div>
    </div>
  );
}
