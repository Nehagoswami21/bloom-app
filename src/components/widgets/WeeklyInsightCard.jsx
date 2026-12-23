import { useMemo } from 'react';
import {
  ArrowRight,
  Droplets,
  HeartPulse,
  Moon,
  Smile,
  Sparkles,
  Sprout,
  TrendingUp,
} from 'lucide-react';
import { getTodayKey, useBloom } from '../../context/BloomContext';
import { buildWeeklyInsights } from '../../utils/weeklyInsights';

export default function WeeklyInsightCard({ compact = false }) {
  const { data, setActiveTab } = useBloom();
  const today = getTodayKey();

  const insights = useMemo(() => buildWeeklyInsights(data, today), [data, today]);

  if (compact) {
    return (
      <section className="rounded-2xl bg-[#1B1D22] border border-[#2A2D35] px-4 py-3.5 sm:px-5 sm:py-4 shadow-bloom flex flex-col md:flex-row md:items-center justify-between gap-3 text-[#F3F4F6]">
        <div className="space-y-1.5 min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#4B8BF5]/15 border border-[#4B8BF5]/30 text-[10.5px] font-semibold text-[#9EC4EE]">
              <Sparkles className="w-3 h-3" />
              Weekly Check-Up
            </span>
            <h3 className="font-serif text-base sm:text-lg font-medium text-[#F9FAFB]">
              {insights.headline}
            </h3>
          </div>

          <p className="text-xs text-[#C7CCD6] leading-relaxed">
            {insights.suggestions[0]}
          </p>

          <div className="flex flex-wrap items-center gap-1.5 pt-0.5 text-[11px] font-semibold">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/[0.05] border border-white/10 text-[#CBD5E1] tabular-nums">
              <Moon className="w-3 h-3 text-[#F7DC94]" />
              {insights.sleep.avg !== null ? `${insights.sleep.avg}h` : '—'}
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/[0.05] border border-white/10 text-[#CBD5E1]">
              <Smile className="w-3 h-3 text-[#FBBF24]" />
              {insights.mood.label}
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/[0.05] border border-white/10 text-[#CBD5E1] tabular-nums">
              <Droplets className="w-3 h-3 text-[#6CA7E8]" />
              {insights.hydration.avg !== null
                ? `${insights.hydration.avg}/${insights.hydration.goal}`
                : '—'}
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/[0.05] border border-white/10 text-[#CBD5E1] tabular-nums">
              <Sprout className="w-3 h-3 text-[#7ED493]" />
              {insights.habits.pct !== null ? `${insights.habits.pct}%` : '—'}
            </span>
            {insights.health.symptomDays > 0 && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#E58D9D]/15 border border-[#E58D9D]/35 text-[#FCE7F3] tabular-nums">
                <HeartPulse className="w-3 h-3" />
                {insights.health.symptomDays} rest d
              </span>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setActiveTab('sunday-reset')}
          className="self-start md:self-center shrink-0 min-h-[38px] px-3.5 rounded-xl bg-white/[0.06] hover:bg-white/12 border border-[#2E323D] text-xs font-semibold text-[#F3F4F6] inline-flex items-center gap-1.5 cursor-pointer transition-colors"
        >
          <span>Full check-up</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </section>
    );
  }

  return (
    <section className="rounded-3xl bg-[#1B1D22] border border-[#2A2D35] p-5 sm:p-6 shadow-bloom space-y-5 text-[#F3F4F6]">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2.5">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#9EC4EE] flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Weekly Check-Up &amp; Suggestion · Past 7 Days</span>
          </p>
          <h2 className="font-serif text-2xl sm:text-3xl font-medium text-[#F9FAFB] mt-1">
            {insights.headline}
          </h2>
          <p className="text-xs sm:text-sm text-[#9CA3AF] mt-1">{insights.summary}</p>
        </div>
      </div>

      {/* 5 Live Domain Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
        <div className="rounded-2xl bg-[#141518] border border-[#2A2D35] p-3.5">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#9CA3AF]">
            <Moon className="w-3.5 h-3.5 text-[#F7DC94]" />
            <span>Sleep Avg</span>
          </div>
          <p className="font-serif text-xl font-medium text-[#F9FAFB] mt-1 tabular-nums">
            {insights.sleep.avg !== null ? `${insights.sleep.avg}h` : '—'}
          </p>
          <p className="text-[10.5px] text-[#9CA3AF]">
            {insights.sleep.count}/7 logged
            {insights.sleep.debt !== null && insights.sleep.debt > 0.2
              ? ` · -${insights.sleep.debt}h debt`
              : ''}
          </p>
        </div>

        <div className="rounded-2xl bg-[#141518] border border-[#2A2D35] p-3.5">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#9CA3AF]">
            <Smile className="w-3.5 h-3.5 text-[#FBBF24]" />
            <span>Mood</span>
          </div>
          <p className="font-serif text-xl font-medium text-[#F9FAFB] mt-1">
            {insights.mood.label}
          </p>
          <p className="text-[10.5px] text-[#9CA3AF] tabular-nums">
            {insights.mood.energyAvg !== null ? `Energy ${insights.mood.energyAvg}/10` : 'No logs yet'}
          </p>
        </div>

        <div className="rounded-2xl bg-[#141518] border border-[#2A2D35] p-3.5">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#9CA3AF]">
            <Droplets className="w-3.5 h-3.5 text-[#6CA7E8]" />
            <span>Hydration</span>
          </div>
          <p className="font-serif text-xl font-medium text-[#F9FAFB] mt-1 tabular-nums">
            {insights.hydration.avg !== null ? `${insights.hydration.avg}` : '—'}
            <span className="text-xs text-[#9CA3AF]">/{insights.hydration.goal}</span>
          </p>
          <p className="text-[10.5px] text-[#9CA3AF]">
            {insights.hydration.goalDays} goal day{insights.hydration.goalDays === 1 ? '' : 's'}
          </p>
        </div>

        <div className="rounded-2xl bg-[#141518] border border-[#2A2D35] p-3.5">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#9CA3AF]">
            <Sprout className="w-3.5 h-3.5 text-[#7ED493]" />
            <span>Habits</span>
          </div>
          <p className="font-serif text-xl font-medium text-[#F9FAFB] mt-1 tabular-nums">
            {insights.habits.pct !== null ? `${insights.habits.pct}%` : '—'}
          </p>
          <p className="text-[10.5px] text-[#9CA3AF] tabular-nums">
            {insights.habits.completions} check-in{insights.habits.completions === 1 ? '' : 's'}
          </p>
        </div>

        <div className="col-span-2 sm:col-span-1 rounded-2xl bg-[#141518] border border-[#2A2D35] p-3.5">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#9CA3AF]">
            <HeartPulse className="w-3.5 h-3.5 text-[#F2A3B2]" />
            <span>Body Health</span>
          </div>
          <p className="font-serif text-xl font-medium text-[#F9FAFB] mt-1">
            {insights.health.symptomDays > 0
              ? `${insights.health.symptomDays} rest d`
              : 'All clear'}
          </p>
          <p className="text-[10.5px] text-[#9CA3AF] truncate">
            {insights.health.topSymptoms.length > 0
              ? insights.health.topSymptoms.map((s) => s.label).join(', ')
              : 'No symptoms logged'}
          </p>
        </div>
      </div>

      {/* Strengths / Correlations / Gentle Suggestions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        <div className="rounded-2xl bg-[#141518] border border-[#2A2D35] p-4 space-y-2.5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#9EC4EE] flex items-center gap-1.5">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Patterns &amp; Highlights</span>
          </h3>
          {insights.strengths.length === 0 && insights.correlations.length === 0 ? (
            <p className="text-xs text-[#9CA3AF] leading-relaxed">
              Log sleep, mood, hydration, or health across a few days and Bloom will surface real patterns here — never guessed numbers.
            </p>
          ) : (
            <ul className="space-y-1.5 text-xs text-[#D1D5DB] leading-relaxed">
              {[...insights.strengths, ...insights.correlations].map((line, i) => (
                <li key={i} className="flex items-baseline gap-2">
                  <span className="text-[#7ED493]">•</span>
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-2xl bg-[#141518] border border-[#2A2D35] p-4 space-y-2.5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#FDE68A] flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Gentle Suggestions for Next Week</span>
          </h3>
          <ul className="space-y-1.5 text-xs text-[#E5E7EB] leading-relaxed">
            {insights.suggestions.map((line, i) => (
              <li key={i} className="flex items-baseline gap-2">
                <span className="text-[#F5BE58]">•</span>
                <span>{line}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
