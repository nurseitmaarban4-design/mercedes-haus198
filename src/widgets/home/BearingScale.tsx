/** Engraved bearing scale (000°–330°) — a quiet instrument-panel motif across the hero. */
export function BearingScale() {
  const ticks = Array.from({ length: 73 }, (_, i) => i * 5);
  return (
    <svg viewBox="0 0 1440 40" preserveAspectRatio="none" className="h-10 w-full text-ivory/35">
      <line x1="0" y1="20" x2="1440" y2="20" stroke="currentColor" strokeWidth="0.5" data-hud-line="" />
      {ticks.map((d) => {
        const x = (d / 360) * 1440;
        const major = d % 30 === 0;
        return (
          <g key={d}>
            <line x1={x} x2={x} y1={major ? 10 : 15} y2={20} stroke="currentColor" strokeWidth={major ? 0.8 : 0.5} />
            {major && (
              <text x={x + 3} y={34} fontSize="8" fill="currentColor" fontFamily="IBM Plex Mono, monospace" letterSpacing="1">
                {String(d).padStart(3, '0')}°
              </text>
            )}
          </g>
        );
      })}
      <path d="M 594 4 L 600 12 L 606 4 Z" fill="#C7A778" />
    </svg>
  );
}
