const STATS = [
  { value: 2996, unit: 'см³', label: 'рабочий объём' },
  { value: 215, unit: 'л.с.', label: 'при 5 800 об/мин' },
  { value: 50, unit: '°', label: 'наклон двигателя' },
  { value: 1858, unit: 'шт.', label: 'родстеров построено' },
];

/**
 * Engraved data plate, modelled on the riveted type plates of the period.
 * Numbers count up once when the plate scrolls into view.
 */
export function StatsStrip() {
  return (
    <section aria-label="Ключевые показатели" className="bg-ink py-16 md:py-24">
      <div className="container-x">
        <div className="relative mx-auto max-w-6xl border border-line-strong p-1.5">
          <div className="relative border border-line px-6 py-8 md:px-12 md:py-10">
            {['left-2 top-2', 'right-2 top-2', 'left-2 bottom-2', 'right-2 bottom-2'].map((p) => (
              <span key={p} className={`absolute ${p} h-1.5 w-1.5 rounded-full bg-ivory/25 shadow-[inset_0_0_0_1px_rgb(0_0_0/.6)]`} aria-hidden="true" />
            ))}
            <p className="mono-label mb-8 text-center">Typ W198 II · Motor M198</p>
            <dl className="grid grid-cols-2 gap-y-8 md:grid-cols-4">
              {STATS.map((s, i) => (
                <div key={s.label} className={`flex flex-col items-center text-center ${i % 2 ? 'border-l border-line' : ''} ${i === 2 ? 'md:border-l md:border-line' : ''}`}>
                  <dt className="order-2 mt-2 text-sm text-ivory/60">{s.label}</dt>
                  <dd className="display order-1 text-[clamp(2.6rem,5vw,4.4rem)] tabular-nums text-ivory">
                    <span data-count={s.value}>{s.value.toLocaleString('ru-RU')}</span>
                    <span className="ml-1 align-top font-mono text-sm text-ivory/50">{s.unit}</span>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
