import { Link } from 'react-router-dom';
import { Img } from '@/components/Img';
import { SectionHeading } from '@/components/SectionHeading';

const SCENES = [
  { src: 'environments/hero-courtyard.webp', caption: 'Двор после дождя', cls: 'md:col-span-7 md:row-span-2', ratio: 'aspect-[4/3] md:aspect-auto md:h-full' },
  { src: 'environments/hero-archway.webp', caption: 'Под аркой виллы', cls: 'md:col-span-5', ratio: 'aspect-[16/10]' },
  { src: 'environments/hero-driveway.webp', caption: 'Вечерний подъезд', cls: 'md:col-span-5', ratio: 'aspect-[16/10]' },
];

/** One car, several light situations — an editorial spread rather than a card grid. */
export function Album() {
  return (
    <section className="bg-ink py-28 md:py-40" aria-labelledby="album-title">
      <div className="container-x">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <SectionHeading eyebrow="Фотоальбом" title={'Один автомобиль,\nтри вечера'} />
          <Link to="/car" className="btn w-fit">Об автомобиле</Link>
        </div>
        <ul className="mt-16 grid gap-4 md:grid-cols-12 md:grid-rows-2">
          {SCENES.map((s) => (
            <li key={s.src} className={s.cls}>
              <figure className="h-full">
                <div className="h-full overflow-hidden" data-reveal="mask">
                  <Img src={s.src} alt={`300 SL Roadster: ${s.caption.toLowerCase()}`} className={`w-full object-cover ${s.ratio}`} />
                </div>
                <figcaption className="mt-3 text-sm text-muted">{s.caption}</figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
