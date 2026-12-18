import { useEffect, useRef, useState } from 'react';
import { ChevronsUpDown, Minus, Plus } from 'lucide-react';
import { getTodayKey, useBloom } from '../../context/BloomContext';

const GOAL_CYCLE = [6, 8, 10, 12];

// 22 fizz/splash bubbles clustered around the center water stream (streamX=130 ± 14px -> x: 117..143)
const FIZZ_BUBBLES = [
  { cx: 130, cy: 26, r: 2.8, op: 0.78, delay: '0s', dur: '1.6s' },
  { cx: 135, cy: 32, r: 2.0, op: 0.65, delay: '0.2s', dur: '1.8s' },
  { cx: 124, cy: 36, r: 3.0, op: 0.72, delay: '0.42s', dur: '2.0s' },
  { cx: 132, cy: 42, r: 1.7, op: 0.58, delay: '0.12s', dur: '1.7s' },
  { cx: 127, cy: 48, r: 2.4, op: 0.74, delay: '0.62s', dur: '1.9s' },
  { cx: 138, cy: 52, r: 1.6, op: 0.5, delay: '0.9s', dur: '2.1s' },
  { cx: 121, cy: 58, r: 2.2, op: 0.62, delay: '0.32s', dur: '1.85s' },
  { cx: 131, cy: 64, r: 2.9, op: 0.68, delay: '0.8s', dur: '2.2s' },
  { cx: 126, cy: 70, r: 1.8, op: 0.52, delay: '1.12s', dur: '1.8s' },
  { cx: 136, cy: 76, r: 2.5, op: 0.7, delay: '0.54s', dur: '2.0s' },
  { cx: 119, cy: 82, r: 1.5, op: 0.44, delay: '1.3s', dur: '2.1s' },
  { cx: 130, cy: 88, r: 2.6, op: 0.64, delay: '0.18s', dur: '2.25s' },
  { cx: 141, cy: 94, r: 1.9, op: 0.52, delay: '0.96s', dur: '1.9s' },
  { cx: 125, cy: 100, r: 2.9, op: 0.58, delay: '0.6s', dur: '2.3s' },
  { cx: 133, cy: 106, r: 1.5, op: 0.4, delay: '1.46s', dur: '1.95s' },
  { cx: 122, cy: 112, r: 2.1, op: 0.48, delay: '0.4s', dur: '2.15s' },
  { cx: 137, cy: 118, r: 1.8, op: 0.44, delay: '1.08s', dur: '2.05s' },
  { cx: 129, cy: 124, r: 2.4, op: 0.52, delay: '0.76s', dur: '2.25s' },
  { cx: 134, cy: 130, r: 1.4, op: 0.34, delay: '1.58s', dur: '1.9s' },
  { cx: 124, cy: 136, r: 2.0, op: 0.4, delay: '1.28s', dur: '2.2s' },
  { cx: 131, cy: 144, r: 1.6, op: 0.3, delay: '0.7s', dur: '2.05s' },
  { cx: 127, cy: 152, r: 1.8, op: 0.32, delay: '1.02s', dur: '2.2s' },
];

