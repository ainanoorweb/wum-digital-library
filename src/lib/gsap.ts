/** GSAP and ScrollTrigger, fetched only by the components that scroll-animate. */
let ready:
  | Promise<{
      gsap: typeof import('gsap').gsap;
      ScrollTrigger: typeof import('gsap/ScrollTrigger').ScrollTrigger;
    }>
  | undefined;
export const loadGsap = () =>
  (ready ??= Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(
    ([{ gsap }, { ScrollTrigger }]) => {
      gsap.registerPlugin(ScrollTrigger);
      return { gsap, ScrollTrigger };
    },
  ));
