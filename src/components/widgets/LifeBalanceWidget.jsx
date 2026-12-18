import { useBloom } from '../../context/BloomContext';

export default function LifeBalanceWidget() {
  const { forestStats } = useBloom();
  const { bodyPct, mindPct, lifePct, overallBalance } = forestStats;

  const rings = [
    { label: 'Body', pct: bodyPct, r: 58, color: '#E888A6', track: '#2D2129' },
    { label: 'Mind', pct: mindPct, r: 44, color: '#7D97F4', track: '#222638' },
    { label: 'Life', pct: lifePct, r: 30, color: '#74C9A5', track: '#1E2E29' },
  ];

  return (
    <section className="rounded-2xl bg-[#1B1D22] border border-[#2A2D35] p-5 shadow-bloom flex flex-col justify-between gap-3 text-[#F3F4F6]">
      <div>
        <h2 className="font-serif text-xl sm:text-2xl font-medium text-[#F9FAFB]">
          Life balance
        </h2>
        <p className="text-xs text-[#9CA3AF] mt-0.5">7-day pillar harmony</p>
      </div>

      {/* Concentric Circular Rings */}
      <div className="flex items-center justify-center py-1">
        <div className="relative w-36 h-36 flex items-center justify-center">
          <svg width="144" height="144" className="-rotate-90">
            {rings.map((ring) => {
              const c = 2 * Math.PI * ring.r;
              const offset = c - (Math.min(100, Math.max(0, ring.pct)) / 100) * c;
              return (
                <g key={ring.label}>
                  <circle
                    cx="72"
                    cy="72"
                    r={ring.r}
                    fill="none"
                    stroke={ring.track}
                    strokeWidth="9"
                  />
                  <circle
                    cx="72"
                    cy="72"
                    r={ring.r}
                    fill="none"
                    stroke={ring.color}
                    strokeWidth="9"
                    strokeLinecap="round"
                    strokeDasharray={c}
                    strokeDashoffset={offset}
                    style={{ transition: 'stroke-dashoffset 0.6s cubic-bezier(0.22, 1, 0.36, 1)' }}
                  />
                </g>
              );
            })}
          </svg>
          <span className="absolute font-serif text-lg font-semibold text-[#F9FAFB] tabular-nums">
            {overallBalance}%
          </span>
        </div>
      </div>

      {/* Legend */}
      <div className="grid grid-cols-3 gap-2 pt-1">
        {rings.map((ring) => (
          <div
            key={ring.label}
            className="rounded-xl bg-[#14161B] border border-[#262932] px-2.5 py-2 text-center"
          >
            <div className="flex items-center justify-center gap-1.5">
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: ring.color }} />
              <span className="text-[11px] font-medium text-[#9CA3AF]">{ring.label}</span>
            </div>
            <p className="text-xs font-bold text-[#F3F4F6] mt-0.5 tabular-nums">{ring.pct}%</p>
          </div>
        ))}
      </div>
    </section>
  );
}
