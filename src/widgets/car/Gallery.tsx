import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { Img } from '@/components/Img';
import { cn } from '@/lib/cn';

/** Thumbnail strip + full-screen lightbox with swipe and keyboard navigation. */
export function Gallery({ images, title }: { images: string[]; title: string }) {
  const [index, setIndex] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const touchX = useRef<number | null>(null);
  const n = images.length;
  const go = useCallback((d: number) => setIndex((i) => (i === null ? i : (i + d + n) % n)), [n]);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (index !== null && !d.open) d.showModal();
    if (index === null && d.open) d.close();
  }, [index]);

  useEffect(() => {
    if (index === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [index, go]);

  return (
    <>
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-5">
        {images.map((src, i) => (
          <li key={src} className={cn(i === 0 && 'col-span-2 row-span-2')}>
            <button type="button" onClick={() => setIndex(i)} className="group block h-full w-full overflow-hidden" aria-label={`Открыть фото ${i + 1} из ${n}`}>
              <Img src={src} alt="" className="aspect-square h-full w-full object-cover transition-transform duration-[1.2s] ease-[var(--ease-expo)] group-hover:scale-105" />
            </button>
          </li>
        ))}
      </ul>
      <dialog
        ref={dialog}
        onClose={() => setIndex(null)}
        className="m-0 h-full max-h-none w-full max-w-none bg-ink/95 text-ivory backdrop:bg-ink/90"
        aria-label={`Галерея: ${title}`}
        onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touchX.current === null) return;
          const dx = e.changedTouches[0].clientX - touchX.current;
          if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
          touchX.current = null;
        }}
      >
        {index !== null && (
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between px-5 py-4">
              <p className="mono-label tabular-nums">{String(index + 1).padStart(2, '0')} / {String(n).padStart(2, '0')}</p>
              <button type="button" onClick={() => setIndex(null)} className="grid h-11 w-11 place-items-center" aria-label="Закрыть галерею">
                <X size={20} strokeWidth={1.25} />
              </button>
            </div>
            <div className="relative flex flex-1 items-center justify-center px-4 md:px-20">
              <Img key={images[index]} src={images[index]} alt={`${title}, фото ${index + 1}`} className="max-h-full max-w-full object-contain motion-safe:animate-[captionin_.6s_var(--ease-expo)_both]" loading="eager" />
              <button type="button" onClick={() => go(-1)} className="absolute left-2 top-1/2 hidden h-12 w-12 -translate-y-1/2 place-items-center border border-line bg-ink/60 md:grid" aria-label="Предыдущее фото">
                <ChevronLeft size={18} strokeWidth={1.25} />
              </button>
              <button type="button" onClick={() => go(1)} className="absolute right-2 top-1/2 hidden h-12 w-12 -translate-y-1/2 place-items-center border border-line bg-ink/60 md:grid" aria-label="Следующее фото">
                <ChevronRight size={18} strokeWidth={1.25} />
              </button>
            </div>
            <p className="mono-label py-4 text-center md:hidden">Листайте влево и вправо</p>
          </div>
        )}
      </dialog>
    </>
  );
}
