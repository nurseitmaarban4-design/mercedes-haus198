import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { gsap, ScrollTrigger } from '@/animations/gsap';
import { prefersReducedMotion } from '@/animations/reducedMotion';
import { useSmoothScroll } from './SmoothScroll';

/**
 * Cinematic page change: a dark shutter lifts off the new page while it settles upward.
 * Skipped when a View Transition (shared element) already animates the change.
 */
export function RouteTransition({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const shutter = useRef<HTMLDivElement>(null);
  const page = useRef<HTMLDivElement>(null);
  const { scrollTo } = useSmoothScroll();
  const first = useRef(true);

  useLayoutEffect(() => {
    scrollTo(0, { immediate: true });
    const shared = document.documentElement.dataset.vt === 'shared';
    delete document.documentElement.dataset.vt;
    const isFirst = first.current;
    first.current = false;
    const id = window.setTimeout(() => ScrollTrigger.refresh(), 120);
    if (isFirst || shared || prefersReducedMotion() || !shutter.current || !page.current) return () => window.clearTimeout(id);

    const tl = gsap.timeline();
    tl.set(shutter.current, { autoAlpha: 1, scaleY: 1, transformOrigin: '50% 0%' })
      .to(shutter.current, { scaleY: 0, duration: 1.05, ease: 'expo.inOut' })
      .from(page.current, { y: 60, duration: 1.2, ease: 'expo.out', clearProps: 'transform' }, 0.35)
      .set(shutter.current, { autoAlpha: 0 });
    return () => {
      window.clearTimeout(id);
      tl.kill();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  return (
    <>
      <div ref={page}>{children}</div>
      <div ref={shutter} aria-hidden="true" className="pointer-events-none invisible fixed inset-0 z-[60] bg-ink-2">
        <div className="absolute inset-x-0 bottom-0 h-px bg-champagne/50" />
      </div>
    </>
  );
}
