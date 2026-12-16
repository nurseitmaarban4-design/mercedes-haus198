import { createContext, useContext, useEffect, useRef, type ReactNode } from 'react';
import Lenis from 'lenis';
import { gsap, ScrollTrigger } from '@/animations/gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';

type ScrollApi = { scrollTo: (top: number, opts?: { immediate?: boolean }) => void };

const ScrollContext = createContext<ScrollApi>({
  scrollTo: (top, opts) => window.scrollTo({ top, behavior: opts?.immediate ? 'auto' : 'smooth' }),
});

export const useSmoothScroll = () => useContext(ScrollContext);

/** Lenis smooth scrolling synced with GSAP's ticker and ScrollTrigger. Disabled for reduced motion and on touch. */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion();
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    if (reduced) return;
    const lenis = new Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
    lenisRef.current = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reduced]);

  const api: ScrollApi = {
    scrollTo: (top, opts) => {
      const lenis = lenisRef.current;
      if (lenis) lenis.scrollTo(top, { immediate: opts?.immediate, duration: 1.6 });
      else window.scrollTo({ top, behavior: opts?.immediate || reduced ? 'auto' : 'smooth' });
    },
  };

  return <ScrollContext.Provider value={api}>{children}</ScrollContext.Provider>;
}
