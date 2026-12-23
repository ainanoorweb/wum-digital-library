import { Link } from 'react-router-dom';
import { menu } from '@/config/nav';
import { useT } from '@/i18n';
import { TileDivider } from '../motion';
import { Glyph } from '../ui';

export function Motto({ className = '' }: { className?: string }) {
  const { t } = useT();
  return (
    <ul aria-label={t('motto.label')} className={`flex flex-wrap items-start gap-x-8 gap-y-3 ${className}`}>
      {(['ilm', 'tafakkur', 'tadabbur'] as const).map((w, i) => (
        <li key={w}>
          <span className="flex items-baseline gap-2">
            <span className="font-display text-xl">{t(`motto.${w}`)}</span>
            {i < 2 && (
              <span aria-hidden className="ms-6 text-saffron">
                ·
              </span>
            )}
          </span>
          <span className="block text-sm text-muted">{t(`motto.${w}Means`)}</span>
        </li>
      ))}
    </ul>
  );
}
export function Footer() {
  const { t } = useT();
  return (
    <footer className="mt-20">
      <TileDivider />
      <div className="on-ink overflow-hidden">
        <div className="wrap grid gap-10 pt-16 pb-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <p className="font-display text-3xl">{t('brand')}</p>
            <p className="mt-1 text-muted">{t('university')}</p>
            <img
              src={`${import.meta.env.BASE_URL}brand/wum-logo.svg`}
              alt={t('footer.logo')}
              width="96"
              height="96"
              loading="lazy"
              className="mt-6"
            />
            <p className="mt-6 max-w-[38ch] text-sm text-muted">{t('footer.hours')}</p>
          </div>
          {menu.map((g) => (
            <nav key={g.key} aria-label={t(`menu.${g.key}`)}>
              <p className="font-semibold text-gold">{t(`menu.${g.key}`)}</p>
              <ul className="mt-2">
                {g.items.map(([key, to]) => (
                  <li key={key}>
                    <Link to={to} className="inline-block py-1 hover:underline">
                      {t(`nav.${key}`)}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="wrap border-t pt-10">
          <Motto />
          <div aria-hidden dir="rtl" className="mt-8 flex items-end justify-between gap-[4vw] text-cobalt">
            <Glyph word="ilm" className="h-[17vw] max-h-72" />
            <Glyph word="tafakkur" className="h-[17vw] max-h-72" />
            <Glyph word="tadabbur" className="h-[17vw] max-h-72" />
          </div>
        </div>
        <p className="wrap py-8 text-sm text-muted">{t('footer.preview')}</p>
      </div>
    </footer>
  );
}
