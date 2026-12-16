import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { label: string; active?: boolean; index?: string };

/** Precision hotspot: a hairline ring with a pulse, label for screen readers. */
export const Hotspot = forwardRef<HTMLButtonElement, Props>(function Hotspot({ label, active, index, className, ...rest }, ref) {
  return (
    <button
      ref={ref}
      type="button"
      aria-label={label}
      aria-pressed={active}
      className={cn(
        'group absolute -translate-x-1/2 -translate-y-1/2 grid h-11 w-11 place-items-center rounded-full',
        className,
      )}
      {...rest}
    >
      <span
        className={cn(
          'absolute inset-1.5 rounded-full border transition-all duration-500',
          active ? 'scale-110 border-champagne bg-champagne/15' : 'border-ivory/60 group-hover:border-champagne',
        )}
      />
      <span className="absolute inset-1.5 animate-ping rounded-full border border-champagne/40 [animation-duration:2.4s] motion-reduce:hidden" />
      <span className={cn('relative h-1.5 w-1.5 rounded-full', active ? 'bg-champagne' : 'bg-ivory')} />
      {index && <span className="absolute left-full ml-1 font-mono text-[0.6rem] tracking-widest text-champagne">{index}</span>}
    </button>
  );
});
