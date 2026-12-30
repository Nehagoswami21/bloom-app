import { useEffect, useRef, useState } from 'react';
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
import {
  CoralReefScene,
  KoiPondScene,
  NightSkyScene,
  SceneThumbnail,
  TOTAL_CORAL_SHELLS,
} from './HeroScenes';

const SEASON_HILL_OVERRIDES = {
  spring: null,
  monsoon: {
    mountain: '#7BA89C',
    shoreHill: '#639B73',
    midHill: '#578F64',
    fgHill: '#3C6E49',
  },
  autumn: {
    mountain: '#A79982',
    shoreHill: '#9C8A58',
    midHill: '#8D7642',
    fgHill: '#6B552E',
  },
  winter: {
    mountain: '#9EB3C2',
    shoreHill: '#869FAE',
    midHill: '#728A98',
    fgHill: '#526A78',
  },
};

const BUTTERFLY_SPOTS = [
  { x: 245, y: 186, wingA: '#F59E6C', wingB: '#FCD5A8', delay: '0s' },
  { x: 645, y: 178, wingA: '#7FA8F2', wingB: '#C3DAFD', delay: '1.1s' },
  { x: 875, y: 188, wingA: '#EC8EA6', wingB: '#F8C9D6', delay: '2.2s' },
];

const FIREFLY_SPOTS = [
  { x: 165, y: 215, delay: '0s' },
  { x: 315, y: 198, delay: '0.8s' },
  { x: 520, y: 210, delay: '1.6s' },
  { x: 690, y: 192, delay: '0.4s' },
  { x: 860, y: 214, delay: '2.1s' },
  { x: 960, y: 198, delay: '1.2s' },
  { x: 1055, y: 218, delay: '2.7s' },
];

const SKY_PRESETS = {
  dawn: {
    label: 'Dawn',
    icon: Sunrise,
    isLightSky: true,
    gradient: 'linear-gradient(180deg, #7AB6E6 0%, #ACD8F3 50%, #F8E5D2 100%)',
    mountain: '#9EBEC0',
    shoreHill: '#8AB692',
    lakeTop: '#D8EAF5',
    lakeBottom: '#B5D9EC',
    shimmer: '#FFF6D6',
    midHill: '#7BB07E',
    fgHill: '#558B60',
    textColor: '#1E3446',
    subColor: '#375267',
    sunCy: 96,
    sunOpacity: 0.94,
  },
  day: {
    label: 'Day',
    icon: Sun,
    isLightSky: true,
    gradient: 'linear-gradient(180deg, #68ADE3 0%, #99CCF0 48%, #D4ECF8 100%)',
    mountain: '#9AC0AE',
    shoreHill: '#84B48B',
    lakeTop: '#CFE8F5',
    lakeBottom: '#A9D5EC',
    shimmer: '#FFF9DF',
    midHill: '#7BB07E',
    fgHill: '#558B60',
    textColor: '#1E3446',
    subColor: '#375267',
    sunCy: 84, // 28% of 300
    sunOpacity: 1,
  },
  sunset: {
    label: 'Sunset',
    icon: Sunset,
    isLightSky: false,
    gradient: 'linear-gradient(180deg, #2D2352 0%, #86426E 38%, #DE7563 74%, #F9C67E 100%)',
    mountain: '#504261',
    shoreHill: '#465B4B',
    lakeTop: '#CC8A96',
    lakeBottom: '#93627B',
    shimmer: '#FDE4AB',
    midHill: '#3E5142',
    fgHill: '#2B3B2E',
    textColor: '#FFF8F0',
    subColor: '#F9DEC7',
    sunCy: 146,
    sunOpacity: 0.96,
  },
  night: {
    label: 'Night',
    icon: Moon,
    isLightSky: false,
    gradient: 'linear-gradient(180deg, #090D22 0%, #141C44 44%, #1E2E5A 78%, #274066 100%)',
    mountain: '#18243E',
    shoreHill: '#1C2F34',
    lakeTop: '#1D3156',
    lakeBottom: '#13223F',
    shimmer: '#EFE7C4',
    midHill: '#182A2E',
    fgHill: '#112022',
    textColor: '#F7F8FC',
    subColor: '#CBD5E8',
    sunCy: 210,
    sunOpacity: 0,
  },
};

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

// Distributed across foreground hill with clear gaps around sailboat (410–434), sun shimmer (726–784), and cottage (970–1004)
const FLOWER_SLOTS = [
  { x: 64, y: 272, stem: 62, variant: 'lavender' },
  { x: 142, y: 268, stem: 68, variant: 'cosmos' },
  { x: 222, y: 274, stem: 58, variant: 'tulip' },
  { x: 298, y: 266, stem: 72, variant: 'white-sage' },
  { x: 360, y: 272, stem: 64, variant: 'buttercup' },
  { x: 468, y: 268, stem: 70, variant: 'lavender' },
  { x: 542, y: 274, stem: 60, variant: 'cosmos' },
  { x: 616, y: 267, stem: 72, variant: 'tulip' },
  { x: 688, y: 273, stem: 65, variant: 'white-sage' },
  { x: 810, y: 269, stem: 69, variant: 'buttercup' },
  { x: 868, y: 274, stem: 62, variant: 'cosmos' },
  { x: 924, y: 268, stem: 70, variant: 'lavender' },
  { x: 1038, y: 274, stem: 60, variant: 'tulip' },
  { x: 1098, y: 267, stem: 72, variant: 'white-sage' },
  { x: 1158, y: 273, stem: 64, variant: 'cosmos' },
];

// Softly grouped pairs & trios of foreground grass tufts (not rigid evenly spaced Vs)
const SOFT_GRASS_GROUPS = [
  { x: 34, y: 286, blades: [-4, 0, 5], tone: '#6B9E74' },
  { x: 96, y: 278, blades: [-3, 3], tone: 'rgba(255, 255, 255, 0.14)' },
  { x: 178, y: 290, blades: [-5, 0, 4], tone: '#6B9E74' },
  { x: 256, y: 274, blades: [-3, 2], tone: 'rgba(255, 255, 255, 0.14)' },
  { x: 340, y: 286, blades: [-4, 1, 5], tone: '#6B9E74' },
  { x: 424, y: 279, blades: [-3, 3], tone: 'rgba(255, 255, 255, 0.14)' },
  { x: 500, y: 291, blades: [-4, 0, 4], tone: '#6B9E74' },
  { x: 582, y: 275, blades: [-2, 3], tone: 'rgba(255, 255, 255, 0.14)' },
  { x: 660, y: 287, blades: [-5, 0, 4], tone: '#6B9E74' },
  { x: 742, y: 278, blades: [-3, 3], tone: 'rgba(255, 255, 255, 0.14)' },
  { x: 822, y: 289, blades: [-4, 1, 5], tone: '#6B9E74' },
  { x: 902, y: 274, blades: [-3, 2], tone: 'rgba(255, 255, 255, 0.14)' },
  { x: 978, y: 286, blades: [-4, 0, 5], tone: '#6B9E74' },
  { x: 1054, y: 277, blades: [-3, 3], tone: 'rgba(255, 255, 255, 0.14)' },
  { x: 1126, y: 288, blades: [-4, 0, 4], tone: '#6B9E74' },
];

