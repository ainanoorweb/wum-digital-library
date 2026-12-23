import { LogOut } from 'lucide-react';
import type { ReactNode } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { myMenu } from '@/config/nav';
import { useMeta } from '@/hooks/useMeta';
import { useT } from '@/i18n';
import { auth, useSession } from '@/services/auth';
import type { User } from '@/services/db';

/** Private pages sit behind a sign-in gate, so a user is always present here. */
export const useUser = () => useSession((s) => s.user) as User;

export function MyShell({ page, title, children }: { page: string; title?: string; children: ReactNode }) {
  const { t } = useT();
  const user = useSession((s) => s.user);
  const go = useNavigate();
  useMeta(t(`nav.${page}`), t(`meta.${page}`));
  if (!user) return null;
  const items = user.role === 'librarian' ? [...myMenu, ['admin', '/admin'] as const] : myMenu;
  return (
    <>
      <div className="on-ink">
        <div className="wrap pt-10">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-[clamp(2rem,4.6vw,4rem)]!">{title ?? t(`head.${page}`)}</h1>
              <p className="prose-w mt-2 text-muted">{t(`meta.${page}`)}</p>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <span>
                <strong className="block">{user.name}</strong>
                <span className="text-muted">
                  {t(`role.${user.role}`)}, {t('login.demo')}
                </span>
              </span>
              <button
                type="button"
                className="icon-btn"
                aria-label={t('my.signOut')}
                onClick={() => {
                  go('/');
                  void auth.signOut();
                }}
              >
                <LogOut aria-hidden className="flip-rtl" />
              </button>
            </div>
          </div>
          <nav aria-label={t('nav.my')} className="scroll-x mt-6">
            <ul className="flex w-max gap-1">
              {items.map(([k, to]) => (
                <li key={k}>
                  <NavLink
                    end
                    to={to}
                    className="block rounded-t-md px-4 py-3 font-semibold text-muted hover:text-text aria-[current=page]:bg-bg aria-[current=page]:text-text"
                  >
                    <span>{t(`nav.${k}`)}</span>
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
      <div className="wrap py-10">{children}</div>
    </>
  );
}
