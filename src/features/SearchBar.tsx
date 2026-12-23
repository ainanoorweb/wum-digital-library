import { Search } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useT } from '@/i18n';
import { Magnetic } from '@/components/motion';

export function SearchBar({ initial = '', onSearch }: { initial?: string; onSearch?: (q: string) => void }) {
  const { t } = useT();
  const go = useNavigate();
  const [q, setQ] = useState(initial);
  return (
    <form
      role="search"
      className="flex w-full items-stretch gap-2 rounded-md bg-parchment p-1.5 text-ink ring-1 ring-ink/40"
      onSubmit={(e) => {
        e.preventDefault();
        if (onSearch) onSearch(q);
        else go(`/search?q=${encodeURIComponent(q)}`);
      }}
    >
      <input
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        dir="auto"
        aria-label={t('search.label')}
        placeholder={t('search.hint')}
        className="min-w-0 grow rounded-sm bg-transparent px-3 text-lg placeholder:text-ink/70"
      />
      <Magnetic>
        <button className="btn h-full bg-cobalt!">
          <Search aria-hidden className="size-5" />
          <span className="max-sm:sr-only">{t('nav.search')}</span>
        </button>
      </Magnetic>
    </form>
  );
}
