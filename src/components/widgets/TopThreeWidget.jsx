import { useState } from 'react';
import { Check, Pencil, Plus, RotateCcw, Sunrise, X } from 'lucide-react';
import { getTodayKey, useBloom } from '../../context/BloomContext';

function getYesterdayKey() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export default function TopThreeWidget() {
  const {
    data,
    addTopThreeItem,
    toggleTopThree,
    updateTopThreeItem,
    deleteTopThreeItem,
    carryOverTopThree,
  } = useBloom();
  const [editingId, setEditingId] = useState(null);
  const [draft, setDraft] = useState('');
  const [newPriority, setNewPriority] = useState('');

  const today = getTodayKey();
  const yesterday = getYesterdayKey();
  const items = (data.topThreeByDate?.[today] || []).slice(0, 3);
  const yesterdayPending = (data.topThreeByDate?.[yesterday] || []).filter((i) => !i.completed);
  const doneCount = items.filter((i) => i.completed).length;
  const remainingCount = items.length - doneCount;

  const startEdit = (item) => {
    setEditingId(item.id);
    setDraft(item.title);
  };

  const commitEdit = (id) => {
    if (draft.trim()) {
      updateTopThreeItem(id, draft.trim(), today);
    }
    setEditingId(null);
  };

  return (
    <section className="rounded-2xl bg-[#1B1D22] border border-[#2A2D35] p-5 shadow-bloom flex flex-col justify-between gap-4 text-[#F3F4F6]">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="font-serif text-xl sm:text-2xl font-medium text-[#F9FAFB]">
            Top 3 today
          </h2>
          <p className="text-xs text-[#9CA3AF] mt-0.5 flex items-center gap-1.5">
            <Sunrise className="w-3.5 h-3.5 text-[#F59E0B]" />
            <span>
              {doneCount} done, {remainingCount} to go
            </span>
          </p>
        </div>
      </div>

      <div className="space-y-2.5 flex-1">
        {items.length === 0 ? (
          <div className="rounded-2xl bg-[#15171C] border border-dashed border-[#2A2D35] p-4 text-center space-y-2.5">
            <p className="text-xs text-[#9CA3AF]">
              Fresh slate for today — set up to 3 gentle priorities
            </p>
            {yesterdayPending.length > 0 && (
              <button
                type="button"
                onClick={() => carryOverTopThree(yesterday, today)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#4B8BF5]/15 hover:bg-[#4B8BF5]/25 text-[#9EC4EE] text-[11px] font-medium cursor-pointer transition-colors"
              >
                <RotateCcw className="w-3 h-3" />
                Bring {yesterdayPending.length} unfinished from yesterday
              </button>
            )}
          </div>
        ) : null}
        {items.map((item, idx) => {
          const isFirst = idx === 0;
          const isEditing = editingId === item.id;

          return (
            <div
              key={item.id}
              className={`group flex items-center gap-3 rounded-2xl px-3.5 py-2.5 border transition-all ${
                isFirst && !item.completed
                  ? 'bg-[#7B93F5]/15 border-[#7B93F5]/35'
                  : 'bg-[#15171C] border-[#262932] hover:border-[#343845]'
              }`}
            >
              <button
                type="button"
                onClick={() => toggleTopThree(item.id, today)}
                aria-label={`Toggle priority ${idx + 1}: ${item.title}`}
                className="flex items-center gap-2.5 shrink-0 cursor-pointer"
              >
                <span
                  className={`font-serif text-2xl leading-none w-5 text-center ${
                    isFirst && !item.completed ? 'text-[#A5B8FC]' : 'text-[#6B7280]'
                  }`}
                >
                  {idx + 1}
                </span>

                <span
                  className={`w-6 h-6 rounded-full flex items-center justify-center border transition-all ${
                    item.completed
                      ? 'bg-[#6C9BF5] border-[#6C9BF5] text-[#141518]'
                      : isFirst
                      ? 'border-[#8CA5F8]/60 bg-white/[0.04]'
                      : 'border-[#3E4350] bg-white/[0.02]'
                  }`}
                >
                  {item.completed && <Check className="w-3.5 h-3.5" strokeWidth={3} />}
                </span>
              </button>

              {isEditing ? (
                <input
                  type="text"
                  autoFocus
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onBlur={() => commitEdit(item.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') commitEdit(item.id);
                    if (e.key === 'Escape') setEditingId(null);
                  }}
                  className="flex-1 min-h-[34px] px-2.5 rounded-lg bg-[#23262E] border border-[#4B8BF5]/50 text-sm text-[#F3F4F6] focus:outline-none"
                />
              ) : (
                <button
                  type="button"
                  onClick={() => toggleTopThree(item.id, today)}
                  className="flex-1 text-left min-h-[34px] flex items-center cursor-pointer"
                >
                  <span
                    className={`text-sm leading-snug ${
                      item.completed ? 'line-through text-[#6B7280]' : 'text-[#F3F4F6]'
                    }`}
                  >
                    {item.title}
                  </span>
                </button>
              )}

              {!isEditing && (
                <div className="flex items-center gap-0.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => startEdit(item)}
                    aria-label={`Edit priority ${idx + 1}`}
                    className="w-7 h-7 rounded-lg text-[#9CA3AF] hover:text-[#F3F4F6] hover:bg-white/10 opacity-75 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 flex items-center justify-center cursor-pointer transition-opacity"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteTopThreeItem(item.id, today)}
                    aria-label={`Delete priority ${idx + 1}`}
                    className="w-7 h-7 rounded-lg text-[#9CA3AF] hover:text-red-400 hover:bg-red-500/10 opacity-75 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 flex items-center justify-center cursor-pointer transition-opacity"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          );
        })}

        {items.length < 3 && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newPriority.trim()) return;
              addTopThreeItem(newPriority, today);
              setNewPriority('');
            }}
            className="flex items-center gap-2 pt-1"
          >
            <input
              type="text"
              value={newPriority}
              onChange={(e) => setNewPriority(e.target.value)}
              placeholder={`Add priority #${items.length + 1}...`}
              aria-label={`Add priority ${items.length + 1}`}
              className="flex-1 min-h-[38px] px-3 rounded-xl bg-[#15171C] border border-[#262932] text-xs text-[#F3F4F6] placeholder:text-[#6B7280] focus:outline-none focus:border-[#6C9BF5]"
            />
            <button
              type="submit"
              aria-label="Add priority"
              className="w-9 h-9 rounded-xl bg-[#4B8BF5] hover:bg-[#3B7BE5] text-white flex items-center justify-center cursor-pointer shrink-0"
            >
              <Plus className="w-4 h-4" />
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
