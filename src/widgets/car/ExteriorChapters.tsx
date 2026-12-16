import { useEffect, useRef, useState } from 'react';
import { Img } from '@/components/Img';
import { cn } from '@/lib/cn';
import type { Car } from '@/entities/car';

/**
 * Sticky storytelling: the photograph stays pinned while chapters scroll past;
 * each chapter swaps the image with a masked wipe.
 */
export function ExteriorChapters({ chapters }: { chapters: Car['chapters'] }) {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(Number((e.target as HTMLElement).dataset.i))),
      { rootMargin: '-45% 0px -45% 0px' },
    );
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <div className="grid gap-10 lg:grid-cols-12">
      <div className="relative hidden lg:sticky lg:top-24 lg:col-span-7 lg:block lg:h-[calc(100svh-8rem)] lg:self-start">
        <div className="relative h-full overflow-hidden">
          {chapters.map((c, i) => (
            <div
              key={c.id}
              className="absolute inset-0 transition-[clip-path] duration-[1.2s] ease-[var(--ease-expo)]"
              style={{ clipPath: i <= active ? 'inset(0 0 0 0)' : 'inset(100% 0 0 0)', zIndex: i }}
            >
              <Img src={c.image} alt={c.title} loading="eager" className={cn('h-full w-full object-cover transition-transform duration-[1.6s] ease-[var(--ease-expo)]', i === active ? 'scale-100' : 'scale-110')} />
            </div>
          ))}
          <p className="mono-label absolute bottom-4 left-4 z-10 bg-ink/60 px-2 py-1 tabular-nums">
            Fig. {String(active + 1).padStart(2, '0')} / {String(chapters.length).padStart(2, '0')}
          </p>
        </div>
      </div>
      <ol className="lg:col-span-4 lg:col-start-9">
        {chapters.map((c, i) => (
          <li
            key={c.id}
            ref={(el) => {
              refs.current[i] = el;
            }}
            data-i={i}
            className={cn('border-t border-line py-10 transition-opacity duration-700 lg:flex lg:min-h-[70svh] lg:flex-col lg:justify-center', i === active ? 'opacity-100' : 'lg:opacity-30')}
          >
            <Img src={c.image} alt={c.title} className="mb-6 aspect-[16/10] w-full object-cover lg:hidden" />
            <p className="mono-label">{String(i + 1).padStart(2, '0')}</p>
            <h3 className="display mt-3 text-5xl">{c.title}</h3>
            <p className="mt-4 max-w-sm text-ivory/75">{c.text}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
