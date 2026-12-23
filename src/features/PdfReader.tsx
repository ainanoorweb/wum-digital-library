import { useEffect, useRef, useState } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import 'react-pdf/dist/Page/TextLayer.css';
import worker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { Failed, Loading } from '@/components/ui';
import { useT } from '@/i18n';

pdfjs.GlobalWorkerOptions.workerSrc = worker;
export default function PdfReader({ file, title }: { file: string; title: string }) {
  const { t } = useT();
  const [pages, setPages] = useState(0);
  const [page, setPage] = useState(1);
  const [zoom, setZoom] = useState(1);
  const [width, setWidth] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setWidth(e.contentRect.width));
    if (box.current) ro.observe(box.current);
    return () => ro.disconnect();
  }, []);
  return (
    <div>
      <div
        role="toolbar"
        aria-label={t('reader.tools')}
        className="sticky top-[4.6rem] z-10 flex flex-wrap items-center gap-2 border-b bg-bg py-3"
      >
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          disabled={page <= 1}
          onClick={() => setPage(page - 1)}
        >
          {t('common.previous')}
        </button>
        <span role="status" className="px-2">
          {t('reader.page', { page, pages })}
        </span>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          disabled={page >= pages}
          onClick={() => setPage(page + 1)}
        >
          {t('common.next')}
        </button>
        <span className="ms-auto flex gap-2">
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            disabled={zoom <= 0.6}
            onClick={() => setZoom(zoom - 0.2)}
            aria-label={t('heritage.out')}
          >
            -
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            disabled={zoom >= 2.4}
            onClick={() => setZoom(zoom + 0.2)}
            aria-label={t('heritage.in')}
          >
            +
          </button>
          <a className="btn btn-sm" href={file} download>
            {t('reader.download')}
          </a>
        </span>
      </div>
      <div ref={box} className="scroll-x mt-6 min-h-[70vh]" dir="ltr">
        <Document
          file={file}
          onLoadSuccess={(d) => setPages(d.numPages)}
          loading={<Loading className="h-[70vh]" />}
          error={<Failed />}
        >
          {width > 0 && (
            <Page
              pageNumber={page}
              width={Math.min(width, 820) * zoom}
              renderAnnotationLayer={false}
              className="mx-auto w-max border shadow-lg"
              aria-label={`${title}, ${page}`}
            />
          )}
        </Document>
      </div>
    </div>
  );
}
