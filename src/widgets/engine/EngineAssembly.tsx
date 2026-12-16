import { useCallback, useEffect, useRef, useState } from 'react';
import { Boxes, Box as BoxIcon, Pause, Play, ScrollText } from 'lucide-react';
import { enginePartInfo, engineSteps, STEP_COUNT, stepAt, type ViewMode } from '@/entities/engine';
import type { EngineScene } from '@/features/engine3d/scene';
import { useSmoothScroll } from '@/app/SmoothScroll';
import { Hotspot } from '@/components/Hotspot';
import { Img } from '@/components/Img';
import { useInView } from '@/hooks/useInView';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { clamp } from '@/lib/math';
import { cn } from '@/lib/cn';
import { EngineStatic } from './EngineStatic';
import { PartPanel } from './PartPanel';

const HOTSPOT_IDS = Array.from(new Set(engineSteps.flatMap((s) => s.hotspots)));

const MODES: { id: ViewMode; label: string; icon: typeof Boxes }[] = [
  { id: 'scroll', label: 'Сборка', icon: ScrollText },
  { id: 'exploded', label: 'Разнесённый вид', icon: Boxes },
  { id: 'assembled', label: 'В сборе', icon: BoxIcon },
];

/**
 * Signature piece: a real-time 3D M198 that builds itself as you scroll.
 * 13 steps, 100vh of scroll each; scrolling back takes it apart, bolt by bolt.
 */
