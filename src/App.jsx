import { useEffect, useRef, useState } from 'react';
import { App as CapApp } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import {
  ArrowLeft,
  BookMarked,
  Briefcase,
  Compass,
  Download,
  Flower2,
  MessageSquareHeart,
  Plus,
  Settings as SettingsIcon,
  Sparkles,
  StickyNote,
  SunDim,
  UserRoundPlus,
  Wallet,
} from 'lucide-react';
import { BloomProvider, useBloom } from './context/BloomContext';
import Sidebar from './components/Sidebar';
import BottomNav from './components/BottomNav';
import EverythingSheet from './components/EverythingSheet';
import QuickAddModal from './components/QuickAddModal';
import FeedbackModal from './components/FeedbackModal';
import OnboardingModal from './components/OnboardingModal';
import DayMemoryModal from './components/DayMemoryModal';
import { InstallGuideModal } from './components/InstallAppBanner';
import { usePwaInstall } from './hooks/usePwaInstall';
import Today from './pages/Today';
import Calendar from './pages/Calendar';
import Goals from './pages/Goals';
import Journal from './pages/Journal';
import Library from './pages/Library';
import Money from './pages/Money';
import VisionBoard from './pages/VisionBoard';
import Notes from './pages/Notes';
import SundayReset from './pages/SundayReset';
import WorkHub from './pages/WorkHub';
import Herbarium from './pages/Herbarium';
import Settings from './pages/Settings';

const MORE_CARDS = [
  { id: 'library', title: 'Library', subtitle: 'Bookshelf & reading progress', icon: BookMarked, tint: 'text-[#E5A07E]' },
  { id: 'money', title: 'Money', subtitle: 'Monthly spending & budgets', icon: Wallet, tint: 'text-[#7CC49E]' },
  { id: 'vision', title: 'Vision Board', subtitle: 'Polaroids & 2027 dreams', icon: Sparkles, tint: 'text-[#E8B86D]' },
  { id: 'notes', title: 'Notes', subtitle: 'Things worth keeping', icon: StickyNote, tint: 'text-[#89B4FA]' },
  { id: 'sunday-reset', title: 'Sunday Reset', subtitle: 'Weekly review & reflection', icon: SunDim, tint: 'text-[#B89CF5]' },
  { id: 'work', title: 'Work Hub', subtitle: 'Office days, WFH, leaves & weekends', icon: Briefcase, tint: 'text-[#3B6FD4]' },
  { id: 'herbarium', title: 'Herbarium', subtitle: 'Pressed flowers & keepsakes', icon: Flower2, tint: 'text-[#F2A3B2]' },
  { id: 'areas', title: 'Life Areas', subtitle: 'Body, Mind & Life pillars', icon: Compass, tint: 'text-[#7DD3C0]' },
  { id: 'settings', title: 'Settings', subtitle: 'Themes, water goal & backup', icon: SettingsIcon, tint: 'text-[#9CA3AF]' },
  { id: 'switch-user', title: 'Switch Person', subtitle: 'New user starts fresh · saves yours', icon: UserRoundPlus, tint: 'text-[#7ED493]' },
  { id: 'install-app', title: 'Install App', subtitle: 'Add Bloom to your home screen', icon: Download, tint: 'text-[#6C9BF5]' },
  { id: 'feedback', title: 'Send Feedback', subtitle: 'Share ideas, ratings & bugs', icon: MessageSquareHeart, tint: 'text-[#E58D9D]' },
];

