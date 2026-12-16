import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { SplitText } from './SplitText';

interface Props {
  eyebrow?: string;
  title: string;
  children?: ReactNode;
  className?: string;
  align?: 'left' | 'center';
  as?: 'h1' | 'h2';
}

export function SectionHeading({ eyebrow, title, children, className, align = 'left', as = 'h2' }: Props) {
  return (
    <header className={cn('max-w-3xl', align === 'center' && 'mx-auto text-center', className)}>
      {eyebrow && <p className="eyebrow mb-5">{eyebrow}</p>}
      <SplitText as={as} text={title} className="display text-[clamp(2.6rem,6vw,5.5rem)] text-ivory" />
      {children && (
        <div className="mt-6 max-w-xl text-ivory/70">
          {children}
        </div>
      )}
    </header>
  );
}
