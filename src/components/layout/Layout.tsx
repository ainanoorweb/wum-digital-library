import { MessageCircle } from 'lucide-react';
import { Suspense, lazy, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useLocation, useNavigationType, useOutlet } from 'react-router-dom';
import { useService } from '@/hooks/useService';
import { useL, useT } from '@/i18n';
import { useMotionOk } from '@/lib/prefs';
import { scrollTo, startSmoothScroll, stopSmoothScroll } from '@/lib/scroll';
import { getAnnouncement } from '@/services/catalogue';
import { Cursor } from '../motion/Cursor';
import { Loader } from '../motion/Loader';
import { PageTransition } from '../motion/PageTransition';
import { Loading } from '../ui';
import { Toaster } from '../ui/toast';
import { AccessPanel } from './AccessPanel';
import { Footer } from './Footer';
import { Header } from './Header';

const CommandPalette = lazy(() => import('./CommandPalette').then((m) => ({ default: m.CommandPalette })));
const RehnumaPanel = lazy(() => import('@/features/RehnumaPanel'));

/** Top of page on a new visit, the old position on Back, and the target when the link has a hash. */
function useScrollMemory() {
  const { key, hash, pathname } = useLocation();
  const back = useNavigationType() === 'POP';
  const spots = useRef(new Map<string, number>());
  const current = useRef(key);
  const first = useRef(true);
  useEffect(() => {
    const save = () => spots.current.set(current.current, scrollY);
    addEventListener('scroll', save, { passive: true });
    return () => removeEventListener('scroll', save);
  }, []);
  const target = useRef({ hash, y: 0 });
  useLayoutEffect(() => {
    target.current = { hash, y: back ? (spots.current.get(key) ?? 0) : 0 };
  }, [key, hash, back]);
  const settle = useCallback(() => {
    current.current = key;
    const { hash: h, y } = target.current;
    let tries = 0;
    const attempt = () => {
      const el = h ? document.getElementById(h.slice(1)) : null;
      if (el) return scrollTo(el.getBoundingClientRect().top + scrollY - 96);
      const room = document.documentElement.scrollHeight - innerHeight;
      if (!h && room >= y) return scrollTo(y);
      if (tries++ < 30) setTimeout(attempt, 60);
    };
    if (!h && !y) scrollTo(0);
    else attempt();
  }, [key]);
  useEffect(() => {
    if (first.current && !hash) {
      first.current = false;
      return;
    }
    first.current = false;
    // Hash changes within a page do not remount it, so they are handled here.
    if (hash) settle();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hash, key]);
  return { settle, pathname };
}

export function Layout() {
  const { t } = useT();
  const l = useL();
  const ok = useMotionOk();
  const outlet = useOutlet();
  const { settle, pathname } = useScrollMemory();
  const [palette, setPalette] = useState(false);
  const [access, setAccess] = useState(false);
  const [chat, setChat] = useState(false);
  const launcher = useRef<HTMLButtonElement>(null);
  const main = useRef<HTMLElement>(null);
  const { data: notice } = useService(getAnnouncement);

  useEffect(() => {
    const id = setTimeout(() => void (ok ? startSmoothScroll() : stopSmoothScroll()), ok ? 1500 : 0);
    return () => clearTimeout(id);
  }, [ok]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPalette((p) => !p);
      }
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, []);
  // After a route change, reading order restarts at the new page.
  const visited = useRef(pathname);
  useEffect(() => {
    if (visited.current === pathname) return;
    visited.current = pathname;
    main.current?.focus({ preventScroll: true });
    if (!ok) settle();
  }, [pathname, ok, settle]);

  return (
    <>
      <a
        href="#main"
        className="btn btn-saffron skip"
        onClick={(e) => {
          e.preventDefault();
          main.current?.focus();
        }}
      >
        {t('header.skip')}
      </a>
      <Loader />
      <Cursor />
      <aside
        aria-label={t('header.notice')}
        className="bg-saffron px-4 py-1.5 text-center text-sm font-semibold text-ink"
      >
        {notice ? l(notice) : t('header.preview')}
      </aside>
      <Header onSearch={() => setPalette(true)} onAccess={() => setAccess(true)} />
      <main id="main" ref={main} tabIndex={-1} className="min-h-[70vh] outline-none">
        <PageTransition id={pathname} onSwap={settle}>
          <Suspense
            fallback={
              <div className="wrap py-20">
                <Loading className="h-[60vh]" />
              </div>
            }
          >
            {outlet}
          </Suspense>
        </PageTransition>
      </main>
      <Footer />
      <Suspense fallback={null}>
        {palette && <CommandPalette open onClose={() => setPalette(false)} />}
        {chat && (
          <RehnumaPanel
            onClose={() => {
              setChat(false);
              setTimeout(() => launcher.current?.focus());
            }}
          />
        )}
      </Suspense>
      <AccessPanel open={access} onClose={() => setAccess(false)} />
      {!chat && (
        <aside aria-label={t('rehnuma.tag')}>
          <button
            ref={launcher}
            type="button"
            onClick={() => setChat(true)}
            className="btn btn-saffron no-print fixed end-4 bottom-4 z-[70] min-h-13 shadow-xl"
          >
            <MessageCircle aria-hidden className="size-5" />
            {t('rehnuma.name')}
          </button>
        </aside>
      )}
      <Toaster />
    </>
  );
}
