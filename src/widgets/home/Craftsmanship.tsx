import { Link } from 'react-router-dom';
import { Img } from '@/components/Img';
import { SplitText } from '@/components/SplitText';

export function Craftsmanship() {
  return (
    <section className="relative overflow-hidden bg-ink py-28 md:py-0" aria-labelledby="craft-title">
      <div className="grid md:min-h-[90svh] md:grid-cols-12">
        <div className="relative overflow-hidden md:col-span-7" data-reveal="mask">
          <Img src="cars/detail-ornament.webp" alt="Звезда на капоте 300 SL крупным планом" className="aspect-[4/3] h-full w-full object-cover md:aspect-auto" />
        </div>
        <div className="container-x flex flex-col justify-center gap-6 pt-12 md:col-span-5 md:px-16 md:pt-0">
          <p className="eyebrow">Реставрация</p>
          <SplitText as="h2" id="craft-title" text={'Ремесло,\nкоторое не стареет'} className="display text-[clamp(2.6rem,5vw,4.8rem)]" />
          <p className="max-w-md text-ivory/70">
            Хорошая реставрация незаметна: оригинальные чертежи, заводские допуски и детали эпохи вместо «лучше, чем новый».
          </p>
          <Link to="/restoration" className="link-underline mt-2 w-fit pb-1 text-ivory">
            Шесть этапов реставрации
          </Link>
        </div>
      </div>
    </section>
  );
}