const SUN_RAY_ANGLES = Array.from({ length: 18 }, (_, i) => i * 20);

// Subtle, thin, varied sunlight shimmer lines beneath sun (x=756)
const LAKE_SHIMMER_LINES = [
  { x: 730, y: 192, w: 50, h: 1.2, op: 0.36 },
  { x: 742, y: 196, w: 32, h: 1.1, op: 0.3 },
  { x: 726, y: 201, w: 58, h: 1.3, op: 0.38 },
  { x: 739, y: 206, w: 36, h: 1.1, op: 0.28 },
  { x: 746, y: 211, w: 22, h: 1.2, op: 0.34 },
  { x: 734, y: 216, w: 42, h: 1.1, op: 0.26 },
  { x: 744, y: 221, w: 26, h: 1.1, op: 0.32 },
  { x: 749, y: 226, w: 16, h: 1, op: 0.25 },
];

function resolveBotanicalType(habitFlower, slotVariant) {
  if (habitFlower === 'lavender') return 'lavender';
  if (habitFlower === 'tulip') return 'tulip';
  if (habitFlower === 'cosmos') return 'cosmos';
  if (habitFlower === 'bluebell') return 'lavender';
  if (habitFlower === 'hollyhock') return 'white-sage';
  if (habitFlower === 'daisy') return slotVariant || 'buttercup';
  return slotVariant || 'cosmos';
}

function getBudTint(type, petalColor) {
  if (type === 'lavender') return '#8D9AE0';
  if (type === 'tulip') return '#F2BCA9';
  if (type === 'white-sage') return '#E4EBE6';
  if (type === 'buttercup') return '#F6C677';
  return petalColor === '#8EB597' ? '#ECA5B6' : petalColor;
}

