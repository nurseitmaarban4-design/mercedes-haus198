import { useLayoutEffect, useRef } from 'react';
import { gsap } from '@/animations/gsap';
import { prefersReducedMotion } from '@/animations/reducedMotion';
import { SectionHeading } from '@/components/SectionHeading';
import heritage from '@/data/heritage.json';

/** Numbered timeline; the rail fills with scroll like an engraved gauge. */
export function Heritage() {
  const root = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const el = root.current;
    if (!el || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo('[data-rail]', { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '[data-list]', start: 'top 70%', end: 'bottom 60%', scrub: true } });
      gsap.utils.toArray<HTMLElement>('[data-entry]').forEach((li) =>
        gsap.from(li, { autoAlpha: 0.15, duration: 0.6, scrollTrigger: { trigger: li, start: 'top 75%', end: 'top 55%', scrub: true } }),
      );
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} className="bg-ink-2 py-28 md:py-40" aria-labelledby="heritage-title">
      <div className="container-x grid gap-16 lg:grid-cols-12">
        <div className="lg:sticky lg:top-32 lg:col-span-4 lg:self-start">
          <SectionHeading eyebrow="История марки" title={'От Ле-Мана\nдо Женевы'}>
            Пять дат, между которыми гоночный прототип стал самым желанным гран-турером десятилетия.
          </SectionHeading>
        </div>
        <ol data-list="" className="relative lg:col-span-7 lg:col-start-6">
          <span className="absolute left-0 top-0 h-full w-px bg-line" aria-hidden="true" />
          <span data-rail="" className="absolute left-0 top-0 h-full w-px origin-top bg-champagne" aria-hidden="true" />
          {heritage.map((h) => (
            <li key={h.year} data-entry="" className="relative grid gap-2 border-b border-line py-10 pl-8 md:grid-cols-[9rem_1fr] md:gap-10 md:pl-12">
              <span className="absolute -left-[3px] top-12 h-[7px] w-[7px] rotate-45 border border-champagne bg-ink-2" aria-hidden="true" />
              <p className="display text-[3.2rem] leading-none text-ivory">{h.year}</p>
              <div>
                <p className="font-display text-2xl text-ivory">{h.title}</p>
                <p className="mt-2 max-w-md text-ivory/70">{h.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
