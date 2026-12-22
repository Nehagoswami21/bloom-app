import { MOBILE_NAV_ITEMS } from './Sidebar';
import { useBloom } from '../context/BloomContext';

const MORE_SUBTABS = new Set([
  'more',
  'library',
  'money',
  'vision',
  'notes',
  'sunday-reset',
  'work',
  'herbarium',
  'areas',
  'settings',
]);

export default function BottomNav() {
  const { activeTab, setActiveTab } = useBloom();

  return (
    <nav
      aria-label="Mobile bottom navigation"
      style={{
        backgroundColor: 'var(--bloom-sidebar)',
        borderColor: 'var(--bloom-border)',
        color: 'var(--bloom-text)',
      }}
      className="md:hidden fixed bottom-0 inset-x-0 z-40 backdrop-blur-md border-t px-2 pt-1.5 pb-safe shadow-[0_-8px_24px_rgba(0,0,0,0.35)]"
    >
      <div className="grid grid-cols-5 gap-1 max-w-lg mx-auto">
        {MOBILE_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.id === 'more' ? MORE_SUBTABS.has(activeTab) : activeTab === item.id;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              aria-label={item.ariaLabel}
              aria-current={isActive ? 'page' : undefined}
              className={`flex flex-col items-center justify-center min-h-[54px] rounded-2xl px-1 py-1.5 transition-all active:scale-95 cursor-pointer ${
                isActive
                  ? item.id === 'today'
                    ? 'bg-[#F59E0B]/15 text-[#FBBF24]'
                    : 'bg-[#6C9BF5]/15 text-[#8FB4FA]'
                  : 'opacity-70 hover:opacity-100'
              }`}
            >
              <Icon className="w-5 h-5 mb-0.5" strokeWidth={isActive ? 2.3 : 1.85} />
              <span className={`text-[11px] leading-tight ${isActive ? 'font-semibold' : 'font-medium'}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
