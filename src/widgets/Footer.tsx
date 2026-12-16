import { NavLink } from 'react-router-dom';
import { Logo } from '@/components/Logo';
import site from '@/data/site.json';
import { NAV } from './nav';

const STACK = ['React', 'TypeScript', 'Vite', 'Tailwind CSS', 'GSAP + ScrollTrigger', 'Lenis'];

export function Footer() {
  return (
    <footer className="relative border-t border-line bg-ink pt-20">
      <div className="container-x grid gap-14 pb-14 md:grid-cols-12">
        <div className="md:col-span-5">
          <Logo className="text-ivory" />
          <p className="mt-8 max-w-sm text-ivory/70">
            Цифровой музей одного автомобиля: Mercedes-Benz 300 SL Roadster, его двигатель M198 и ремесло реставрации.
          </p>
        </div>
        <nav aria-label="Навигация в подвале" className="md:col-span-3">
          <p className="mb-5 text-sm text-muted">Разделы</p>
          <ul className="grid gap-3">
            {NAV.map((n) => (
              <li key={n.to}>
                <NavLink to={n.to} className="link-underline text-ivory/80 hover:text-ivory">{n.label}</NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="md:col-span-4">
          <p className="mb-5 text-sm text-muted">О проекте</p>
          <p className="text-ivory/80">
            {site.role} — {site.author}
          </p>
          <p className="mt-3 font-mono text-xs leading-relaxed text-muted">{STACK.join(', ')}</p>
        </div>
      </div>
      <div className="container-x border-t border-line py-6 text-xs leading-relaxed text-muted">
        <p className="max-w-3xl">© {site.year} {site.brand}. {site.disclaimer}</p>
      </div>
    </footer>
  );
}
