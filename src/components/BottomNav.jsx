import { BookMarked, CalendarDays, LayoutGrid, Plus, Sun } from 'lucide-react';
import { useBloom } from '../context/BloomContext';

const SHEET_SUBTABS = new Set([
  'more',
  'goals',
  'journal',
  'money',
  'vision',
  'notes',
  'sunday-reset',
  'work',
  'herbarium',
  'areas',
  'settings',
]);

export default function BottomNav({ onOpenQuickAdd, onOpenEverything, everythingOpen = false }) {
  const { activeTab, setActiveTab } = useBloom();

  const renderNavBtn = ({ id, label, icon: Icon, isActive, onClick }) => (
    <button
      key={id}
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-current={isActive ? 'page' : undefined}
      style={isActive ? { color: 'var(--bloom-accent)' } : { color: 'var(--bloom-muted)' }}
      className={`flex flex-col items-center justify-center min-h-[54px] rounded-2xl px-1 py-1.5 transition-all active:scale-95 cursor-pointer ${
        isActive ? 'font-semibold' : 'opacity-80 hover:opacity-100 font-medium'
      }`}
    >
      <Icon className="w-5 h-5 mb-0.5" strokeWidth={isActive ? 2.3 : 1.85} />
      <span className="text-[10.5px] leading-tight truncate">{label}</span>
    </button>
  );

  return (
    <nav
      aria-label="Mobile bottom navigation"
      style={{
        backgroundColor: 'var(--bloom-sidebar)',
        borderColor: 'var(--bloom-border)',
        color: 'var(--bloom-text)',
      }}
      className="bloom-glass-pill md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-x-0 border-b-0 px-2 pt-1.5 pb-safe shadow-[0_-10px_30px_rgba(0,0,0,0.24)]"
    >
      <div className="grid grid-cols-5 items-center gap-1 max-w-lg mx-auto">
        {renderNavBtn({
          id: 'today',
          label: 'Today',
          icon: Sun,
          isActive: activeTab === 'today' && !everythingOpen,
          onClick: () => setActiveTab('today'),
        })}

        {renderNavBtn({
          id: 'calendar',
          label: 'Calendar',
          icon: CalendarDays,
          isActive: activeTab === 'calendar' && !everythingOpen,
          onClick: () => setActiveTab('calendar'),
        })}

        {/* Minimal Center "+" Floating Quick Add */}
        <div className="flex items-center justify-center">
          <button
            type="button"
            onClick={onOpenQuickAdd}
            aria-label="Quick add"
            style={{ backgroundColor: 'var(--bloom-accent)' }}
            className="w-12 h-12 -mt-4 rounded-full text-white flex items-center justify-center shadow-[0_8px_22px_rgba(0,0,0,0.28)] border-4 border-[var(--bloom-sidebar)] active:scale-92 transition-transform cursor-pointer"
          >
            <Plus className="w-5 h-5" strokeWidth={2.5} />
          </button>
        </div>

        {renderNavBtn({
          id: 'library',
          label: 'Library',
          icon: BookMarked,
          isActive: activeTab === 'library' && !everythingOpen,
          onClick: () => setActiveTab('library'),
        })}

        {renderNavBtn({
          id: 'everything',
          label: 'Everything',
          icon: LayoutGrid,
          isActive: everythingOpen || SHEET_SUBTABS.has(activeTab),
          onClick: onOpenEverything,
        })}
      </div>
    </nav>
  );
}
