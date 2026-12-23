import { Suspense, lazy } from 'react';
import { TileDivider, WhenNear } from '@/components/motion';
import { Loading } from '@/components/ui';
import { Hero } from '@/features/home/Hero';
import { PulsePanel } from '@/features/PulsePanel';
import { useMeta } from '@/hooks/useMeta';
import { useT } from '@/i18n';

const DayInLibrary = lazy(() =>
  import('@/features/home/DayInLibrary').then((m) => ({ default: m.DayInLibrary })),
);
const Gallery = lazy(() => import('@/features/home/Gallery').then((m) => ({ default: m.Gallery })));
const Anthem = lazy(() => import('@/features/home/Anthem').then((m) => ({ default: m.Anthem })));
const sections = () => import('@/features/home/Sections');
const QuickLinks = lazy(() => sections().then((m) => ({ default: m.QuickLinks })));
const SkyTeaser = lazy(() => sections().then((m) => ({ default: m.SkyTeaser })));
const Arrivals = lazy(() => sections().then((m) => ({ default: m.Arrivals })));
const HerPreview = lazy(() => sections().then((m) => ({ default: m.HerPreview })));
const EventsAndGift = lazy(() => sections().then((m) => ({ default: m.EventsAndGift })));
const Voices = lazy(() => sections().then((m) => ({ default: m.Voices })));

export default function Home() {
  const { t } = useT();
  useMeta(t('university'), t('meta.home'));
  return (
    <>
      <Hero />
      <div className="wrap grid gap-10 py-14 lg:grid-cols-[1.5fr_1fr]">
        <PulsePanel />
        <Suspense fallback={<Loading className="h-[27rem]" />}>
          <QuickLinks />
        </Suspense>
      </div>
      <WhenNear minHeight="56rem">
        <Suspense fallback={<div className="h-[56rem]" />}>
          <Gallery />
          <Anthem />
        </Suspense>
      </WhenNear>
      <WhenNear minHeight="42rem">
        <Suspense fallback={<div className="h-[42rem]" />}>
          <DayInLibrary />
        </Suspense>
      </WhenNear>
      <WhenNear minHeight="60rem">
        <Suspense fallback={<div className="h-[60rem]" />}>
          <SkyTeaser />
        </Suspense>
      </WhenNear>
      <WhenNear minHeight="90rem">
        <Suspense fallback={<div className="h-[90rem]" />}>
          <Arrivals />
          <HerPreview />
          <EventsAndGift />
        </Suspense>
        <TileDivider />
        <Suspense fallback={null}>
          <Voices />
        </Suspense>
      </WhenNear>
    </>
  );
}