export default function WaterTracker() {
  const { data, setWaterCount, updateProfile } = useBloom();
  const today = getTodayKey();
  const count = data.waterByDate[today] ?? 0;
  const goal = data.profile.dailyWaterGoal || 8;

  const [isPouring, setIsPouring] = useState(false);
  const pourTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (pourTimerRef.current) clearTimeout(pourTimerRef.current);
    };
  }, []);

  const handlePour = () => {
    setWaterCount(today, count + 1);
    setIsPouring(false);
    requestAnimationFrame(() => {
      setIsPouring(true);
      if (pourTimerRef.current) clearTimeout(pourTimerRef.current);
      pourTimerRef.current = setTimeout(() => setIsPouring(false), 1500);
    });
  };

  const handleCycleGoal = () => {
    const idx = GOAL_CYCLE.indexOf(goal);
    const nextGoal = idx >= 0 ? GOAL_CYCLE[(idx + 1) % GOAL_CYCLE.length] : 8;
    updateProfile({ dailyWaterGoal: nextGoal });
  };

  // Glass geometry: Top rim x:68..192, y=78 -> Base x:82..178, y=245
  const rimY = 78;
  const baseY = 245;
  const waterTopLimit = 88;
  const waterBottom = 245;

  const fillRatio = Math.min(1, count / Math.max(1, goal));
  const waterSurfaceY = waterBottom - fillRatio * (waterBottom - waterTopLimit);

  // Horizontal measurement ticks along the right inner edge (1..goal)
  const ticks = Array.from({ length: goal }, (_, i) => {
    const glassNum = i + 1;
    const ratio = glassNum / goal;
    const y = waterBottom - ratio * (waterBottom - waterTopLimit);
    const wallProgress = (baseY - y) / (baseY - rimY);
    const rightWallX = 178 + wallProgress * 14 - 3;
    return {
      glassNum,
      y,
      xRight: rightWallX,
      xLeft: rightWallX - 10,
    };
  });

  // Stream drops from exact spout tip (130, 46) down to current water surface
  const streamStartY = 46;
  const waterTopY = count > 0 ? Math.max(92, waterSurfaceY + 6) : 240;
  const streamHeight = Math.max(20, waterTopY - streamStartY);

  return (
    <section
      aria-label="Drink water tracker"
      style={{
        background: 'radial-gradient(circle at 50% 42%, #263440 0%, #1B242B 88%)',
        borderColor: 'rgba(255, 255, 255, 0.06)',
      }}
      className="rounded-2xl border p-5 shadow-bloom flex flex-col justify-between gap-2 text-[#F1F5F9]"
    >
      {/* Top-Left Header */}
      <div>
        <h2 className="font-serif text-[26px] font-normal text-[#F1F5F9] leading-tight">
          Drink water
        </h2>
        <p className="text-xs sm:text-[13px] mt-0.5">
          <span className="font-semibold text-[#E2E8F0] tabular-nums">
            {count} of {goal}
          </span>{' '}
          <span className="text-[#8A9AA8]">glasses</span>
        </p>
      </div>

      {/* Centered Tapered Glass & Pouring Pitcher */}
      <div className="group/glass relative flex items-center justify-center">
        <svg
          viewBox="28 8 204 244"
          className="w-full max-w-[295px] h-[272px] sm:h-[292px] overflow-visible"
          role="img"
          aria-label={`Water tumbler filled ${count} of ${goal} glasses`}
        >
          <defs>
            <clipPath id="tumblerInteriorClip">
              <path d="M 68 78 L 192 78 L 178 238 Q 178 248 166 248 L 94 248 Q 82 248 82 238 Z" />
            </clipPath>

            <linearGradient id="steelWaterFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#73A2C9" stopOpacity="0.92" />
              <stop offset="52%" stopColor="#5684B0" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#3F6C99" stopOpacity="0.98" />
            </linearGradient>

            {/* Non-zero bounding box <rect> gradient (#FFFFFF -> #CBE4FA -> #8BBBE4) */}
            <linearGradient id="pourStreamRectGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.96" />
              <stop offset="50%" stopColor="#CBE4FA" stopOpacity="0.88" />
              <stop offset="100%" stopColor="#8BBBE4" stopOpacity="0.8" />
            </linearGradient>

            <clipPath id="curvyPitcherClip">
              <path d="M -28 -17 L -16 -14 L 17 -14 C 19 -10, 22 -2, 23 6 C 25 18, 20 26, 11 27 L -11 27 C -21 26, -26 17, -24 5 C -23 -3, -21 -9, -20 -12 Z" />
            </clipPath>
          </defs>

          {/* 1. GLASS BACK RIM & FROSTED BACKING */}
          <ellipse
            cx="130"
            cy="78"
            rx="62"
            ry="6.5"
            fill="rgba(255, 255, 255, 0.05)"
            stroke="rgba(255, 255, 255, 0.38)"
            strokeWidth="1.4"
          />
          <path
            d="M 68 78 L 192 78 L 178 238 Q 178 248 166 248 L 94 248 Q 82 248 82 238 Z"
            fill="rgba(255, 255, 255, 0.04)"
          />

          {/* 2. WATER FILL & CENTER BUBBLE PLUME (clipped inside tumbler) */}
          <g clipPath="url(#tumblerInteriorClip)">
            {count > 0 && (
              <g
                style={{
                  transform: `translateY(${waterSurfaceY}px)`,
                  transition: 'transform 0.65s cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              >
                <g className="animate-water-wave">
                  <path
                    d="M 0 3 Q 32 -3 64 3 T 128 3 T 192 3 T 256 3 T 320 3 L 320 200 L 0 200 Z"
                    fill="url(#steelWaterFill)"
                  />
                </g>

                <ellipse
                  cx="130"
                  cy="2"
                  rx="62"
                  ry="5.5"
                  fill="rgba(230, 243, 255, 0.28)"
                  stroke="rgba(235, 246, 255, 0.58)"
                  strokeWidth="1.4"
                />

                {/* Effervescent bubble plume clustered around streamX=130 ± 14px */}
                {FIZZ_BUBBLES.map((b, i) => (
                  <circle
                    key={i}
                    cx={b.cx}
                    cy={b.cy}
                    r={b.r}
                    fill="#FFFFFF"
                    opacity={isPouring ? Math.min(0.92, b.op + 0.16) : b.op}
                    className="animate-bubble-rise"
                    style={{
                      animationDelay: b.delay,
                      animationDuration: b.dur,
                    }}
                  />
                ))}
              </g>
            )}
          </g>

          {/* 3. VERTICAL POURING WATER STREAM (unclipped above rim -> enters water surface) */}
          <rect
            x="128"
            y={streamStartY}
            width="4.5"
            height={streamHeight}
            rx="2.25"
            fill="url(#pourStreamRectGrad)"
            style={{
              opacity: isPouring ? 1 : 0,
              transition: 'opacity 0.2s ease',
            }}
          />

          {/* 4. 3 FROSTED ICE CUBES (partially overlapping where stream enters water) */}
          <g clipPath="url(#tumblerInteriorClip)">
            {count > 0 && (
              <g
                style={{
                  transform: `translateY(${waterSurfaceY}px)`,
                  transition: 'transform 0.65s cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              >
                <g className="animate-ice-bob" style={{ transformOrigin: '104px 6px' }}>
                  <rect
                    x="91"
                    y="-8"
                    width="24"
                    height="24"
                    rx="6"
                    transform="rotate(-14 103 4)"
                    fill="rgba(235, 245, 255, 0.45)"
                    stroke="rgba(255, 255, 255, 0.7)"
                    strokeWidth="1.4"
                  />
                </g>

                <g
                  className="animate-ice-bob"
                  style={{ transformOrigin: '130px 7px', animationDelay: '0.55s' }}
                >
                  <rect
                    x="118"
                    y="-5"
                    width="23"
                    height="23"
                    rx="6"
                    transform="rotate(10 129.5 6.5)"
                    fill="rgba(235, 245, 255, 0.44)"
                    stroke="rgba(255, 255, 255, 0.7)"
                    strokeWidth="1.4"
                  />
                </g>

                <g
                  className="animate-ice-bob"
                  style={{ transformOrigin: '154px 6px', animationDelay: '1.1s' }}
                >
                  <rect
                    x="142"
                    y="-7"
                    width="24"
                    height="24"
                    rx="6"
                    transform="rotate(-8 154 5)"
                    fill="rgba(235, 245, 255, 0.45)"
                    stroke="rgba(255, 255, 255, 0.7)"
                    strokeWidth="1.4"
                  />
                </g>
              </g>
            )}
          </g>

          {/* 5. GLASS FRONT OUTLINE, REFLECTIONS & MEASUREMENT TICKS */}
          <path
            d="M 76 92 L 88 232"
            stroke="rgba(255, 255, 255, 0.34)"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            d="M 83 96 L 94 226"
            stroke="rgba(255, 255, 255, 0.32)"
            strokeWidth="1"
            strokeLinecap="round"
          />
          <g>
            {ticks.map((t) => (
              <line
                key={t.glassNum}
                x1={t.xLeft}
                y1={t.y}
                x2={t.xRight}
                y2={t.y}
                stroke="rgba(255, 255, 255, 0.35)"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            ))}
          </g>
          <path
            d="M 68 78 L 192 78 L 178 238 Q 178 248 166 248 L 94 248 Q 82 248 82 238 Z"
            fill="none"
            stroke="rgba(255, 255, 255, 0.34)"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          {/* Front lower rim highlight arc */}
          <path
            d="M 68 78 A 62 6.5 0 0 0 192 78"
            fill="none"
            stroke="rgba(255, 255, 255, 0.52)"
            strokeWidth="1.5"
          />

          {/* 6. PITCHER ON TOP OF THE STREAM START */}
          <g
            transform={
              isPouring
                ? 'translate(169, 44) rotate(-35) scale(1.18)'
                : 'translate(178, 38) rotate(-18) scale(1.14)'
            }
            className={
              isPouring
                ? 'opacity-100'
                : 'opacity-0 group-hover/glass:opacity-90'
            }
            style={{
              transition:
                'transform 0.38s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.32s ease',
            }}
          >
            <g clipPath="url(#curvyPitcherClip)">
              <rect
                x="-40"
                y="1"
                width="84"
                height="48"
                transform="rotate(35)"
                fill="#6BA0CC"
                opacity="0.9"
              />
            </g>

            <path
              d="M 18 -8 C 33 -8, 34 15, 20 17"
              fill="none"
              stroke="rgba(255, 255, 255, 0.85)"
              strokeWidth="2.5"
              strokeLinecap="round"
            />

            <path
              d="M -28 -17 L -16 -14 L 17 -14 C 19 -10, 22 -2, 23 6 C 25 18, 20 26, 11 27 L -11 27 C -21 26, -26 17, -24 5 C -23 -3, -21 -9, -20 -12 Z"
              fill="rgba(225, 238, 250, 0.28)"
              stroke="rgba(255, 255, 255, 0.82)"
              strokeWidth="1.9"
              strokeLinejoin="round"
            />
          </g>
        </svg>

        {/* Floating Circular Solid White Target Stepper */}
        <button
          type="button"
          onClick={handleCycleGoal}
          title={`Daily goal: ${goal} glasses (click to cycle 6 / 8 / 10 / 12)`}
          aria-label={`Cycle daily water goal (currently ${goal} glasses)`}
          style={{ backgroundColor: '#FFFFFF', color: '#1E293B' }}
          className="absolute right-1 sm:right-2 top-[34%] w-8 h-8 rounded-full shadow-md flex items-center justify-center hover:scale-105 active:scale-95 transition-transform cursor-pointer"
        >
          <ChevronsUpDown className="w-4 h-4" strokeWidth={2.2} />
        </button>
      </div>

      {/* Footer Controls */}
      <div className="flex items-center gap-2.5 pt-1">
        <button
          type="button"
          onClick={() => setWaterCount(today, count - 1)}
          disabled={count <= 0}
          aria-label="Remove one glass of water"
          className="w-11 h-11 rounded-full bg-white/[0.06] hover:bg-white/10 disabled:opacity-35 border border-white/10 text-[#E2E8F0] flex items-center justify-center transition-colors cursor-pointer shrink-0"
        >
          <Minus className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={handlePour}
          style={{ backgroundColor: '#4E7FA8' }}
          className="flex-1 min-h-[44px] px-4 rounded-2xl hover:brightness-110 active:scale-[0.98] text-white text-sm font-semibold flex items-center justify-center gap-2 shadow-[0_6px_20px_-6px_rgba(78,127,168,0.5)] transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Pour a glass</span>
        </button>
      </div>
    </section>
  );
}
