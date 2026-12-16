import { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { Logo } from '@/components/Logo';
import { cn } from '@/lib/cn';
import { MobileMenu } from './MobileMenu';
import { NAV } from './nav';


export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      setHidden(y > 400 && y > last + 4);
      if (y < last - 4) setHidden(false);
      last = y;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-ink focus:px-4 focus:py-2">
        К содержанию
      </a>
      <header
        className={cn(
          'fixed inset-x-0 top-0 z-50 transition-[transform,background-color,border-color] duration-700 ease-[var(--ease-expo)]',
          scrolled ? 'border-b border-line bg-ink/80 backdrop-blur-md' : 'border-b border-transparent',
          hidden && !open && '-translate-y-full',
        )}
      >
        <div className="container-x flex h-[var(--header-h)] items-center justify-between gap-6">
          <NavLink to="/" aria-label="Haus 198 — на главную" className="text-ivory">
            <Logo />
          </NavLink>
          <nav aria-label="Основная навигация" className="hidden lg:block">
            <ul className="flex items-center gap-9">
              {NAV.map((n) => (
                <li key={n.to}>
                  <NavLink to={n.to} className="link-underline pb-1 text-[0.78rem] tracking-[0.08em] text-ivory/80 transition-colors hover:text-ivory aria-[current=page]:text-ivory">
                    {n.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
          <div className="flex items-center gap-3">
            <NavLink to="/engineering" className="btn hidden min-h-10 px-5 sm:inline-flex">
              Собрать M198
            </NavLink>
            <button
              type="button"
              className="grid h-11 w-11 place-items-center border border-line text-ivory lg:hidden"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? 'Закрыть меню' : 'Открыть меню'}
              onClick={() => setOpen((o) => !o)}
            >
              {open ? <X size={18} strokeWidth={1.25} /> : <Menu size={18} strokeWidth={1.25} />}
            </button>
          </div>
        </div>
      </header>
      <MobileMenu open={open} onClose={() => setOpen(false)} />
    </>
  );
}
