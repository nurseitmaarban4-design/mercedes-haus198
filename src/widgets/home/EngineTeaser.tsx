import { useLayoutEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { gsap } from '@/animations/gsap';
import { prefersReducedMotion } from '@/animations/reducedMotion';
import { Img } from '@/components/Img';

const FRAMES = [
  { src: 'cars/ext-threequarter.webp', caption: 'Капот закрыт', fig: '03.1' },
  { src: 'cars/engine-bay.webp', caption: 'Моторный отсек', fig: '03.2' },
  { src: 'engine/engine-assembled.webp', caption: 'M198 · вне автомобиля', fig: '03.3', contain: true },
  { src: 'engine/engine-exploded.webp', caption: 'Разнесённый вид', fig: '03.4', contain: true },
];

/**
 * Sticky image sequence: from the closed car to the exploded M198.
 * Frames cross-dissolve and push in as the section scrolls.
 */
export function EngineTeaser() {
  const root = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const el = root.current;
    if (!el || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      const frames = gsap.utils.toArray<HTMLElement>('[data-frame]');
      const caps = gsap.utils.toArray<HTMLElement>('[data-cap]');
      gsap.set(frames.slice(1), { autoAlpha: 0 });
      gsap.set(caps.slice(1), { autoAlpha: 0, y: 12 });
      const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top top', end: 'bottom bottom', scrub: 0.6 } });
      frames.forEach((f, i) => {
        tl.fromTo(f.querySelector('img'), { scale: 1.08 }, { scale: 1, duration: 1, ease: 'none' }, i);
        if (i > 0) {
          tl.to(frames[i - 1], { autoAlpha: 0, duration: 0.35, ease: 'none' }, i - 0.2)
            .to(f, { autoAlpha: 1, duration: 0.35, ease: 'none' }, i - 0.2)
            .to(caps[i - 1], { autoAlpha: 0, y: -12, duration: 0.2 }, i - 0.2)
            .to(caps[i], { autoAlpha: 1, y: 0, duration: 0.2 }, i - 0.05);
        }
      });
      tl.fromTo('[data-progress]', { scaleY: 0 }, { scaleY: 1, ease: 'none', duration: FRAMES.length }, 0);
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} className="relative bg-ink motion-safe:h-[360vh]" aria-labelledby="engine-teaser-title">
      <div className="sticky top-0 grid h-[100svh] overflow-hidden lg:grid-cols-12">
        <div className="relative order-2 flex flex-col justify-end gap-6 px-[var(--gutter)] pb-10 lg:order-1 lg:col-span-4 lg:justify-center lg:pb-0">
          <p className="eyebrow">Двигатель M198</p>
          <h2 id="engine-teaser-title" className="display text-[clamp(2.4rem,4vw,4.2rem)]">
            Авиационная идея под капотом
          </h2>
          <p className="max-w-sm text-sm text-muted md:text-base">
            Непосредственный впрыск Bosch пришёл в 300 SL из авиамоторов. Прокрутите, чтобы снять капот, — а затем соберите двигатель с нуля.
          </p>
          <div className="relative h-14">
            {FRAMES.map((f, i) => (
              <p key={f.fig} data-cap="" className="mono-label absolute inset-0" style={{ opacity: i === 0 ? 1 : 0 }}>
                Fig. {f.fig} — {f.caption}
              </p>
            ))}
          </div>
          <Link to="/engineering" className="btn btn-primary w-fit">
            Собрать M198
          </Link>
        </div>
        <div className="relative order-1 overflow-hidden lg:order-2 lg:col-span-8">
          {FRAMES.map((f, i) => (
            <div key={f.src} data-frame="" className="absolute inset-0 grid place-items-center" style={{ zIndex: i, opacity: i === 0 ? 1 : 0 }}>
              <Img src={f.src} alt={f.caption} className={f.contain ? 'h-[82%] w-[82%] object-contain' : 'h-full w-full object-cover'} />
            </div>
          ))}
          <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-ink via-transparent to-transparent lg:bg-gradient-to-r" aria-hidden="true" />
          <div className="absolute right-[var(--gutter)] top-1/2 z-20 hidden h-40 w-px -translate-y-1/2 bg-ivory/15 lg:block" aria-hidden="true">
            <div data-progress="" className="h-full w-full origin-top bg-champagne" />
          </div>
        </div>
      </div>
    </section>
  );
}