export function EngineAssembly() {
  const section = useRef<HTMLElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const photo = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const hotspots = useRef(new Map<string, HTMLElement>());
  const live = useRef({ mode: 'scroll' as ViewMode, paused: false, selected: null as string | null });

  const [step, setStep] = useState(1);
  const [mode, setMode] = useState<ViewMode>('scroll');
  const [selected, setSelected] = useState<string | null>(null);
  const [paused, setPaused] = useState(false);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const near = useInView(section, '60% 0px');
  const [armed, setArmed] = useState(false);
  if (near && !armed) setArmed(true);
  const lite = useMediaQuery('(max-width: 767px)');
  const { scrollTo } = useSmoothScroll();

  live.current = { mode, paused: paused || selected !== null, selected };

  useEffect(() => {
    if (!armed || failed) return;
    let disposed = false;
    let raf = 0;
    let scene: EngineScene | null = null;
    let frozen: number | null = null;
    let mix = 0;
    let lastStep = 0;
    const orbit = { az: 0, el: 0 };
    const drag = { on: false, x: 0, y: 0 };
    const t0 = performance.now();
    const vp = viewport.current!;

    const resize = () => {
      if (!scene) return;
      const w = vp.clientWidth, h = vp.clientHeight;
      scene.setSize(w, h, w >= 1024 ? { x: 0.13, y: 0.03 } : { x: 0, y: -0.1 });
    };
    const onDown = (e: PointerEvent) => {
      if (live.current.mode === 'scroll' && !live.current.selected) return;
      drag.on = true; drag.x = e.clientX; drag.y = e.clientY;
    };
    const onMove = (e: PointerEvent) => {
      if (!drag.on) return;
      orbit.az += (e.clientX - drag.x) * 0.006;
      orbit.el = clamp(orbit.el + (e.clientY - drag.y) * 0.004, -0.6, 0.8);
      drag.x = e.clientX; drag.y = e.clientY;
    };
    const onUp = () => (drag.on = false);

    import('@/features/engine3d/scene')
      .then(({ EngineScene }) => {
        if (disposed || !canvas.current) return;
        try {
          scene = new EngineScene(canvas.current, lite);
        } catch {
          setFailed(true);
          return;
        }
        resize();
        setReady(true);
        const tick = () => {
          raf = requestAnimationFrame(tick);
          const sec = section.current;
          if (!scene || !sec) return;
          const L = live.current;
          const rect = sec.getBoundingClientRect();
          if (rect.bottom < 0 || rect.top > window.innerHeight) return;
          const total = rect.height - window.innerHeight;
          const scrollP = clamp(total > 0 ? -rect.top / total : 0);
          if (L.paused) frozen ??= scrollP; else frozen = null;
          const p = frozen ?? scrollP;
          const target = L.mode === 'scroll' ? 0 : 1;
          mix += (target - mix) * 0.07;
          if (Math.abs(target - mix) < 0.001) mix = target;
          if (L.mode === 'scroll' && !L.selected && !drag.on) { orbit.az *= 0.92; orbit.el *= 0.92; }
          const selectedPart = L.selected ? scene.model.anchors[L.selected]?.[0] ?? null : null;
          scene.update({ progress: p, mode: L.mode, mix, selectedPart, time: (performance.now() - t0) / 1000, orbit });

          const handover = scene.handover;
          if (canvas.current) canvas.current.style.opacity = String(1 - handover);
          if (photo.current) {
            photo.current.style.opacity = String(handover);
            photo.current.style.transform = `scale(${1.1 - handover * 0.1})`;
          }
          const s = stepAt(p);
          const active = new Set(L.mode === 'scroll' ? engineSteps[s - 1].hotspots : engineSteps[11].hotspots);
          hotspots.current.forEach((el, id) => {
            const pos = scene!.anchorScreen(id);
            const partId = scene!.model.anchors[id]?.[0];
            const ok = !!pos && active.has(id) && handover < 0.05 && scene!.partOpacity(partId) > 0.97 && (!L.selected || L.selected === id);
            if (pos) el.style.transform = `translate3d(${pos.x.toFixed(1)}px, ${pos.y.toFixed(1)}px, 0)`;
            el.style.opacity = ok ? '1' : '0';
            el.style.pointerEvents = ok ? 'auto' : 'none';
            el.tabIndex = ok ? 0 : -1;
          });
          if (rail.current) rail.current.style.transform = `scaleY(${p.toFixed(4)})`;
          if (s !== lastStep) { lastStep = s; setStep(s); }
        };
        tick();
      })
      .catch(() => setFailed(true));

    const ro = new ResizeObserver(resize);
    ro.observe(vp);
    vp.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      vp.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      scene?.dispose();
    };
  }, [armed, lite, failed]);

  const goToStep = useCallback(
    (n: number) => {
      const el = section.current;
      if (!el) return;
      setSelected(null);
      setPaused(false);
      setMode('scroll');
      const top = el.getBoundingClientRect().top + window.scrollY;
      const total = el.offsetHeight - window.innerHeight;
      scrollTo(top + ((n - 1 + 0.9) / STEP_COUNT) * total);
    },
    [scrollTo],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setSelected(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  if (failed) return <EngineStatic />;
  const current =
    mode === 'exploded'
      ? { title: 'Разнесённый вид', text: 'Все узлы M198 разведены вдоль осей, по которым они ставятся на место. Нажмите на точку, чтобы прочитать о детали.' }
      : mode === 'assembled'
        ? { title: 'M198 в сборе', text: 'Рядная шестёрка 2 996 см³, непосредственный впрыск Bosch, сухой картер. Мотор работает на холостых — поверните его.' }
        : engineSteps[step - 1];
  const orbitable = mode !== 'scroll' || selected !== null;

  return (
    <section ref={section} className="relative bg-ink" style={{ height: `${STEP_COUNT * (lite ? 85 : 100) + 100}svh` }} aria-labelledby="assembly-title">
      <div ref={viewport} className={cn('sticky top-0 h-[100svh] overflow-hidden', orbitable && 'cursor-grab active:cursor-grabbing')}>
        <canvas ref={canvas} className={cn('absolute inset-0 h-full w-full transition-opacity duration-700', ready ? 'opacity-100' : 'opacity-0')} aria-label="Трёхмерная модель двигателя M198" role="img" />
        {!ready && <p className="mono-label absolute inset-0 grid place-items-center">Готовим 3D-модель…</p>}

        <div ref={photo} className="pointer-events-none absolute inset-0 opacity-0" aria-hidden="true">
          <Img src="cars/engine-bay.webp" alt="" className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-ink/85 via-ink/20 to-transparent" />
        </div>

        {HOTSPOT_IDS.map((id, i) => (
          <Hotspot
            key={id}
            ref={(el) => {
              if (el) hotspots.current.set(id, el);
              else hotspots.current.delete(id);
            }}
            label={`Деталь: ${enginePartInfo[id]?.name ?? id}`}
            active={selected === id}
            index={String(i + 1).padStart(2, '0')}
            onClick={() => setSelected(selected === id ? null : id)}
            className="left-0 top-0 z-20 opacity-0 transition-opacity duration-300"
            tabIndex={-1}
          />
        ))}

        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-ink via-ink/80 to-transparent px-[var(--gutter)] pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-16 lg:inset-y-0 lg:right-auto lg:flex lg:w-[34%] lg:flex-col lg:justify-center lg:bg-none lg:pb-0 lg:pt-0">
          <p className="mono-label tabular-nums">{mode === 'scroll' ? `Fig. ${String(step).padStart(2, '0')} / ${STEP_COUNT}` : 'Свободный просмотр'}</p>
          <h2 id="assembly-title" key={`t${mode}${step}`} className="display mt-3 text-[clamp(1.9rem,3.4vw,3.4rem)] motion-safe:animate-[captionin_.9s_var(--ease-expo)_both]">
            {current.title}
          </h2>
          <p key={`p${mode}${step}`} className="mt-3 max-w-sm text-sm text-ivory/70 motion-safe:animate-[captionin_.9s_.08s_var(--ease-expo)_both] md:text-[0.95rem]">
            {current.text}
          </p>
        </div>

        <nav aria-label="Шаги сборки" className="absolute right-[var(--gutter)] top-1/2 z-10 hidden -translate-y-1/2 lg:block">
          <div className="relative">
            <span className="absolute left-[5px] top-0 h-full w-px bg-ivory/15" aria-hidden="true" />
            <div ref={rail} className="absolute left-[5px] top-0 h-full w-px origin-top bg-champagne" aria-hidden="true" />
            <ol className="relative grid gap-[0.6rem]">
              {engineSteps.map((s) => (
                <li key={s.n}>
                  <button type="button" onClick={() => goToStep(s.n)} className="group flex items-center gap-3" aria-current={s.n === step ? 'step' : undefined} aria-label={`Шаг ${s.n}: ${s.title}`}>
                    <span className={cn('h-[11px] w-[11px] rotate-45 border transition-colors', s.n <= step ? 'border-champagne bg-ink' : 'border-ivory/30 bg-ink')} />
                    <span className={cn('font-mono text-[0.6rem] tracking-[0.18em] transition-colors', s.n === step ? 'text-ivory' : 'text-muted group-hover:text-ivory')}>
                      {String(s.n).padStart(2, '0')}
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </nav>

        <div className="absolute left-1/2 top-[calc(var(--header-h)+0.75rem)] z-20 flex -translate-x-1/2 items-center border border-line bg-ink/70 backdrop-blur lg:left-auto lg:right-[var(--gutter)] lg:translate-x-0">
          {MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                setSelected(null);
                setMode(m.id);
              }}
              aria-pressed={mode === m.id}
              className={cn('flex h-10 items-center gap-2 px-3 text-sm transition-colors sm:px-4', mode === m.id ? 'bg-ivory text-ink' : 'text-ivory/70 hover:text-ivory')}
            >
              <m.icon size={14} strokeWidth={1.25} aria-hidden="true" />
              <span className={m.id === 'scroll' ? '' : 'hidden sm:inline'}>{m.label}</span>
              <span className="sr-only sm:hidden">{m.id !== 'scroll' && m.label}</span>
            </button>
          ))}
          <button
            type="button"
            onClick={() => setPaused((v) => !v)}
            aria-pressed={paused}
            aria-label={paused ? 'Продолжить анимацию' : 'Остановить анимацию'}
            className="grid h-10 w-10 place-items-center border-l border-line text-ivory/70 hover:text-ivory"
          >
            {paused ? <Play size={14} strokeWidth={1.25} /> : <Pause size={14} strokeWidth={1.25} />}
          </button>
        </div>

        <PartPanel id={selected} onClose={() => setSelected(null)} />
        {(paused || selected || mode !== 'scroll') && (
          <p className="mono-label absolute left-1/2 top-[calc(var(--header-h)+3.6rem)] z-20 -translate-x-1/2 text-ivory/60 lg:left-auto lg:right-[var(--gutter)] lg:translate-x-0">
            {mode !== 'scroll' || selected ? 'Потяните, чтобы повернуть' : 'Анимация на паузе'}
          </p>
        )}
      </div>
    </section>
  );
}
