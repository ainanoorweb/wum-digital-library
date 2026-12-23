import { Component, Suspense, lazy, useState, type ReactNode } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { InkReveal } from '@/components/motion';
import { StarMap2D } from '@/components/three/StarMap2D';
import { Loading, T } from '@/components/ui';
import { Availability, Cover } from '@/components/ui/BookCard';
import type { Book } from '@/data/types';
import { useMeta } from '@/hooks/useMeta';
import { useService } from '@/hooks/useService';
import { useL, useT } from '@/i18n';
import { useMotionOk } from '@/lib/prefs';
import { getBooks, getSubjects } from '@/services/catalogue';

const Sky3D = lazy(() => import('@/components/three/Sky3D'));
const canWebGL = () => {
  try {
    return !!document.createElement('canvas').getContext('webgl2');
  } catch {
    return false;
  }
};
/** If 3D fails for any reason, the flat map takes over. */
class Fallback extends Component<{ to: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError = () => ({ failed: true });
  render = () => (this.state.failed ? this.props.to : this.props.children);
}
export default function Explore() {
  const { t } = useT();
  const l = useL();
  const go = useNavigate();
  const ok = useMotionOk();
  const [params, setParams] = useSearchParams();
  const active = params.get('subject');
  const setActive = (id: string | null) => setParams(id ? { subject: id } : {}, { replace: true });
  const [hover, setHover] = useState<Book | null>(null);
  const [capable] = useState(() => matchMedia('(min-width: 768px)').matches && canWebGL());
  const [flat, setFlat] = useState(false);
  const { data: subjects } = useService(getSubjects);
  const { data: books } = useService(getBooks);
  useMeta(t('nav.explore'), t('meta.explore'));
  const is3d = capable && ok && !flat;
  const shelf = books?.filter((b) => b.subject === active) ?? [];
  const subject = subjects?.find((s) => s.id === active);
  const map = subjects && books && (
    <div className="scroll-x flex h-full items-center pt-52 md:pt-40">
      <div className="mx-auto w-full max-w-[min(86rem,calc((100vh-17rem)*1.8))] min-w-[44rem]">
        <StarMap2D
          subjects={subjects}
          books={books}
          active={active}
          onSubject={setActive}
          hoverCard={setHover}
        />
      </div>
    </div>
  );
  return (
    <div className="on-ink">
      <section
        aria-labelledby="ex-h"
        className="relative min-h-[44rem] overflow-hidden lg:h-[calc(100vh-7rem)]"
      >
        <div className="absolute inset-0">
          {subjects && books ? (
            is3d ? (
              <Fallback to={map}>
                <Suspense fallback={map}>
                  <Sky3D
                    subjects={subjects}
                    books={books}
                    active={active}
                    onSubject={setActive}
                    onHover={setHover}
                    onOpen={(b) => go(`/book/${b.id}`)}
                  />
                </Suspense>
              </Fallback>
            ) : (
              map
            )
          ) : (
            <Loading className="m-10 h-96" />
          )}
        </div>
        <div className="wrap pointer-events-none relative pt-8">
          <InkReveal as="h1" id="ex-h" className="text-[clamp(2.2rem,4.4vw,4.2rem)]!">
            {t('sky.title')}
          </InkReveal>
          <p className="mt-2 max-w-[36ch] text-muted">{t(is3d ? 'sky.how3d' : 'sky.how2d')}</p>
          <div className="pointer-events-auto mt-4 flex flex-wrap gap-2">
            {active && (
              <button
                type="button"
                className="btn btn-saffron btn-sm"
                onClick={() => {
                  setActive(null);
                  setHover(null);
                }}
              >
                {t('sky.back')}
              </button>
            )}
            {capable && ok && (
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setFlat(!flat)}>
                {t(flat ? 'sky.to3d' : 'sky.to2d')}
              </button>
            )}
          </div>
        </div>
        {hover && (
          <div className="pointer-events-none absolute end-[clamp(1rem,4vw,4rem)] bottom-20 hidden w-80 gap-4 rounded-md border bg-surface p-4 md:flex">
            <Cover book={hover} lens={false} className="w-20 shrink-0 self-start" />
            <div>
              <p className="font-display text-lg leading-snug">
                <T>{hover.title}</T>
              </p>
              <p className="text-sm text-muted">
                <T>{hover.author}</T>, {hover.year}
              </p>
              <p className="call mt-1 mb-2">{hover.callNumber}</p>
              <Availability book={hover} />
            </div>
          </div>
        )}
      </section>
      <section aria-labelledby="sub-h" className="wrap border-t py-14">
        <h2 id="sub-h">{subject ? l(subject.name) : t('sky.subjects')}</h2>
        <ul className="mt-5 flex flex-wrap gap-2">
          {subjects?.map((s) => (
            <li key={s.id}>
              <button
                type="button"
                className="chip"
                aria-pressed={s.id === active}
                onClick={() => setActive(s.id === active ? null : s.id)}
              >
                {l(s.name)}
              </button>
            </li>
          ))}
        </ul>
        {active && (
          <ul className="mt-8 grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
            {shelf.map((b) => (
              <li key={b.id} className="border-t py-3">
                <Link to={`/book/${b.id}`} className="font-display text-lg hover:underline">
                  <T>{b.title}</T>
                </Link>
                <p className="call text-muted">{b.callNumber}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
