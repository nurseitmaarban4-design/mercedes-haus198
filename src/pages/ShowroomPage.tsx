import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { useReveal } from '@/animations/useReveal';
import { Img } from '@/components/Img';
import { SectionHeading } from '@/components/SectionHeading';
import { SplitText } from '@/components/SplitText';
import { usePageTitle } from '@/hooks/usePageTitle';

const GALLERY = [
  { src: 'environments/hero-courtyard.webp', caption: 'Внутренний двор после дождя', cls: 'md:col-span-7' },
  { src: 'environments/hero-archway.webp', caption: 'Арка галереи', cls: 'md:col-span-5' },
  { src: 'environments/showroom-portrait.webp', caption: 'Главный зал', cls: 'md:col-span-4' },
  { src: 'environments/hero-driveway.webp', caption: 'Подъезд к вилле', cls: 'md:col-span-8' },
];

const PRINCIPLES = [
  { title: 'Архитектура', text: 'Каменные арки, высокие окна и тёмный гранит пола — пространство, в котором автомобиль читается как скульптура.' },
  { title: 'Свет', text: 'Тёплый направленный свет без бликов на лаке. Вечером зал освещён лишь фонарями двора.' },
  { title: 'Тишина', text: 'Один автомобиль в кадре, никаких витрин и ценников. Только форма, отражения и камень.' },
];

export default function ShowroomPage() {
  const root = useRef<HTMLDivElement>(null);
  useReveal(root);
  usePageTitle('Пространство');

  return (
    <div ref={root}>
      <section className="relative h-[100svh] min-h-[620px] overflow-hidden">
        <div className="absolute inset-0" data-parallax="0.2">
          <Img src="environments/showroom-wide.webp" alt="Зал с арочными окнами и 300 SL Roadster" className="h-full w-full scale-110 object-cover object-[70%_50%]" priority />
        </div>
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/50 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink to-transparent to-40%" />
        <div className="container-x relative flex h-full flex-col justify-end pb-20">
          <p className="eyebrow mb-6">Пространство</p>
          <SplitText as="h1" text={'Зал, построенный\nвокруг света'} className="display text-[clamp(3.2rem,9vw,8rem)]" />
          <p className="mt-6 max-w-md text-ivory/75">Кинематографические сцены, в которых живёт коллекция: камень, арки, мокрая брусчатка и вечерние фонари.</p>
        </div>
      </section>

      <section className="container-x py-24 md:py-36">
        <ul className="grid gap-12 md:grid-cols-3">
          {PRINCIPLES.map((p) => (
            <li key={p.title} className="border-t border-line pt-8">
              <h2 className="display text-4xl">{p.title}</h2>
              <p className="mt-4 text-ivory/70">{p.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="container-x pb-24 md:pb-36" aria-label="Галерея пространства">
        <ul className="grid gap-4 md:grid-cols-12">
          {GALLERY.map((g) => (
            <li key={g.src} className={g.cls}>
              <figure>
                <div className="overflow-hidden" data-reveal="mask">
                  <Img src={g.src} alt={g.caption} className="aspect-[16/10] h-full w-full object-cover md:aspect-auto md:h-[52vh]" />
                </div>
                <figcaption className="mt-3 text-sm text-muted">{g.caption}</figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-ink-2 py-24 md:py-32">
        <div className="container-x flex flex-col items-start justify-between gap-10 md:flex-row md:items-end">
          <SectionHeading eyebrow="Дальше" title={'Из зала —\nв мастерскую'}>
            Как машины из этих кадров возвращаются к заводскому состоянию — по шагам, от диагностики до сборки.
          </SectionHeading>
          <div className="flex flex-wrap gap-3">
            <Link to="/restoration" className="btn btn-primary">Реставрация</Link>
            <Link to="/car" className="btn">Автомобиль</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
