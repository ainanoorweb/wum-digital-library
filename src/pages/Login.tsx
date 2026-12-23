import { useState } from 'react';
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { InkReveal } from '@/components/motion';
import { Field } from '@/components/ui';
import { useMeta } from '@/hooks/useMeta';
import { useT } from '@/i18n';
import { tileField } from '@/lib/kashi';
import { auth, demoAccounts, useSession } from '@/services/auth';

export default function Login() {
  const { t } = useT();
  const go = useNavigate();
  const [params] = useSearchParams();
  const user = useSession((s) => s.user);
  const [name, setName] = useState<string>(demoAccounts[0].username);
  const [error, setError] = useState(false);
  useMeta(t('nav.login'), t('meta.login'));
  const next = params.get('next');
  // Only paths inside this site are accepted as a destination.
  const target = (role: string) =>
    next && /^\/[a-z][\w/?=&.%+-]*$/i.test(next) ? next : role === 'librarian' ? '/admin' : '/my';
  if (user) return <Navigate to={target(user.role)} replace />;
  const enter = (username: string) =>
    auth
      .signIn(username)
      .then((u) => go(target(u.role), { replace: true }))
      .catch(() => setError(true));
  return (
    <div className="on-ink relative isolate min-h-[80vh]">
      <div
        aria-hidden
        className="absolute inset-0 -z-10"
        style={{ backgroundImage: tileField('#36B5A8', 0.16), backgroundSize: '160px' }}
      />
      <div className="wrap grid gap-12 py-16 lg:grid-cols-2 lg:items-center lg:py-24">
        <div>
          <InkReveal as="h1">{t('login.title')}</InkReveal>
          <p className="mt-5 max-w-[42ch] text-lg text-muted">{t('meta.login')}</p>
        </div>
        <div className="rounded-md border bg-surface p-6 md:p-9">
          <p className="inline-block rounded-sm bg-saffron px-3 py-1 font-bold text-ink">{t('login.demo')}</p>
          <p className="mt-3">{t('login.demoText')}</p>
          <ul className="mt-6 grid gap-3">
            {demoAccounts.map((a) => (
              <li key={a.username}>
                <button
                  type="button"
                  onClick={() => void enter(a.username)}
                  className="flex w-full items-center justify-between gap-4 rounded-md border border-(--line-strong) p-4 text-start transition-colors hover:bg-cobalt"
                >
                  <span>
                    <strong className="block">{t(`role.${a.role}`)}</strong>
                    <span className="text-sm text-muted">{t(`login.${a.role}`)}</span>
                  </span>
                  <span className="call">{a.username}</span>
                </button>
              </li>
            ))}
          </ul>
          <form
            className="mt-7 border-t pt-6"
            onSubmit={(e) => {
              e.preventDefault();
              void enter(name);
            }}
          >
            <Field
              label={t('login.username')}
              error={error ? t('login.unknown') : undefined}
              hint={t('login.noPassword')}
            >
              {(p) => (
                <span className="flex gap-2">
                  <input
                    {...p}
                    dir="ltr"
                    autoComplete="off"
                    className="field"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      setError(false);
                    }}
                  />
                  <button className="btn shrink-0">{t('nav.login')}</button>
                </span>
              )}
            </Field>
          </form>
        </div>
      </div>
    </div>
  );
}
