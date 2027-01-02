import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Check, Flame, History, Moon, Palette, Sparkles, Sun, Sunrise, Sunset } from 'lucide-react';
import {
  getTodayKey,
  HERO_SCENES,
  PASTEL_THEMES,
  resolveSeason,
  SEASONS,
  shiftDateKey,
  useBloom,
} from '../../context/BloomContext';
import SpatialSceneCanvas from './SpatialSceneCanvas';
import { SceneThumbnail } from './HeroScenes';

const SKY_OPTIONS = [
  { id: 'dawn', label: 'Dawn', icon: Sunrise },
  { id: 'day', label: 'Day', icon: Sun },
  { id: 'sunset', label: 'Sunset', icon: Sunset },
  { id: 'night', label: 'Night', icon: Moon },
];

// All interactive coordinates STRICTLY above top: 73% so overlapping frosted pill bar NEVER covers taps!
const REEF_SHELL_COORDS = [
  { id: 's1', x: 11, y: 61 },
  { id: 's2', x: 22, y: 68 },
  { id: 's3', x: 34, y: 60 },
  { id: 's4', x: 46, y: 67 },
  { id: 's5', x: 58, y: 61 },
  { id: 's6', x: 69, y: 68 },
  { id: 's7', x: 80, y: 60 },
  { id: 's8', x: 90, y: 67 },
];

const LOTUS_COORDS = [
  { id: 'l1', x: 14, y: 46 },
  { id: 'l2', x: 27, y: 62 },
  { id: 'l3', x: 39, y: 49 },
  { id: 'l4', x: 51, y: 64 },
  { id: 'l5', x: 63, y: 48 },
  { id: 'l6', x: 75, y: 63 },
  { id: 'l7', x: 85, y: 45 },
  { id: 'l8', x: 92, y: 61 },
];

const SPROUT_COORDS = [
  { id: 'p1', x: 10, y: 76.5, kind: 'bluebell' },
  { id: 'p2', x: 20, y: 75, kind: 'lavender' },
  { id: 'p3', x: 30, y: 77, kind: 'tulip' },
  { id: 'p4', x: 42, y: 77.5, kind: 'cosmos' },
  { id: 'p5', x: 53, y: 75.5, kind: 'lavender' },
  { id: 'p6', x: 63, y: 77.5, kind: 'tulip' },
  { id: 'p7', x: 72.5, y: 76, kind: 'bluebell' },
  { id: 'p8', x: 94, y: 76.5, kind: 'cosmos' },
];

const STAR_NODES = [
  { x: 14, y: 54 },
  { x: 25, y: 46 },
  { x: 38, y: 51 },
  { x: 50, y: 41 },
  { x: 61, y: 49 },
  { x: 71, y: 37 },
  { x: 79, y: 48 },
  { x: 89, y: 41 },
];

const ORNAMENT_COLORS = ['#F29E96', '#F7CF79', '#8FD4B6', '#A7B8F5', '#E8A8C8', '#90D0E8', '#F4B888', '#D6B4F4'];

function getAutoSky() {
  const hr = new Date().getHours();
  if (hr >= 5 && hr < 8) return 'dawn';
  if (hr >= 8 && hr < 16) return 'day';
  if (hr >= 16 && hr < 20) return 'sunset';
  return 'night';
}

function getDynamicGreeting(activeSky, savedSky) {
  const hr = new Date().getHours();
  if (activeSky === 'sunset' || activeSky === 'night') return 'Good evening';
  if (activeSky === 'dawn') return 'Good morning';
  if ((!savedSky || savedSky === 'auto' || savedSky === 'day') && hr >= 12 && hr < 17) {
    return 'Good afternoon';
  }
  return 'Good morning';
}

