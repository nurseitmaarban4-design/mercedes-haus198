import { Link } from 'react-router-dom';
import { Img } from '@/components/Img';
import { SplitText } from '@/components/SplitText';

/**
 * Closing panorama built from three photographic strata (peaks, lake, road),
 * each on its own parallax speed and blended with soft masks.
 */
export function FinalPanorama() {
  const fade = (dir: 'top' | 'bottom' | 'both') =>
    ({
      maskImage:
        dir === 'both'
          ? 'linear-gradient(180deg, transparent, #000 22%, #000 78%, transparent)'
          : `linear-gradient(${dir === 'top' ? '180deg' : '0deg'}, transparent, #000 30%)`,
      WebkitMaskImage:
        dir === 'both'
          ? 'linear-gradient(180deg, transparent, #000 22%, #000 78%, transparent)'
          : `linear-gradient(${dir === 'top' ? '180deg' : '0deg'}, transparent, #000 30%)`,
    }) as const;

  return (
    <section className="relative h-[130svh] min-h-[760px] overflow-hidden bg-ink" aria-labelledby="panorama-title">
      <div className="absolute inset-x-0 top-0 h-[70%]" style={fade('bottom')}>
        <div data-parallax="0.12" className="h-full w-full">
          <Img src="environments/divider-mountains.webp" alt="" className="h-full w-full scale-110 object-cover" />
        </div>
      </div>
      <div className="absolute inset-x-0 top-[30%] h-[45%] mix-blend-lighten" style={fade('both')}>
        <div data-parallax="0.3" className="h-full w-full">
          <Img src="environments/banner-lake.webp" alt="" className="h-full w-full object-cover opacity-70" />
        </div>
      </div>
      <div className="absolute inset-x-0 bottom-0 h-[58%]" style={fade('top')}>
        <div data-parallax="0.45" className="h-full w-full">
          <Img src="environments/hero-alpine.webp" alt="300 SL Roadster на альпийском серпантине" className="h-full w-full object-cover" />
        </div>
      </div>
      <div className="absolute inset-0 bg-gradient-to-b from-ink via-transparent to-ink" aria-hidden="true" />
      <div className="container-x relative flex h-[52%] flex-col items-center justify-end text-center">
        <SplitText as="h2" id="panorama-title" text={'Дорога, ради которой\nего построили'} className="display max-w-4xl text-[clamp(2.6rem,7vw,6.5rem)]" />
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Link to="/engineering" className="btn btn-primary">Собрать M198</Link>
          <Link to="/car" className="btn">Об автомобиле</Link>
        </div>
      </div>
    </section>
  );
}
