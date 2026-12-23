import { ExternalLink } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { PageHead } from '@/components/layout/PageHead';
import { Loading, Status, T } from '@/components/ui';
import { BookCard } from '@/components/ui/BookCard';
import { useService } from '@/hooks/useService';
import { useL, useT } from '@/i18n';
import { getBooks, getResources, getSubjects, getTheses } from '@/services/catalogue';
import { NotFound } from './Info';

export default function Guide() {
  const { dept = '' } = useParams();
  const { t } = useT();
  const l = useL();
  const { data } = useService(async () => {
    const [subjects, books, resources, theses] = await Promise.all([
      getSubjects(),
      getBooks(),
      getResources(),
      getTheses(),
    ]);
    const subject = subjects.find((s) => s.id === dept);
    return {
      subject,
      books: books
        .filter((b) => b.subject === dept)
        .sort((a, b) => b.rating - a.rating)
        .slice(0, 6),
      resources: resources.filter((r) => r.subjects.includes(dept)),
      theses: theses.filter((x) => x.subject === dept),
    };
  }, [dept]);
  if (!data)
    return (
      <div className="wrap py-20">
        <Loading className="h-[60vh]" />
      </div>
    );
  const { subject } = data;
  if (!subject) return <NotFound />;
  const [a, b, c] = subject.keywords;
  const strings = [`"${a}" AND Pakistan`, `(${a} OR ${b}) AND women`, `${c} AND "South Punjab"`];
  return (
    <>
      <PageHead page="guides" title={l(subject.name)} text={t('guide.lead', { subject: l(subject.name) })}>
        <Link to="/research-guides" className="link mt-4 inline-block">
          {t('guide.all')}
        </Link>
      </PageHead>
      <div className="wrap grid gap-14 lg:grid-cols-[1fr_1.7fr]">
        <div className="grid content-start gap-10">
          <section aria-labelledby="g1">
            <h2 id="g1" className="text-3xl!">
              {t('guide.browse')}
            </h2>
            <p className="mt-2">{t('guide.browseText')}</p>
            <p className="call mt-3 text-5xl! text-link">{subject.ddc}</p>
            <Link to={`/visit?call=${subject.ddc}#shelf`} className="link">
              {t('guide.showShelf')}
            </Link>
          </section>
          <section aria-labelledby="g2">
            <h2 id="g2" className="text-3xl!">
              {t('guide.keywords')}
            </h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {subject.keywords.map((k) => (
                <li key={k}>
                  <Link
                    lang="en"
                    className="chip"
                    to={`/search?q=${encodeURIComponent(k)}&subject=${subject.id}`}
                  >
                    {k}
                  </Link>
                </li>
              ))}
            </ul>
            <h3 className="mt-6">{t('guide.strings')}</h3>
            <ul className="mt-2 grid gap-2">
              {strings.map((s) => (
                <li key={s} className="call card p-3">
                  {s}
                </li>
              ))}
            </ul>
          </section>
          <section aria-labelledby="g3">
            <h2 id="g3" className="text-3xl!">
              {t('guide.databases')}
            </h2>
            <ul className="mt-3 divide-y border-y">
              {data.resources.map((r) => (
                <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <a
                    href={r.url}
                    target="_blank"
                    rel="noreferrer"
                    lang="en"
                    className="link inline-flex items-center gap-1.5 font-semibold"
                  >
                    {r.name}
                    <ExternalLink aria-hidden className="size-4" />
                  </a>
                  <Status tone={r.access === 'open' ? 'ok' : 'gold'}>{t(`access.${r.access}`)}</Status>
                </li>
              ))}
            </ul>
          </section>
          <Link to="/contact" className="btn justify-self-start">
            {t('guide.ask')}
          </Link>
        </div>
        <div>
          <section aria-labelledby="g4">
            <h2 id="g4" className="text-3xl!">
              {t('guide.start')}
            </h2>
            <ul className="mt-4 grid gap-5 sm:grid-cols-2">
              {data.books.map((x) => (
                <li key={x.id}>
                  <BookCard book={x} />
                </li>
              ))}
            </ul>
            <Link to={`/search?subject=${subject.id}`} className="link mt-4 inline-block font-semibold">
              {t('guide.more')}
            </Link>
          </section>
          <section aria-labelledby="g5" className="mt-12">
            <h2 id="g5" className="text-3xl!">
              {t('guide.theses')}
            </h2>
            <ul className="mt-3 divide-y border-y">
              {data.theses.map((x) => (
                <li key={x.id} className="py-3">
                  <Link to={`/her-research?item=${x.id}`} className="font-display text-xl hover:underline">
                    <T>{x.title}</T>
                  </Link>
                  <p className="text-sm text-muted">
                    {x.author}, {x.degree}, {x.year}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </>
  );
}
