import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { useReveal } from '@/animations/useReveal';
import { Img } from '@/components/Img';
import { SectionHeading } from '@/components/SectionHeading';
import { SplitText } from '@/components/SplitText';
import { car as v, SPEC_ROWS } from '@/entities/car';
import { usePageTitle } from '@/hooks/usePageTitle';
import { ExteriorChapters } from '@/widgets/car/ExteriorChapters';
import { Gallery } from '@/widgets/car/Gallery';

export default function CarPage() {
  const root = useRef<HTMLDivElement>(null);
  useReveal(root);
  usePageTitle(v.name);

  return (
    <div ref={root}>
      {/* Hero */}
      <section className="relative pt-[calc(var(--header-h)+2rem)]">
        <div className="container-x">
          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <p className="eyebrow mb-4">Mercedes-Benz {v.chassis}</p>
              <SplitText as="h1" text={v.name} className="display text-[clamp(3rem,8vw,7.5rem)]" />
            </div>
            <dl className="grid grid-cols-3 gap-4 border-t border-line pt-4 lg:col-span-4">
              {[
                ['Годы', `${v.years[0]}–${v.years[1]}`],
                ['Двигатель', v.engine.code],
                ['Кузов', v.body],
              ].map(([k, val]) => (
                <div key={k}>
                  <dt className="text-sm text-muted">{k}</dt>
                  <dd className="mt-1 font-mono text-sm text-ivory">{val}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
        <div className="container-x mt-12">
          <div className="overflow-hidden" style={{ viewTransitionName: 'car-hero' }}>
            <Img src={v.image} alt="Mercedes-Benz 300 SL Roadster, вид три четверти спереди" priority className="aspect-[16/9] w-full object-cover object-[50%_60%] md:aspect-[21/9]" />
          </div>
        </div>
      </section>

      {/* Overview */}
      <section className="container-x grid gap-12 py-24 md:py-32 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <p className="display text-[clamp(1.9rem,3.4vw,3rem)] leading-[1.1]">{v.tagline}</p>
        </div>
        <div className="lg:col-span-5 lg:col-start-8">
          <p className="text-ivory/75">{v.summary}</p>
          <ul className="mt-8 grid gap-2">
            {v.highlights.map((h) => (
              <li key={h} className="flex items-center gap-3"><span className="h-px w-5 bg-ivory/40" aria-hidden="true" />{h}</li>
            ))}
          </ul>
          <p className="mt-8 text-sm text-muted">Цвет: {v.color}</p>
        </div>
      </section>

      {(
        <section className="container-x pb-24" aria-labelledby="exterior-title">
          <h2 id="exterior-title" className="display mb-10 text-5xl">Экстерьер</h2>
          <ExteriorChapters chapters={v.chapters} />
        </section>
      )}

      {(
        <section className="bg-ink-2 py-24 md:py-36">
          <div className="container-x">
            <SectionHeading eyebrow="Интерьер" title={'Кожа, хром\nи бакелит'} />
            <ul className="mt-16 grid gap-6 md:grid-cols-12">
              {v.interior.map((it, i) => (
                <li key={it.image} className={i === 0 ? 'md:col-span-7 md:row-span-2' : 'md:col-span-5'}>
                  <div className="overflow-hidden" data-reveal="mask">
                    <Img src={it.image} alt={it.title} className={`w-full object-cover ${i === 0 ? 'aspect-[4/3] md:aspect-auto md:h-full' : 'aspect-[16/10]'}`} />
                  </div>
                  <p className="mt-4 font-display text-2xl">{it.title}</p>
                  <p className="text-sm text-muted">{it.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {(
        <section className="relative overflow-hidden" aria-labelledby="engine-title">
          <div className="absolute inset-0" data-parallax="0.25">
            <Img src="cars/engine-bay.webp" alt="" className="h-full w-full object-cover" />
          </div>
          <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/80 to-ink/10" />
          <div className="container-x relative py-32 md:py-48">
            <p className="eyebrow mb-6">Двигатель</p>
            <SplitText as="h2" id="engine-title" text={'M198 · 2 996 см³\n215 л.с.'} className="display text-[clamp(2.6rem,6vw,5.5rem)]" />
            <p className="mt-6 max-w-md text-ivory/75">Рядная шестёрка с непосредственным механическим впрыском Bosch, наклонённая на 50°. Соберите её деталь за деталью.</p>
            <Link to="/engineering" className="btn btn-primary mt-10">Собрать двигатель</Link>
          </div>
        </section>
      )}

      {/* Specs + history */}
      <section className="container-x grid gap-16 py-24 md:py-32 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <h2 className="display mb-8 text-4xl">Характеристики</h2>
          <dl className="border-t border-line">
            {SPEC_ROWS.map((r) => (
              <div key={r.label} className="grid grid-cols-[minmax(8rem,40%)_1fr] gap-4 border-b border-line py-3.5 text-sm">
                <dt className="text-sm text-muted">{r.label}</dt>
                <dd className="font-mono text-[0.8rem] text-ivory/90">{r.value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-xs text-muted">Данные приблизительные и зависят от комплектации конкретного автомобиля.</p>
        </div>
        <div className="lg:col-span-5 lg:col-start-8">
          <h2 className="display mb-8 text-4xl">История модели</h2>
          <ol className="relative border-l border-line">
            {v.story.map((s) => (
              <li key={s.year} className="relative pb-10 pl-8">
                <span className="absolute -left-[4px] top-2 h-[7px] w-[7px] rotate-45 border border-champagne bg-ink" aria-hidden="true" />
                <p className="display text-4xl">{s.year}</p>
                <p className="mt-2 text-sm text-ivory/75">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {(
        <section className="bg-ink-2 py-24 md:py-32">
          <div className="container-x">
            <SectionHeading eyebrow="Материалы" title="Фактуры автомобиля" />
            <ul className="mt-14 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4">
              {v.materials.map((m) => (
                <li key={m.title}>
                  <Img src={m.image} alt={m.title} className="aspect-square w-full object-cover" />
                  <p className="mt-4 font-display text-2xl">{m.title}</p>
                  <p className="text-sm text-muted">{m.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {(
        <section id="gallery" className="container-x py-24 md:py-32" aria-labelledby="gallery-title">
          <div className="mb-12 flex items-end justify-between">
            <h2 id="gallery-title" className="display text-5xl">Галерея</h2>
            <p className="text-sm text-muted">{v.gallery.length} фотографий</p>
          </div>
          <Gallery images={v.gallery} title={v.name} />
        </section>
      )}

      <section className="border-t border-line">
        <div className="container-x grid gap-px py-16 md:grid-cols-2">
          {[
            { to: '/engineering', k: 'Дальше', t: 'Собрать двигатель M198' },
            { to: '/restoration', k: 'Дальше', t: 'Как восстанавливают 300 SL' },
          ].map((l) => (
            <Link key={l.to} to={l.to} className="group flex items-end justify-between gap-6 border-line py-6 md:px-6 md:first:border-r">
              <span>
                <span className="block text-sm text-muted">{l.k}</span>
                <span className="display mt-1 block text-4xl transition-colors group-hover:text-champagne">{l.t}</span>
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
