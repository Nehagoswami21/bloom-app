import { useMemo, useState } from 'react';
import {
  CalendarDays,
  CheckCircle2,
  Droplets,
  Sparkles,
  Sprout,
  Wallet,
  X,
} from 'lucide-react';
import { getTodayKey, useBloom } from '../context/BloomContext';
import { parseQuickAdd } from '../utils/quickAddParser';

const KIND_META = {
  water: { label: 'Hydration', icon: Droplets, badge: 'bg-[#EDF3F8] text-[#3D576E]' },
  expense: { label: 'Money', icon: Wallet, badge: 'bg-[#F9EFEA] text-[#784A3A]' },
  calendar: { label: 'Calendar', icon: CalendarDays, badge: 'bg-[#F3EFF8] text-[#564571]' },
  habit: { label: 'Habit', icon: Sprout, badge: 'bg-[#EEF3EC] text-[#3E5844]' },
  task: { label: "Today's List", icon: CheckCircle2, badge: 'bg-[#FDF6E3] text-[#6B5423]' },
};

export default function QuickAddModal({ open, onClose }) {
  const {
    data,
    setWaterCount,
    addExpense,
    addTimeBlock,
    toggleHabitDate,
    addTask,
  } = useBloom();

  const [input, setInput] = useState('');
  const [feedback, setFeedback] = useState('');

  const parsed = useMemo(() => parseQuickAdd(input, data.habits), [input, data.habits]);

  if (!open) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!parsed) return;
    const today = getTodayKey();

    switch (parsed.kind) {
      case 'water': {
        const current = data.waterByDate[today] ?? 0;
        setWaterCount(today, current + parsed.glasses);
        break;
      }
      case 'expense':
        addExpense({
          title: parsed.title,
          amount: parsed.amount,
          category: parsed.category,
          date: today,
        });
        break;
      case 'calendar':
        addTimeBlock({
          title: parsed.title,
          dayIndex: parsed.dayIndex,
          startHour: parsed.startHour,
          durationHours: parsed.durationHours,
          color: parsed.color,
        });
        break;
      case 'habit': {
        const habit = data.habits.find((h) => h.id === parsed.habitId);
        if (habit && !habit.completedDates.includes(today)) {
          toggleHabitDate(habit.id, today);
        }
        break;
      }
      case 'task':
      default:
        addTask(parsed.title, parsed.tag, today);
        break;
    }

    setFeedback(parsed.summary);
    setInput('');
    setTimeout(() => {
      setFeedback('');
      onClose();
    }, 650);
  };

  const meta = parsed ? KIND_META[parsed.kind] : null;
  const Icon = meta?.icon || Sparkles;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-add-heading"
      className="fixed inset-0 z-50 bg-[#2F2A25]/40 backdrop-blur-xs flex items-start sm:items-center justify-center p-4 pt-16 sm:pt-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl max-h-[86dvh] overflow-y-auto rounded-3xl bg-[#FAF8F5] border border-[#E5DDD0] p-5 sm:p-6 shadow-2xl space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-2xl bg-[#EEF3EC] border border-[#DCE6D8] flex items-center justify-center text-[#4E6D55]">
              <Sparkles className="w-4 h-4" />
            </span>
            <div>
              <h2 id="quick-add-heading" className="font-serif text-xl font-medium text-[#2F2A25]">
                Smart Quick-Add
              </h2>
              <p className="text-[11px] text-[#7B7063]">
                Routes water, expenses, time blocks, habits, or tasks automatically
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close quick add"
            className="w-9 h-9 rounded-xl hover:bg-black/5 flex items-center justify-center text-[#7B7063] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            type="text"
            autoFocus
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="What's on your mind? (e.g., dentist friday 3pm, groceries ₹250, drank 2 glasses of water, gym)"
            aria-label="Smart quick add input"
            className="w-full min-h-[50px] px-4 rounded-2xl bg-white border border-[#E2D9CB] text-sm text-[#2F2A25] placeholder:text-[#9E9284] focus:outline-none focus:ring-2 focus:ring-[#A8C4A3]"
          />

          {parsed && meta && (
            <div className="rounded-2xl bg-white border border-[#EAE2D6] px-3.5 py-2.5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold inline-flex items-center gap-1 shrink-0 ${meta.badge}`}>
                  <Icon className="w-3 h-3" />
                  {meta.label}
                </span>
                <span className="text-xs text-[#6E6357] truncate">{parsed.summary}</span>
              </div>
              <button
                type="submit"
                className="min-h-[36px] px-4 rounded-xl bg-[#5B7D62] hover:bg-[#4D6C53] text-white text-xs font-semibold cursor-pointer shrink-0"
              >
                Add
              </button>
            </div>
          )}

          {feedback && (
            <p className="text-xs font-semibold text-[#5B8A68] bg-[#5B8A68]/15 rounded-xl px-3.5 py-2">
              ✓ {feedback}
            </p>
          )}
        </form>

        <div className="flex flex-wrap gap-1.5 pt-1">
          {[
            'drank 2 glasses of water',
            'groceries ₹250',
            'dentist friday 3pm',
            'gym',
          ].map((example) => (
            <button
              key={example}
              type="button"
              onClick={() => setInput(example)}
              className="px-3 py-1 rounded-full bg-[#F2ECE3] hover:bg-[#E8E0D4] text-[11px] font-medium text-[#685D51] cursor-pointer"
            >
              {example}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
