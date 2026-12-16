import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useReveal } from '@/animations/useReveal';
import { Img } from '@/components/Img';
import { SectionHeading } from '@/components/SectionHeading';
import { SplitText } from '@/components/SplitText';
import { BeforeAfter } from '@/features/before-after/BeforeAfter';
import { usePageTitle } from '@/hooks/usePageTitle';
import { cn } from '@/lib/cn';
import data from '@/data/restoration.json';

export default function RestorationPage() {
  const root = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const items = useRef<(HTMLLIElement | null)[]>([]);
  useReveal(root);
  usePageTitle('Реставрация');

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(Number((e.target as HTMLElement).dataset.i))),
      { rootMargin: '-50% 0px -50% 0px' },
    );
    items.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <div ref={root}>
      <section className="relative flex min-h-[92svh] items-end overflow-hidden pb-16 md:pb-24">
        <div className="absolute inset-0" data-parallax="0.18">
          <Img src="restoration/rs-workshop.webp" alt="" className="h-full w-full scale-110 object-cover" priority />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/60 to-ink/30" />
        <div className="container-x relative">
          <p className="eyebrow mb-6">Реставрация в шести этапах</p>
          <SplitText as="h1" text={'Искусство\nсохранения'} className="display text-[clamp(3.2rem,9vw,8rem)]" />
          <p className="mt-8 max-w-lg text-ivory/75">
            Цель — не «лучше нового», а состояние, в котором автомобиль покинул Зиндельфинген, с документом на каждый шаг.
          </p>
        </div>
      </section>

      {/* Sticky process */}
      <section className="container-x py-24 md:py-32" aria-labelledby="process-title">
        <h2 id="process-title" className="sr-only">Этапы реставрации</h2>
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="hidden lg:sticky lg:top-24 lg:col-span-7 lg:block lg:h-[calc(100svh-8rem)] lg:self-start">
            <div className="relative h-full overflow-hidden">
              {data.steps.map((s, i) => (
                <div key={s.id} className="absolute inset-0 transition-[clip-path] duration-[1.2s] ease-[var(--ease-expo)]" style={{ clipPath: i <= active ? 'inset(0 0 0 0)' : 'inset(0 0 0 100%)', zIndex: i }}>
                  <Img src={s.image} alt={s.title} loading="eager" className="h-full w-full object-cover" />
                </div>
              ))}
              <div className="absolute inset-x-0 bottom-0 z-10 flex gap-1 p-4" aria-hidden="true">
                {data.steps.map((s, i) => (
                  <span key={s.id} className={cn('h-px flex-1 transition-colors duration-700', i <= active ? 'bg-champagne' : 'bg-ivory/20')} />
                ))}
              </div>
            </div>
          </div>
          <ol className="lg:col-span-4 lg:col-start-9">
            {data.steps.map((s, i) => (
              <li
                key={s.id}
                data-i={i}
                ref={(el) => {
                  items.current[i] = el;
                }}
                className={cn('border-t border-line py-10 transition-opacity duration-700 lg:flex lg:min-h-[75svh] lg:flex-col lg:justify-center', i === active ? 'opacity-100' : 'lg:opacity-30')}
              >
                <Img src={s.image} alt={s.title} className="mb-6 aspect-[16/10] w-full object-cover lg:hidden" />
                <p className="font-mono text-xs text-champagne">{s.n} / 06</p>
                <h3 className="display mt-3 text-5xl">{s.title}</h3>
                <p className="mt-4 text-ivory/75">{s.text}</p>
                <p className="mono-label mt-6">{s.meta}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Before / After */}
      <section className="bg-ink-2 py-24 md:py-32" aria-labelledby="ba-title">
        <div className="container-x">
          <SectionHeading eyebrow="До / После" title={'Деталь\nза деталью'}>
            Перетащите разделитель, чтобы сравнить состояние до и после реставрации.
          </SectionHeading>
          <ul className="mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
            {data.comparisons.map((c) => (
              <li key={c.id}>
                <BeforeAfter before={c.before} after={c.after} title={c.title} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="relative overflow-hidden py-28 md:py-40">
        <div className="container-x grid items-center gap-12 lg:grid-cols-12">
          <div className="overflow-hidden lg:col-span-6" data-reveal="mask">
            <Img src="restoration/rs-05.webp" alt="Отреставрированный 300 SL Roadster в мастерской" className="aspect-[4/3] w-full object-cover" />
          </div>
          <div className="lg:col-span-5 lg:col-start-8">
            <p className="eyebrow mb-6">Сертификация</p>
            <SplitText as="h2" text={'Паспорт\nреставрации'} className="display text-[clamp(2.6rem,5vw,4.5rem)]" />
            <p className="mt-6 text-ivory/75">
              После работ остаётся книга реставрации: фотографии этапов, перечень оригинальных и изготовленных деталей, протоколы стендовых испытаний.
            </p>
            <Link to="/car" className="btn btn-primary mt-10">
              Об автомобиле
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
