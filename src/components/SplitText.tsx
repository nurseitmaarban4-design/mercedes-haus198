import { createElement, type ElementType } from 'react';
import { cn } from '@/lib/cn';

interface Props {
  as?: ElementType;
  /** Lines are separated by "\n". */
  text: string;
  className?: string;
  delay?: number;
  id?: string;
  /** Set false when a parent timeline animates the words itself. */
  reveal?: boolean;
}

/**
 * Accessible split headline: screen readers get the plain string,
 * the visual copy is split into masked words animated by useReveal.
 */
export function SplitText({ as = 'h2', text, className, delay, id, reveal = true }: Props) {
  const lines = text.split('\n');
  return createElement(
    as,
    { className: cn(className), 'data-reveal': reveal ? 'lines' : undefined, 'data-delay': delay, id, 'aria-label': text.replace(/\n/g, ' ') },
    lines.map((line, i) => (
      <span key={i} className="split-line" aria-hidden="true">
        {line.split(' ').map((w, j) => (
          <span key={j} className="split-word">
            {w}
            {j < line.split(' ').length - 1 ? ' ' : ''}
          </span>
        ))}
      </span>
    )),
  );
}
