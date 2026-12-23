import { Home, Minus, Plus } from 'lucide-react';
import OpenSeadragon from 'openseadragon';
import { useEffect, useRef } from 'react';
import type { HeritageItem } from '@/data/types';
import { useT } from '@/i18n';
import { heritageArt } from '@/lib/heritageArt';
import { motionOk } from '@/lib/prefs';

/** Deep-zoom viewer. Real scans can be passed to OpenSeadragon as IIIF or DZI tile sources instead of one image. */
export default function ZoomViewer({ item, label }: { item: HeritageItem; label: string }) {
  const { t } = useT();
  const host = useRef<HTMLDivElement>(null);
  const viewer = useRef<OpenSeadragon.Viewer | null>(null);
  useEffect(() => {
    const url = URL.createObjectURL(new Blob([heritageArt(item)], { type: 'image/svg+xml' }));
    const v = OpenSeadragon({
      element: host.current!,
      tileSources: { type: 'image', url, buildPyramid: true } as unknown as OpenSeadragon.TileSourceOptions,
      drawer: 'canvas',
      showNavigationControl: false,
      showNavigator: true,
      navigatorPosition: 'BOTTOM_RIGHT',
      navigatorSizeRatio: 0.18,
      maxZoomPixelRatio: 3,
      visibilityRatio: 0.6,
      animationTime: motionOk() ? 0.9 : 0,
      gestureSettingsMouse: { clickToZoom: false, dblClickToZoom: true },
    } as OpenSeadragon.Options);
    viewer.current = v;
    return () => {
      v.destroy();
      viewer.current = null;
      URL.revokeObjectURL(url);
    };
  }, [item]);
  const zoom = (by: number) => {
    viewer.current?.viewport.zoomBy(by);
    viewer.current?.viewport.applyConstraints();
  };
  return (
    <div className="relative" dir="ltr">
      <div ref={host} role="img" aria-label={label} className="h-[62vh] rounded-md bg-ink" />
      <div className="absolute start-3 top-3 grid gap-1 rounded-md bg-ink p-1 text-parchment">
        <button type="button" className="icon-btn" onClick={() => zoom(1.6)} aria-label={t('heritage.in')}>
          <Plus aria-hidden />
        </button>
        <button
          type="button"
          className="icon-btn"
          onClick={() => zoom(1 / 1.6)}
          aria-label={t('heritage.out')}
        >
          <Minus aria-hidden />
        </button>
        <button
          type="button"
          className="icon-btn"
          onClick={() => viewer.current?.viewport.goHome()}
          aria-label={t('heritage.reset')}
        >
          <Home aria-hidden />
        </button>
      </div>
    </div>
  );
}