function MoreMenu({ onOpenFeedback, onOpenInstall }) {
  const { setActiveTab, switchUserSession } = useBloom();
  const { isStandalone } = usePwaInstall();
  return (
    <div className="space-y-6">
      <header>
        <p className="text-xs uppercase tracking-[0.14em] opacity-60 font-medium">
          Explore Bloom
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-medium mt-1">
          More Spaces
        </h1>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {MORE_CARDS.filter((c) => !(c.id === 'install-app' && isStandalone)).map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => {
                if (card.id === 'feedback') onOpenFeedback();
                else if (card.id === 'install-app') onOpenInstall();
                else if (card.id === 'switch-user') switchUserSession();
                else setActiveTab(card.id);
              }}
              className="min-h-[88px] rounded-2xl bg-[#1B1D22] border border-[#2A2D35] hover:border-[#3A3F4B] p-4 shadow-bloom text-left flex items-center gap-4 active:scale-[0.99] transition-all cursor-pointer text-[#F3F4F6]"
            >
              <span className={`w-11 h-11 rounded-2xl bg-white/[0.05] border border-white/10 flex items-center justify-center shrink-0 ${card.tint}`}>
                <Icon className="w-5 h-5" />
              </span>
              <div>
                <h2 className="font-serif text-lg font-medium">{card.title}</h2>
                <p className="text-xs text-[#9CA3AF] mt-0.5">{card.subtitle}</p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function AreasView() {
  const { data, forestStats, setActiveTab } = useBloom();
  const pillars = [
    { name: 'Body', pct: forestStats.bodyPct, color: '#E888A6', desc: 'Movement, sleep, hydration & skincare' },
    { name: 'Mind', pct: forestStats.mindPct, color: '#7D97F4', desc: 'Meditation, reading, deep work & learning' },
    { name: 'Life', pct: forestStats.lifePct, color: '#74C9A5', desc: 'Finances, home reset & family connection' },
  ];

  return (
    <div className="space-y-6">
      <header>
        <p className="text-xs uppercase tracking-[0.14em] opacity-60 font-medium">
          Pillars of Living
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-medium mt-1">
          Life Areas
        </h1>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {pillars.map((pillar) => {
          const areaHabits = data.habits.filter((h) => (h.area || 'Life') === pillar.name);
          return (
            <section
              key={pillar.name}
              className="rounded-2xl bg-[#1B1D22] border border-[#2A2D35] p-5 shadow-bloom space-y-4 text-[#F3F4F6]"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-serif text-2xl font-medium">{pillar.name}</h2>
                  <p className="text-xs text-[#9CA3AF] mt-0.5">{pillar.desc}</p>
                </div>
                <span
                  className="text-xl font-serif font-medium tabular-nums"
                  style={{ color: pillar.color }}
                >
                  {pillar.pct}%
                </span>
              </div>

              <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${pillar.pct}%`, backgroundColor: pillar.color }}
                />
              </div>

              <ul className="space-y-1.5">
                {areaHabits.map((h) => (
                  <li
                    key={h.id}
                    className="text-xs text-[#D1D5DB] bg-white/[0.03] border border-white/[0.06] rounded-xl px-3 py-2 flex items-center justify-between"
                  >
                    <span>{h.title}</span>
                    <span className="text-[#9CA3AF]">{h.completedDates.length} check-ins</span>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                onClick={() => setActiveTab('today')}
                className="text-xs font-semibold text-[#8FB4FA] hover:underline cursor-pointer"
              >
                Tend {pillar.name} habits on Today →
              </button>
            </section>
          );
        })}
      </div>
    </div>
  );
}

function BloomShell() {
  const { data, activeTab, setActiveTab, goBack, canGoBack } = useBloom();
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [installGuideOpen, setInstallGuideOpen] = useState(false);
  const [everythingOpen, setEverythingOpen] = useState(false);
  const needsOnboarding = !data.profile?.name?.trim();
  const quickAddOpenRef = useRef(quickAddOpen);
  quickAddOpenRef.current = quickAddOpen;
  const feedbackOpenRef = useRef(feedbackOpen);
  feedbackOpenRef.current = feedbackOpen;
  const goBackRef = useRef(goBack);
  goBackRef.current = goBack;

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setQuickAddOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Intercept Android hardware / gesture Back button in Capacitor native runtime
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return undefined;
    let listenerHandle = null;
    CapApp.addListener('backButton', () => {
      const modalEvt = new CustomEvent('bloom:android-back', { cancelable: true });
      if (!window.dispatchEvent(modalEvt)) {
        return;
      }
      if (feedbackOpenRef.current) {
        setFeedbackOpen(false);
        return;
      }
      if (quickAddOpenRef.current) {
        setQuickAddOpen(false);
        return;
      }
      if (goBackRef.current()) {
        return;
      }
      CapApp.exitApp();
    }).then((handle) => {
      listenerHandle = handle;
    });

    return () => {
      listenerHandle?.remove();
    };
  }, []);

  const renderPage = () => {
    switch (activeTab) {
      case 'calendar':
        return <Calendar />;
      case 'goals':
        return <Goals />;
      case 'journal':
        return <Journal />;
      case 'library':
        return <Library />;
      case 'money':
        return <Money />;
      case 'vision':
        return <VisionBoard />;
      case 'notes':
        return <Notes />;
      case 'sunday-reset':
        return <SundayReset />;
      case 'work':
        return <WorkHub />;
      case 'herbarium':
        return <Herbarium />;
      case 'areas':
        return <AreasView />;
      case 'settings':
        return (
          <Settings
            onOpenFeedback={() => setFeedbackOpen(true)}
            onOpenInstall={() => setInstallGuideOpen(true)}
          />
        );
      case 'more':
        return (
          <MoreMenu
            onOpenFeedback={() => setFeedbackOpen(true)}
            onOpenInstall={() => setInstallGuideOpen(true)}
          />
        );
      case 'today':
      default:
        return <Today />;
    }
  };

  return (
    <div
      style={{ backgroundColor: 'var(--bloom-bg)', color: 'var(--bloom-text)' }}
      className="relative min-h-screen flex flex-col md:flex-row transition-colors duration-300"
    >
      {/* Scene-reactive Ambient Spatial Orb Backdrop (refracted by frosted glass UI) */}
      <div
        aria-hidden="true"
        data-scene={data.profile?.heroScene || 'meadow'}
        className="bloom-spatial-backdrop"
      />

      {/* Desktop Left Icon Rail Sidebar */}
      <Sidebar
        onOpenQuickAdd={() => setQuickAddOpen(true)}
        onOpenFeedback={() => setFeedbackOpen(true)}
        onOpenInstall={() => setInstallGuideOpen(true)}
      />

      {/* Main Content Area */}
      <div className="relative z-10 flex-1 min-w-0 flex flex-col">
        {/* Compact Mobile Top Header */}
        <div
          style={{ borderColor: 'var(--bloom-border)' }}
          className="bloom-spatial-topbar md:hidden sticky top-0 z-30 border-b px-4 pt-safe pb-3 flex items-center justify-between"
        >
          <div className="flex items-center gap-2">
            {canGoBack && activeTab !== 'today' && (
              <button
                type="button"
                onClick={goBack}
                aria-label="Go back"
                style={{
                  backgroundColor: 'var(--bloom-surface-alt)',
                  borderColor: 'var(--bloom-border)',
                  color: 'var(--bloom-text)',
                }}
                className="w-9 h-9 rounded-2xl border flex items-center justify-center active:scale-95 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={() => setActiveTab('today')}
              className="flex items-center gap-2.5 cursor-pointer"
            >
              <div
                style={{
                  backgroundColor: 'var(--bloom-surface-alt)',
                  borderColor: 'var(--bloom-border)',
                  color: 'var(--bloom-accent)',
                }}
                className="w-9 h-9 rounded-2xl border flex items-center justify-center"
              >
                <Flower2 className="w-5 h-5" />
              </div>
              <span className="font-serif text-xl font-medium tracking-tight">
                Bloom
              </span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setQuickAddOpen(true)}
            style={{ backgroundColor: 'var(--bloom-accent)' }}
            className="min-h-[36px] px-3.5 rounded-full hover:brightness-110 text-white text-xs font-semibold flex items-center gap-1.5 shadow-bloom-sm cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Quick Add</span>
          </button>
        </div>

        <main className="flex-1 w-full max-w-[1380px] mx-auto px-3.5 sm:px-6 lg:px-8 py-4 sm:py-6 pb-main-safe">
          {renderPage()}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <BottomNav
        onOpenQuickAdd={() => setQuickAddOpen(true)}
        onOpenEverything={() => setEverythingOpen(true)}
        everythingOpen={everythingOpen}
      />

      {/* Everything Rounded Bottom Sheet */}
      <EverythingSheet
        open={everythingOpen}
        onClose={() => setEverythingOpen(false)}
        onOpenFeedback={() => setFeedbackOpen(true)}
        onOpenInstall={() => setInstallGuideOpen(true)}
      />

      {/* Smart Quick-Add Modal */}
      <QuickAddModal open={quickAddOpen} onClose={() => setQuickAddOpen(false)} />

      {/* User Feedback Modal */}
      <FeedbackModal open={feedbackOpen} onClose={() => setFeedbackOpen(false)} />

      {/* Past Day Time-Machine Snapshot Modal */}
      <DayMemoryModal />

      {/* Install App Guide Modal (triggered from Sidebar, Everything sheet, or Settings — never covers buttons!) */}
      <InstallGuideModal
        open={installGuideOpen}
        onClose={() => setInstallGuideOpen(false)}
      />

      {/* First-Time Welcome Onboarding */}
      {needsOnboarding && <OnboardingModal />}
    </div>
  );
}

export default function App() {
  return (
    <BloomProvider>
      <BloomShell />
    </BloomProvider>
  );
}