function useDailySet(key) {
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem(key);
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      const saved = localStorage.getItem(key);
      const parsed = saved ? JSON.parse(saved) : [];
      setItems(Array.isArray(parsed) ? parsed : []);
    } catch {
      setItems([]);
    }
  }, [key]);

  const toggle = (id) => {
    setItems((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        localStorage.setItem(key, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  return [items, toggle];
}

function ScallopShellSvg({ open }) {
  return (
    <svg viewBox="0 0 48 44" className="w-11 h-10 overflow-visible" aria-hidden="true">
      <defs>
        <radialGradient id="nacreOpen" cx="35%" cy="32%" r="65%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="55%" stopColor="#FCE9F4" />
          <stop offset="100%" stopColor="#C1DCF4" />
        </radialGradient>
        <linearGradient id="shellValve" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F5EFF8" />
          <stop offset="60%" stopColor="#D7CAE3" />
          <stop offset="100%" stopColor="#A697B8" />
        </linearGradient>
      </defs>

      {/* Soft seabed shadow */}
      <ellipse cx="24" cy="36" rx="18" ry="5" fill="rgba(4,14,28,0.42)" />

      {/* Curved lower ribbed nacre cradle */}
      <path
        d="M 6 26 Q 10 37 24 37 Q 38 37 42 26 L 37 21 Q 24 25 11 21 Z"
        fill="#9D8EAF"
        stroke="rgba(255,255,255,0.4)"
        strokeWidth="0.8"
      />
      <path
        d="M 11 24 Q 24 29 37 24 L 39 27 Q 24 34 9 27 Z"
        fill="#EADFF2"
        opacity="0.72"
      />

      {/* Luminous iridescent pearl + pastel aura mist + sparkles when open */}
      {open && (
        <g className="animate-pearl-pop" style={{ transformOrigin: '24px 23px' }}>
          <circle cx="24" cy="22" r="14" fill="rgba(252,232,248,0.48)" className="animate-pearl-halo" />
          <circle cx="24" cy="22" r="7.5" fill="url(#nacreOpen)" />
          <circle cx="21.5" cy="19.5" r="2" fill="#FFFFFF" />
          <circle cx="15" cy="12" r="1.3" fill="#FFF7FB" />
          <circle cx="33" cy="10" r="1.1" fill="#E3F4FF" />
          <circle cx="25" cy="7" r="1.4" fill="#FFFFFF" />
        </g>
      )}

      {/* Hinged upper scalloped bivalve lid with radial flutes */}
      <g
        style={{
          transformOrigin: '24px 26px',
          transform: open ? 'translateY(-11px) scaleY(0.58) rotate(-8deg)' : 'translateY(0) scaleY(1)',
          transition: 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        <path
          d="M 6 26 C 4 17, 10 9, 15 11 C 17 6, 22 6, 24 9 C 26 6, 31 6, 33 11 C 38 9, 44 17, 42 26 Q 24 31 6 26 Z"
          fill="url(#shellValve)"
          stroke="rgba(255,255,255,0.68)"
          strokeWidth="1"
        />
        {/* Radial scalloped flutes */}
        <path
          d="M 13 13 L 18 27 M 19 10 L 21 28 M 24 10 L 24 28 M 29 10 L 27 28 M 35 13 L 30 27"
          stroke="rgba(110,94,132,0.48)"
          strokeWidth="1"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

function LotusPadSvg({ open }) {
  const uid = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 48 42" className="w-11 h-10 overflow-visible" aria-hidden="true">
      <defs>
        <radialGradient id={`lp_${uid}`} cx="38%" cy="32%" r="68%">
          <stop offset="0%" stopColor="#6AB07E" />
          <stop offset="68%" stopColor="#438356" />
          <stop offset="100%" stopColor="#2A583A" />
        </radialGradient>
        <linearGradient id={`lotOut_${uid}`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#D7769B" />
          <stop offset="55%" stopColor="#F6B0C9" />
          <stop offset="100%" stopColor="#FFF0F5" />
        </linearGradient>
        <linearGradient id={`lotIn_${uid}`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#EC9EBB" />
          <stop offset="60%" stopColor="#FDE0EA" />
          <stop offset="100%" stopColor="#FFFFFF" />
        </linearGradient>
      </defs>
      {/* Underwater shadow */}
      <ellipse cx="24" cy="26" rx="18" ry="11.5" fill="rgba(0,16,18,0.34)" />
      {/* Notched lily pad with radial botanical veins */}
      <path
        d="M 24 23 L 40 18.5 A 17.5 11.2 0 1 1 36.5 13.8 Z"
        fill={`url(#lp_${uid})`}
        stroke="rgba(195,240,204,0.42)"
        strokeWidth="0.7"
      />
      <path
        d="M 24 23 L 10 21 M 24 23 L 14 28 M 24 23 L 22 32 M 24 23 L 32 30 M 24 23 L 15 15 M 24 23 L 26 13"
        stroke="rgba(192,235,198,0.3)"
        strokeWidth="0.55"
        strokeLinecap="round"
      />
      {open ? (
        <g className="animate-pearl-pop" style={{ transformOrigin: '24px 20px' }}>
          <circle cx="24" cy="18" r="15" fill="rgba(255,208,228,0.32)" />
          {/* Outer shaded whorl */}
          {[-64, -36, -12, 12, 36, 64].map((deg) => (
            <path
              key={`o_${deg}`}
              d="M 24 22 C 19.5 18, 19.2 10, 24 6.5 C 28.8 10, 28.5 18, 24 22 Z"
              fill={`url(#lotOut_${uid})`}
              stroke="rgba(255,255,255,0.35)"
              strokeWidth="0.35"
              transform={`rotate(${deg} 24 22)`}
            />
          ))}
          {/* Inner cupped sunlit whorl */}
          {[-28, 0, 28].map((deg) => (
            <path
              key={`i_${deg}`}
              d="M 24 22 C 20.5 17, 20.5 11.5, 24 8 C 27.5 11.5, 27.5 17, 24 22 Z"
              fill={`url(#lotIn_${uid})`}
              transform={`rotate(${deg} 24 22)`}
            />
          ))}
          {/* Textured golden stamen core */}
          <ellipse cx="24" cy="19.2" rx="4.2" ry="2.8" fill="#E39D28" />
          {[[-2, -0.5], [0, -1], [2, -0.5], [-1, 0.7], [1, 0.7]].map(([dx, dy], k) => (
            <circle key={k} cx={24 + dx} cy={19.2 + dy} r="0.7" fill="#FFF3B2" />
          ))}
        </g>
      ) : (
        <g>
          <path d="M 20.2 21.5 C 18.8 15.5, 21 9.5, 24 7.5 C 27 9.5, 29.2 15.5, 27.8 21.5 Q 24 24 20.2 21.5 Z" fill={`url(#lotOut_${uid})`} />
          <path d="M 22 21.5 C 21.8 16, 22.8 11, 24 8.5 C 25.2 11, 26.2 16, 26 21.5 Z" fill={`url(#lotIn_${uid})`} opacity="0.75" />
          <path d="M 19.6 21.6 Q 24 24.4 28.4 21.6 L 26.2 17.6 L 24 19.2 L 21.8 17.6 Z" fill="#3E7A50" />
        </g>
      )}
    </svg>
  );
}

function SproutBloomSvg({ open, color, kind = 'cosmos' }) {
  const uid = useId().replace(/:/g, '');
  const lean = kind === 'tulip' ? -3 : kind === 'bluebell' ? 3 : kind === 'lavender' ? -2 : 2;
  return (
    <svg viewBox="0 0 42 54" className="w-10 h-12 overflow-visible" aria-hidden="true">
      <defs>
        <linearGradient id={`st_${uid}`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#2F613B" />
          <stop offset="100%" stopColor="#5D9B69" />
        </linearGradient>
        <linearGradient id={`lfL_${uid}`} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stopColor="#386E46" />
          <stop offset="100%" stopColor="#6FAE7B" />
        </linearGradient>
        <linearGradient id={`lfR_${uid}`} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stopColor="#468154" />
          <stop offset="100%" stopColor="#84C18E" />
        </linearGradient>
        <radialGradient id={`tp_${uid}`} cx="42%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#FFF0E8" />
          <stop offset="55%" stopColor="#F4B69F" />
          <stop offset="100%" stopColor="#C97862" />
        </radialGradient>
        <radialGradient id={`bb_${uid}`} cx="40%" cy="32%" r="72%">
          <stop offset="0%" stopColor="#D7DFFF" />
          <stop offset="55%" stopColor="#8E9CE6" />
          <stop offset="100%" stopColor="#4A55A2" />
        </radialGradient>
        <radialGradient id={`cm_${uid}`} cx="50%" cy="85%" r="85%">
          <stop offset="0%" stopColor="#B86B78" />
          <stop offset="48%" stopColor={color} />
          <stop offset="100%" stopColor="#FFF5F8" />
        </radialGradient>
      </defs>

      {/* Soft grounded base shadow tucked right into soil/grass */}
      <ellipse cx="21" cy="49" rx="7" ry="2.1" fill="rgba(10,24,14,0.32)" />
      {/* Slender curving organic stem */}
      <path
        d={`M 21 49 Q ${21 + lean * 0.9} 34 ${21 + lean * 0.35} 18`}
        stroke={`url(#st_${uid})`}
        strokeWidth="2.0"
        strokeLinecap="round"
        fill="none"
      />
      {/* Slender natural angled botanical leaves with delicate midribs */}
      <path d="M 21 42 C 13 36, 9 29, 10.5 22 C 14.8 25, 18.2 33, 21 42 Z" fill={`url(#lfL_${uid})`} />
      <path d="M 20.4 40.5 Q 15 32 11.4 24" stroke="rgba(216,248,220,0.42)" strokeWidth="0.6" fill="none" />
      <path d="M 21 38 C 28 33, 32 25, 30.5 19 C 26 22, 23 30, 21 38 Z" fill={`url(#lfR_${uid})`} />
      <path d="M 21.5 36.8 Q 26.5 29 29.8 21" stroke="rgba(222,250,226,0.46)" strokeWidth="0.6" fill="none" />

      <g transform={`translate(${21 + lean * 0.35}, 17)`}>
        {open ? (
          <g className="animate-pearl-pop" style={{ transformOrigin: '0px 0px' }}>
            {/* Green calyx cup anchoring flower head cleanly to stem */}
            <path d="M -3.5 1.8 Q 0 4.5 3.5 1.8 L 0 -1.5 Z" fill="#467E53" />
            {kind === 'tulip' ? (
              <g>
                {/* Back inner cupped petal */}
                <path d="M -5.5 1 C -6.8 -8, -2.8 -14, 0 -15.5 C 2.8 -14, 6.8 -8, 5.5 1 Z" fill="#DC8E78" />
                {/* Side overlapping cupped petals */}
                <path d="M -7.5 1 C -10 -7, -6.5 -14.5, -2.2 -13.5 C -0.2 -8, -0.5 -2, -2.2 1.8 Z" fill={`url(#tp_${uid})`} />
                <path d="M 7.5 1 C 10 -7, 6.5 -14.5, 2.2 -13.5 C 0.2 -8, 0.5 -2, 2.2 1.8 Z" fill={`url(#tp_${uid})`} />
                {/* Center front petal with sunlit lip */}
                <path d="M -4.8 1.4 C -5.8 -6.5, -2.6 -12.8, 0 -13.8 C 2.6 -12.8, 5.8 -6.5, 4.8 1.4 Q 0 4.2 -4.8 1.4 Z" fill="#FBE1D4" opacity="0.92" />
              </g>
            ) : kind === 'lavender' ? (
              <g>
                <line x1="0" y1="3" x2="0" y2="-13.5" stroke="#4D8059" strokeWidth="1.2" strokeLinecap="round" />
                {[
                  [0, -13, 2.0, 2.8, '#D7CCEC'],
                  [-2.8, -10, 2.4, 1.9, '#9F93D1'],
                  [2.8, -9.5, 2.3, 1.8, '#BEB3E6'],
                  [0, -8.5, 2.2, 1.8, '#E4DDF5'],
                  [-3.4, -5.8, 2.6, 2.0, '#8A7CC4'],
                  [3.3, -5.4, 2.6, 2.0, '#ACA0DD'],
                  [0, -4.2, 2.4, 1.9, '#D4C9EE'],
                  [-3.1, -1.6, 2.6, 2.0, '#7B6DB8'],
                  [3.1, -1.4, 2.5, 1.9, '#9F92D3'],
                  [0, -0.2, 2.3, 1.8, '#C8BCE9'],
                ].map(([fx, fy, rx, ry, col], i) => (
                  <ellipse key={i} cx={fx} cy={fy} rx={rx} ry={ry} fill={col} />
                ))}
              </g>
            ) : kind === 'bluebell' ? (
              <g>
                {[0, 72, 144, 216, 288].map((deg, idx) => (
                  <path
                    key={deg}
                    d="M 0 0 C -3.8 -2.8, -4.8 -9.2, -1 -10.8 Q 0 -9.8 1 -10.8 C 4.8 -9.2, 3.8 -2.8, 0 0 Z"
                    fill={`url(#bb_${uid})`}
                    opacity={idx % 2 === 0 ? 1 : 0.9}
                    transform={`rotate(${deg})`}
                  />
                ))}
                <circle cx="0" cy="-0.4" r="2.8" fill="#3B458B" />
                {[[-1, -1], [1.1, -0.9], [0, 0.9]].map(([dx, dy], k) => (
                  <circle key={k} cx={dx} cy={dy} r="0.65" fill="#FDE99C" />
                ))}
              </g>
            ) : (
              <g>
                {[0, 45, 90, 135, 180, 225, 270, 315].map((deg, idx) => (
                  <path
                    key={deg}
                    d="M 0 0 C -2.8 -2.8, -3.5 -8.8, -0.9 -10.2 L 0 -9.2 L 0.9 -10.2 C 3.5 -8.8, 2.8 -2.8, 0 0 Z"
                    fill={`url(#cm_${uid})`}
                    opacity={idx % 2 === 0 ? 0.98 : 0.86}
                    transform={`rotate(${deg})`}
                  />
                ))}
                <circle cx="0" cy="0" r="3.1" fill="#D49A28" />
                {[[-1.1, -0.8], [1, -1], [0.2, 0.9], [-0.9, 0.8]].map(([dx, dy], k) => (
                  <circle key={k} cx={dx} cy={dy} r="0.68" fill="#FFF3B2" />
                ))}
              </g>
            )}
          </g>
        ) : (
          <g>
            <path
              d="M -2.6 2 C -3.4 -2.8, -1.3 -6.8, 0 -8.2 C 1.3 -6.8, 3.4 -2.8, 2.6 2 Z"
              fill={kind === 'tulip' ? '#EBA993' : kind === 'bluebell' ? '#95A2E8' : kind === 'lavender' ? '#B9AEE0' : color}
            />
            <path d="M -3.1 1.5 Q 0 4.5 3.1 1.5 L 1.2 -1.2 L 0 0.4 L -1.2 -1.2 Z" fill="#467E53" />
            <ellipse cx="-0.6" cy="-3.8" rx="0.65" ry="1.8" fill="rgba(255,255,255,0.45)" />
          </g>
        )}
      </g>
    </svg>
  );
}

export default function MeadowBanner() {
  const { data, forestStats, updateProfile, openDayMemory, toggleHabitDate } = useBloom();
  const [pickerOpen, setPickerOpen] = useState(false);
  const [hoveredTip, setHoveredTip] = useState(null);
  const pickerRef = useRef(null);
  const heroRef = useRef(null);
  const tiltRef = useRef({ x: 0, y: 0 });

  const today = getTodayKey();
  const [openedShells, toggleShell] = useDailySet(`bloom_coral_pearls_v2_${today}`);
  const [openedLotuses, toggleLotus] = useDailySet(`bloom_koi_lotuses_v1_${today}`);
  const [openedSprouts, toggleSprout] = useDailySet(`bloom_meadow_sprouts_v1_${today}`);

  useEffect(() => {
    if (!pickerOpen) return undefined;
    const onDown = (e) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target)) {
        setPickerOpen(false);
      }
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setPickerOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [pickerOpen]);

  const handlePointerMove = (e) => {
    // Mouse hover ONLY — prevents shaking/jumping on touch taps!
    if (e.pointerType !== 'mouse') return;
    const el = heroRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    tiltRef.current = {
      x: Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width - 0.5) * 2)),
      y: Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height - 0.5) * 2)),
    };
  };
  const resetTilt = () => {
    tiltRef.current = { x: 0, y: 0 };
  };

  const habits = data.habits || [];
  const completedCount = useMemo(
    () => habits.filter((h) => h.completedDates.includes(today)).length,
    [habits, today]
  );

  const activeScene = HERO_SCENES[data.profile?.heroScene] ? data.profile.heroScene : 'meadow';
  const savedSky = data.profile?.meadowSky;
  const activeSky =
    savedSky && savedSky !== 'auto' && SKY_OPTIONS.some((s) => s.id === savedSky)
      ? savedSky
      : getAutoSky();
  const activeSeason = resolveSeason(data.profile?.seasonMode);

  const greetingWord = getDynamicGreeting(activeSky, savedSky);
  const displayName = data.profile?.name?.trim() || '';
  const greetingText = displayName ? `${greetingWord}, ${displayName}` : greetingWord;

  const shortDate = new Date().toLocaleDateString(undefined, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });

  const starHabits = habits.slice(0, 8);
  const ornamentHabits = habits.slice(0, 8);
  const litStarCount = starHabits.filter((h) => h.completedDates.includes(today)).length;
  const litOrnamentCount = ornamentHabits.filter((h) => h.completedDates.includes(today)).length;

  // Dynamic copy & pill readout per scene
  let subtitleText = '';
  let pillCount = `${completedCount}/${habits.length}`;
  let pillLabel = 'in bloom';
  let pillDotColor = completedCount > 0 ? '#7ED493' : '#94A3B8';

  if (activeScene === 'coral-reef') {
    subtitleText = `${shortDate} · ${openedShells.length} of 8 pearls found`;
    pillCount = `${openedShells.length}/8`;
    pillLabel = 'pearls';
    pillDotColor = openedShells.length > 0 ? '#C8B8FA' : '#94A3B8';
  } else if (activeScene === 'koi-pond') {
    subtitleText = `${shortDate} · ${openedLotuses.length} of 8 lotuses open`;
    pillCount = `${openedLotuses.length}/8`;
    pillLabel = 'lotuses';
    pillDotColor = openedLotuses.length > 0 ? '#F4A9C1' : '#94A3B8';
  } else if (activeScene === 'night-sky') {
    subtitleText =
      starHabits.length > 0 && litStarCount === starHabits.length
        ? `${shortDate} · Every star is shining`
        : `${shortDate} · ${litStarCount} of ${starHabits.length} stars lit`;
    pillCount = `${litStarCount}/${starHabits.length}`;
    pillLabel = 'stars';
    pillDotColor = litStarCount > 0 ? '#FDE68A' : '#94A3B8';
  } else if (activeScene === 'winter-village') {
    subtitleText = `${shortDate} · ${litOrnamentCount} of ${ornamentHabits.length} ornament${litOrnamentCount === 1 ? '' : 's'} lit`;
    pillCount = `${litOrnamentCount}/${ornamentHabits.length}`;
    pillLabel = 'ornaments';
    pillDotColor = litOrnamentCount > 0 ? '#FFD782' : '#94A3B8';
  } else {
    const bloomedUnion = SPROUT_COORDS.filter(
      (sp, i) =>
        openedSprouts.includes(sp.id) || Boolean(habits[i]?.completedDates?.includes(today))
    ).length;
    subtitleText = `${shortDate} · Tap a sprout to make it bloom · ${SEASONS[activeSeason]?.label}`;
    pillCount = `${bloomedUnion}/8`;
    pillLabel = 'in bloom';
  }

  const isLightText =
    activeScene === 'night-sky' ||
    activeScene === 'koi-pond' ||
    (activeScene === 'coral-reef' && (activeSky === 'sunset' || activeSky === 'night')) ||
    activeSky === 'sunset' ||
    activeSky === 'night';

  const heroTextColor = isLightText ? '#F8FAFC' : '#163042';
  const heroSubColor = isLightText ? 'rgba(235,244,255,0.88)' : '#2B485C';

  const pillBadgeClass = isLightText
    ? 'bg-black/32 border-white/20 text-white'
    : 'bg-white/70 border-white/85 text-[#1E3446]';

  return (
    <div className="relative z-40">
      <header
        ref={heroRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={resetTilt}
        style={{ borderColor: 'var(--bloom-glass-border)' }}
        className="relative rounded-3xl border shadow-[0_22px_54px_-18px_rgba(10,14,28,0.48)] h-[300px] sm:h-[330px] md:h-[350px] flex flex-col justify-between"
      >
        <div className="absolute inset-0 overflow-hidden rounded-3xl">
        <SpatialSceneCanvas
          scene={activeScene}
          skyKey={activeSky}
          season={activeSeason}
          tiltRef={tiltRef}
          completedCount={completedCount}
        />

        {/* Soft top-left readability scrim (guarantees razor-sharp ink on ALL 5 scenes × 4 sky modes) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[5]"
          style={{
            background: isLightText
              ? 'radial-gradient(ellipse 72% 62% at 18% 22%, rgba(7,11,28,0.54) 0%, rgba(7,11,28,0) 76%)'
              : 'radial-gradient(ellipse 72% 62% at 18% 22%, rgba(255,255,255,0.48) 0%, rgba(255,255,255,0) 76%)',
          }}
        />

        {/* 1) CORAL REEF: 8 Scalloped Bivalve Clam Shells (strictly above top: 73%) */}
        {activeScene === 'coral-reef' && (
          <div className="absolute inset-0 z-10 pointer-events-none">
            {REEF_SHELL_COORDS.map((sh) => {
              const isOpen = openedShells.includes(sh.id);
              return (
                <button
                  key={sh.id}
                  type="button"
                  data-scene-item="coral-shell"
                  onClick={() => toggleShell(sh.id)}
                  aria-label={isOpen ? 'Opened clam shell with pearl' : 'Tap clam shell to find its pearl'}
                  style={{ left: `${sh.x}%`, top: `${sh.y}%` }}
                  className="pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-transform hover:scale-110 active:scale-95"
                >
                  <ScallopShellSvg open={isOpen} />
                </button>
              );
            })}
          </div>
        )}

        {/* 2) KOI POND: 8 Tappable Notched Lily Pads (bud -> glowing open lotus) */}
        {activeScene === 'koi-pond' && (
          <div className="absolute inset-0 z-10 pointer-events-none">
            {LOTUS_COORDS.map((pad) => {
              const isOpen = openedLotuses.includes(pad.id);
              return (
                <button
                  key={pad.id}
                  type="button"
                  data-scene-item="koi-lotus"
                  onClick={() => toggleLotus(pad.id)}
                  aria-label={isOpen ? 'Open lotus flower' : 'Tap lily pad to bloom lotus'}
                  style={{ left: `${pad.x}%`, top: `${pad.y}%` }}
                  className="pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-transform hover:scale-110 active:scale-95"
                >
                  <LotusPadSvg open={isOpen} />
                </button>
              );
            })}
          </div>
        )}

        {/* 3) NIGHT SKY: Connected Constellation Linework + 4-Point Diamond Habit Stars */}
        {activeScene === 'night-sky' && (
          <div className="absolute inset-0 z-10 pointer-events-none">
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 w-full h-full">
              {starHabits.slice(0, -1).map((h, i) => {
                const a = STAR_NODES[i];
                const b = STAR_NODES[i + 1];
                if (!a || !b) return null;
                return (
                  <line
                    key={`cl_${h.id}`}
                    x1={a.x}
                    y1={a.y}
                    x2={b.x}
                    y2={b.y}
                    stroke="rgba(210,226,255,0.28)"
                    strokeWidth="0.3"
                    strokeDasharray="1.2 1.4"
                  />
                );
              })}
            </svg>
            {starHabits.map((h, i) => {
              const pos = STAR_NODES[i];
              if (!pos) return null;
              const done = h.completedDates.includes(today);
              const tipOpen = hoveredTip === h.id;
              return (
                <button
                  key={h.id}
                  type="button"
                  data-scene-item="night-star"
                  onPointerEnter={() => setHoveredTip(h.id)}
                  onPointerLeave={() => setHoveredTip((p) => (p === h.id ? null : p))}
                  onClick={() => {
                    toggleHabitDate(h.id, today);
                    setHoveredTip(h.id);
                  }}
                  aria-label={`${h.title} (${done ? 'shining' : 'pending'})`}
                  style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                  className="pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center cursor-pointer"
                >
                  <svg viewBox="0 0 24 24" className="w-6 h-6 overflow-visible">
                    {done && <circle cx="12" cy="12" r="9" fill="rgba(255,238,165,0.34)" />}
                    <path
                      d="M12 2 L14.4 9.6 L22 12 L14.4 14.4 L12 22 L9.6 14.4 L2 12 L9.6 9.6 Z"
                      fill={done ? '#FFF6C8' : 'rgba(190,208,245,0.48)'}
                    />
                  </svg>
                  {tipOpen && (
                    <span className="absolute bottom-8 left-1/2 -translate-x-1/2 whitespace-nowrap px-2.5 py-1 rounded-full bg-black/80 backdrop-blur-md border border-white/20 text-[11px] font-medium text-white shadow-lg z-30">
                      {done ? '✓ ' : ''}{h.title}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* 4) CHRISTMAS VILLAGE: 3D Glass Ornaments Hanging DIRECTLY on the Garland Cord */}
        {activeScene === 'winter-village' && (
          <div className="absolute inset-0 z-10 pointer-events-none">
            {ornamentHabits.map((h, i) => {
              const tFrac =
                ornamentHabits.length === 1
                  ? 0.5
                  : 0.14 + (i / (ornamentHabits.length - 1)) * 0.72;
              const topPct = 34 + Math.sin(tFrac * Math.PI) * 13; // EXACT match to getGarlandPoint()!
              const done = h.completedDates.includes(today);
              const col = ORNAMENT_COLORS[i % ORNAMENT_COLORS.length];
              const tipOpen = hoveredTip === h.id;
              return (
                <button
                  key={h.id}
                  type="button"
                  data-scene-item="winter-ornament"
                  onPointerEnter={() => setHoveredTip(h.id)}
                  onPointerLeave={() => setHoveredTip((p) => (p === h.id ? null : p))}
                  onClick={() => {
                    toggleHabitDate(h.id, today);
                    setHoveredTip(h.id);
                  }}
                  aria-label={`${h.title} ornament`}
                  style={{ left: `${tFrac * 100}%`, top: `${topPct}%` }}
                  className="pointer-events-auto absolute -translate-x-1/2 flex flex-col items-center cursor-pointer transition-transform hover:scale-115"
                >
                  {/* Gold hanging string + cap attached right to the cord */}
                  <span className="block w-[1.5px] h-2 bg-[#E8C87A]" />
                  <span className="block w-2.5 h-1.5 rounded-t-xs bg-[#E3B857]" />
                  <span
                    className="block w-5 h-5 rounded-full border border-white/65"
                    style={{
                      background: done
                        ? `radial-gradient(circle at 32% 28%, #FFFFFF 0%, ${col} 52%, ${col} 100%)`
                        : `radial-gradient(circle at 32% 28%, rgba(255,255,255,0.5) 0%, rgba(160,175,205,0.4) 100%)`,
                      boxShadow: done ? `0 0 18px ${col}, 0 0 6px #FFF4C8` : 'none',
                    }}
                  />
                  {tipOpen && (
                    <span className="absolute top-10 left-1/2 -translate-x-1/2 whitespace-nowrap px-2.5 py-1 rounded-full bg-black/80 backdrop-blur-md border border-white/20 text-[11px] font-medium text-white shadow-lg z-30">
                      {done ? '✓ ' : ''}{h.title}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* 5) MEADOW: 8 Interactive Botanical Sprouts rooted cleanly inside the foreground hill */}
        {activeScene === 'meadow' && (
          <div className="absolute inset-0 z-10 pointer-events-none">
            {SPROUT_COORDS.map((sp, i) => {
              const linkedHabit = habits[i];
              const isOpen =
                openedSprouts.includes(sp.id) ||
                Boolean(linkedHabit?.completedDates?.includes(today));
              const petal =
                (linkedHabit && PASTEL_THEMES[linkedHabit.color]?.petal) ||
                ['#F2A3B2', '#A7B4F2', '#F4C97A', '#F2BCA9'][i % 4];
              return (
                <button
                  key={sp.id}
                  type="button"
                  data-scene-item="meadow-sprout"
                  onClick={() => toggleSprout(sp.id)}
                  aria-label={isOpen ? 'Blooming meadow flower' : 'Tap sprout to make it bloom'}
                  style={{ left: `${sp.x}%`, top: `${sp.y}%` }}
                  className="pointer-events-auto absolute -translate-x-1/2 -translate-y-[88%] cursor-pointer transition-transform hover:scale-115 active:scale-95 origin-bottom"
                >
                  <SproutBloomSvg open={isOpen} color={petal} kind={sp.kind} />
                </button>
              );
            })}
          </div>
        )}
        </div>

        {/* Calm Greeting Overlay */}
        <div className="relative z-10 p-5 sm:p-7 flex flex-col sm:flex-row sm:items-start justify-between gap-2.5 pointer-events-none">
          <div className="max-w-xl">
            <h1
              className="font-serif text-[25px] sm:text-4xl font-medium tracking-tight leading-[1.08] transition-colors duration-150"
              style={{
                color: heroTextColor,
                textShadow: isLightText
                  ? '0 2px 14px rgba(0,0,0,0.34)'
                  : '0 1px 10px rgba(255,255,255,0.55)',
              }}
            >
              {greetingText}
            </h1>
            <p
              className="text-xs sm:text-sm font-medium mt-1.5 transition-colors duration-150"
              style={{
                color: heroSubColor,
                textShadow: isLightText
                  ? '0 1px 10px rgba(0,0,0,0.36)'
                  : '0 1px 8px rgba(255,255,255,0.65)',
              }}
            >
              {subtitleText}
            </p>
          </div>

          <div className="flex items-center gap-1.5 flex-nowrap shrink-0 pointer-events-auto self-start sm:self-auto">
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full backdrop-blur-md border text-[11px] font-semibold tabular-nums whitespace-nowrap ${pillBadgeClass}`}
            >
              <Flame className="w-3.5 h-3.5 text-[#F59E0B]" />
              {forestStats.bestStreak}d
            </span>

            <span
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full backdrop-blur-md border text-[11px] font-semibold tabular-nums whitespace-nowrap ${pillBadgeClass}`}
            >
              <Sparkles className="w-3.5 h-3.5 text-[#7BA5FF]" />
              {forestStats.todayXp} XP
            </span>

            <button
              type="button"
              onClick={() => openDayMemory(shiftDateKey(today, -1))}
              title="Revisit yesterday"
              aria-label="Revisit yesterday"
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full backdrop-blur-md border text-[11px] font-semibold cursor-pointer hover:opacity-90 whitespace-nowrap ${pillBadgeClass}`}
            >
              <History className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">Yesterday</span>
            </button>
          </div>
        </div>
        {/* Calm Frosted Pill Dock tucked seamlessly inside hero card — zero corner ears! */}
        <div className="bloom-glass-pill relative z-40 mx-2.5 sm:mx-3.5 mb-2.5 sm:mb-3 flex items-center justify-between gap-2 rounded-[22px] px-3 py-1.5 sm:py-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            style={{
              backgroundColor: 'var(--bloom-surface-alt)',
              borderColor: 'var(--bloom-border)',
            }}
            className="w-9 h-9 rounded-full border flex items-center justify-center shrink-0"
          >
            <span
              className="w-2.5 h-2.5 rounded-full transition-all"
              style={{
                backgroundColor: pillDotColor,
                boxShadow: `0 0 10px ${pillDotColor}`,
              }}
            />
          </span>
          <div className="leading-tight truncate">
            <div className="text-xs font-bold tabular-nums">{pillCount}</div>
            <div style={{ color: 'var(--bloom-muted)' }} className="text-[10.5px] font-medium">
              {pillLabel}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <div
            role="group"
            aria-label="Sky time of day"
            style={{ backgroundColor: 'var(--bloom-surface-alt)' }}
            className="inline-flex items-center gap-0.5 rounded-full p-0.5"
          >
            {SKY_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              const selected = activeSky === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => updateProfile({ meadowSky: opt.id })}
                  aria-label={`${opt.label} sky`}
                  title={opt.label}
                  style={
                    selected
                      ? { backgroundColor: '#6F5CE6', color: '#FFFFFF' }
                      : { color: 'var(--bloom-muted)' }
                  }
                  className={`w-8 h-8 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                    selected ? 'shadow-[0_0_12px_rgba(111,92,230,0.45)] scale-105' : ''
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" strokeWidth={selected ? 2.4 : 2} />
                </button>
              );
            })}
          </div>

          <div ref={pickerRef} className="relative">
            <button
              type="button"
              onClick={() => setPickerOpen((v) => !v)}
              aria-label="Choose scene view"
              aria-expanded={pickerOpen}
              style={{
                backgroundColor: pickerOpen ? '#6F5CE6' : 'var(--bloom-surface-alt)',
                color: pickerOpen ? '#FFFFFF' : 'var(--bloom-text)',
              }}
              className="w-9 h-9 rounded-full flex items-center justify-center transition-all active:scale-95 cursor-pointer"
            >
              <Palette className="w-4 h-4" />
            </button>

            {pickerOpen && (
              <div
                role="dialog"
                aria-label="Visual scene picker"
                className="bloom-popover-surface absolute right-0 top-12 z-[60] w-[280px] rounded-3xl p-3 space-y-2.5"
              >
                <div className="grid grid-cols-2 gap-2">
                  {['meadow', 'coral-reef', 'night-sky', 'koi-pond'].map((id) => {
                    const scene = HERO_SCENES[id];
                    const selected = activeScene === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => {
                          updateProfile({ heroScene: id });
                          setPickerOpen(false);
                        }}
                        style={{
                          borderColor: selected ? '#6F5CE6' : 'var(--bloom-border)',
                        }}
                        className={`rounded-2xl border-2 p-1 text-left transition-all cursor-pointer active:scale-95 ${
                          selected ? 'ring-2 ring-[#6F5CE6]/30' : 'hover:opacity-95'
                        }`}
                      >
                        <div className="relative aspect-[120/68] rounded-xl overflow-hidden">
                          <SceneThumbnail sceneId={id} />
                          {selected && (
                            <span
                              style={{ backgroundColor: '#FFFFFF', color: '#4A3DB8' }}
                              className="absolute top-1 right-1 w-4 h-4 rounded-full flex items-center justify-center shadow-sm"
                            >
                              <Check className="w-2.5 h-2.5" strokeWidth={3} />
                            </span>
                          )}
                        </div>
                        <span className="block text-[11px] font-semibold mt-1 px-0.5">
                          {scene.label}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    updateProfile({ heroScene: 'winter-village' });
                    setPickerOpen(false);
                  }}
                  style={{
                    borderColor:
                      activeScene === 'winter-village' ? '#6F5CE6' : 'var(--bloom-border)',
                  }}
                  className={`w-full rounded-2xl border-2 p-1 text-left transition-all cursor-pointer active:scale-[0.98] ${
                    activeScene === 'winter-village' ? 'ring-2 ring-[#6F5CE6]/30' : 'hover:opacity-95'
                  }`}
                >
                  <div className="relative h-14 rounded-xl overflow-hidden">
                    <SceneThumbnail sceneId="winter-village" />
                    {activeScene === 'winter-village' && (
                      <span
                        style={{ backgroundColor: '#FFFFFF', color: '#4A3DB8' }}
                        className="absolute top-1 right-1 w-4 h-4 rounded-full flex items-center justify-center shadow-sm"
                      >
                        <Check className="w-2.5 h-2.5" strokeWidth={3} />
                      </span>
                    )}
                  </div>
                  <span className="block text-[11px] font-semibold mt-1 px-0.5">
                    Christmas village
                  </span>
                </button>
              </div>
            )}
          </div>
        </div>
        </div>
      </header>
    </div>
  );
}
