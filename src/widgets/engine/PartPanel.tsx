import { X } from 'lucide-react';
import { enginePartInfo } from '@/entities/engine';
import { cn } from '@/lib/cn';

/** Detail sheet for the inspected component. Bottom sheet on mobile, side card on desktop. */
export function PartPanel({ id, onClose }: { id: string | null; onClose: () => void }) {
  const info = id ? enginePartInfo[id] : null;
  return (
    <aside
      aria-live="polite"
      aria-label={info ? `Деталь: ${info.name}` : undefined}
      className={cn(
        'absolute z-30 border border-line bg-ink-2/95 backdrop-blur transition-[transform,opacity] duration-700 ease-[var(--ease-expo)]',
        'inset-x-3 bottom-3 p-6 lg:inset-x-auto lg:bottom-auto lg:left-[var(--gutter)] lg:top-1/2 lg:w-[min(30rem,30vw)] lg:-translate-y-1/2 lg:p-9',
        info ? 'opacity-100' : 'pointer-events-none translate-y-6 opacity-0 lg:-translate-y-[45%]',
      )}
    >
      {info && (
        <>
          <div className="flex items-start justify-between gap-6">
            <p className="eyebrow">{info.meta}</p>
            <button type="button" onClick={onClose} className="-m-2 grid h-10 w-10 place-items-center text-ivory/70 hover:text-ivory" aria-label="Закрыть описание детали">
              <X size={18} strokeWidth={1.25} />
            </button>
          </div>
          <h3 className="display mt-4 text-4xl lg:text-5xl">{info.name}</h3>
          <p className="mt-4 text-sm leading-relaxed text-ivory/75 lg:text-base">{info.text}</p>
          <p className="mt-6 text-sm text-muted">Сборка на паузе. Esc или крестик — продолжить.</p>
        </>
      )}
    </aside>
  );
}
