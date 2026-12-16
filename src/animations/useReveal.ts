import { useLayoutEffect, type RefObject } from 'react';
import { gsap, ScrollTrigger } from './gsap';
import { prefersReducedMotion } from './reducedMotion';

/**
 * Declarative scroll reveals inside a scope. Deliberately few: headlines and images move,
 * body copy and buttons do not.
 *  [data-reveal="mask"]   image mask (clip-path) + subtle zoom-out
 *  [data-reveal="lines"]  split lines/words from <SplitText>
 *  [data-parallax="0.2"]  vertical parallax, value = strength
 *  [data-count]           number counter (data-count = target)
 */
export function useReveal(scope: RefObject<HTMLElement | null>, deps: unknown[] = []) {
  useLayoutEffect(() => {
    const root = scope.current;
    if (!root || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('[data-reveal="mask"]', root).forEach((el) => {
        const img = el.querySelector('img');
        gsap.fromTo(
          el,
          { clipPath: 'inset(12% 8% 12% 8%)' },
          { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 85%', once: true } },
        );
        if (img) gsap.fromTo(img, { scale: 1.18 }, { scale: 1, duration: 2, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 85%', once: true } });
      });

      gsap.utils.toArray<HTMLElement>('[data-reveal="lines"]', root).forEach((el) => {
        const words = el.querySelectorAll('.split-word');
        gsap.from(words, {
          yPercent: 115,
          duration: 1.25,
          ease: 'expo.out',
          stagger: 0.045,
          delay: Number(el.dataset.delay ?? 0),
          scrollTrigger: { trigger: el, start: 'top 90%', once: true },
        });
      });

      gsap.utils.toArray<HTMLElement>('[data-parallax]', root).forEach((el) => {
        const strength = Number(el.dataset.parallax || 0.15);
        gsap.fromTo(
          el,
          { yPercent: -strength * 50 },
          {
            yPercent: strength * 50,
            ease: 'none',
            scrollTrigger: { trigger: el.parentElement ?? el, start: 'top bottom', end: 'bottom top', scrub: true },
          },
        );
      });

      gsap.utils.toArray<HTMLElement>('[data-count]', root).forEach((el) => {
        const target = Number(el.dataset.count);
        const decimals = Number(el.dataset.decimals ?? 0);
        const fmt = new Intl.NumberFormat('ru-RU', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
        const state = { v: 0 };
        el.textContent = fmt.format(0);
        gsap.to(state, {
          v: target,
          duration: 2.2,
          ease: 'power2.out',
          scrollTrigger: { trigger: el, start: 'top 90%', once: true },
          onUpdate: () => {
            el.textContent = fmt.format(state.v);
          },
        });
      });
    }, root);

    // Images that load late change the layout; keep trigger positions honest.
    const imgs = Array.from(root.querySelectorAll('img'));
    const refresh = () => ScrollTrigger.refresh();
    imgs.forEach((img) => !img.complete && img.addEventListener('load', refresh, { once: true }));

    return () => {
      imgs.forEach((img) => img.removeEventListener('load', refresh));
      ctx.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
