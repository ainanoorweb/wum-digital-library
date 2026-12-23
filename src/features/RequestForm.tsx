import { useState } from 'react';
import { Field } from '@/components/ui';
import { useT } from '@/i18n';
import { useSession } from '@/services/auth';
import { sendRequest } from '@/services/community';
import type { RequestKind } from '@/services/db';

/** One tracked request form, used for questions, ILL, articles, purchases, plagiarism checks and orientation. */
export function RequestForm({
  kinds,
  initial,
  askContact,
}: {
  kinds: RequestKind[];
  initial?: RequestKind;
  askContact?: boolean;
}) {
  const { t } = useT();
  const user = useSession((s) => s.user);
  const [kind, setKind] = useState<RequestKind>(initial ?? kinds[0]);
  const [title, setTitle] = useState('');
  const [details, setDetails] = useState('');
  const [contact, setContact] = useState('');
  const [sent, setSent] = useState<string | null>(null);
  if (sent)
    return (
      <div role="status" className="card border-s-4 border-s-turquoise p-6">
        <h3>{t('request.sent')}</h3>
        <p className="mt-2">
          {t('request.number')} <span className="call font-semibold">{sent.toUpperCase()}</span>
        </p>
        <p className="mt-1 text-muted">{t(user ? 'request.track' : 'request.demo')}</p>
        <button
          type="button"
          className="btn btn-ghost mt-4"
          onClick={() => {
            setSent(null);
            setTitle('');
            setDetails('');
          }}
        >
          {t('request.another')}
        </button>
      </div>
    );
  return (
    <form
      className="grid gap-5"
      onSubmit={(e) => {
        e.preventDefault();
        void sendRequest(user?.id ?? null, kind, title, details, contact).then((r) => setSent(r.id));
      }}
    >
      {kinds.length > 1 && (
        <Field label={t('request.kind')} hint={t(`request.${kind}Hint`)}>
          {(p) => (
            <select
              {...p}
              className="field"
              value={kind}
              onChange={(e) => setKind(e.target.value as RequestKind)}
            >
              {kinds.map((k) => (
                <option key={k} value={k}>
                  {t(`request.${k}`)}
                </option>
              ))}
            </select>
          )}
        </Field>
      )}
      <Field
        label={t(
          kind === 'question'
            ? 'request.subject'
            : kind === 'orientation'
              ? 'request.group'
              : 'request.title',
        )}
      >
        {(p) => (
          <input
            {...p}
            required
            maxLength={160}
            dir="auto"
            className="field"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        )}
      </Field>
      <Field label={t('request.details')}>
        {(p) => (
          <textarea
            {...p}
            required
            maxLength={1500}
            dir="auto"
            className="field"
            value={details}
            onChange={(e) => setDetails(e.target.value)}
          />
        )}
      </Field>
      {askContact && !user && (
        <Field label={t('request.email')} hint={t('request.emailHint')}>
          {(p) => (
            <input
              {...p}
              required
              type="email"
              dir="ltr"
              autoComplete="email"
              className="field"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
            />
          )}
        </Field>
      )}
      <button className="btn justify-self-start">{t('request.send')}</button>
    </form>
  );
}
