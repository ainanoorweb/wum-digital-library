import type Lenis from 'lenis';
import { loadGsap } from './gsap';

let lenis: Lenis | null = null;
/** Smooth wheel scrolling for mouse users. Touch keeps its native feel. */
export async function startSmoothScroll() {
  if (lenis || !matchMedia('(pointer: fine)').matches) return;
  const [{ default: L }, { gsap, ScrollTrigger }] = await Promise.all([import('lenis'), loadGsap()]);
  lenis = new L({ lerp: 0.12 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
}
const tick = (time: number) => lenis?.raf(time * 1000);
export async function stopSmoothScroll() {
  if (!lenis) return;
  const { gsap } = await loadGsap();
  gsap.ticker.remove(tick);
  lenis?.destroy();
  lenis = null;
}
export function scrollTo(y: number) {
  if (lenis) lenis.scrollTo(y, { immediate: true, force: true });
  else window.scrollTo(0, y);
}
