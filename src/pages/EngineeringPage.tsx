import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { useReveal } from '@/animations/useReveal';
import { Img } from '@/components/Img';
import { SectionHeading } from '@/components/SectionHeading';
import { SplitText } from '@/components/SplitText';
import { engineFacts } from '@/entities/engine';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { usePageTitle } from '@/hooks/usePageTitle';
import { EngineAssembly } from '@/widgets/engine/EngineAssembly';
import { EngineStatic } from '@/widgets/engine/EngineStatic';

const CLOSEUPS = [
  { src: 'cars/engine-cover.webp', title: 'Клапанная крышка', text: 'Полированный алюминий с надписью Mercedes-Benz.' },
  { src: 'cars/engine-runners.webp', title: 'Впускные патрубки', text: 'Шесть патрубков равной длины над наклонённым блоком.' },
  { src: 'cars/engine-linkage.webp', title: 'Тяги управления', text: 'Механическая связь педали газа с дроссельным узлом и насосом впрыска.' },
];

export default function EngineeringPage() {
  const root = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  useReveal(root);
  usePageTitle('Инженерия M198');

  return (
    <div ref={root}>
      <section className="relative overflow-hidden pb-20 pt-[calc(var(--header-h)+4rem)] md:pb-28 md:pt-[calc(var(--header-h)+7rem)]">
        <div className="pointer-events-none absolute inset-0 opacity-40" aria-hidden="true">
          <div data-parallax="0.2" className="absolute inset-0">
            <Img src="cars/engine-bay.webp" alt="" className="h-full w-full object-cover" priority />
          </div>
          <div className="absolute inset-0 bg-gradient-to-b from-ink/40 via-ink/80 to-ink" />
        </div>
        <div className="container-x relative grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="eyebrow mb-6">Инженерия</p>
            <SplitText as="h1" text={'M198.\nСборка с нуля'} className="display text-[clamp(3.2rem,9vw,8rem)]" />
            <p className="mt-8 max-w-lg text-ivory/75">
              Тринадцать шагов — от голого блока до двигателя под капотом. Прокручивайте вниз, чтобы собирать, вверх — чтобы разбирать. Точки на деталях открывают описание и ставят сборку на паузу.
            </p>
          </div>
          <dl className="self-end border-t border-line lg:col-span-4 lg:col-start-9">
            {engineFacts.map((f) => (
              <div key={f.k} className="grid grid-cols-[8.5rem_1fr] gap-4 border-b border-line py-3 text-sm">
                <dt className="text-sm text-muted">{f.k}</dt>
                <dd className="text-ivory/85">{f.v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {reduced ? <EngineStatic /> : <EngineAssembly />}

      <section className="bg-ink-2 py-28 md:py-36">
        <div className="container-x">
          <SectionHeading eyebrow="Детали" title={'Рассмотреть\nвблизи'}>
            Модель выше — трёхмерная реконструкция по пропорциям M198, а не заводской чертёж и не руководство по ремонту. Ниже — кадры моторного отсека.
          </SectionHeading>
          <ul className="mt-16 grid gap-10 md:grid-cols-3">
            {CLOSEUPS.map((c) => (
              <li key={c.src}>
                <div className="overflow-hidden" data-reveal="mask">
                  <Img src={c.src} alt={c.title} className="aspect-[3/2] w-full object-cover" />
                </div>
                                <h3 className="display mt-5 text-3xl">{c.title}</h3>
                <p className="mt-2 text-sm text-muted">{c.text}</p>
              </li>
            ))}
          </ul>
          <div className="mt-20 flex flex-col items-start justify-between gap-6 border-t border-line pt-10 md:flex-row md:items-center">
            <p className="display max-w-xl text-3xl md:text-4xl">Двигатель — лишь половина истории.</p>
            <Link to="/car" className="btn btn-primary">
              300 SL Roadster
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
