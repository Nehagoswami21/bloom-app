import { Zap } from 'lucide-react';
import { getTodayKey, useBloom } from '../../context/BloomContext';

const MOOD_OPTIONS = [
  { id: 'Rough', emoji: '😣', label: 'Rough' },
  { id: 'Low', emoji: '😕', label: 'Low' },
  { id: 'Okay', emoji: '😐', label: 'Okay' },
  { id: 'Good', emoji: '🙂', label: 'Good' },
  { id: 'Great', emoji: '😄', label: 'Great' },
];

export default function MoodCheckIn() {
  const { data, setMoodForDate } = useBloom();
  const today = getTodayKey();
  const todayMood = data.moodByDate[today] || { mood: 'Good', energy: 7 };
  const energy = Math.min(10, Math.max(1, todayMood.energy ?? 7));
  const energyPct = ((energy - 1) / 9) * 100;

  return (
    <section className="rounded-2xl bg-[#1B1D22] border border-[#2A2D35] p-5 shadow-bloom flex flex-col justify-between gap-4 text-[#F3F4F6]">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-serif text-xl font-medium text-[#F9FAFB]">
          How do you feel?
        </h2>
        <span className="px-2.5 py-0.5 rounded-full bg-[#FBBF24]/15 border border-[#FBBF24]/25 text-[11px] font-semibold text-[#FDE68A]">
          {todayMood.mood}
        </span>
      </div>

      {/* 5 Yellow Emoji Faces */}
      <div className="grid grid-cols-5 gap-1.5">
        {MOOD_OPTIONS.map((option) => {
          const isSelected = todayMood.mood === option.id;
          return (
            <button
              key={option.id}
              type="button"
              onClick={() => setMoodForDate(today, option.id, energy)}
              aria-pressed={isSelected}
              className={`min-h-[60px] rounded-xl px-1 py-2 flex flex-col items-center justify-center gap-1 border transition-all cursor-pointer active:scale-95 ${
                isSelected
                  ? 'bg-[#FBBF24]/15 border-[#FBBF24]/50 text-[#FDE68A]'
                  : 'bg-white/[0.03] hover:bg-white/[0.07] border-transparent text-[#9CA3AF]'
              }`}
            >
              <span className="text-xl leading-none" role="img" aria-hidden="true">
                {option.emoji}
              </span>
              <span className="text-[10px] font-semibold">{option.label}</span>
            </button>
          );
        })}
      </div>

      {/* Energy Slider */}
      <div className="rounded-xl bg-[#14161B] border border-[#262932] p-3.5 space-y-2">
        <div className="flex items-center justify-between">
          <label
            htmlFor="mood-energy-slider"
            className="text-xs font-medium text-[#9CA3AF] flex items-center gap-1.5"
          >
            <Zap className="w-3.5 h-3.5 text-[#FBBF24]" />
            <span>How&apos;s your energy?</span>
          </label>
          <span className="text-xs font-semibold text-[#FDE68A] tabular-nums">
            {energy}/10
          </span>
        </div>

        <input
          id="mood-energy-slider"
          type="range"
          min={1}
          max={10}
          step={1}
          value={energy}
          onChange={(e) => setMoodForDate(today, todayMood.mood, Number(e.target.value))}
          className="w-full bloom-slider cursor-pointer"
          style={{
            background: `linear-gradient(to right, #F59E0B 0%, #F59E0B ${energyPct}%, var(--bloom-border) ${energyPct}%, var(--bloom-border) 100%)`,
          }}
        />
      </div>
    </section>
  );
}
