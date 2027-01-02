import { useMemo } from 'react';
import { useBloom } from '../../context/BloomContext';

const RINGS = [
  { key: 'bodyPct', label: 'Body', color: '#F08DAA', glow: 'rgba(240,141,170,0.55)', r: 58 },
  { key: 'mindPct', label: 'Mind', color: '#8AA4FF', glow: 'rgba(138,164,255,0.55)', r: 44 },
  { key: 'lifePct', label: 'Life', color: '#70D1A7', glow: 'rgba(112,209,167,0.55)', r: 30 },
];

export default function LifeBalanceWidget() {
  const { forestStats } = useBloom();

  const overall = useMemo(() => {
    const b = forestStats.bodyPct ?? 0;
    const m = forestStats.mindPct ?? 0;
    const l = forestStats.lifePct ?? 0;
    return Math.round((b + m + l) / 3);
  }, [forestStats.bodyPct, forestStats.mindPct, forestStats.lifePct]);

  return (
    <section
      aria-label="Life balance concentric rings"
      className="bloom-glass-card rounded-3xl p-5 flex flex-col justify-between gap-4"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="font-serif text-xl sm:text-2xl font-medium tracking-tight">
            Life balance
          </h2>
          <p className="text-xs opacity-65 mt-0.5">Body, mind &amp; rhythm</p>
        </div>
        <span className="text-xs font-semibold tabular-nums px-2.5 py-1 rounded-full bg-[var(--bloom-surface-alt)] border border-[var(--bloom-border)]">
          {overall}%
        </span>
      </div>

      <div className="flex items-center justify-between gap-4">
        {/* Glowing Concentric Rings */}
        <div className="relative w-[144px] h-[144px] shrink-0 flex items-center justify-center">
          <svg viewBox="0 0 144 144" className="w-full h-full -rotate-90 overflow-visible">
            <defs>
              {RINGS.map((ring) => (
                <filter key={`f_${ring.key}`} id={`ringGlow_${ring.key}`} x="-35%" y="-35%" width="170%" height="170%">
                  <feGaussianBlur stdDeviation="2.6" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              ))}
            </defs>

            {RINGS.map((ring) => {
              const pct = Math.max(0, Math.min(100, forestStats[ring.key] ?? 0));
              const circ = 2 * Math.PI * ring.r;
              const offset = circ - (pct / 100) * circ;
              return (
                <g key={ring.key}>
                  <circle
                    cx="72"
                    cy="72"
                    r={ring.r}
                    fill="none"
                    stroke="var(--bloom-border)"
                    strokeWidth="9"
                    opacity="0.45"
                  />
                  {pct > 0 && (
                    <circle
                      cx="72"
                      cy="72"
                      r={ring.r}
                      fill="none"
                      stroke={ring.color}
                      strokeWidth="9"
                      strokeLinecap="round"
                      strokeDasharray={circ}
                      strokeDashoffset={offset}
                      filter={`url(#ringGlow_${ring.key})`}
                      style={{
                        transition: 'stroke-dashoffset 700ms cubic-bezier(0.22, 1, 0.36, 1)',
                      }}
                    />
                  )}
                </g>
              );
            })}
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="font-serif text-xl font-medium tabular-nums leading-none">
              {overall}%
            </span>
          </div>
        </div>

        {/* Legend Pills */}
        <div className="flex-1 min-w-0 space-y-2.5">
          {RINGS.map((ring) => {
            const pct = Math.max(0, Math.min(100, forestStats[ring.key] ?? 0));
            return (
              <div key={ring.key} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-2 font-medium">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{
                        backgroundColor: ring.color,
                        boxShadow: `0 0 8px ${ring.glow}`,
                      }}
                    />
                    {ring.label}
                  </span>
                  <span className="font-semibold tabular-nums opacity-85">{pct}%</span>
                </div>
                <div className="h-1.5 rounded-full bg-[var(--bloom-surface-alt)] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{
                      width: `${pct}%`,
                      background: ring.color,
                      boxShadow: `0 0 8px ${ring.glow}`,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
