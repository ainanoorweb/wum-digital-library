import { Link } from 'react-router-dom';
import { PageHead } from '@/components/layout/PageHead';
import { InkReveal } from '@/components/motion';
import { SampleNote } from '@/components/ui';
import { library } from '@/config/library';
import { RequestForm } from '@/features/RequestForm';
import { useT } from '@/i18n';

const services = [
  ['borrowing', '/my'],
  ['membership', '/contact'],
  ['booking', '/my/bookings'],
  ['ill', '/my/requests'],
  ['plagiarism', '/my/thesis'],
  ['workshops', '/events'],
] as const;
export default function Services() {
  const { t } = useT();
  const limits = library.borrowLimit;
  return (
    <>
      <PageHead page="services" />
      <div className="wrap">
        <ol>
          {services.map(([k, to]) => (
            <li
              key={k}
              className="grid gap-x-10 gap-y-3 border-t py-7 md:grid-cols-[1fr_1.6fr_auto] md:items-baseline"
            >
              <h2 className="text-3xl!">{t(`services.${k}`)}</h2>
              <p>{t(`services.${k}Text`)}</p>
              <Link to={to} className="link font-semibold">
                {t(`services.${k}Cta`)}
              </Link>
            </li>
          ))}
        </ol>
      </div>
      <section aria-labelledby="lim" className="wrap pt-12">
        <InkReveal id="lim">{t('services.limits')}</InkReveal>
        <div className="scroll-x mt-5">
          <table className="table min-w-[32rem]">
            <thead>
              <tr>
                <th scope="col">{t('services.who')}</th>
                <th scope="col">{t('services.books')}</th>
                <th scope="col">{t('services.days')}</th>
                <th scope="col">{t('services.renewals')}</th>
              </tr>
            </thead>
            <tbody>
              {(
                [
                  ['bs', limits.BS],
                  ['mphil', limits.MPhil],
                  ['faculty', limits.Faculty],
                ] as const
              ).map(([k, n]) => (
                <tr key={k}>
                  <th scope="row" className="text-base! text-text!">
                    {t(`services.${k}`)}
                  </th>
                  <td className="call">{n}</td>
                  <td className="call">{library.loanDays}</td>
                  <td className="call">{library.maxRenewals}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <SampleNote className="mt-4">{t('services.sample')}</SampleNote>
      </section>
      <section aria-labelledby="req" className="wrap grid gap-10 pt-16 lg:grid-cols-[1fr_1.4fr]">
        <div>
          <InkReveal id="req">{t('services.request')}</InkReveal>
          <p className="mt-3 max-w-[40ch] text-muted">{t('services.requestText')}</p>
        </div>
        <RequestForm kinds={['orientation', 'plagiarism', 'ill', 'article']} askContact />
      </section>
    </>
  );
}
