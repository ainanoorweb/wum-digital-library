import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { MyShell } from '@/components/layout/MyShell';
import { Empty, SampleNote } from '@/components/ui';
import { useSubjects } from '@/components/ui/BookCard';
import { useService } from '@/hooks/useService';
import { useT } from '@/i18n';
import { getPastPapers } from '@/services/catalogue';

export default function Papers() {
  const { t } = useT();
  const [params] = useSearchParams();
  const { name } = useSubjects();
  const { data } = useService(getPastPapers);
  const [f, setF] = useState({ dept: params.get('dept') ?? '', semester: '', year: '' });
  const rows = data?.filter(
    (p) =>
      (!f.dept || p.dept === f.dept) &&
      (!f.semester || p.semester === Number(f.semester)) &&
      (!f.year || p.year === Number(f.year)),
  );
  const options = {
    dept: [...new Set(data?.map((p) => p.dept))],
    semester: [...new Set(data?.map((p) => p.semester))].sort((a, b) => a - b),
    year: [...new Set(data?.map((p) => p.year))].sort((a, b) => b - a),
  };
  return (
    <MyShell page="papers">
      <div className="grid gap-4 sm:grid-cols-3">
        {(['dept', 'semester', 'year'] as const).map((k) => (
          <label key={k}>
            <span className="label">{t(`papers.${k}`)}</span>
            <select className="field" value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })}>
              <option value="">{t('common.all')}</option>
              {options[k].map((v) => (
                <option key={v} value={v}>
                  {k === 'dept' ? name(String(v)) : k === 'semester' ? t('papers.sem', { n: v }) : v}
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>
      <p role="status" className="mt-6 font-semibold">
        {t('search.count', { count: rows?.length ?? 0 })}
      </p>
      {rows?.length === 0 && (
        <div className="mt-4">
          <Empty title={t('papers.none')} />
        </div>
      )}
      {!!rows?.length && (
        <div className="scroll-x">
          <table className="table min-w-[46rem]">
            <thead>
              <tr>
                {['course', 'code', 'dept', 'semester', 'year', 'exam'].map((k) => (
                  <th key={k} scope="col">
                    {t(`papers.${k}`)}
                  </th>
                ))}
                <th scope="col">
                  <span className="sr-only">{t('papers.open')}</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((p) => (
                <tr key={p.id}>
                  <th scope="row" className="text-base! text-text!" lang="en">
                    {p.course}
                  </th>
                  <td className="call">{p.code}</td>
                  <td>{name(p.dept)}</td>
                  <td>{t('papers.sem', { n: p.semester })}</td>
                  <td className="call">{p.year}</td>
                  <td>{t(`papers.${p.exam}`)}</td>
                  <td>
                    <Link to={`/my/reader/${p.id}`} className="link font-semibold">
                      {t('papers.open')}
                      <span className="sr-only">
                        : {p.code} {p.year}
                      </span>
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <SampleNote className="mt-6">{t('papers.sample')}</SampleNote>
    </MyShell>
  );
}
