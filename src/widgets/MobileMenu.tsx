import { useEffect, useRef } from 'react';
import { NavLink } from 'react-router-dom';
import { gsap } from '@/animations/gsap';
import { prefersReducedMotion } from '@/animations/reducedMotion';
import { cn } from '@/lib/cn';
import site from '@/data/site.json';
import { NAV } from './nav';

/** Full-height sheet designed for thumbs: large targets, credits at the bottom. */
export function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    document.documentElement.style.overflow = open ? 'hidden' : '';
    if (open && !prefersReducedMotion()) {
      gsap.fromTo(el.querySelectorAll('[data-item]'), { yPercent: 100, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, stagger: 0.05, duration: 0.9, ease: 'expo.out', delay: 0.1 });
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <div
      id="mobile-menu"
      ref={ref}
      className={cn(
        'fixed inset-0 z-40 flex flex-col bg-ink pt-[var(--header-h)] transition-[clip-path,visibility] duration-700 ease-[var(--ease-expo)] lg:hidden',
        open ? 'visible [clip-path:inset(0_0_0_0)]' : 'invisible [clip-path:inset(0_0_100%_0)]',
      )}
      aria-hidden={!open}
    >
      <nav aria-label="Мобильная навигация" className="container-x flex-1 overflow-y-auto pt-8">
        <ul>
          {[{ to: '/', label: 'Главная' }, ...NAV].map((n) => (
            <li key={n.to} className="overflow-hidden border-b border-line">
              <NavLink to={n.to} data-item="" onClick={onClose} className="block py-5 aria-[current=page]:text-champagne">
                <span className="display text-[2.4rem]">{n.label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <p className="container-x border-t border-line py-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-sm text-muted">
        {site.role} — {site.author}
      </p>
    </div>
  );
}
