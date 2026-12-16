import { useLayoutEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { gsap } from '@/animations/gsap';
import { prefersReducedMotion } from '@/animations/reducedMotion';
import { Img } from '@/components/Img';
import { useInView } from '@/hooks/useInView';
import { useClock } from '@/hooks/useUtcClock';
import { BearingScale } from './BearingScale';

/**
 * Full-screen opening scene. Four parallax strata (photo, mist, HUD, copy)
 * and a scroll-scrubbed light change from dusk to night with lamps warming up.
 */
export function HomeHero() {
  const root = useRef<HTMLElement>(null);
  const inView = useInView(root);
  const time = useClock(inView, 'UTC');

  useLayoutEffect(() => {
    const el = root.current;
    if (!el || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      const intro = gsap.timeline({ defaults: { ease: 'expo.out' } });
      intro
        .fromTo('[data-layer="photo"] img', { scale: 1.14, filter: 'brightness(0.25)' }, { scale: 1, filter: 'brightness(1)', duration: 2.6 })
        .from('[data-hud-line]', { scaleX: 0, transformOrigin: '0% 50%', duration: 1.6, stagger: 0.1 }, 0.4)
        .from('.split-word', { yPercent: 115, duration: 1.4, stagger: 0.06 }, 0.6)
        .from('[data-intro]', { autoAlpha: 0, y: 24, duration: 1.2, stagger: 0.08 }, 1.0);

      const scrub = { trigger: el, start: 'top top', end: 'bottom top', scrub: true } as const;
      gsap.fromTo('[data-layer="photo"]', { yPercent: 0, scale: 1.04 }, { yPercent: 12, scale: 1.12, ease: 'none', scrollTrigger: scrub });
      gsap.to('[data-layer="mist"]', { yPercent: -18, ease: 'none', scrollTrigger: scrub });
      gsap.to('[data-layer="hud"]', { yPercent: -30, ease: 'none', scrollTrigger: scrub });
      gsap.to('[data-layer="copy"]', { yPercent: -45, autoAlpha: 0, ease: 'none', scrollTrigger: scrub });
      // Light: dusk → night. The sky cools, lamps and reflections warm.
      gsap.to('[data-light="night"]', { opacity: 1, ease: 'none', scrollTrigger: { ...scrub, end: '70% top' } });
      gsap.to('[data-light="lamps"]', { opacity: 1, ease: 'none', scrollTrigger: { ...scrub, end: '60% top' } });
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} className="relative h-[100svh] min-h-[640px] overflow-hidden bg-ink" aria-labelledby="hero-title">
      <div data-layer="photo" className="absolute inset-0 will-change-transform">
        <Img
          src="environments/hero-villa.webp"
         
          priority
          alt="Mercedes-Benz 300 SL Roadster на террасе виллы над горным озером в сумерках"
          className="h-full w-full object-cover object-[50%_50%] md:object-center"
        />
      </div>
      {/* Lighting strata */}
      <div data-light="night" className="absolute inset-0 opacity-0 mix-blend-multiply" style={{ background: 'linear-gradient(180deg, #1b2540 0%, #0d1220 55%, #08090a 100%)' }} aria-hidden="true" />
      <div
        data-light="lamps"
        className="absolute inset-0 opacity-0 mix-blend-screen"
        style={{ background: 'radial-gradient(18% 26% at 88% 30%, rgb(255 190 110 / .35), transparent 70%), radial-gradient(40% 18% at 60% 92%, rgb(255 180 100 / .18), transparent 70%)' }}
        aria-hidden="true"
      />
      <div data-layer="mist" className="absolute inset-x-0 bottom-[-10%] h-[55%] will-change-transform" style={{ background: 'linear-gradient(180deg, transparent, rgb(8 9 10 / .55) 45%, #08090a 92%)' }} aria-hidden="true" />
      <div className="absolute inset-0" style={{ background: 'linear-gradient(90deg, rgb(8 9 10 / .82) 0%, rgb(8 9 10 / .35) 38%, transparent 60%)' }} aria-hidden="true" />

      {/* HUD */}
      <div data-layer="hud" className="pointer-events-none absolute inset-0 will-change-transform" aria-hidden="true">
        <div className="container-x absolute inset-x-0 top-[calc(var(--header-h)+1.5rem)] hidden items-center sm:flex justify-between gap-6 font-mono text-[0.625rem] uppercase tracking-[0.22em] text-ivory/60">
          <span>Fig. 01 / W198 · Roadster</span>
          <span data-hud-line="" className="hidden h-px flex-1 bg-ivory/20 md:block" />
          <span className="tabular-nums">UTC {time}</span>
        </div>
        <div className="absolute inset-x-0 bottom-3 hidden md:block">
          <BearingScale />
        </div>
      </div>

      {/* Copy */}
      <div data-layer="copy" className="container-x relative flex h-full flex-col justify-end pb-[max(6.5rem,13svh)]">
        <p className="eyebrow mb-5" data-intro="">Гран-турер, 1957–1963</p>
        <h1 id="hero-title" className="display text-ivory" aria-label="Mercedes-Benz 300 SL Roadster">
          <span className="split-line text-[clamp(1.6rem,3.4vw,3rem)] text-ivory/85" aria-hidden="true">
            <span className="split-word">Mercedes-Benz</span>
          </span>
          <span className="split-line text-[clamp(3rem,10vw,9rem)]" aria-hidden="true">
            <span className="split-word">300&nbsp;SL</span>
          </span>
          <span className="split-line text-[clamp(3rem,10vw,9rem)]" aria-hidden="true">
            <span className="split-word">Roadster</span>
          </span>
        </h1>
        <div className="mt-8 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <p className="max-w-md text-[0.95rem] text-ivory/75 [@media(max-height:700px)]:hidden" data-intro="">
            Трубчатая рама, непосредственный впрыск и 215 л.с. История одного автомобиля — от формы кузова до последнего болта двигателя.
          </p>
          <div className="flex flex-wrap gap-3" data-intro="">
            <Link to="/car" className="btn btn-primary">
              Изучить 300 SL
            </Link>
            <Link to="/engineering" className="btn">Собрать двигатель</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
