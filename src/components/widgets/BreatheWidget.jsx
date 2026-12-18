import { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { useBloom } from '../../context/BloomContext';

const DURATIONS = [1, 3, 5, 10];
const INHALE_SECONDS = 4;
const CYCLE_SECONDS = 10; // 4s in + 6s out
const PETAL_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315];

export default function BreatheWidget() {
  const { completeBreathingSession } = useBloom();
  const [minutes, setMinutes] = useState(1);
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [completedNow, setCompletedNow] = useState(false);

  const totalSeconds = minutes * 60;

  useEffect(() => {
    if (!running) return undefined;
    const timer = setInterval(() => {
      setElapsed((prev) => {
        const next = prev + 1;
        if (next >= totalSeconds) {
          setRunning(false);
          setCompletedNow(true);
          completeBreathingSession(minutes);
          return totalSeconds;
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [running, totalSeconds, minutes, completeBreathingSession]);

  const secondsLeft = Math.max(0, totalSeconds - elapsed);
  const cyclePos = elapsed % CYCLE_SECONDS;
  const isInhale = running ? cyclePos < INHALE_SECONDS : false;

  const formattedRemaining = `${Math.floor(secondsLeft / 60)}:${String(secondsLeft % 60).padStart(2, '0')}`;

  let centerLabel = 'Begin';
  let subLabel = '';
  if (completedNow) {
    centerLabel = 'Logged';
    subLabel = `+${Math.max(10, minutes * 10)} XP · Meditation`;
  } else if (running) {
    centerLabel = isInhale ? 'Inhale...' : 'Exhale...';
    subLabel = formattedRemaining;
  }

  const handleToggle = () => {
    if (elapsed >= totalSeconds) {
      setElapsed(0);
      setCompletedNow(false);
      setRunning(true);
    } else {
      setCompletedNow(false);
      setRunning((r) => !r);
    }
  };

  const handleSelectDuration = (m) => {
    setRunning(false);
    setMinutes(m);
    setElapsed(0);
    setCompletedNow(false);
  };

  const petalScale = running ? (isInhale ? 1.22 : 0.88) : 0.96;
  const transitionDuration = running ? (isInhale ? '4s' : '6s') : '0.6s';

  return (
    <section
      aria-label="Guided breathing widget"
      className="breathe-card rounded-2xl border p-5 sm:p-6 shadow-bloom flex flex-col justify-between gap-4 transition-colors duration-300"
    >
      {/* Header Row: Breathe left + A minute is enough right */}
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="font-serif text-xl sm:text-2xl font-medium">Breathe</h2>
        <p className="text-xs font-medium breathe-card-muted text-right">
          A minute is enough
        </p>
      </div>

      {/* Center: 8 Overlapping Translucent Flower-Petal Circles */}
      <div className="flex flex-col items-center justify-center py-2">
        <button
          type="button"
          onClick={handleToggle}
          aria-label={running ? 'Pause breathing session' : 'Begin guided breathing session'}
          className="relative w-40 h-40 flex items-center justify-center cursor-pointer focus:outline-none group"
        >
          {/* Breathing scale container (4s expand / 6s contract) */}
          <div
            style={{
              transform: `scale(${petalScale})`,
              opacity: running && isInhale ? 1 : 0.9,
              transition: `transform ${transitionDuration} ease-in-out, opacity 1s ease`,
            }}
            className="absolute inset-0 flex items-center justify-center"
          >
            {/* Slow rotation ring while active */}
            <div
              className={`relative w-full h-full flex items-center justify-center ${
                running ? 'animate-lotus-spin' : ''
              }`}
            >
              {PETAL_ANGLES.map((deg, idx) => {
                const isSage = idx % 2 === 0;
                return (
                  <div
                    key={deg}
                    style={{
                      transform: `rotate(${deg}deg) translateY(-18px)`,
                      backgroundColor: isSage
                        ? 'rgba(154, 214, 194, 0.22)'
                        : 'rgba(168, 190, 232, 0.22)',
                    }}
                    className="absolute w-[74px] h-[74px] rounded-full transition-colors duration-500"
                  />
                );
              })}
            </div>
          </div>

          {/* Centered Cue Text directly inside the overlapping lotus */}
          <div className="relative z-10 flex flex-col items-center justify-center text-center pointer-events-none select-none">
            <span className="font-serif text-xl sm:text-[22px] font-medium tracking-tight leading-tight drop-shadow-xs">
              {centerLabel}
            </span>
            {subLabel && (
              <span className="text-[11px] font-medium breathe-card-muted mt-0.5 tabular-nums">
                {subLabel}
              </span>
            )}
          </div>
        </button>

        {completedNow && (
          <div className="mt-1 inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/15 text-[11px] font-semibold">
            <Sparkles className="w-3 h-3 text-[#9AD6C2]" />
            <span>Logged to Meditation &amp; Forest XP</span>
          </div>
        )}
      </div>

      {/* Bottom Centered Horizontal Duration Pills */}
      <div className="flex items-center justify-center gap-2 flex-wrap">
        {DURATIONS.map((m) => {
          const isSelected = minutes === m;
          return (
            <button
              key={m}
              type="button"
              onClick={() => handleSelectDuration(m)}
              style={
                isSelected
                  ? { backgroundColor: '#FFFFFF', color: '#1B2428' }
                  : undefined
              }
              className={`min-h-[34px] px-3.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                isSelected ? 'shadow-xs' : 'breathe-pill-inactive'
              }`}
            >
              {m} min
            </button>
          );
        })}
      </div>
    </section>
  );
}
