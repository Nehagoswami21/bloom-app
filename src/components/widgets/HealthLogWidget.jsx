import { useState } from 'react';
import { HeartPulse, RotateCcw, Thermometer } from 'lucide-react';
import { getTodayKey, SYMPTOM_OPTIONS, useBloom } from '../../context/BloomContext';

const SEVERITY_OPTIONS = [
  { id: 'mild', label: 'Mild', activeClass: 'bg-[#E5B85C]/20 border-[#E5B85C]/55 text-[#FDE68A]' },
  {
    id: 'moderate',
    label: 'Moderate',
    activeClass: 'bg-[#E08A5F]/20 border-[#E08A5F]/55 text-[#FCD4BE]',
  },
  { id: 'severe', label: 'Severe', activeClass: 'bg-[#E06B6B]/20 border-[#E06B6B]/55 text-[#FECACA]' },
];

export default function HealthLogWidget() {
  const { data, toggleSymptom, setHealthLog, clearHealthLog } = useBloom();
  const today = getTodayKey();
  const entry = data.healthByDate?.[today] || {
    symptoms: [],
    severity: 'mild',
    temperature: '',
    notes: '',
  };
  const selected = Array.isArray(entry.symptoms) ? entry.symptoms : [];
  const hasEntry =
    selected.length > 0 ||
    Boolean((entry.temperature || '').trim()) ||
    Boolean((entry.notes || '').trim());

  const [detailsOpen, setDetailsOpen] = useState(false);
  const showDetails = hasEntry || detailsOpen;

  return (
    <section className="rounded-2xl bg-[#1B1D22] border border-[#2A2D35] p-5 shadow-bloom flex flex-col justify-between gap-3.5 text-[#F3F4F6]">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-8 h-8 rounded-xl bg-[#E58D9D]/15 border border-[#E58D9D]/30 flex items-center justify-center text-[#F2A3B2] shrink-0">
            <HeartPulse className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <h2 className="font-serif text-lg sm:text-xl font-medium text-[#F9FAFB] leading-tight">
              Body &amp; Health
            </h2>
            <p className="text-[11px] text-[#9CA3AF]">
              {selected.length > 0
                ? `${selected.length} symptom${selected.length > 1 ? 's' : ''} · ${entry.severity || 'mild'}`
                : 'Feeling well — tap any symptom to log'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {hasEntry && (
            <button
              type="button"
              onClick={() => {
                clearHealthLog(today);
                setDetailsOpen(false);
              }}
              aria-label="Clear today's health log"
              title="Clear today's health log"
              className="w-7 h-7 rounded-lg bg-white/[0.05] hover:bg-white/12 border border-[#2E323D] flex items-center justify-center text-[#9CA3AF] hover:text-white cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
          <span
            className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
              selected.length > 0
                ? 'bg-[#E58D9D]/15 border-[#E58D9D]/40 text-[#FBCFE8]'
                : 'bg-[#6F9277]/15 border-[#6F9277]/35 text-[#B7E3C6]'
            }`}
          >
            {selected.length > 0 ? 'Rest day' : 'Well'}
          </span>
        </div>
      </div>

      {/* 8 Quick-Tap Symptom Chips */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
        {SYMPTOM_OPTIONS.map((item) => {
          const active = selected.includes(item.id);
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={active}
              onClick={() => toggleSymptom(today, item.id)}
              className={`min-h-[40px] px-2.5 py-1.5 rounded-xl border text-xs font-medium flex items-center justify-center gap-1.5 transition-all cursor-pointer active:scale-95 ${
                active
                  ? 'bg-[#E58D9D]/20 border-[#E58D9D]/60 text-[#FCE7F3] shadow-sm'
                  : 'bg-[#14161B] hover:bg-white/[0.06] border-[#2A2D35] text-[#CBD5E1]'
              }`}
            >
              <span aria-hidden="true">{item.emoji}</span>
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Optional Temperature / Severity / Notes */}
      {showDetails ? (
        <div className="rounded-xl bg-[#14161B] border border-[#262932] p-3 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#9CA3AF]">
              Severity
            </span>
            <div className="flex items-center gap-1.5">
              {SEVERITY_OPTIONS.map((opt) => {
                const active = (entry.severity || 'mild') === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setHealthLog(today, { severity: opt.id })}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors cursor-pointer ${
                      active
                        ? opt.activeClass
                        : 'bg-white/[0.03] border-[#2E323D] text-[#9CA3AF] hover:text-[#F3F4F6]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <label className="flex items-center gap-1.5 px-2.5 rounded-xl bg-[#1B1D22] border border-[#2A2D35] min-h-[38px]">
              <Thermometer className="w-3.5 h-3.5 text-[#E58D9D] shrink-0" />
              <input
                type="text"
                value={entry.temperature || ''}
                onChange={(e) => setHealthLog(today, { temperature: e.target.value })}
                placeholder="Temp (e.g. 99.8°F)"
                aria-label="Optional body temperature"
                className="w-full bg-transparent text-xs text-[#F3F4F6] placeholder:text-[#6B7280] focus:outline-none"
              />
            </label>

            <input
              type="text"
              value={entry.notes || ''}
              onChange={(e) => setHealthLog(today, { notes: e.target.value })}
              placeholder="Optional note (e.g. warm soup, rested after lunch)..."
              aria-label="Optional health note"
              className="sm:col-span-2 min-h-[38px] px-3 rounded-xl bg-[#1B1D22] border border-[#2A2D35] text-xs text-[#F3F4F6] placeholder:text-[#6B7280] focus:outline-none"
            />
          </div>

          {selected.length > 0 && (
            <p className="text-[11px] text-[#C8D3CA] leading-snug">
              Sick days count gently in your consistency and Day Memory so rest never breaks your momentum.
            </p>
          )}
        </div>
      ) : (
        <div className="flex items-center justify-between text-[11px] text-[#9CA3AF]">
          <span>Tracked privately in Day Memory, Consistency &amp; Diary Companion.</span>
          <button
            type="button"
            onClick={() => setDetailsOpen(true)}
            className="text-[#9EC4EE] hover:underline font-semibold cursor-pointer shrink-0 ml-2"
          >
            + Temp / note
          </button>
        </div>
      )}
    </section>
  );
}
