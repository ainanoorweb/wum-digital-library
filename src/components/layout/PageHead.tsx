import type { ReactNode } from 'react';
import { useMeta } from '@/hooks/useMeta';
import { useT } from '@/i18n';
import { InkReveal, SplitText } from '../motion';

/** Title block shared by inner pages. `page` is the key under nav.* and meta.* in the locale files. */
export function PageHead({
  page,
  title,
  text,
  children,
}: {
  page: string;
  title?: string;
  text?: string;
  children?: ReactNode;
}) {
  const { t } = useT();
  const heading = title ?? t(`head.${page}`);
  const lead = text ?? t(`meta.${page}`);
  useMeta(title ?? t(`nav.${page}`), lead);
  return (
    <div className="wrap grid gap-x-12 gap-y-5 pt-12 pb-10 md:pt-20 md:pb-14 lg:grid-cols-[1.5fr_1fr] lg:items-end">
      <InkReveal as="h1" className="max-w-[14ch]">
        {heading}
      </InkReveal>
      <div>
        <SplitText text={lead} className="max-w-[48ch] text-lg text-muted" />
        {children}
      </div>
    </div>
  );
}
