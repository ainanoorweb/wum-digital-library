import { useState } from 'react';
import type { Book } from '@/data/types';
import { useT } from '@/i18n';
import { cite, type CitationStyle } from '@/lib/citations';
import { toast } from '@/components/ui/toast';
import { CitationText, plain } from './RehnumaPanel';

export function CiteBox({ book }: { book: Book }) {
  const { t } = useT();
  const [style, setStyle] = useState<CitationStyle>('apa');
  const text = cite(book, style);
  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {(['apa', 'mla', 'chicago'] as const).map((s) => (
          <button
            key={s}
            type="button"
            className="chip"
            aria-pressed={s === style}
            onClick={() => setStyle(s)}
          >
            {t(`cite.${s}`)}
          </button>
        ))}
      </div>
      <p lang="en" dir="ltr" className="card mt-3 p-4">
        <CitationText text={text} />
      </p>
      <button
        type="button"
        className="btn btn-ghost btn-sm mt-3"
        onClick={() => void navigator.clipboard.writeText(plain(text)).then(() => toast(t('common.copied')))}
      >
        {t('common.copy')}
      </button>
    </div>
  );
}
