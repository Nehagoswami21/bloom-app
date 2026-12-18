import { useMemo, useState } from 'react';
import { Coins, Plus, Sparkles, Trash2, Wallet } from 'lucide-react';
import {
  EXPENSE_CATEGORIES,
  formatCurrency,
  getTodayKey,
  useBloom,
} from '../context/BloomContext';

const CATEGORY_COLORS = {
  Bills: '#6C93B5',
  'Food & Drink': '#6F9277',
  Shopping: '#C4826D',
  Fun: '#8E77B2',
  Transport: '#C99B3B',
  Health: '#5DA399',
};

export default function Money() {
  const { data, updateProfile, addExpense, deleteExpense } = useBloom();
  const today = getTodayKey();
  const currentMonthPrefix = today.slice(0, 7); // YYYY-MM
  const currency = data.profile.currency || 'INR';

  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food & Drink');
  const [date, setDate] = useState(today);

  const monthExpenses = useMemo(
    () =>
      data.expenses
        .filter((e) => e.date.startsWith(currentMonthPrefix))
        .sort((a, b) => b.date.localeCompare(a.date)),
    [data.expenses, currentMonthPrefix]
  );

  const monthlyTotal = useMemo(
    () => monthExpenses.reduce((sum, e) => sum + e.amount, 0),
    [monthExpenses]
  );

  const totalBudget = useMemo(
    () => Object.values(data.budgets || {}).reduce((sum, v) => sum + v, 0),
    [data.budgets]
  );

  const categoryTotals = useMemo(() => {
    const map = {};
    EXPENSE_CATEGORIES.forEach((cat) => {
      map[cat] = 0;
    });
    for (const exp of monthExpenses) {
      map[exp.category] = (map[exp.category] || 0) + exp.amount;
    }
    return map;
  }, [monthExpenses]);

  const dailyStats = useMemo(() => {
    const todayDay = Number(today.slice(8, 10));
    const totalsByDay = {};
    for (const exp of monthExpenses) {
      const dayNum = Number(exp.date.slice(8, 10));
      totalsByDay[dayNum] = (totalsByDay[dayNum] || 0) + exp.amount;
    }

    const days = [];
    let noSpendDays = 0;
    let maxSpend = 1;
    for (let d = 1; d <= todayDay; d += 1) {
      const spent = totalsByDay[d] || 0;
      if (spent === 0) noSpendDays += 1;
      if (spent > maxSpend) maxSpend = spent;
      days.push({ day: d, spent });
    }
    return { days, noSpendDays, maxSpend };
  }, [monthExpenses, today]);

  const handleAdd = (e) => {
    e.preventDefault();
    if (!title.trim() || !Number(amount)) return;
    addExpense({ title, amount, category, date });
    setTitle('');
    setAmount('');
  };

  const monthLabel = new Date().toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
  const currencySymbol = currency === 'USD' ? '$' : '₹';

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.14em] text-[#85796B] font-medium">
            Mindful Finances
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#2F2A25] mt-1">
            Money &amp; Budgets
          </h1>
        </div>

        {/* Currency Toggle */}
        <div
          role="group"
          aria-label="Currency selector"
          className="self-start sm:self-auto inline-flex rounded-2xl bg-white border border-[#EAE2D6] p-1 shadow-bloom-sm"
        >
          {[
            { code: 'INR', label: '₹ INR' },
            { code: 'USD', label: '$ USD' },
          ].map((opt) => (
            <button
              key={opt.code}
              type="button"
              onClick={() => updateProfile({ currency: opt.code })}
              className={`min-h-[38px] px-3.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                currency === opt.code
                  ? 'bg-[#2F2A25] text-[#FAF8F5]'
                  : 'text-[#6E6357] hover:text-[#2F2A25]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </header>

      {/* Top Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-3xl bg-[#EEF3EC] border border-[#DCE6D8] p-5 shadow-bloom">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-[#4C6952]">
            <span>{monthLabel} Spent</span>
            <Wallet className="w-4 h-4" />
          </div>
          <p className="font-serif text-3xl sm:text-4xl font-medium text-[#26382A] mt-2 tabular-nums">
            {formatCurrency(monthlyTotal, currency)}
          </p>
          <p className="text-xs text-[#59725E] mt-1">
            of {formatCurrency(totalBudget, currency)} monthly budget
          </p>
        </div>

        <div className="rounded-3xl bg-[#FDF6E3] border border-[#F2E4C2] p-5 shadow-bloom">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-[#7A6433]">
            <span>No-Spend Days</span>
            <Sparkles className="w-4 h-4" />
          </div>
          <p className="font-serif text-3xl sm:text-4xl font-medium text-[#3F341D] mt-2 tabular-nums">
            {dailyStats.noSpendDays}
          </p>
          <p className="text-xs text-[#7A6740] mt-1">zero-expense days so far this month</p>
        </div>

        <div className="rounded-3xl bg-[#F9EFEA] border border-[#EEDBD2] p-5 shadow-bloom">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-[#7D5344]">
            <span>Remaining</span>
            <Coins className="w-4 h-4" />
          </div>
          <p className="font-serif text-3xl sm:text-4xl font-medium text-[#3D2C26] mt-2 tabular-nums">
            {formatCurrency(Math.max(0, totalBudget - monthlyTotal), currency)}
          </p>
          <p className="text-xs text-[#826054] mt-1">{monthExpenses.length} logged transactions</p>
        </div>
      </div>

      {/* Slim Terracotta/Rose Daily Spending Bar Chart + Add Expense Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <section className="lg:col-span-7 rounded-3xl bg-white border border-[#EDE6DB] p-5 sm:p-6 shadow-bloom space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-serif text-xl sm:text-2xl font-medium text-[#2F2A25]">
                Daily Spending
              </h2>
              <p className="text-xs sm:text-sm text-[#7B7063] mt-0.5">
                Day-by-day rhythm across {monthLabel}
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F9EFEA] text-[11px] font-semibold text-[#8A5042]">
              <span className="w-2 h-2 rounded-full bg-[#D17B6B]" />
              Daily spend
            </span>
          </div>

          <div className="h-44 flex items-end gap-1.5 pt-4 overflow-x-auto pb-1">
            {dailyStats.days.map((item) => {
              const barPct =
                item.spent > 0 ? Math.max(10, (item.spent / dailyStats.maxSpend) * 100) : 4;
              return (
                <div
                  key={item.day}
                  title={`Day ${item.day}: ${formatCurrency(item.spent, currency)}`}
                  className="flex-1 min-w-[14px] h-full flex flex-col items-center justify-end gap-1.5 group"
                >
                  <div className="w-full flex-1 flex items-end justify-center">
                    <div
                      className={`w-2.5 sm:w-3 rounded-full transition-all ${
                        item.spent > 0
                          ? 'bg-gradient-to-t from-[#C77263] to-[#E5A396] group-hover:from-[#B25E50] group-hover:to-[#D88B7D]'
                          : 'bg-[#F0EAE2]'
                      }`}
                      style={{ height: `${barPct}%` }}
                    />
                  </div>
                  <span className="text-[10px] font-medium text-[#8C8072] tabular-nums">
                    {item.day}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* "+ Add expense" form */}
        <form
          onSubmit={handleAdd}
          className="lg:col-span-5 rounded-3xl bg-white border border-[#EDE6DB] p-5 sm:p-6 shadow-bloom space-y-3.5"
        >
          <h2 className="font-serif text-xl sm:text-2xl font-medium text-[#2F2A25]">
            + Add expense
          </h2>

          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="What did you spend on?"
            aria-label="Expense description"
            className="w-full min-h-[46px] px-4 rounded-2xl bg-[#FAF8F5] border border-[#E6DFD3] text-sm text-[#2F2A25] focus:outline-none focus:ring-2 focus:ring-[#D9B6A8]"
          />

          <div className="grid grid-cols-2 gap-3">
            <input
              type="number"
              step="0.01"
              min="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder={`Amount (${currencySymbol})`}
              aria-label="Expense amount"
              className="min-h-[46px] px-4 rounded-2xl bg-[#FAF8F5] border border-[#E6DFD3] text-sm text-[#2F2A25] focus:outline-none focus:ring-2 focus:ring-[#D9B6A8]"
            />
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              aria-label="Expense date"
              className="min-h-[46px] px-3 rounded-2xl bg-[#FAF8F5] border border-[#E6DFD3] text-sm text-[#2F2A25] focus:outline-none"
            />
          </div>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label="Expense category"
            className="w-full min-h-[46px] px-3.5 rounded-2xl bg-[#FAF8F5] border border-[#E6DFD3] text-sm text-[#2F2A25] focus:outline-none"
          >
            {EXPENSE_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <button
            type="submit"
            className="w-full min-h-[46px] rounded-2xl bg-[#B8745E] hover:bg-[#A4634E] text-white text-sm font-medium flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add expense</span>
          </button>
        </form>
      </div>

      {/* Category Budgets + Expense Log */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <section className="lg:col-span-6 rounded-3xl bg-white border border-[#EDE6DB] p-5 sm:p-6 shadow-bloom space-y-4">
          <h2 className="font-serif text-xl sm:text-2xl font-medium text-[#2F2A25]">
            Category Budgets
          </h2>

          <div className="space-y-3.5">
            {EXPENSE_CATEGORIES.map((cat) => {
              const spent = categoryTotals[cat] || 0;
              const cap = data.budgets?.[cat] || 2000;
              const pct = Math.min(100, Math.round((spent / cap) * 100));
              const isOver = spent > cap;
              const barColor = isOver ? '#C96B59' : CATEGORY_COLORS[cat] || '#6F9277';

              return (
                <div key={cat} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs sm:text-sm">
                    <span className="font-medium text-[#2F2A25]">{cat}</span>
                    <span className="text-[#6E6357] tabular-nums">
                      <strong className={isOver ? 'text-[#B45340]' : 'text-[#2F2A25]'}>
                        {formatCurrency(spent, currency)}
                      </strong>{' '}
                      / {formatCurrency(cap, currency)}
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-[#F3EFE8] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${pct}%`, backgroundColor: barColor }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="lg:col-span-6 rounded-3xl bg-white border border-[#EDE6DB] p-5 sm:p-6 shadow-bloom space-y-3">
          <h2 className="font-serif text-xl sm:text-2xl font-medium text-[#2F2A25]">
            Recent Expenses
          </h2>

          {monthExpenses.length === 0 ? (
            <p className="rounded-2xl bg-[#FAF8F5] border border-dashed border-[#E4DDD2] p-6 text-center text-sm text-[#85796B]">
              No expenses recorded this month yet.
            </p>
          ) : (
            <ul className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
              {monthExpenses.map((exp) => (
                <li
                  key={exp.id}
                  className="rounded-2xl bg-[#FAF8F5] border border-[#EDE6DB] px-4 py-3 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: CATEGORY_COLORS[exp.category] || '#6F9277' }}
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#2F2A25] truncate">{exp.title}</p>
                      <p className="text-xs text-[#7B7063]">
                        {exp.category} · {exp.date}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-sm font-semibold text-[#2F2A25] tabular-nums">
                      {formatCurrency(exp.amount, currency)}
                    </span>
                    <button
                      type="button"
                      onClick={() => deleteExpense(exp.id)}
                      aria-label={`Delete ${exp.title}`}
                      className="w-8 h-8 rounded-xl text-[#A99D90] hover:text-[#B45E4C] hover:bg-[#F9ECE8] flex items-center justify-center cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
