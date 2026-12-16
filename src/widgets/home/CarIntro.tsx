import { useState } from 'react';
import { X } from 'lucide-react';
import { Hotspot } from '@/components/Hotspot';
import { Img } from '@/components/Img';
import { SectionHeading } from '@/components/SectionHeading';
import { cn } from '@/lib/cn';

const SPOTS = [
  { id: 'headlight', x: 12, y: 56, title: 'Фары Bosch', image: 'cars/ext-headlight.webp', text: 'Европейские фары Bosch объединяют основной свет и противотуманную секцию в одном стекле; у машин для США стояли другие фары.' },
  { id: 'wheel', x: 25.5, y: 74, title: 'Колёса и тормоза', image: 'cars/ext-wheel.webp', text: 'С 1961 года — дисковые тормоза на всех колёсах. До этого — оребрённые барабаны Alfin.' },
  { id: 'vent', x: 40, y: 62, title: 'Жабры крыла', image: 'cars/ext-vent.webp', text: 'Хромированные «жабры» на крыльях связаны с вентиляцией моторного отсека — и стали подписью стиля 300 SL.' },
  { id: 'interior', x: 63, y: 37, title: 'Салон', image: 'interiors/detail-interior.webp', text: 'Тонкий обод руля из бакелита, приборы VDO и кожа, сшитая вручную.' },
  { id: 'rear', x: 72.5, y: 74, title: 'Задняя подвеска', image: 'cars/ext-rear.webp', text: 'Качающиеся полуоси с низкой точкой качания сделали родстер заметно спокойнее купе в поворотах.' },
  { id: 'tail', x: 89, y: 62, title: 'Задние фонари', image: 'cars/ext-taillight.webp', text: 'Вертикальные фонари в хромированных корпусах — одна из немногих деталей, общих с 190 SL.' },
];

/** Interactive introduction: explore the roadster by its details. */
export function CarIntro() {
  const [active, setActive] = useState<string | null>(null);
  const spot = SPOTS.find((s) => s.id === active);

  return (
    <section className="relative bg-ink pb-16 pt-28 md:pb-24 md:pt-40" aria-labelledby="intro-title">
      <div className="container-x grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <SectionHeading eyebrow="Знакомство с автомобилем" title={'Форма,\nрождённая рамой'}>
            Пороги высокие, потому что под ними — несущие трубы рамы. Капот низкий, потому что двигатель наклонён на 50°. Каждая линия 300 SL — следствие инженерного решения. Нажмите на точки, чтобы рассмотреть детали.
          </SectionHeading>
        </div>
      </div>

      <div className="container-x mt-16">
        <figure className="relative" data-reveal="mask">
          <Img src="cars/ext-profile.webp" alt="300 SL Roadster в профиль" className="block w-full" width={1138} height={294} />
          {SPOTS.map((s, i) => (
            <Hotspot
              key={s.id}
              label={s.title}
              index={String(i + 1).padStart(2, '0')}
              active={active === s.id}
              onClick={() => setActive(active === s.id ? null : s.id)}
              style={{ left: `${s.x}%`, top: `${s.y}%` }}
              className="hidden sm:grid"
            />
          ))}
          <figcaption className="mono-label mt-4 flex justify-between">
            <span>Fig. 02 — профиль, колёсная база 2 400 мм</span>
            <span className="hidden sm:inline">Нажмите на точку</span>
          </figcaption>
        </figure>

        {/* Mobile: a swipeable strip replaces tiny hotspots */}
        <ul className="-mx-[var(--gutter)] mt-8 flex snap-x snap-mandatory gap-3 overflow-x-auto px-[var(--gutter)] pb-2 sm:hidden" aria-label="Детали автомобиля">
          {SPOTS.map((s) => (
            <li key={s.id} className="w-[72%] shrink-0 snap-start">
              <Img src={s.image} alt="" className="aspect-[4/3] w-full object-cover" />
              <p className="mt-3 font-display text-xl">{s.title}</p>
              <p className="mt-1 text-sm text-muted">{s.text}</p>
            </li>
          ))}
        </ul>

        <div
          className={cn(
            'mt-10 hidden overflow-hidden border-t border-line transition-[max-height,opacity] duration-700 ease-[var(--ease-expo)] sm:block',
            spot ? 'max-h-[520px] opacity-100' : 'max-h-0 opacity-0',
          )}
          aria-live="polite"
        >
          {spot && (
            <div className="grid gap-8 pt-10 md:grid-cols-12">
              <Img key={spot.id} src={spot.image} alt={spot.title} className="aspect-[16/10] w-full object-cover md:col-span-5" />
              <div className="md:col-span-6 md:col-start-7">
                <h3 className="display mt-4 text-5xl">{spot.title}</h3>
                <p className="mt-5 max-w-md text-muted">{spot.text}</p>
                <button type="button" onClick={() => setActive(null)} className="btn mt-8">
                  <X strokeWidth={1.25} /> Закрыть
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
