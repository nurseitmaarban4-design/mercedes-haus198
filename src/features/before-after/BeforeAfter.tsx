import { useRef, useState, type PointerEvent } from 'react';
import { Img } from '@/components/Img';

/** Accessible before/after comparison: drag, tap or use the arrow keys (it is a real range input). */
export function BeforeAfter({ before, after, title }: { before: string; after: string; title: string }) {
  const [pos, setPos] = useState(50);
  const box = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  const fromPointer = (e: PointerEvent) => {
    const r = box.current?.getBoundingClientRect();
    if (!r) return;
    setPos(Math.min(100, Math.max(0, ((e.clientX - r.left) / r.width) * 100)));
  };

  return (
    <figure>
      <div
        ref={box}
        className="relative aspect-[4/5] touch-pan-y select-none overflow-hidden bg-ink-2"
        onPointerDown={(e) => {
          dragging.current = true;
          (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
          fromPointer(e);
        }}
        onPointerMove={(e) => dragging.current && fromPointer(e)}
        onPointerUp={() => (dragging.current = false)}
      >
        <Img src={after} alt={`${title}: после`} className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
          <Img src={before} alt={`${title}: до`} className="absolute inset-0 h-full w-full object-cover" />
        </div>
        <div className="pointer-events-none absolute inset-y-0 w-px bg-ivory" style={{ left: `${pos}%` }} aria-hidden="true">
          <span className="absolute top-1/2 left-1/2 grid h-10 w-10 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-ivory bg-ink/60 font-mono text-[0.6rem] backdrop-blur">
            ⟷
          </span>
        </div>
        <span className="mono-label absolute left-3 top-3 bg-ink/60 px-2 py-1">До</span>
        <span className="mono-label absolute right-3 top-3 bg-ink/60 px-2 py-1">После</span>
        <input
          type="range"
          min={0}
          max={100}
          value={Math.round(pos)}
          onChange={(e) => setPos(Number(e.target.value))}
          aria-label={`${title}: сравнение до и после`}
          className="absolute inset-x-0 bottom-0 h-10 w-full cursor-ew-resize opacity-0"
        />
      </div>
      <figcaption className="mt-4 flex justify-between">
        <span className="font-display text-2xl">{title}</span>
        <span className="mono-label">{Math.round(pos)} / 100</span>
      </figcaption>
    </figure>
  );
}
