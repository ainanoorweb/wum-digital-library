import { ChevronDown, Menu, Moon, PersonStanding, Search, Sun, UserRound, X } from 'lucide-react';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { menu } from '@/config/nav';
import { useT } from '@/i18n';
import { setPrefs, usePrefs } from '@/lib/prefs';
import { useSession } from '@/services/auth';
import { Glyph, KashiStar } from '../ui';

export function Header({ onSearch, onAccess }: { onSearch: () => void; onAccess: () => void }) {
  const { t } = useT();
  const { theme, lang } = usePrefs();
  const user = useSession((s) => s.user);
  const [open, setOpen] = useState<string | null>(null);
  const [mobile, setMobile] = useState(false);
  const nav = useRef<HTMLElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const { pathname } = useLocation();
  useEffect(() => {
    setOpen(null);
    setMobile(false);
  }, [pathname]);
  useEffect(() => {
    if (!open) return;
    const away = (e: Event) => !nav.current?.contains(e.target as Node) && setOpen(null);
    const esc = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      nav.current?.querySelector<HTMLElement>('[aria-expanded="true"]')?.focus();
      setOpen(null);
    };
    document.addEventListener('pointerdown', away);
    document.addEventListener('focusin', away);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('pointerdown', away);
      document.removeEventListener('focusin', away);
      document.removeEventListener('keydown', esc);
    };
  }, [open]);
  useEffect(() => {
    if (mobile) dialog.current?.showModal();
    else dialog.current?.close();
  }, [mobile]);

  const language = (
    <button
      type="button"
      lang={lang === 'en' ? 'ur' : 'en'}
      onClick={() => setPrefs({ lang: lang === 'en' ? 'ur' : 'en' })}
      aria-label={lang === 'en' ? 'اردو میں دیکھیں' : 'EN, switch to English'}
      className="icon-btn w-12 font-semibold sm:w-14"
    >
      {lang === 'en' ? (
        <Glyph word="urdu" className="h-6 w-auto" />
      ) : (
        <span className="font-[Instrument_Sans_Variable]">EN</span>
      )}
    </button>
  );
  const themeBtn = (
    <button
      type="button"
      className="icon-btn"
      onClick={() => setPrefs({ theme: theme === 'dark' ? 'light' : 'dark' })}
      aria-label={t(theme === 'dark' ? 'header.toLight' : 'header.toDark')}
    >
      {theme === 'dark' ? <Sun aria-hidden /> : <Moon aria-hidden />}
    </button>
  );
  const account = user ? (user.role === 'librarian' ? '/admin' : '/my') : '/login';

  return (
    <header className="sticky top-0 z-50 border-b bg-bg">
      <div className="wrap flex h-[4.5rem] items-center gap-1 sm:gap-2">
        <Link to="/" className="me-auto flex items-center gap-2 sm:gap-3">
          <KashiStar className="size-9 transition-transform duration-700 hover:rotate-90" />
          <span className="font-display text-[1.05rem] font-semibold! leading-none sm:text-xl whitespace-nowrap">
            {t('brand')}
          </span>
        </Link>
        <nav ref={nav} aria-label={t('header.main')} className="hidden lg:flex">
          {menu.map((g) => (
            <div key={g.key}>
              <button
                type="button"
                aria-expanded={open === g.key}
                aria-controls={`menu-${g.key}`}
                onClick={() => setOpen(open === g.key ? null : g.key)}
                className="flex h-11 items-center gap-1 px-3 font-semibold"
              >
                {t(`menu.${g.key}`)}
                <ChevronDown
                  aria-hidden
                  className={`size-4 transition-transform duration-300 ${open === g.key ? 'rotate-180' : ''}`}
                />
              </button>
              <div
                id={`menu-${g.key}`}
                inert={open === g.key ? undefined : ''}
                className={`absolute inset-x-0 top-full border-b bg-bg transition-[clip-path,visibility] duration-500 ease-(--ease) ${open === g.key ? 'visible [clip-path:inset(0_0_0_0)]' : 'invisible [clip-path:inset(0_0_100%_0)]'}`}
              >
                <div className="wrap grid grid-cols-[1fr_3fr] gap-10 py-10">
                  <div>
                    <p className="font-display text-4xl leading-tight">{t(`menu.${g.key}`)}</p>
                    <p className="mt-3 max-w-[26ch] text-muted">{t(`menu.${g.key}Text`)}</p>
                  </div>
                  <ul className="grid grid-cols-3 gap-x-8 gap-y-2">
                    {g.items.map(([key, to], i) => (
                      <li
                        key={key}
                        style={{ transitionDelay: open === g.key ? `${60 + i * 40}ms` : '0ms' }}
                        className={`transition duration-500 ease-(--ease) ${open === g.key ? '' : 'translate-y-4 opacity-0'}`}
                      >
                        <NavLink
                          to={to}
                          className="group block rounded-md border border-transparent p-3 hover:border-line hover:bg-surface aria-[current=page]:bg-sunken"
                        >
                          <span className="font-display wonk text-xl">{t(`nav.${key}`)}</span>
                          <span className="mt-1 block text-sm text-muted">{t(`meta.${key}`)}</span>
                        </NavLink>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ))}
        </nav>
        <button
          type="button"
          onClick={onSearch}
          aria-label={t('header.search')}
          aria-keyshortcuts="Control+K Meta+K"
          className="icon-btn"
        >
          <Search aria-hidden />
        </button>
        <span className="hidden sm:contents">
          {themeBtn}
          <button type="button" className="icon-btn" onClick={onAccess} aria-label={t('header.access')}>
            <PersonStanding aria-hidden />
          </button>
        </span>
        {language}
        <Link to={account} className="btn btn-sm ms-1 hidden md:inline-flex">
          <UserRound aria-hidden className="size-4" />
          {user ? t(user.role === 'librarian' ? 'nav.admin' : 'nav.my') : t('nav.login')}
        </Link>
        <button
          type="button"
          className="icon-btn lg:hidden"
          aria-label={t('header.menu')}
          aria-expanded={mobile}
          onClick={() => setMobile(true)}
        >
          <Menu aria-hidden />
        </button>
      </div>
      <dialog
        ref={dialog}
        aria-label={t('header.menu')}
        onClose={() => setMobile(false)}
        data-lenis-prevent
        className="on-ink m-0 h-dvh w-screen overflow-y-auto p-0"
      >
        {mobile && (
          <div className="wrap flex min-h-full flex-col py-4">
            <div className="flex items-center">
              {themeBtn}
              <button
                type="button"
                className="icon-btn"
                onClick={() => {
                  setMobile(false);
                  onAccess();
                }}
                aria-label={t('header.access')}
              >
                <PersonStanding aria-hidden />
              </button>
              <button
                type="button"
                className="icon-btn ms-auto"
                onClick={() => setMobile(false)}
                aria-label={t('common.close')}
              >
                <X aria-hidden />
              </button>
            </div>
            <nav aria-label={t('header.main')} className="mt-4 grid gap-8 pb-8 sm:grid-cols-3">
              {menu.map((g, gi) => (
                <div key={g.key}>
                  <p className="text-sm font-semibold text-gold">{t(`menu.${g.key}`)}</p>
                  <ul className="mt-1">
                    {g.items.map(([key, to], i) => (
                      <li key={key} className="split seen">
                        <span className="w-full" style={{ '--i': gi * 4 + i * 2 } as CSSProperties}>
                          <NavLink
                            to={to}
                            className="font-display block py-1.5 text-[1.7rem] leading-tight aria-[current=page]:text-ok"
                          >
                            {t(`nav.${key}`)}
                          </NavLink>
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </nav>
            <Link to={account} className="btn btn-saffron mt-auto">
              {user ? t(user.role === 'librarian' ? 'nav.admin' : 'nav.my') : t('nav.login')}
            </Link>
          </div>
        )}
      </dialog>
    </header>
  );
}
