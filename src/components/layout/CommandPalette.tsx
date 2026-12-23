import { CornerDownLeft, Search } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { allRoutes } from '@/config/nav';
import { useT } from '@/i18n';
import { setPrefs, usePrefs } from '@/lib/prefs';
import { normalise } from '@/lib/text';
import { search, type SearchResult } from '@/services/search';
import { useSession } from '@/services/auth';
import { Modal, T } from '../ui';

interface Command {
  id: string;
  label: string;
  hint: string;
  run: () => void;
}
export function resultLink(r: SearchResult): string {
  return r.type === 'thesis'
    ? `/her-research?item=${r.id}`
    : r.type === 'database'
      ? `/e-resources?q=${encodeURIComponent(r.title)}`
      : r.type === 'paper'
        ? `/my/papers?dept=${r.subjects[0]}`
        : `/book/${r.id}`;
}
export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useT();
  const go = useNavigate();
  const user = useSession((s) => s.user);
  const { lang, theme, lite } = usePrefs();
  const [q, setQ] = useState('');
  const [found, setFound] = useState<SearchResult[]>([]);
  const [at, setAt] = useState(0);
  useEffect(() => {
    if (open) setQ('');
  }, [open]);
  useEffect(() => {
    let live = true;
    setAt(0);
    if (q.trim().length < 2) return setFound([]);
    const id = setTimeout(() => void search(q).then((r) => live && setFound(r.slice(0, 6))), 120);
    return () => {
      live = false;
      clearTimeout(id);
    };
  }, [q]);
  const commands = useMemo<Command[]>(() => {
    const n = normalise(q);
    const pages = allRoutes
      .filter(([k]) => k !== 'admin' || user?.role === 'librarian')
      .map(([k, to]) => ({ id: k, label: t(`nav.${k}`), hint: t('palette.page'), run: () => go(to) }));
    const actions = [
      {
        id: 'a-lang',
        label: t('palette.lang'),
        hint: t('palette.action'),
        run: () => setPrefs({ lang: lang === 'en' ? 'ur' : 'en' }),
      },
      {
        id: 'a-theme',
        label: t('palette.theme'),
        hint: t('palette.action'),
        run: () => setPrefs({ theme: theme === 'dark' ? 'light' : 'dark' }),
      },
      {
        id: 'a-lite',
        label: t('palette.lite'),
        hint: t('palette.action'),
        run: () => setPrefs({ lite: !lite }),
      },
    ];
    const matching = [...pages, ...actions].filter((c) => normalise(c.label).includes(n));
    return [
      ...(n
        ? [
            {
              id: 'all',
              label: t('palette.all', { q }),
              hint: t('nav.search'),
              run: () => go(`/search?q=${encodeURIComponent(q)}`),
            },
          ]
        : []),
      ...found.map((r) => ({
        id: `r-${r.key}`,
        label: r.title,
        hint: t(`type.${r.type}`),
        run: () => go(resultLink(r)),
      })),
      ...matching.slice(0, n ? 6 : 30),
    ];
  }, [q, found, t, go, user, lang, theme, lite]);
  const pick = (c?: Command) => {
    if (!c) return;
    onClose();
    c.run();
  };
  const key = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const n = (at + (e.key === 'ArrowDown' ? 1 : -1) + commands.length) % commands.length;
      setAt(n);
      document.getElementById(`cmd-${n}`)?.scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter') {
      e.preventDefault();
      pick(commands[at]);
    }
  };
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={t('palette.title')}
      hideTitle
      className="mt-[10vh]! w-[min(94vw,40rem)]"
    >
      <div className="flex items-center gap-3 border-b pb-3">
        <Search aria-hidden className="shrink-0 text-muted" />
        {/* The palette is opened to type in, so focus belongs in the field. */}
        <input
          // eslint-disable-next-line jsx-a11y/no-autofocus
          autoFocus
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={key}
          role="combobox"
          aria-expanded
          aria-controls="cmd-list"
          aria-activedescendant={commands.length ? `cmd-${at}` : undefined}
          aria-label={t('palette.title')}
          placeholder={t('palette.hint')}
          className="w-full bg-transparent py-2 text-lg outline-none placeholder:text-muted"
        />
      </div>
      <ul
        id="cmd-list"
        role="listbox"
        aria-label={t('palette.title')}
        className="mt-3 h-[min(50vh,24rem)] overflow-y-auto"
      >
        {commands.map((c, i) => (
          // Keyboard selection happens on the combobox above, following the ARIA listbox pattern.
          // eslint-disable-next-line jsx-a11y/click-events-have-key-events
          <li
            key={c.id}
            id={`cmd-${i}`}
            role="option"
            aria-selected={i === at}
            onPointerMove={() => setAt(i)}
            onClick={() => pick(c)}
            className={`flex cursor-pointer items-center gap-3 rounded-md px-3 py-2 ${i === at ? 'bg-sunken' : ''}`}
          >
            <span className="min-w-0 truncate font-semibold">
              <T>{c.label}</T>
            </span>
            <span className="ms-auto shrink-0 text-sm text-muted">{c.hint}</span>
            <CornerDownLeft aria-hidden className={`size-4 shrink-0 ${i === at ? '' : 'invisible'}`} />
          </li>
        ))}
      </ul>
    </Modal>
  );
}
