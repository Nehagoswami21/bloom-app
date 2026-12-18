import { useState } from 'react';
import { Check, Plus, Sparkles, Trash2 } from 'lucide-react';
import { getTodayKey, useBloom } from '../../context/BloomContext';

const TASK_TAGS = ['Personal', 'Wellness', 'Home', 'Creative', 'Work'];

const TAG_COLORS = {
  Personal: 'bg-[#F3EFF8] text-[#5B4975]',
  Wellness: 'bg-[#E5EFE2] text-[#425F49]',
  Home: 'bg-[#F9ECE6] text-[#7A4B3C]',
  Creative: 'bg-[#FDF4DC] text-[#6D5522]',
  Work: 'bg-[#E8F0F7] text-[#3F5970]',
};

export default function TasksWidget() {
  const { data, addTask, toggleTask, deleteTask, clearCompletedTasks } = useBloom();
  const [title, setTitle] = useState('');
  const [tag, setTag] = useState('Personal');

  const today = getTodayKey();
  const todayTasks = data.tasks.filter((t) => !t.dueDate || t.dueDate === today);
  const completedCount = todayTasks.filter((t) => t.completed).length;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    addTask(title, tag, today);
    setTitle('');
  };

  return (
    <section className="rounded-3xl bg-white border border-[#EDE6DB] p-5 sm:p-6 shadow-bloom flex flex-col">
      <div className="flex items-start justify-between gap-3 mb-4">
        <div>
          <h2 className="font-serif text-xl sm:text-2xl font-medium text-[#2F2A25]">
            Today&apos;s Gentle List
          </h2>
          <p className="text-xs sm:text-sm text-[#7B7063] mt-0.5">
            {todayTasks.length === 0
              ? 'Nothing queued yet — add what feels helpful.'
              : `${completedCount} of ${todayTasks.length} completed`}
          </p>
        </div>

        {completedCount > 0 && (
          <button
            type="button"
            onClick={clearCompletedTasks}
            className="min-h-[38px] px-3 rounded-2xl text-xs font-medium text-[#7B7063] hover:text-[#2F2A25] bg-[#FAF8F5] hover:bg-[#F1ECE4] border border-[#EAE2D6] transition-colors cursor-pointer"
          >
            Clear done
          </button>
        )}
      </div>

      {/* Add task form */}
      <form onSubmit={handleSubmit} className="mb-4 space-y-2.5">
        <div className="flex gap-2">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Add a gentle task..."
            aria-label="New task title"
            className="flex-1 min-h-[46px] px-4 rounded-2xl bg-[#FAF8F5] border border-[#E8E0D4] text-sm text-[#2F2A25] placeholder:text-[#A39789] focus:outline-none focus:ring-2 focus:ring-[#C5D8C0] focus:border-[#9AB896]"
          />
          <button
            type="submit"
            aria-label="Add task"
            className="min-h-[46px] min-w-[46px] px-4 rounded-2xl bg-[#5F7F66] hover:bg-[#516E57] active:scale-[0.98] text-white font-medium text-sm flex items-center justify-center gap-1.5 transition-all cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">Add</span>
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {TASK_TAGS.map((itemTag) => (
            <button
              key={itemTag}
              type="button"
              onClick={() => setTag(itemTag)}
              className={`min-h-[32px] px-3 rounded-full text-xs font-medium transition-all cursor-pointer ${
                tag === itemTag
                  ? 'bg-[#2F2A25] text-[#FAF8F5]'
                  : 'bg-[#F5F0E8] text-[#6E6357] hover:bg-[#EBE3D7]'
              }`}
            >
              {itemTag}
            </button>
          ))}
        </div>
      </form>

      {/* Task list */}
      <div className="space-y-2 flex-1">
        {todayTasks.length === 0 ? (
          <div className="rounded-2xl bg-[#FAF8F5] border border-dashed border-[#E4DDD2] p-6 text-center text-sm text-[#8A7E70]">
            <Sparkles className="w-5 h-5 mx-auto mb-2 text-[#9AB896]" />
            A calm blank slate. Add one small step above.
          </div>
        ) : (
          todayTasks.map((task) => (
            <div
              key={task.id}
              className={`group flex items-center gap-3 rounded-2xl px-3.5 py-2.5 border transition-all ${
                task.completed
                  ? 'bg-[#FAF8F5] border-[#EFE9DF] opacity-75'
                  : 'bg-[#FCFBF9] border-[#EDE6DB] hover:border-[#DDD3C4]'
              }`}
            >
              <button
                type="button"
                onClick={() => toggleTask(task.id)}
                aria-label={task.completed ? `Mark "${task.title}" incomplete` : `Complete "${task.title}"`}
                className={`w-7 h-7 min-w-[28px] min-h-[28px] rounded-xl flex items-center justify-center border transition-all cursor-pointer ${
                  task.completed
                    ? 'bg-[#6F9277] border-[#6F9277] text-white'
                    : 'bg-white border-[#CFC5B7] hover:border-[#6F9277]'
                }`}
              >
                {task.completed && <Check className="w-4 h-4" strokeWidth={2.5} />}
              </button>

              <button
                type="button"
                onClick={() => toggleTask(task.id)}
                className="flex-1 text-left min-h-[36px] flex items-center cursor-pointer"
              >
                <span
                  className={`text-sm leading-snug ${
                    task.completed ? 'line-through text-[#998E80]' : 'text-[#2F2A25]'
                  }`}
                >
                  {task.title}
                </span>
              </button>

              <span
                className={`hidden sm:inline-flex px-2.5 py-1 rounded-full text-[11px] font-medium shrink-0 ${
                  TAG_COLORS[task.tag] || 'bg-[#F3EFE9] text-[#6B6155]'
                }`}
              >
                {task.tag}
              </span>

              <button
                type="button"
                onClick={() => deleteTask(task.id)}
                aria-label={`Delete "${task.title}"`}
                className="w-9 h-9 rounded-xl flex items-center justify-center text-[#A99D90] hover:text-[#B45E4C] hover:bg-[#F9ECE8] sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 transition-all cursor-pointer shrink-0"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
