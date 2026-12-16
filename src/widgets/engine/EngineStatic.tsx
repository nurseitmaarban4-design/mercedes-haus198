import { useState } from 'react';
import { engineSteps } from '@/entities/engine';
import { Img } from '@/components/Img';
import { cn } from '@/lib/cn';

/** Reduced-motion alternative: two still states and the full step list. */
export function EngineStatic() {
  const [view, setView] = useState<'assembled' | 'exploded'>('assembled');
  return (
    <section className="container-x py-24" aria-labelledby="assembly-static-title">
      <h2 id="assembly-static-title" className="display text-5xl">Сборка M198</h2>
      <div className="mt-8 flex gap-2" role="tablist" aria-label="Вид двигателя">
        {(['assembled', 'exploded'] as const).map((v) => (
          <button key={v} role="tab" aria-selected={view === v} onClick={() => setView(v)} className={cn('btn min-h-10', view === v && 'btn-primary')}>
            {v === 'assembled' ? 'В сборе' : 'Разнесённый вид'}
          </button>
        ))}
      </div>
      <div className="mt-10 grid gap-12 lg:grid-cols-2">
        <Img src={`engine/engine-${view}.webp`} alt={view === 'assembled' ? 'M198 в сборе' : 'M198, разнесённый вид'} className="mx-auto max-h-[70vh] w-auto" />
        <ol className="grid gap-5">
          {engineSteps.map((s) => (
            <li key={s.n} className="grid grid-cols-[3rem_1fr] border-b border-line pb-4">
              <span className="font-mono text-xs text-champagne">{String(s.n).padStart(2, '0')}</span>
              <div>
                <p className="font-display text-2xl">{s.title}</p>
                <p className="mt-1 text-sm text-muted">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