function MeadowBotanicalSlot({ x, y, stem, type, petalColor, completed, delayMs, swayDelayS }) {
  const actualStem = completed ? stem : Math.max(34, Math.round(stem * 0.54));
  const baseLiftY = completed ? y : y - 8;
  const topY = -actualStem;
  const stemTipY = completed && type === 'white-sage' ? topY + 6 : topY;

  return (
    <g transform={`translate(${x}, ${baseLiftY})`}>
      <g
        key={completed ? 'bloom' : 'bud'}
        className={completed ? 'animate-bloom-pop' : undefined}
        style={
          completed
            ? { transformOrigin: '0px 10px', animationDelay: `${delayMs}ms`, animationFillMode: 'both' }
            : undefined
        }
      >
        <g
          className="animate-sway"
          style={{ transformOrigin: '0px 10px', animationDelay: `${swayDelayS}s` }}
        >
          {/* Natural curving botanical stem (strokeWidth 3.5 for blooms, 2.6 for buds) */}
          <path
            d={`M 0 10 Q 3 ${10 - actualStem * 0.55} 0 ${stemTipY}`}
            stroke="#4E8259"
            strokeWidth={completed ? '3.5' : '2.6'}
            strokeLinecap="round"
            fill="none"
          />

          {/* Larger, rounder, softly pointed angled leaves attached smoothly to both sides */}
          {completed ? (
            <>
              <path
                d={`M -0.5 ${10 - actualStem * 0.34} C -10 ${4 - actualStem * 0.38}, -17 ${-4 - actualStem * 0.46}, -19 ${-12 - actualStem * 0.5} C -11 ${-10 - actualStem * 0.44}, -4 ${-2 - actualStem * 0.38}, -0.5 ${10 - actualStem * 0.34} Z`}
                fill="#5A9265"
              />
              <path
                d={`M 0.5 ${10 - actualStem * 0.5} C 10 ${4 - actualStem * 0.54}, 17 ${-4 - actualStem * 0.62}, 18 ${-12 - actualStem * 0.66} C 10 ${-10 - actualStem * 0.6}, 4 ${-2 - actualStem * 0.54}, 0.5 ${10 - actualStem * 0.5} Z`}
                fill="#6BA476"
              />
            </>
          ) : (
            <>
              <path
                d={`M 0 ${topY + 12} C -7 ${topY + 6}, -11 ${topY - 2}, -10 ${topY - 9} C -4 ${topY - 5}, -1 ${topY + 3}, 0 ${topY + 12} Z`}
                fill="#5A9265"
              />
              <path
                d={`M 0 ${topY + 12} C 7 ${topY + 6}, 11 ${topY - 2}, 10 ${topY - 9} C 4 ${topY - 5}, 1 ${topY + 3}, 0 ${topY + 12} Z`}
                fill="#6BA476"
              />
            </>
          )}

          {/* Anchored Head (~2.3x fuller botanical blooms or leaf-cradled colored bud) */}
          <g transform={`translate(0, ${topY})`}>
            {!completed ? (
              <g>
                {/* Pointed colored bud poking out neatly from the leaf cradle */}
                <path
                  d="M -4.2 3 C -5.5 -4, -2 -10.5, 0 -12.5 C 2 -10.5, 5.5 -4, 4.2 3 Q 0 5.5 -4.2 3 Z"
                  fill={getBudTint(type, petalColor)}
                />
                <path d="M -4.5 2 Q 0 6 4.5 2 L 0 -1 Z" fill="#4E8259" />
              </g>
            ) : type === 'lavender' ? (
              <g>
                {/* Periwinkle Bluebell / Pansy: 3D layered lavender-blue petals + dotted indigo center */}
                <circle cx="0" cy="2" r="13.5" fill="rgba(22, 28, 60, 0.18)" />
                {[30, 90, 150, 210, 270, 330].map((deg) => (
                  <ellipse
                    key={`b_${deg}`}
                    cx="0"
                    cy="-9"
                    rx="6.8"
                    ry="9.5"
                    fill="#6D79C2"
                    opacity="0.78"
                    transform={`rotate(${deg})`}
                  />
                ))}
                {[0, 60, 120, 180, 240, 300].map((deg, i) => (
                  <g key={deg} transform={`rotate(${deg})`}>
                    <ellipse
                      cx="0"
                      cy="-9.5"
                      rx="7.4"
                      ry="10.2"
                      fill={i % 2 === 0 ? '#8D9AE0' : '#A7B4F2'}
                      opacity="0.96"
                    />
                    <ellipse cx="-1.8" cy="-10" rx="2.1" ry="6" fill="rgba(255,255,255,0.34)" />
                  </g>
                ))}
                <circle cx="0" cy="0" r="5.6" fill="#3D4882" />
                <circle cx="-0.4" cy="-0.4" r="4.5" fill="#5967AD" />
                {[
                  [-2.1, -1.6],
                  [2.2, -1.4],
                  [0, -2.5],
                  [-1.7, 1.8],
                  [1.9, 1.6],
                ].map(([dx, dy], i) => (
                  <circle key={i} cx={dx} cy={dy} r="1" fill="#E6EBFF" />
                ))}
              </g>
            ) : type === 'white-sage' ? (
              <g>
                {/* White Sage Spike: 14 overlapping muted sage-white/pale-mint ovals tapering to top */}
                <line x1="0" y1="7" x2="0" y2="-24" stroke="#4E8259" strokeWidth="2.4" strokeLinecap="round" />
                {[
                  { dx: -4.8, dy: 2.5, rx: 4.8, ry: 3.4, rot: -22, fill: '#C8D6CE' },
                  { dx: 4.8, dy: 1.5, rx: 4.8, ry: 3.4, rot: 22, fill: '#E4EBE6' },
                  { dx: 0, dy: -0.5, rx: 4.6, ry: 3.5, rot: 0, fill: '#E4EBE6' },
                  { dx: -4.5, dy: -3.5, rx: 4.4, ry: 3.2, rot: -24, fill: '#E4EBE6' },
                  { dx: 4.5, dy: -4.5, rx: 4.4, ry: 3.2, rot: 24, fill: '#C8D6CE' },
                  { dx: 0, dy: -6.5, rx: 4.2, ry: 3.2, rot: 0, fill: '#F0F5F2' },
                  { dx: -4, dy: -9.5, rx: 4, ry: 3, rot: -22, fill: '#C8D6CE' },
                  { dx: 4, dy: -10.5, rx: 4, ry: 3, rot: 22, fill: '#E4EBE6' },
                  { dx: 0, dy: -12.8, rx: 3.8, ry: 3, rot: 0, fill: '#E4EBE6' },
                  { dx: -3.2, dy: -15.5, rx: 3.4, ry: 2.6, rot: -18, fill: '#E4EBE6' },
                  { dx: 3.2, dy: -16.2, rx: 3.4, ry: 2.6, rot: 18, fill: '#C8D6CE' },
                  { dx: 0, dy: -18.8, rx: 3.2, ry: 2.8, rot: 0, fill: '#F0F5F2' },
                  { dx: -2, dy: -21.5, rx: 2.6, ry: 2.5, rot: -10, fill: '#E4EBE6' },
                  { dx: 0, dy: -24.2, rx: 2.4, ry: 3.2, rot: 0, fill: '#F2F7F4' },
                ].map((ov, i) => (
                  <ellipse
                    key={i}
                    cx={ov.dx}
                    cy={ov.dy}
                    rx={ov.rx}
                    ry={ov.ry}
                    transform={`rotate(${ov.rot} ${ov.dx} ${ov.dy})`}
                    fill={ov.fill}
                  />
                ))}
              </g>
            ) : type === 'tulip' ? (
              <g>
                {/* Soft Peach Tulip: 3 subtle overlapping rounded petals curving inward at top */}
                <path
                  d="M -10 -1 C -13 -13, -7 -23, -1 -25 C 2 -18, 2 -8, -1 -1 Z"
                  fill="#EBA58F"
                />
                <path
                  d="M 10 -1 C 13 -13, 7 -23, 1 -25 C -2 -18, -2 -8, 1 -1 Z"
                  fill="#F2BCA9"
                />
                <path
                  d="M -6.5 -1 C -7 -15, -3 -24, 0 -26 C 3 -24, 7 -15, 6.5 -1 Q 0 3.5 -6.5 -1 Z"
                  fill="#F6CAB9"
                />
                <path d="M -7 1 Q 0 6 7 1 L 0 -3 Z" fill="#4E8259" />
              </g>
            ) : type === 'buttercup' ? (
              <g>
                {/* Warm Orange-Gold Daisy / Buttercup */}
                <circle cx="0" cy="1" r="4.5" fill="#4E8259" />
                {[0, 45, 90, 135, 180, 225, 270, 315].map((deg, i) => (
                  <ellipse
                    key={deg}
                    cx="0"
                    cy="-9.2"
                    rx="4.6"
                    ry="8.6"
                    fill={i % 2 === 0 ? '#F4B66D' : '#F8C988'}
                    opacity="0.96"
                    transform={`rotate(${deg})`}
                  />
                ))}
                <circle cx="0" cy="0" r="5" fill="#E39D2E" />
                <circle cx="-1.5" cy="-1.2" r="1" fill="#FDE69A" />
                <circle cx="1.8" cy="1" r="0.9" fill="#FDE69A" />
              </g>
            ) : (
              <g>
                {/* Dusty Pink Cosmos: 3D layered rounded petals fanning around warm-yellow dome */}
                <circle cx="0" cy="2" r="13" fill="rgba(18, 28, 20, 0.18)" />
                <circle cx="0" cy="1" r="4.5" fill="#46794F" />
                {[22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5].map((deg) => (
                  <ellipse
                    key={`bg_${deg}`}
                    cx="0"
                    cy="-9"
                    rx="4.4"
                    ry="8.4"
                    fill={petalColor === '#8EB597' ? '#D67B93' : petalColor}
                    opacity="0.62"
                    transform={`rotate(${deg})`}
                  />
                ))}
                {[0, 45, 90, 135, 180, 225, 270, 315].map((deg, i) => {
                  const pFill =
                    petalColor === '#8EB597'
                      ? i % 2 === 0
                        ? '#ECA2B5'
                        : '#F7C4D1'
                      : petalColor;
                  return (
                    <g key={deg} transform={`rotate(${deg})`}>
                      <ellipse cx="0" cy="-9.6" rx="5" ry="9.2" fill={pFill} opacity="0.97" />
                      <ellipse cx="-1.1" cy="-10.2" rx="1.6" ry="5" fill="rgba(255,255,255,0.36)" />
                    </g>
                  );
                })}
                <circle cx="0" cy="0" r="5.4" fill="#CE861D" />
                <circle cx="-0.4" cy="-0.4" r="4.4" fill="#F8D46A" />
                {[
                  [-2, -1.4],
                  [1.8, -1.6],
                  [0, 1.8],
                  [2.1, 1.2],
                  [-1.6, 1.5],
                ].map(([dx, dy], i) => (
                  <circle key={i} cx={dx} cy={dy} r="0.95" fill="#D58E24" />
                ))}
              </g>
            )}
          </g>
        </g>
      </g>
    </g>
  );
}

