import {
  BookMarked,
  BookOpen,
  Briefcase,
  CalendarDays,
  ChevronsLeft,
  ChevronsRight,
  Compass,
  Flower2,
  LayoutGrid,
  MessageSquareHeart,
  Palette,
  Plus,
  Settings as SettingsIcon,
  Sparkles,
  StickyNote,
  Sun,
  SunDim,
  Target,
  UserRoundPlus,
  Wallet,
} from 'lucide-react';
import { normalizeThemeKey, ROOM_THEMES, useBloom } from '../context/BloomContext';

export const SIDEBAR_ITEMS = [
  { id: 'today', label: 'Today', ariaLabel: 'Home / Today', icon: Sun },
  { id: 'calendar', label: 'Calendar', ariaLabel: 'Calendar', icon: CalendarDays },
  { id: 'goals', label: 'Goals', ariaLabel: 'Goals', icon: Target },
  { id: 'journal', label: 'Journal', ariaLabel: 'Journal', icon: BookOpen },
  { id: 'library', label: 'Library', ariaLabel: 'Library', icon: BookMarked },
  { id: 'money', label: 'Money', ariaLabel: 'Money', icon: Wallet },
  { id: 'vision', label: 'Vision Board', ariaLabel: 'Vision Board', icon: Sparkles },
  { id: 'notes', label: 'Notes', ariaLabel: 'Notes', icon: StickyNote },
  { id: 'sunday-reset', label: 'Sunday Reset', ariaLabel: 'Sunday Reset', icon: SunDim },
  { id: 'work', label: 'Work Hub', ariaLabel: 'Work Hub', icon: Briefcase },
  { id: 'herbarium', label: 'Herbarium', ariaLabel: 'Pressed Herbarium', icon: Flower2 },
  { id: 'areas', label: 'Areas', ariaLabel: 'Life Areas', icon: Compass },
];

export const MOBILE_NAV_ITEMS = [
  { id: 'today', label: 'Today', ariaLabel: 'Home / Today', icon: Sun },
  { id: 'calendar', label: 'Calendar', ariaLabel: 'Calendar', icon: CalendarDays },
  { id: 'goals', label: 'Goals', ariaLabel: 'Goals', icon: Target },
  { id: 'journal', label: 'Journal', ariaLabel: 'Journal', icon: BookOpen },
  { id: 'more', label: 'More', ariaLabel: 'More pages and settings', icon: LayoutGrid },
];

