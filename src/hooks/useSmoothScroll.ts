import { useEffect } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { registerLenis } from '../lib/scrollLock';

gsap.registerPlugin(ScrollTrigger);

/**
 * Drives the page with Lenis inertial scrolling and keeps GSAP ScrollTrigger
 * in lockstep by running Lenis off the GSAP ticker. Disabled when the user
 * prefers reduced motion so native scroll is preserved.
 */
export function useSmoothScroll(enabled = true) {
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!enabled || prefersReduced) return;

    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    lenis.on('scroll', ScrollTrigger.update);
    registerLenis(lenis);

    if (import.meta.env.DEV) {
      (window as unknown as { __lenis?: Lenis }).__lenis = lenis;
    }

    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // Web fonts load after first paint and can shift text heights — recompute
    // every ScrollTrigger's start/end once they're ready so pins stay aligned.
    document.fonts?.ready.then(() => ScrollTrigger.refresh());

    return () => {
      gsap.ticker.remove(tick);
      registerLenis(null);
      lenis.destroy();
    };
  }, [enabled]);
}
