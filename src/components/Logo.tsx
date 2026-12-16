import { cn } from '@/lib/cn';
import site from '@/data/site.json';

/** Wordmark: an engraved "198" seal and the house name. Deliberately not the three-pointed star. */
export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn('flex items-center gap-3', className)}>
      <svg viewBox="0 0 40 40" className="h-9 w-9 shrink-0" aria-hidden="true">
        <circle cx="20" cy="20" r="18.5" fill="none" stroke="currentColor" strokeWidth="0.8" opacity="0.9" />
        <circle cx="20" cy="20" r="15" fill="none" stroke="#C7A778" strokeWidth="0.6" strokeDasharray="0.8 2.2" />
        <text x="20" y="24.2" textAnchor="middle" fontFamily="Cormorant Garamond, Georgia, serif" fontSize="12.5" fill="currentColor">
          198
        </text>
      </svg>
      <span className="leading-none">
        <span className="block font-display text-[1.3rem] tracking-wide">{site.brand}</span>
        <span className="mt-1 block font-mono text-[0.56rem] uppercase tracking-[0.28em] text-muted">{site.descriptor}</span>
      </span>
    </span>
  );
}