export default function Sidebar({ onOpenQuickAdd, onOpenFeedback }) {
  const {
    data,
    activeTab,
    setActiveTab,
    sidebarCollapsed,
    toggleSidebar,
    forestStats,
    cycleRoomTheme,
    switchUserSession,
  } = useBloom();

  const currentThemeKey = normalizeThemeKey(data.profile?.roomTheme);
  const currentThemeLabel = ROOM_THEMES[currentThemeKey].label;

  const xpPct = Math.round((forestStats.xpIntoLevel / forestStats.xpPerLevel) * 100);
  const ringR = 15;
  const ringC = 2 * Math.PI * ringR;
  const ringOffset = ringC - (xpPct / 100) * ringC;

  return (
    <aside
      aria-label="Primary sidebar navigation"
      style={{
        backgroundColor: 'var(--bloom-sidebar)',
        borderColor: 'var(--bloom-border)',
        color: 'var(--bloom-text)',
      }}
      className={`hidden md:flex flex-col shrink-0 sticky top-0 h-screen border-r transition-all duration-300 ease-out z-30 ${
        sidebarCollapsed ? 'w-16 items-center' : 'w-[228px]'
      }`}
    >
      {/* Top: Blue circular "+" Quick Add + Expand/Collapse */}
      <div
        className={`w-full flex flex-col gap-2.5 pt-4 pb-3 ${
          sidebarCollapsed ? 'items-center px-2' : 'px-3.5'
        }`}
      >
        <div
          className={`flex items-center ${
            sidebarCollapsed ? 'flex-col gap-2.5' : 'justify-between gap-2'
          }`}
        >
          <button
            type="button"
            onClick={onOpenQuickAdd}
            title="Smart Quick-Add (Ctrl+K)"
            aria-label="Quick Add"
            className={`h-10 rounded-full bg-[#4B8BF5] hover:bg-[#3B7BE5] text-white flex items-center justify-center shadow-[0_0_20px_rgba(75,139,245,0.35)] transition-all active:scale-95 cursor-pointer ${
              sidebarCollapsed ? 'w-10' : 'flex-1 px-3.5 gap-2'
            }`}
          >
            <Plus className="w-4 h-4 shrink-0" strokeWidth={2.5} />
            {!sidebarCollapsed && <span className="text-xs font-semibold">Quick Add</span>}
          </button>

          <button
            type="button"
            onClick={toggleSidebar}
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={sidebarCollapsed ? 'Expand sidebar (>>)' : 'Collapse sidebar'}
            className="w-9 h-9 rounded-xl flex items-center justify-center text-[#8B919E] hover:text-white hover:bg-white/5 transition-colors cursor-pointer shrink-0"
          >
            {sidebarCollapsed ? (
              <ChevronsRight className="w-4 h-4" />
            ) : (
              <ChevronsLeft className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* Navigation Icons */}
      <nav className={`flex-1 w-full py-1 space-y-1 overflow-y-auto ${sidebarCollapsed ? 'px-2' : 'px-3'}`}>
        {SIDEBAR_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          const isToday = item.id === 'today';

          let activeStyle = 'bg-white/10 text-white border-white/15';
          if (isActive && isToday) {
            activeStyle =
              'bg-[#F59E0B]/15 text-[#FBBF24] border-[#F59E0B]/35 shadow-[0_0_16px_rgba(245,158,11,0.22)]';
          } else if (isActive) {
            activeStyle = 'bg-[#6C9BF5]/15 text-[#8FB4FA] border-[#6C9BF5]/30';
          }

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              aria-label={item.ariaLabel}
              aria-current={isActive ? 'page' : undefined}
              title={sidebarCollapsed ? item.label : undefined}
              className={`w-full flex items-center ${
                sidebarCollapsed ? 'justify-center px-0' : 'justify-start px-3'
              } min-h-[40px] gap-3 rounded-xl text-sm font-medium border transition-all cursor-pointer ${
                isActive
                  ? activeStyle
                  : 'border-transparent text-[#8B919E] hover:text-[#E5E7EB] hover:bg-white/5'
              }`}
            >
              <Icon className="w-[18px] h-[18px] shrink-0" strokeWidth={isActive ? 2.2 : 1.8} />
              {!sidebarCollapsed && <span className="truncate text-[13px]">{item.label}</span>}
            </button>
          );
        })}
      </nav>

      {/* Bottom: Quick Theme Cycle + Settings Gear + Circular Level Ring */}
      <div
        style={{ borderColor: 'var(--bloom-border)' }}
        className={`w-full pt-2 pb-4 border-t flex flex-col gap-2 ${
          sidebarCollapsed ? 'items-center px-2' : 'px-3'
        }`}
      >
        <button
          type="button"
          onClick={cycleRoomTheme}
          aria-label={`Switch theme (current: ${currentThemeLabel})`}
          title={`Theme: ${currentThemeLabel} (click to switch)`}
          className={`w-full flex items-center ${
            sidebarCollapsed ? 'justify-center px-0' : 'justify-start px-3'
          } min-h-[38px] gap-3 rounded-xl text-sm font-medium border border-transparent opacity-80 hover:opacity-100 hover:bg-white/5 transition-all cursor-pointer`}
        >
          <Palette className="w-[18px] h-[18px] shrink-0" style={{ color: 'var(--bloom-accent)' }} />
          {!sidebarCollapsed && <span className="truncate text-[13px]">{currentThemeLabel}</span>}
        </button>

        <button
          type="button"
          onClick={onOpenFeedback}
          aria-label="Send feedback"
          title="Send Feedback"
          className={`w-full flex items-center ${
            sidebarCollapsed ? 'justify-center px-0' : 'justify-start px-3'
          } min-h-[38px] gap-3 rounded-xl text-sm font-medium border border-transparent opacity-80 hover:opacity-100 hover:bg-white/5 transition-all cursor-pointer`}
        >
          <MessageSquareHeart className="w-[18px] h-[18px] shrink-0 text-[#E58D9D]" />
          {!sidebarCollapsed && <span className="text-[13px]">Feedback</span>}
        </button>

        <button
          type="button"
          onClick={switchUserSession}
          aria-label="Switch user or start new profile"
          title="Switch User"
          className={`w-full flex items-center ${
            sidebarCollapsed ? 'justify-center px-0' : 'justify-start px-3'
          } min-h-[38px] gap-3 rounded-xl text-sm font-medium border border-transparent opacity-80 hover:opacity-100 hover:bg-white/5 transition-all cursor-pointer`}
        >
          <UserRoundPlus className="w-[18px] h-[18px] shrink-0 text-[#7ED493]" />
          {!sidebarCollapsed && <span className="text-[13px]">Switch User</span>}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('settings')}
          aria-label="Settings"
          title="Settings"
          className={`w-full flex items-center ${
            sidebarCollapsed ? 'justify-center px-0' : 'justify-start px-3'
          } min-h-[38px] gap-3 rounded-xl text-sm font-medium border transition-all cursor-pointer ${
            activeTab === 'settings'
              ? 'bg-white/10 border-white/15'
              : 'border-transparent opacity-80 hover:opacity-100 hover:bg-white/5'
          }`}
        >
          <SettingsIcon className="w-[18px] h-[18px] shrink-0" />
          {!sidebarCollapsed && <span className="text-[13px]">Settings</span>}
        </button>

        <div
          title={`Level ${forestStats.level} · ${forestStats.xpIntoLevel}/${forestStats.xpPerLevel} XP`}
          className={`flex items-center ${
            sidebarCollapsed ? 'justify-center' : 'gap-3 px-2.5 py-1.5 rounded-xl bg-white/[0.03]'
          }`}
        >
          <div className="relative w-9 h-9 flex items-center justify-center shrink-0">
            <svg width="36" height="36" className="-rotate-90">
              <circle
                cx="18"
                cy="18"
                r={ringR}
                fill="none"
                stroke="#2A2E38"
                strokeWidth="3"
              />
              <circle
                cx="18"
                cy="18"
                r={ringR}
                fill="none"
                stroke="#E598AC"
                strokeWidth="3"
                strokeLinecap="round"
                strokeDasharray={ringC}
                strokeDashoffset={ringOffset}
              />
            </svg>
            <span className="absolute text-[11px] font-bold text-[#F3F4F6] tabular-nums">
              {forestStats.level}
            </span>
          </div>
          {!sidebarCollapsed && (
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#E5E7EB] leading-none">
                Level {forestStats.level}
              </p>
              <p className="text-[11px] text-[#8B919E] mt-1">
                {forestStats.xpIntoLevel}/{forestStats.xpPerLevel} XP
              </p>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