export default function MeadowBanner() {
  const { data, forestStats, updateProfile, openDayMemory } = useBloom();
  const [scrollFactor, setScrollFactor] = useState(0);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const pickerRef = useRef(null);
  const heroRef = useRef(null);

  const handleHeroPointerMove = (e) => {
    const el = heroRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2; // -1..1
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2; // -1..1
    setTilt({
      x: Math.max(-1, Math.min(1, nx)),
      y: Math.max(-1, Math.min(1, ny)),
    });
  };
  const resetTilt = () => setTilt({ x: 0, y: 0 });

  const today = getTodayKey();
  const pearlStorageKey = `bloom_coral_pearls_${today}`;
  const [openedShells, setOpenedShells] = useState(() => {
    try {
      const saved = localStorage.getItem(pearlStorageKey);
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      const saved = localStorage.getItem(pearlStorageKey);
      const parsed = saved ? JSON.parse(saved) : [];
      setOpenedShells(Array.isArray(parsed) ? parsed : []);
    } catch {
      setOpenedShells([]);
    }
  }, [pearlStorageKey]);

  const handleToggleShell = (shellId) => {
    setOpenedShells((prev) => {
      const next = prev.includes(shellId) ? prev.filter((id) => id !== shellId) : [...prev, shellId];
      try {
        localStorage.setItem(pearlStorageKey, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  useEffect(() => {
    const onScroll = () => {
      const ratio = Math.min(1, Math.max(0, window.scrollY / 380));
      setScrollFactor(ratio);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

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

  const completedCount = data.habits.filter((h) => h.completedDates.includes(today)).length;
  const activeScene = HERO_SCENES[data.profile?.heroScene] ? data.profile.heroScene : 'meadow';

  const savedSky = data.profile?.meadowSky;
  const activeSky =
    savedSky && savedSky !== 'auto' && SKY_PRESETS[savedSky] ? savedSky : getAutoSky();
  const baseSky = SKY_PRESETS[activeSky];
  const activeSeason = resolveSeason(data.profile?.seasonMode);
  const seasonColors = baseSky.isLightSky ? SEASON_HILL_OVERRIDES[activeSeason] : null;
  const sky = seasonColors ? { ...baseSky, ...seasonColors } : baseSky;

  const greetingWord = getDynamicGreeting(activeSky, savedSky);
  const displayName = data.profile?.name?.trim() || '';
  const greetingText = displayName ? `${greetingWord}, ${displayName}` : greetingWord;

  const formattedDate = new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  // Sun placed cleanly in right-center sky (cx = 63% = 756, cy = 28% = 84) inside 1200x300 viewBox
  const sunCx = 756;
  const sunCy = sky.sunCy + scrollFactor * 26;
  const moonCy = activeSky === 'night' ? 84 + scrollFactor * 24 : 230;

  const isSceneTextLight =
    activeScene === 'night-sky' ||
    activeScene === 'koi-pond' ||
    (activeScene === 'coral-reef' && (activeSky === 'sunset' || activeSky === 'night')) ||
    (activeScene === 'meadow' && !sky.isLightSky);

  const heroTextColor = isSceneTextLight ? '#F7F9FC' : '#163042';
  const heroSubColor = isSceneTextLight ? 'rgba(235, 243, 255, 0.86)' : '#2F4C60';

  const pillSurfaceClass = !isSceneTextLight
    ? 'bg-white/70 border-white/85 text-[#1E3446] shadow-xs'
    : 'bg-black/35 border-white/20 text-white';

  return (
    <div className="bloom-3d-stage space-y-0">
      <header
        ref={heroRef}
        onPointerMove={handleHeroPointerMove}
        onPointerLeave={resetTilt}
        onPointerUp={resetTilt}
        style={{
          transform: `rotateX(${(-tilt.y * 3.2).toFixed(2)}deg) rotateY(${(tilt.x * 3.6).toFixed(2)}deg)`,
        }}
        className="bloom-3d-card relative overflow-hidden rounded-3xl border border-[#2A2D35]/70 shadow-bloom h-[268px] sm:h-[296px] md:h-[312px] flex flex-col justify-between"
      >
        {/* Scene Background Layer */}
        {activeScene === 'coral-reef' ? (
          <CoralReefScene
            activeSky={activeSky}
            openedShells={openedShells}
            onToggleShell={handleToggleShell}
            tiltX={tilt.x}
            tiltY={tilt.y}
          />
        ) : activeScene === 'night-sky' ? (
          <NightSkyScene
            completedCount={completedCount}
            totalHabits={data.habits.length}
            tiltX={tilt.x}
            tiltY={tilt.y}
          />
        ) : activeScene === 'koi-pond' ? (
          <KoiPondScene
            activeSky={activeSky}
            completedCount={completedCount}
            tiltX={tilt.x}
            tiltY={tilt.y}
          />
        ) : (
          <>
            {/* Layer 1: Smooth Sky Gradients */}
            {Object.entries(SKY_PRESETS).map(([key, preset]) => (
              <div
                key={key}
                aria-hidden="true"
                style={{ background: preset.gradient }}
                className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                  activeSky === key ? 'opacity-100' : 'opacity-0'
                }`}
              />
            ))}

            {/* Layer 2: Wide 1200x300 Panoramic Scene (Upper 60% = open sky; Lower 40% = mountains, lake, hills) */}
            <svg
              viewBox="0 0 1200 300"
              className="absolute inset-0 w-full h-full pointer-events-none select-none"
              role="img"
              aria-label={`Meadow panorama at ${sky.label} with ${completedCount} blooming flowers`}
              preserveAspectRatio="xMidYMid slice"
            >
        <defs>
          <radialGradient id="softhourSunDisc" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFF7C2" />
            <stop offset="100%" stopColor="#FFD97D" />
          </radialGradient>
          <radialGradient id="softhourSunHalo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFF3C4" stopOpacity="0.6" />
            <stop offset="55%" stopColor="#FFE49E" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#FFE49E" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="softhourRayFade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgba(255, 243, 196, 0.2)" />
            <stop offset="65%" stopColor="rgba(255, 243, 196, 0.08)" />
            <stop offset="100%" stopColor="rgba(255, 243, 196, 0)" />
          </linearGradient>
          <radialGradient id="softhourMoonHalo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FAF0C8" stopOpacity="0.58" />
            <stop offset="100%" stopColor="#FAF0C8" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="lakeBandGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={sky.lakeTop} />
            <stop offset="100%" stopColor={sky.lakeBottom} />
          </linearGradient>
        </defs>

        {/* Night Stars & Aurora (strictly in upper open sky) */}
        <g
          className="transition-opacity duration-1000"
          style={{ opacity: activeSky === 'night' ? 1 : 0 }}
        >
          <path
            d="M 160 52 Q 420 18 680 56 T 1120 34"
            fill="none"
            stroke="#57D4B6"
            strokeWidth="26"
            opacity="0.12"
            strokeLinecap="round"
          />
          {[
            [140, 44, 1.5],
            [270, 32, 1.3],
            [400, 62, 1.7],
            [530, 28, 1.4],
            [660, 50, 1.6],
            [880, 44, 1.5],
            [1090, 42, 1.6],
          ].map(([cx, cy, r], i) => (
            <circle
              key={i}
              cx={cx}
              cy={cy}
              r={r}
              fill="#FFF8DF"
              className="animate-twinkle"
              style={{ animationDelay: `${i * 0.45}s` }}
            />
          ))}
        </g>

        {/* Sun at cx="63%" (756), cy="28%" (84), r="32" + 18 Wide Soft Tapering Golden Rays */}
        <g
          style={{
            transform: `translate(${sunCx}px, ${sunCy}px)`,
            opacity: sky.sunOpacity,
            transition:
              'transform 650ms cubic-bezier(0.22, 1, 0.36, 1), opacity 1000ms ease',
          }}
        >
          {SUN_RAY_ANGLES.map((deg) => (
            <polygon
              key={deg}
              points="-5,0 5,0 44,260 -44,260"
              fill="url(#softhourRayFade)"
              transform={`rotate(${deg})`}
            />
          ))}
          <circle r="84" fill="url(#softhourSunHalo)" />
          <circle r="32" fill="url(#softhourSunDisc)" />
        </g>

        {/* Night Moon at same right-center sky */}
        <g
          style={{
            transform: `translate(756px, ${moonCy}px)`,
            opacity: activeSky === 'night' ? 1 : 0,
            transition:
              'transform 650ms cubic-bezier(0.22, 1, 0.36, 1), opacity 1000ms ease',
          }}
        >
          <circle r="60" fill="url(#softhourMoonHalo)" />
          <circle r="24" fill="#FAF0C8" />
          <circle cx="-7" cy="-6" r="4" fill="#E6DCB4" opacity="0.55" />
          <circle cx="7" cy="5" r="3" fill="#E6DCB4" opacity="0.5" />
        </g>

        {/* Clouds (y = 38%..50%, i.e. y = 114..150), Balloon (x=54%=648, y=32%=96), Birds */}
        <g
          className="transition-opacity duration-1000"
          style={{ opacity: activeSky === 'night' ? 0.08 : 1 }}
        >
          {/* Cloud 1: Far Left (y=46%=138, safely below greeting text) */}
          <g transform="translate(115, 138)" opacity={activeSky === 'sunset' ? 0.55 : 0.88}>
            <ellipse cx="0" cy="8" rx="44" ry="11" fill="#E9F5FC" />
            <circle cx="-24" cy="2" r="14" fill="#FFFFFF" />
            <circle cx="-2" cy="-4" r="19" fill="#FFFFFF" />
            <circle cx="22" cy="1" r="15" fill="#FFFFFF" />
            <circle cx="36" cy="6" r="10" fill="#E9F5FC" />
          </g>

          {/* Cloud 2: Center-Left (y=40%=120) */}
          <g transform="translate(420, 120)" opacity={activeSky === 'sunset' ? 0.58 : 0.92}>
            <ellipse cx="0" cy="8" rx="50" ry="12" fill="#E9F5FC" />
            <circle cx="-28" cy="2" r="14" fill="#FFFFFF" />
            <circle cx="-5" cy="-5" r="20" fill="#FFFFFF" />
            <circle cx="20" cy="-1" r="16" fill="#FFFFFF" />
            <circle cx="38" cy="5" r="11" fill="#E9F5FC" />
          </g>

          {/* Cloud 3: Far Right Edge (y=44%=132, safely below pills) */}
          <g transform="translate(1070, 132)" opacity={activeSky === 'sunset' ? 0.52 : 0.88}>
            <ellipse cx="0" cy="8" rx="48" ry="11" fill="#E9F5FC" />
            <circle cx="-24" cy="2" r="14" fill="#FFFFFF" />
            <circle cx="-2" cy="-4" r="19" fill="#FFFFFF" />
            <circle cx="22" cy="1" r="15" fill="#FFFFFF" />
          </g>

          {/* Hot Air Balloon at x="54%" (648), y="32%" (96) */}
          <g transform="translate(648, 96)" opacity="0.95">
            <path d="M -11 0 A 11 12 0 1 1 11 0 Q 6.5 11 2.6 15 L -2.6 15 Q -6.5 11 -11 0 Z" fill="#F4A595" />
            <path d="M -4.8 -11.5 Q 0 0 -1.6 15 L 1.6 15 Q 0 0 4.8 -11.5 Z" fill="#FCE0A6" />
            <path d="M -8.5 -6.5 Q -3.6 2 -2.6 15 L -1.5 15 Q -2.4 2 -6.5 -8.5 Z" fill="#9BC9E2" opacity="0.85" />
            <line x1="-2.4" y1="15" x2="-2.4" y2="20" stroke="#685146" strokeWidth="1" />
            <line x1="2.4" y1="15" x2="2.4" y2="20" stroke="#685146" strokeWidth="1" />
            <rect x="-3.5" y="20" width="7" height="4.5" rx="1" fill="#7D5D4C" />
          </g>

          {/* 5 Tiny Curved Bird Silhouettes flying near the Sun */}
          <g
            stroke={sky.isLightSky ? '#2F485A' : '#3E2B42'}
            strokeWidth="1.4"
            strokeLinecap="round"
            fill="none"
            opacity={sky.isLightSky ? 0.52 : 0.6}
          >
            <path d="M 816 74 Q 821 69 826 74 Q 831 69 836 74" />
            <path d="M 844 62 Q 848 58 852 62 Q 856 58 860 62" />
            <path d="M 868 82 Q 872 78 876 82 Q 880 78 884 82" />
            <path d="M 690 66 Q 694 62 698 66 Q 702 62 706 66" />
            <path d="M 716 76 Q 719.5 73 723 76 Q 726.5 73 730 76" />
          </g>
        </g>

        {/* LOWER 40% (y = 174..300): Mountains, Shoreline Pines, Lake, Hills, Cottage & Flowers */}
        {/* Distant Soft Sage Mountain Ridge (y = 166..190) */}
        <path
          d="M 0 186 L 130 162 L 260 180 L 420 156 L 570 178 L 730 158 L 890 178 L 1050 158 L 1200 178 L 1200 198 L 0 198 Z"
          fill={sky.mountain}
          style={{ transition: 'fill 1000ms ease' }}
        />

        {/* Far Shoreline Strip */}
        <path
          d="M 0 182 Q 300 174 600 181 T 1200 178 L 1200 194 L 0 194 Z"
          fill={sky.shoreHill}
          style={{ transition: 'fill 1000ms ease' }}
        />

        {/* Full-Width Horizontal Calm Lake Band (y = 186..238) */}
        <rect x="0" y="186" width="1200" height="54" fill="url(#lakeBandGradient)" />

        {/* Realistic Layered Shoreline Trees Along Left & Right Shores (y = 154..191) */}
        <g style={{ transition: 'fill 1000ms ease' }}>
          {[
            { x: 42, y: 190, h: 28 },
            { x: 60, y: 191, h: 23 },
            { x: 78, y: 190, h: 19 },
            { x: 1082, y: 188, h: 28 },
            { x: 1102, y: 190, h: 24 },
            { x: 1122, y: 189, h: 20 },
          ].map((tree, idx) => (
            <g key={`shore_tree_${idx}`} transform={`translate(${tree.x}, ${tree.y})`}>
              <rect x="-1.6" y="-8" width="3.2" height="9" rx="1" fill="#5D4233" />
              <path
                d={`M 0 ${-tree.h} C -6 ${-tree.h * 0.65}, -9 ${-tree.h * 0.45}, -10 -7 Q 0 -4 10 -7 C 9 ${-tree.h * 0.45}, 6 ${-tree.h * 0.65}, 0 ${-tree.h} Z`}
                fill={sky.fgHill}
                opacity="0.92"
              />
              <path
                d={`M 0 ${-tree.h - 4} C -4.5 ${-tree.h * 0.72}, -7 ${-tree.h * 0.56}, -7.5 ${-tree.h * 0.36} Q 0 ${-tree.h * 0.28} 7.5 ${-tree.h * 0.36} C 7 ${-tree.h * 0.56}, 4.5 ${-tree.h * 0.72}, 0 ${-tree.h - 4} Z`}
                fill={sky.midHill}
                opacity="0.95"
              />
            </g>
          ))}
        </g>

        {/* Subtle Thin Varied Sunlight Shimmer Lines Directly Beneath Sun (x=756) */}
        <g fill={sky.shimmer} style={{ transition: 'fill 1000ms ease' }}>
          {LAKE_SHIMMER_LINES.map((line, i) => (
            <rect
              key={i}
              x={line.x}
              y={line.y}
              width={line.w}
              height={line.h}
              rx={line.h / 2}
              opacity={activeSky === 'night' ? line.op * 0.7 : line.op}
            />
          ))}
        </g>

        {/* Monsoon Lake Ripples */}
        {activeSeason === 'monsoon' && (
          <g fill="none" stroke="rgba(255,255,255,0.42)" strokeWidth="1.2">
            {[
              { x: 250, y: 204, delay: '0s' },
              { x: 590, y: 214, delay: '1.1s' },
              { x: 840, y: 206, delay: '2.1s' },
            ].map((rp, i) => (
              <g key={i} transform={`translate(${rp.x}, ${rp.y})`}>
                <ellipse
                  cx="0"
                  cy="0"
                  rx="14"
                  ry="4"
                  className="animate-lake-ripple"
                  style={{ transformOrigin: '0px 0px', animationDelay: rp.delay }}
                />
              </g>
            ))}
          </g>
        )}

        {/* Small Calm Sailboat on Left-Center Water */}
        <g transform="translate(410, 192)">
          <polygon points="8,0 8,14 19,14" fill="#FFFFFF" />
          <polygon points="7,3 7,14 1,14" fill="#F6E5CC" />
          <path d="M -2 15 L 21 15 L 17 18.5 L 2 18.5 Z" fill="#6F4F3E" />
        </g>

        {/* Midground Smooth Rolling Hill (#7BB07E) */}
        <path
          d="M 0 226 Q 300 212 610 227 T 1200 218 L 1200 300 L 0 300 Z"
          fill={sky.midHill}
          style={{ transition: 'fill 1000ms ease' }}
        />

        {/* Small Cream Cottage with Red Roof & Chimney Smoke Puff on Right Green Hill */}
        <g transform="translate(970, 196)">
          <circle
            cx="14"
            cy="18"
            r="18"
            fill="#FDE07D"
            className="transition-opacity duration-1000"
            style={{ opacity: activeSky === 'night' || activeSky === 'sunset' ? 0.38 : 0 }}
          />
          <circle cx="24" cy="-5" r="2.2" fill="#FFFFFF" opacity="0.62" />
          <circle cx="27" cy="-10" r="2.8" fill="#FFFFFF" opacity="0.46" />
          <circle cx="30" cy="-15" r="2.3" fill="#FFFFFF" opacity="0.3" />
          <rect x="20" y="0" width="4" height="8" fill="#7D5E4F" />
          <rect x="4" y="8" width="26" height="17" rx="1.5" fill="#FAF2E4" />
          <polygon points="1,9 17,-2 33,9" fill="#C9584B" />
          {activeSeason === 'winter' && (
            <path d="M 1 9 L 17 -2 L 33 9 L 29 9 L 17 1 L 5 9 Z" fill="#F8FAFC" opacity="0.92" />
          )}
          <rect
            x="9"
            y="14"
            width="5.5"
            height="5.5"
            rx="1"
            fill={activeSky === 'night' || activeSky === 'sunset' ? '#FDE07D' : '#FCE09B'}
          />
          <rect x="19" y="15" width="5.5" height="10" rx="1" fill="#755242" />
        </g>

        {/* Foreground Smooth Rolling Hill (#558B60) */}
        <path
          d="M 0 250 Q 300 234 610 248 T 1200 242 L 1200 300 L 0 300 Z"
          fill={sky.fgHill}
          style={{ transition: 'fill 1000ms ease' }}
        />

        {/* Softer Grouped Pairs/Trios of Foreground Grass Tufts */}
        <g strokeWidth="1.25" strokeLinecap="round" fill="none">
          {SOFT_GRASS_GROUPS.map((grp, idx) => (
            <g key={idx} stroke={grp.tone}>
              {grp.blades.map((dx, bi) => (
                <path
                  key={bi}
                  d={`M ${grp.x + dx * 0.3} ${grp.y} Q ${grp.x + dx * 0.7} ${grp.y - 4.5} ${grp.x + dx * 1.15} ${grp.y - (bi === 1 ? 8.5 : 6.5)}`}
                />
              ))}
            </g>
          ))}
        </g>

        {/* Delicate Botanical Flowers (Completed Habits Bloom, Incomplete Habits Stay Tiny Buds) */}
        {data.habits.map((habit, idx) => {
          const slot = FLOWER_SLOTS[idx % FLOWER_SLOTS.length];
          const theme = PASTEL_THEMES[habit.color] || PASTEL_THEMES.blush;
          const offsetX = idx >= FLOWER_SLOTS.length ? ((idx % 3) - 1) * 16 : 0;
          const botanicalType = resolveBotanicalType(habit.flowerType, slot.variant);
          const isCompleted = habit.completedDates.includes(today);

          return (
            <MeadowBotanicalSlot
              key={habit.id}
              x={slot.x + offsetX}
              y={slot.y}
              stem={slot.stem}
              type={botanicalType}
              petalColor={theme.petal || '#F3B4C2'}
              completed={isCompleted}
              delayMs={Math.min(idx * 50, 380)}
              swayDelayS={idx * 0.28}
            />
          );
        })}

        {/* Seasonal Atmospheric Touches (Raindrops, Drifting Autumn Leaves, Snowflakes, Cherry Petals) */}
        {activeSeason === 'monsoon' && (
          <g stroke="rgba(255,255,255,0.34)" strokeWidth="1.2" strokeLinecap="round">
            {[160, 290, 430, 560, 710, 860, 1010, 1120].map((rx, i) => (
              <line
                key={`rain_${rx}`}
                x1={rx}
                y1={42 + (i % 3) * 28}
                x2={rx - 7}
                y2={62 + (i % 3) * 28}
                className="animate-rain-streak"
                style={{ animationDelay: `${(i * 0.23) % 1.4}s` }}
              />
            ))}
          </g>
        )}

        {activeSeason === 'autumn' && (
          <g>
            {[
              { x: 260, y: 120, fill: '#D96B43', d: '0s' },
              { x: 520, y: 135, fill: '#E89D45', d: '1.1s' },
              { x: 810, y: 118, fill: '#C95A3A', d: '2.2s' },
              { x: 1030, y: 130, fill: '#F2C763', d: '0.6s' },
            ].map((lf, i) => (
              <ellipse
                key={`aut_${i}`}
                cx={lf.x}
                cy={lf.y}
                rx="4.2"
                ry="2.2"
                fill={lf.fill}
                className="animate-petal-float"
                style={{ animationDelay: lf.d }}
              />
            ))}
          </g>
        )}

        {activeSeason === 'winter' && (
          <g fill="#F8FAFC">
            {[140, 280, 460, 620, 790, 950, 1090].map((sx, i) => (
              <circle
                key={`snow_${sx}`}
                cx={sx}
                cy={76 + (i % 3) * 26}
                r={i % 2 === 0 ? 2.2 : 1.6}
                className="animate-snow-drift"
                style={{ animationDelay: `${i * 0.65}s` }}
              />
            ))}
          </g>
        )}

        {activeSeason === 'spring' && (
          <g>
            {[
              { x: 290, y: 148, fill: '#F4A9BC', d: '0s' },
              { x: 640, y: 140, fill: '#F9D0DC', d: '1.3s' },
              { x: 910, y: 150, fill: '#FFF4F6', d: '2.4s' },
            ].map((pt, i) => (
              <ellipse
                key={`spr_${i}`}
                cx={pt.x}
                cy={pt.y}
                rx="3.6"
                ry="1.9"
                fill={pt.fill}
                className="animate-petal-float"
                style={{ animationDelay: pt.d }}
              />
            ))}
          </g>
        )}

        {/* Pollinator Visits (Butterflies + Honeybee in Daylight when >= 2 habits bloomed) */}
        {completedCount >= 2 && activeSky !== 'night' && (
          <g>
            {BUTTERFLY_SPOTS.slice(0, completedCount >= 4 ? 3 : 2).map((bf, i) => (
              <g key={`bf_${i}`} transform={`translate(${bf.x}, ${bf.y})`}>
                <g
                  className="animate-pollinator-drift"
                  style={{ animationDelay: bf.delay }}
                >
                  <g className="animate-butterfly-wing" style={{ transformOrigin: '0px 0px' }}>
                    <ellipse cx="-4.5" cy="-2.5" rx="4.6" ry="3.4" transform="rotate(-20 -4.5 -2.5)" fill={bf.wingA} />
                    <ellipse cx="4.5" cy="-2.5" rx="4.6" ry="3.4" transform="rotate(20 4.5 -2.5)" fill={bf.wingA} />
                    <ellipse cx="-3.4" cy="2.6" rx="3.2" ry="2.4" transform="rotate(15 -3.4 2.6)" fill={bf.wingB} />
                    <ellipse cx="3.4" cy="2.6" rx="3.2" ry="2.4" transform="rotate(-15 3.4 2.6)" fill={bf.wingB} />
                  </g>
                  <line x1="0" y1="-4.5" x2="0" y2="4.5" stroke="#2D2620" strokeWidth="1.2" strokeLinecap="round" />
                </g>
              </g>
            ))}
            {completedCount >= 4 && (
              <g transform="translate(505, 198)">
                <g className="animate-pollinator-drift" style={{ animationDelay: '1.7s' }}>
                  <ellipse cx="-2" cy="-3.5" rx="2.8" ry="1.8" fill="rgba(255,255,255,0.75)" className="animate-butterfly-wing" />
                  <ellipse cx="2" cy="-3.5" rx="2.8" ry="1.8" fill="rgba(255,255,255,0.75)" className="animate-butterfly-wing" />
                  <ellipse cx="0" cy="0" rx="4" ry="2.7" fill="#F5C443" />
                  <line x1="-1" y1="-2.4" x2="-1" y2="2.4" stroke="#2E251B" strokeWidth="1.2" />
                  <line x1="1.3" y1="-2.3" x2="1.3" y2="2.3" stroke="#2E251B" strokeWidth="1.2" />
                </g>
              </g>
            )}
          </g>
        )}

        {/* Firefly Evenings (Glowing Fireflies when >= 2 habits bloomed at Sunset or Night) */}
        {completedCount >= 2 && (activeSky === 'night' || activeSky === 'sunset') && (
          <g>
            {FIREFLY_SPOTS.slice(0, completedCount >= 4 ? 7 : 4).map((ff, i) => (
              <g key={`ff_${i}`} transform={`translate(${ff.x}, ${ff.y})`}>
                <g className="animate-firefly" style={{ animationDelay: ff.delay }}>
                  <circle cx="0" cy="0" r="6.5" fill="#FDE68A" opacity="0.26" />
                  <circle cx="0" cy="0" r="2" fill="#FEF08A" />
                </g>
              </g>
            ))}
          </g>
        )}

        {/* 3D Floating Sky Lanterns in Meadow at Sunset/Night */}
        {(activeSky === 'night' || activeSky === 'sunset') && (
          <g
            style={{
              transform: `translate3d(${(tilt.x * 11).toFixed(1)}px, ${(tilt.y * 8).toFixed(1)}px, 0)`,
              transition: 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            {[
              { x: 465, y: 148, d: '0s', s: 0.92 },
              { x: 535, y: 120, d: '1.3s', s: 0.72 },
              { x: 615, y: 158, d: '0.7s', s: 0.85 },
              { x: 875, y: 140, d: '1.8s', s: 0.82 },
            ].map((ln, i) => (
              <g key={`ml_${i}`} transform={`translate(${ln.x}, ${ln.y}) scale(${ln.s})`}>
                <g className="animate-lantern-3d" style={{ animationDelay: ln.d }}>
                  <circle cx="0" cy="0" r="20" fill="rgba(255, 200, 96, 0.32)" />
                  <rect x="-7" y="-10" width="14" height="17" rx="4.5" fill="#FDE09E" />
                  <rect x="-4.5" y="-7" width="9" height="10" rx="2.5" fill="#FFF8D9" opacity="0.82" />
                </g>
              </g>
            ))}
          </g>
        )}

        {/* Night Sparkles */}
        <g
          className="transition-opacity duration-1000"
          style={{ opacity: activeSky === 'night' ? 1 : 0 }}
        >
          {[
            [180, 224],
            [480, 218],
            [820, 226],
            [1020, 220],
          ].map(([bx, by], i) => (
            <circle
              key={`sp-${i}`}
              cx={bx}
              cy={by}
              r="1.6"
              fill="#FDE68A"
              className="animate-twinkle"
              style={{ animationDelay: `${i * 0.55}s` }}
            />
          ))}
        </g>
      </svg>
          </>
        )}

      {/* Top Overlay: Calm Greeting + Discreet Right Pills */}
      <div className="relative z-10 p-5 sm:p-7 flex flex-col sm:flex-row sm:items-start justify-between gap-2.5 pointer-events-none">
        <div className="max-w-md">
          <h1
            className="font-serif text-[28px] sm:text-4xl font-medium tracking-tight leading-tight transition-colors duration-700"
            style={{ color: heroTextColor }}
          >
            {greetingText}
          </h1>
          <p
            className="text-xs sm:text-sm font-medium mt-1.5 transition-colors duration-700"
            style={{ color: heroSubColor }}
          >
            {activeScene === 'coral-reef' ? (
              <>
                Tap a shell to find its pearl
                {openedShells.length > 0 && ` · ${openedShells.length}/${TOTAL_CORAL_SHELLS} found`}
              </>
            ) : (
              <>
                {formattedDate}
                {completedCount >= 2 && activeScene === 'meadow'
                  ? activeSky === 'night' || activeSky === 'sunset'
                    ? ' · fireflies out'
                    : ' · pollinators visiting'
                  : activeScene === 'meadow'
                  ? ` · ${SEASONS[activeSeason]?.label}`
                  : activeScene === 'night-sky'
                  ? ` · ${completedCount} lantern${completedCount === 1 ? '' : 's'} glowing`
                  : ` · ${Math.min(5, completedCount)} lotus bloom${completedCount === 1 ? '' : 's'}`}
              </>
            )}
          </p>
        </div>

        {/* Discreet Streak / XP / Yesterday Badges */}
        <div className="flex items-center gap-1.5 flex-wrap pointer-events-auto self-start sm:self-auto">
          <span
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full backdrop-blur-md border text-[11px] font-semibold transition-colors duration-500 ${pillSurfaceClass}`}
          >
            <Flame className="w-3.5 h-3.5 text-[#E58A16]" />
            <span>{forestStats.bestStreak}d</span>
          </span>

          <span
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full backdrop-blur-md border text-[11px] font-semibold transition-colors duration-500 ${pillSurfaceClass}`}
          >
            <Sparkles className="w-3.5 h-3.5 text-[#4A80E8]" />
            <span>{forestStats.todayXp} XP</span>
          </span>

          <button
            type="button"
            onClick={() => openDayMemory(shiftDateKey(today, -1))}
            title="Revisit yesterday's full snapshot"
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full backdrop-blur-md border text-[11px] font-semibold transition-colors duration-300 cursor-pointer hover:opacity-90 ${pillSurfaceClass}`}
          >
            <History className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Yesterday</span>
          </button>
        </div>
      </div>
    </header>

      {/* Floating Pill Bar Overlapping Bottom Edge of Hero Scene */}
      <div className="relative z-20 -mt-7 mx-2.5 sm:mx-5 flex items-center justify-between gap-2 rounded-[24px] border px-2.5 py-2 shadow-[0_14px_34px_-12px_rgba(12,16,32,0.38)] backdrop-blur-md"
        style={{
          backgroundColor: 'var(--bloom-surface)',
          borderColor: 'var(--bloom-border)',
          color: 'var(--bloom-text)',
        }}
      >
        {/* Dynamic Progress Indicator (0/5 pearls on Coral Reef, 0/X in bloom elsewhere) */}
        <div className="flex items-center gap-2 pl-0.5 min-w-0">
          <span
            style={{ backgroundColor: 'var(--bloom-surface-alt)', borderColor: 'var(--bloom-border)' }}
            className="w-9 h-9 rounded-full border flex items-center justify-center shrink-0"
          >
            <span
              className="w-2.5 h-2.5 rounded-full transition-colors"
              style={{
                backgroundColor:
                  activeScene === 'coral-reef'
                    ? openedShells.length > 0
                      ? '#7D6BF0'
                      : '#94A3B8'
                    : completedCount > 0
                    ? '#7ED493'
                    : '#94A3B8',
                boxShadow:
                  (activeScene === 'coral-reef' ? openedShells.length : completedCount) > 0
                    ? activeScene === 'coral-reef'
                      ? '0 0 10px rgba(125,107,240,0.75)'
                      : '0 0 10px rgba(126,212,147,0.75)'
                    : 'none',
              }}
            />
          </span>
          <div className="leading-tight truncate">
            <div className="text-xs font-bold tabular-nums">
              {activeScene === 'coral-reef'
                ? `${openedShells.length}/${TOTAL_CORAL_SHELLS}`
                : `${completedCount}/${data.habits.length}`}
            </div>
            <div style={{ color: 'var(--bloom-muted)' }} className="text-[10.5px] font-medium">
              {activeScene === 'coral-reef' ? 'pearls' : 'in bloom'}
            </div>
          </div>
        </div>

        {/* Time-of-day Segmented Pill + Palette Icon Button */}
        <div className="flex items-center gap-1.5 shrink-0">
          <div
            role="group"
            aria-label="Sky time of day"
            style={{ backgroundColor: 'var(--bloom-surface-alt)' }}
            className="inline-flex items-center gap-0.5 rounded-full p-0.5"
          >
            {Object.entries(SKY_PRESETS).map(([key, preset]) => {
              const Icon = preset.icon;
              const selected = activeSky === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => updateProfile({ meadowSky: key })}
                  aria-label={`${preset.label} time of day`}
                  title={preset.label}
                  style={
                    selected
                      ? { backgroundColor: '#6F5CE6', color: '#FFFFFF' }
                      : { color: 'var(--bloom-muted)' }
                  }
                  className={`w-8 h-8 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                    selected ? 'shadow-sm scale-105' : 'hover:opacity-100'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" strokeWidth={selected ? 2.4 : 2} />
                </button>
              );
            })}
          </div>

          {/* Palette Icon Button + 3D Flip 2x2 Visual Scene Picker Popover */}
          <div ref={pickerRef} className="relative">
            <button
              type="button"
              onClick={() => setPickerOpen((v) => !v)}
              aria-label="Choose scene theme"
              aria-expanded={pickerOpen}
              title="Switch hero scene"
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
                style={{
                  backgroundColor: 'var(--bloom-surface)',
                  borderColor: 'var(--bloom-border)',
                  color: 'var(--bloom-text)',
                }}
                className="animate-popover-in absolute right-0 top-12 z-50 w-[268px] rounded-3xl border p-3 shadow-2xl space-y-2"
              >
                <p
                  style={{ color: 'var(--bloom-muted)' }}
                  className="text-[11px] font-semibold uppercase tracking-[0.12em] px-1"
                >
                  Choose your scene
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {Object.values(HERO_SCENES).map((scene) => {
                    const selected = activeScene === scene.id;
                    return (
                      <button
                        key={scene.id}
                        type="button"
                        onClick={() => {
                          updateProfile({ heroScene: scene.id });
                          setPickerOpen(false);
                        }}
                        style={{
                          borderColor: selected ? '#6F5CE6' : 'var(--bloom-border)',
                        }}
                        className={`group rounded-2xl border-2 p-1.5 text-left transition-all cursor-pointer active:scale-95 ${
                          selected ? 'ring-2 ring-[#6F5CE6]/25' : 'hover:opacity-95'
                        }`}
                      >
                        <div className="relative aspect-[100/58] w-full rounded-xl overflow-hidden">
                          <SceneThumbnail sceneId={scene.id} />
                          {selected && (
                            <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-white text-[#4A3DB8] flex items-center justify-center shadow-sm">
                              <Check className="w-2.5 h-2.5" strokeWidth={3} />
                            </span>
                          )}
                        </div>
                        <span className="block text-[11.5px] font-semibold mt-1.5 px-0.5 truncate">
                          {scene.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
