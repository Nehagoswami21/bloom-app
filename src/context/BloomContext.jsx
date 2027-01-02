import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Capacitor } from '@capacitor/core';

const STORAGE_KEY = 'bloom_dashboard_state_v6';
const PROFILES_STORAGE_KEY = 'bloom_profiles_v1';
const ACTIVE_PROFILE_KEY = 'bloom_active_profile_v1';
const PROFILE_PINS_KEY = 'bloom_profile_pins_v1';
const PROFILE_RECOVERY_KEY = 'bloom_profile_recovery_v1';
export const CREATOR_PROFILE_KEY = 'neha';

export const RECOVERY_QUESTIONS = {
  work: [
    'What was your first company, workplace, or internship?',
    'Who is a favorite coworker or mentor you remember well?',
    'What is your go-to weekend spot or coffee place?',
    'What was the first thing you bought with your salary?',
  ],
  personal: [
    'What was your childhood nickname or pet’s name?',
    'Which city or place feels most like home to you?',
    'What is your all-time comfort food or tea?',
    'Who is a favorite school teacher or close friend?',
  ],
};

function loadRecoveryMap() {
  try {
    const raw = localStorage.getItem(PROFILE_RECOVERY_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

function saveRecoveryMap(map) {
  try {
    localStorage.setItem(PROFILE_RECOVERY_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage errors
  }
}

function normalizeAnswer(ans = '') {
  return String(ans).trim().toLowerCase().replace(/\s+/g, ' ');
}

export function normalizeProfileKey(name = '') {
  return String(name).trim().toLowerCase().replace(/\s+/g, ' ');
}

export function isCreatorProfileName(name = '') {
  return normalizeProfileKey(name) === CREATOR_PROFILE_KEY;
}

function loadPinsMap() {
  try {
    const raw = localStorage.getItem(PROFILE_PINS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

function savePinsMap(map) {
  try {
    localStorage.setItem(PROFILE_PINS_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage errors
  }
}

async function hashProfilePin(pin, profileKey) {
  const input = `bloom_pin_v1:${profileKey}:${String(pin).trim()}`;
  if (typeof crypto !== 'undefined' && crypto.subtle?.digest) {
    const bytes = new TextEncoder().encode(input);
    const digest = await crypto.subtle.digest('SHA-256', bytes);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Lightweight fallback hash for older non-secure WebViews
  let h1 = 0xdeadbeef ^ input.length;
  let h2 = 0x41c6ce57 ^ input.length;
  for (let i = 0; i < input.length; i += 1) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  return `${(h1 >>> 0).toString(16).padStart(8, '0')}${(h2 >>> 0).toString(16).padStart(8, '0')}`;
}

function loadProfilesMap() {
  try {
    const raw = localStorage.getItem(PROFILES_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

function saveProfilesMap(map) {
  try {
    localStorage.setItem(PROFILES_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors
  }
}

export function formatDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getTodayKey() {
  return formatDateKey(new Date());
}

export function shiftDateKey(dateKey, daysDelta) {
  const [y, m, d] = dateKey.split('-').map(Number);
  const date = new Date(y, m - 1, d + daysDelta);
  return formatDateKey(date);
}

export function getWeekStartKey(referenceKey = getTodayKey()) {
  const [y, m, d] = referenceKey.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  const day = date.getDay();
  const diffToMon = day === 0 ? -6 : 1 - day;
  date.setDate(date.getDate() + diffToMon);
  return formatDateKey(date);
}

export function calculateHabitStreak(
  completedDates = [],
  referenceKey = getTodayKey(),
  rescuedDates = []
) {
  const dateSet = new Set([...completedDates, ...rescuedDates]);
  let streak = 0;
  let cursor = dateSet.has(referenceKey) ? referenceKey : shiftDateKey(referenceKey, -1);

  while (dateSet.has(cursor)) {
    streak += 1;
    cursor = shiftDateKey(cursor, -1);
  }
  return streak;
}

export const ROOM_THEMES = {
  'mocha-cream': {
    label: 'Mocha Cream',
    subtitle: 'Sunday coffee',
    bg: '#FAF5EB',
    sidebar: '#F2EAE0',
    surface: '#FFFFFF',
    surfaceAlt: '#F5EFE5',
    border: '#E5DACB',
    text: '#2B211A',
    muted: '#7B6A5C',
    accent: '#8B5E3C',
    isDark: false,
  },
  'plum-night': {
    label: 'Plum Night',
    subtitle: 'City lights, rain',
    bg: '#1A1320',
    sidebar: '#130D18',
    surface: '#241B2D',
    surfaceAlt: '#2D2238',
    border: '#3C2E4A',
    text: '#F6F0FA',
    muted: '#B6A3C8',
    accent: '#C084FC',
    isDark: true,
  },
  'sage-morning': {
    label: 'Sage Morning',
    subtitle: 'Windows open',
    bg: '#F4F7F2',
    sidebar: '#EAEFE6',
    surface: '#FFFFFF',
    surfaceAlt: '#EEF3EA',
    border: '#D7E2D1',
    text: '#243127',
    muted: '#657868',
    accent: '#5B8A68',
    isDark: false,
  },
  blush: {
    label: 'Blush',
    subtitle: 'Golden hour',
    bg: '#FDF5F2',
    sidebar: '#F8EAE4',
    surface: '#FFFFFF',
    surfaceAlt: '#FAF0EC',
    border: '#EED9D0',
    text: '#36231F',
    muted: '#8D6E66',
    accent: '#E07A5F',
    isDark: false,
  },
  midnight: {
    label: 'Midnight',
    subtitle: "Everyone's asleep",
    bg: '#11151E',
    sidebar: '#0C1017',
    surface: '#181E2B',
    surfaceAlt: '#1F2636',
    border: '#2B3347',
    text: '#F1F5F9',
    muted: '#94A3B8',
    accent: '#6C9BF5',
    isDark: true,
  },
  'studio-desk': {
    label: 'Studio Desk',
    subtitle: 'Focused workday',
    bg: '#F3F6FA',
    sidebar: '#E8EEF5',
    surface: '#FFFFFF',
    surfaceAlt: '#EDF2F7',
    border: '#D5DEE8',
    text: '#1E293B',
    muted: '#64748B',
    accent: '#3B6FD4',
    isDark: false,
  },
};

export const SEASONS = {
  auto: {
    id: 'auto',
    label: 'Auto Season',
    subtitle: 'Follows calendar',
    swatch: '#7BB38A',
  },
  spring: {
    id: 'spring',
    label: 'Spring Blossom',
    subtitle: 'Cherry petals & breeze',
    swatch: '#F4A9BC',
  },
  monsoon: {
    id: 'monsoon',
    label: 'Monsoon Garden',
    subtitle: 'Soft rain & lake ripples',
    swatch: '#4E9A74',
  },
  autumn: {
    id: 'autumn',
    label: 'Autumn Maple',
    subtitle: 'Amber leaves & harvest',
    swatch: '#D98245',
  },
  winter: {
    id: 'winter',
    label: 'Winter Frost',
    subtitle: 'Snow ridge & lantern glow',
    swatch: '#8BAEC2',
  },
};

export const HERO_SCENES = {
  meadow: {
    id: 'meadow',
    label: 'Meadow',
    subtitle: 'Rolling hills & blooms',
  },
  'coral-reef': {
    id: 'coral-reef',
    label: 'Coral Reef',
    subtitle: 'Tap a shell to find its pearl',
  },
  'night-sky': {
    id: 'night-sky',
    label: 'Night Sky',
    subtitle: 'Stars & sky lanterns',
  },
  'koi-pond': {
    id: 'koi-pond',
    label: 'Koi Pond',
    subtitle: 'Ripples & lotus blooms',
  },
  'winter-village': {
    id: 'winter-village',
    label: 'Christmas village',
    subtitle: 'Fairy lights & cozy snow',
  },
};

export function resolveSeason(seasonMode = 'auto') {
  if (seasonMode && seasonMode !== 'auto' && SEASONS[seasonMode]) {
    return seasonMode;
  }
  const month = new Date().getMonth(); // 0=Jan..11=Dec
  if (month >= 2 && month <= 4) return 'spring';
  if (month >= 5 && month <= 8) return 'monsoon';
  if (month >= 9 && month <= 10) return 'autumn';
  return 'winter';
}

function maybePressMilestoneSpecimen(
  existingHerbarium = [],
  { milestoneKey, title, flowerType = 'blossom', color = 'blush', milestoneLabel, note, date = getTodayKey() }
) {
  if (!milestoneKey) return existingHerbarium;
  if (existingHerbarium.some((item) => item.milestoneKey === milestoneKey)) {
    return existingHerbarium;
  }
  return [
    {
      id: createId('herb'),
      milestoneKey,
      title,
      flowerType,
      color,
      date,
      milestoneLabel,
      note,
    },
    ...existingHerbarium,
  ];
}

export function normalizeThemeKey(rawKey) {
  if (ROOM_THEMES[rawKey]) return rawKey;
  if (rawKey === 'light' || rawKey === 'warm-cream') return 'mocha-cream';
  if (rawKey === 'forest') return 'sage-morning';
  if (rawKey === 'blossom') return 'plum-night';
  return 'midnight';
}

export const PASTEL_THEMES = {
  sage: {
    label: 'Sage',
    bg: 'bg-[#EEF3EC]',
    border: 'border-[#DCE6D8]',
    pill: 'bg-[#DFEAD9] text-[#3E5844]',
    dot: 'bg-[#6F9277]',
    accent: '#6F9277',
    petal: '#8EB597',
    glow: 'rgba(111, 146, 119, 0.28)',
    wash: 'rgba(111, 146, 119, 0.22)',
  },
  blush: {
    label: 'Blush',
    bg: 'bg-[#F9EFEA]',
    border: 'border-[#EEDBD2]',
    pill: 'bg-[#F3DFD6] text-[#784A3A]',
    dot: 'bg-[#E58D9D]',
    accent: '#E58D9D',
    petal: '#F2A3B2',
    glow: 'rgba(229, 141, 157, 0.28)',
    wash: 'rgba(229, 141, 157, 0.22)',
  },
  butter: {
    label: 'Butter',
    bg: 'bg-[#FDF6E3]',
    border: 'border-[#F2E4C2]',
    pill: 'bg-[#F7E8BE] text-[#6B5423]',
    dot: 'bg-[#E5B85C]',
    accent: '#E5B85C',
    petal: '#F2C96E',
    glow: 'rgba(229, 184, 92, 0.28)',
    wash: 'rgba(229, 184, 92, 0.22)',
  },
  lavender: {
    label: 'Lavender',
    bg: 'bg-[#F3EFF8]',
    border: 'border-[#E4DCF0]',
    pill: 'bg-[#E6DCF3] text-[#564571]',
    dot: 'bg-[#9E88DC]',
    accent: '#9E88DC',
    petal: '#B7A4EB',
    glow: 'rgba(158, 136, 220, 0.28)',
    wash: 'rgba(158, 136, 220, 0.22)',
  },
  sky: {
    label: 'Sky',
    bg: 'bg-[#EDF3F8]',
    border: 'border-[#DAE6F0]',
    pill: 'bg-[#DCE9F4] text-[#3D576E]',
    dot: 'bg-[#6CA7E8]',
    accent: '#6CA7E8',
    petal: '#85BCF2',
    glow: 'rgba(108, 167, 232, 0.28)',
    wash: 'rgba(108, 167, 232, 0.22)',
  },
};

export const EXPENSE_CATEGORIES = [
  'Bills',
  'Food & Drink',
  'Shopping',
  'Fun',
  'Transport',
  'Health',
];

export function formatCurrency(amount, currency = 'INR') {
  const num = Number(amount) || 0;
  if (currency === 'USD') {
    return `$${num.toLocaleString('en-US', {
      minimumFractionDigits: num % 1 === 0 ? 0 : 2,
      maximumFractionDigits: 2,
    })}`;
  }
  return `₹${num.toLocaleString('en-IN', {
    minimumFractionDigits: num % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

export function isWaterHabit(habit) {
  return habit?.id === 'hab_water' || habit?.title?.trim().toLowerCase() === 'drink water';
}

export function isSleepHabit(habit) {
  const title = (habit?.title || '').trim().toLowerCase();
  return (
    habit?.id === 'hab_sleep' ||
    title === 'sleep' ||
    title.includes('sleep') ||
    title.includes('7h') ||
    title.includes('8h')
  );
}

export const SYMPTOM_OPTIONS = [
  { id: 'fever', label: 'Fever', emoji: '🤒' },
  { id: 'cold', label: 'Cold / Cough', emoji: '🤧' },
  { id: 'dizzy', label: 'Dizzy', emoji: '😵‍💫' },
  { id: 'headache', label: 'Headache', emoji: '🤕' },
  { id: 'stomach', label: 'Stomach', emoji: '🤢' },
  { id: 'cramps', label: 'Cramps', emoji: '🩹' },
  { id: 'fatigue', label: 'Fatigue', emoji: '🥱' },
  { id: 'bodyPain', label: 'Body Pain', emoji: '💪' },
];

function createId(prefix = 'id') {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

// Seed deterministic historical check-ins across the last ~37 weeks for Consistency Heatmap & Streaks
function generateHabitHistory(today, streakLength, densityMod, includeToday) {
  const dates = [];
  for (let i = 1; i <= streakLength; i += 1) {
    dates.push(shiftDateKey(today, -i));
  }
  for (let d = streakLength + 2; d <= 250; d += 1) {
    if ((d * 5 + densityMod) % 17 < 3) {
      dates.push(shiftDateKey(today, -d));
    }
  }
  if (includeToday) {
    dates.push(today);
  }
  return Array.from(new Set(dates));
}

function buildDefaultHabits(today) {
  return [
    {
      id: 'hab_water',
      title: 'Drink water',
      color: 'sky',
      flowerType: 'bluebell',
      area: 'Body',
      timed: false,
      progressLabel: '6/8',
      completedDates: generateHabitHistory(today, 17, 1, false),
    },
    {
      id: 'hab_gym',
      title: 'Gym / workout',
      color: 'blush',
      flowerType: 'cosmos',
      area: 'Body',
      timed: true,
      progressLabel: '45m / 1h',
      completedDates: generateHabitHistory(today, 12, 3, true),
    },
    {
      id: 'hab_sleep',
      title: 'Sleep',
      color: 'lavender',
      flowerType: 'lavender',
      area: 'Body',
      timed: false,
      progressLabel: '8h / 8h',
      completedDates: generateHabitHistory(today, 21, 2, true),
    },
    {
      id: 'hab_meditation',
      title: 'Meditation',
      color: 'sage',
      flowerType: 'daisy',
      area: 'Mind',
      timed: true,
      progressLabel: '20m / 20m',
      completedDates: generateHabitHistory(today, 14, 5, true),
    },
    {
      id: 'hab_read',
      title: 'Read',
      color: 'butter',
      flowerType: 'tulip',
      area: 'Mind',
      timed: true,
      progressLabel: '15p / 20p',
      completedDates: generateHabitHistory(today, 8, 4, false),
    },
    {
      id: 'hab_deepwork',
      title: 'Deep work',
      color: 'sky',
      flowerType: 'hollyhock',
      area: 'Mind',
      timed: true,
      progressLabel: '45m / 2h',
      completedDates: generateHabitHistory(today, 6, 7, false),
    },
    {
      id: 'hab_skincare_am',
      title: 'Skincare AM',
      color: 'blush',
      flowerType: 'daisy',
      area: 'Body',
      timed: false,
      progressLabel: 'Done',
      completedDates: generateHabitHistory(today, 26, 2, true),
    },
    {
      id: 'hab_skincare_pm',
      title: 'Skincare PM',
      color: 'lavender',
      flowerType: 'lavender',
      area: 'Body',
      timed: false,
      progressLabel: 'Evening',
      completedDates: generateHabitHistory(today, 19, 6, false),
    },
    {
      id: 'hab_nospend',
      title: 'No-spend day',
      color: 'sage',
      flowerType: 'tulip',
      area: 'Life',
      timed: false,
      progressLabel: 'On track',
      completedDates: generateHabitHistory(today, 4, 8, true),
    },
    {
      id: 'hab_family',
      title: 'Call family',
      color: 'butter',
      flowerType: 'cosmos',
      area: 'Life',
      timed: false,
      progressLabel: 'Weekly',
      completedDates: [shiftDateKey(today, -2)],
    },
    {
      id: 'hab_steps',
      title: 'Steps',
      color: 'sage',
      flowerType: 'daisy',
      area: 'Body',
      timed: false,
      progressLabel: '8.4k / 10k',
      completedDates: generateHabitHistory(today, 11, 3, true),
    },
    {
      id: 'hab_journal',
      title: 'Journaling',
      color: 'lavender',
      flowerType: 'bluebell',
      area: 'Mind',
      timed: false,
      progressLabel: '3 lines',
      completedDates: generateHabitHistory(today, 9, 9, true),
    },
    {
      id: 'hab_language',
      title: 'Learn a language',
      color: 'sky',
      flowerType: 'tulip',
      area: 'Mind',
      timed: true,
      progressLabel: '15m / 15m',
      completedDates: generateHabitHistory(today, 5, 1, false),
    },
    {
      id: 'hab_clean',
      title: 'Clean 10 minutes',
      color: 'butter',
      flowerType: 'hollyhock',
      area: 'Life',
      timed: true,
      progressLabel: '10m / 10m',
      completedDates: generateHabitHistory(today, 7, 4, true),
    },
  ];
}

function buildSeedState() {
  const today = getTodayKey();
  const yesterday = shiftDateKey(today, -1);
  const twoDaysAgo = shiftDateKey(today, -2);
  const weekStart = getWeekStartKey(today);
  const jsDay = new Date().getDay();
  const todayDayIdx = jsDay === 0 ? 6 : jsDay - 1;

  const [yr, mo, dy] = today.split('-').map(Number);
  const dayKey = (d) =>
    `${yr}-${String(mo).padStart(2, '0')}-${String(Math.max(1, Math.min(28, d))).padStart(2, '0')}`;

  return {
    profile: {
      name: 'Sample Preview',
      accountType: 'personal',
      dailyIntention: 'Move gently and give space to what matters most today.',
      focusMinutes: 25,
      dailyWaterGoal: 8,
      currency: 'INR',
      roomTheme: 'midnight',
      accentColor: '#6C9BF5',
      meadowSky: 'auto',
      heroScene: 'meadow',
      readingGoalYear: 24,
      finishedBooksBaseline: 7,
    },
    usedDayOffDatesByHabit: {},
    dayOffBank: { passes: 2, progress: 5 },
    bonusXpByDate: {
      [today]: 25,
    },
    topThreeByDate: {
      [today]: [
        { id: 'top_1', title: 'Finalize Q1 creative brief', completed: false },
        { id: 'top_2', title: 'Book eye checkup appointment', completed: true },
        { id: 'top_3', title: 'Order fresh single-origin beans', completed: false },
      ],
    },
    tasks: [
      { id: 'task_1', title: 'Morning stretch & pour warm tea', completed: true, tag: 'Wellness', dueDate: today },
      { id: 'task_2', title: 'Tidy desk and clear inbox', completed: false, tag: 'Home', dueDate: today },
      { id: 'task_3', title: 'Evening walk before sunset', completed: false, tag: 'Wellness', dueDate: today },
    ],
    habits: buildDefaultHabits(today),
    moodByDate: {
      [dayKey(Math.max(1, dy - 7))]: { mood: 'Okay', energy: 5 },
      [dayKey(Math.max(1, dy - 6))]: { mood: 'Good', energy: 7 },
      [dayKey(Math.max(1, dy - 5))]: { mood: 'Great', energy: 8 },
      [dayKey(Math.max(1, dy - 4))]: { mood: 'Low', energy: 4 },
      [dayKey(Math.max(1, dy - 3))]: { mood: 'Good', energy: 7 },
      [dayKey(Math.max(1, dy - 2))]: { mood: 'Great', energy: 9 },
      [dayKey(Math.max(1, dy - 1))]: { mood: 'Good', energy: 7 },
      [today]: { mood: 'Good', energy: 7 },
    },
    sleepByDate: {
      [shiftDateKey(today, -6)]: 7,
      [shiftDateKey(today, -5)]: 6.5,
      [shiftDateKey(today, -4)]: 8.5,
      [shiftDateKey(today, -3)]: 7.5,
      [shiftDateKey(today, -2)]: 6,
      [yesterday]: 8,
      [today]: 8,
    },
    healthByDate: {},
    gratitudeByDate: {
      [today]: [
        'Quiet morning light through the window',
        'A warm cup of matcha before starting the day',
        'Unrushed conversation with an old friend',
      ],
    },
    waterByDate: {
      [today]: 6,
    },
    unscheduledBlocks: [
      { id: 'un_1', title: 'Gym', durationHours: 1, color: 'blush' },
      { id: 'un_2', title: 'My own project', durationHours: 3, color: 'lavender' },
      { id: 'un_3', title: 'Nothing at all', durationHours: 2, color: 'sage' },
      { id: 'un_4', title: 'Read in the sun', durationHours: 1, color: 'butter' },
    ],
    timeBlocks: [
      { id: 'blk_today_1', title: 'Morning yoga', dayIndex: todayDayIdx, startHour: 7, durationHours: 1, color: 'sage' },
      { id: 'blk_today_2', title: 'Team stand-up', dayIndex: todayDayIdx, startHour: 9.5, durationHours: 1, color: 'sky' },
      { id: 'blk_today_3', title: 'Send invoice', dayIndex: todayDayIdx, startHour: 16, durationHours: 0.5, color: 'butter' },
      { id: 'blk_today_4', title: 'Gym — legs', dayIndex: todayDayIdx, startHour: 17.5, durationHours: 1.5, color: 'blush' },
      { id: 'blk_w1', title: 'Deep work sprint', dayIndex: (todayDayIdx + 1) % 7, startHour: 10, durationHours: 2, color: 'sky' },
      { id: 'blk_w2', title: 'Study & reading', dayIndex: (todayDayIdx + 2) % 7, startHour: 14, durationHours: 1.5, color: 'lavender' },
      { id: 'blk_w3', title: 'Sunday reset & tea', dayIndex: 6, startHour: 17, durationHours: 1.5, color: 'lavender' },
    ],
    goals: [
      {
        id: 'goal_1',
        title: '100 mindful mornings',
        subtitle: 'Build stillness into every morning before checking messages',
        category: 'Mind',
        color: 'sage',
        dueDate: 'Dec 31',
        currentCount: 60,
        targetCount: 100,
        unit: 'sessions',
        linkedHabitId: 'hab_meditation',
        progress: 60,
        milestones: [
          { id: 'ms_1', text: 'Keep phone out of bedroom overnight', done: true },
          { id: 'ms_2', text: 'Complete 50 morning sessions', done: true },
          { id: 'ms_3', text: 'Reach 100 sessions milestone', done: false },
        ],
      },
      {
        id: 'goal_2',
        title: `Read 24 books in ${new Date().getFullYear()}`,
        subtitle: 'Slow evening pages instead of late scrolling',
        category: 'Learning',
        color: 'lavender',
        dueDate: 'Dec 31',
        currentCount: 11,
        targetCount: 24,
        unit: 'books',
        linkedHabitId: 'hab_read',
        progress: 46,
        milestones: [
          { id: 'ms_4', text: 'Curate cozy reading shortlist', done: true },
          { id: 'ms_5', text: 'Read 20 pages every night', done: false },
        ],
      },
      {
        id: 'goal_3',
        title: 'Strength & movement streak',
        subtitle: 'Consistent 4x/week workouts that feel energizing',
        category: 'Body',
        color: 'blush',
        dueDate: 'Nov 30',
        currentCount: 38,
        targetCount: 60,
        unit: 'workouts',
        linkedHabitId: 'hab_gym',
        progress: 63,
        milestones: [
          { id: 'ms_6', text: 'Establish Monday & Thursday strength split', done: true },
          { id: 'ms_7', text: 'Add Sunday mobility flow', done: false },
        ],
      },
      {
        id: 'goal_4',
        title: 'Hydration baseline',
        subtitle: '8 glasses every single day without thinking about it',
        category: 'Body',
        color: 'sky',
        dueDate: 'Ongoing',
        currentCount: 22,
        targetCount: 30,
        unit: 'days',
        linkedHabitId: 'hab_water',
        progress: 73,
        milestones: [
          { id: 'ms_8', text: 'Keep glass carafe on desk', done: true },
          { id: 'ms_9', text: 'Complete 30-day hydration stretch', done: false },
        ],
      },
      {
        id: 'goal_5',
        title: 'Conversational Spanish',
        subtitle: 'Daily 15-minute speaking & listening practice',
        category: 'Learning',
        color: 'butter',
        dueDate: 'Oct 15',
        currentCount: 14,
        targetCount: 40,
        unit: 'lessons',
        linkedHabitId: 'hab_language',
        progress: 35,
        milestones: [
          { id: 'ms_10', text: 'Finish A2 audio course', done: true },
          { id: 'ms_11', text: 'Book weekly conversation exchange', done: false },
        ],
      },
      {
        id: 'goal_6',
        title: 'Calm home sanctuary',
        subtitle: '10-minute evening resets and intentional spending',
        category: 'Home',
        color: 'sage',
        dueDate: 'Sep 30',
        currentCount: 18,
        targetCount: 30,
        unit: 'resets',
        linkedHabitId: 'hab_clean',
        progress: 60,
        milestones: [
          { id: 'ms_12', text: 'Declutter bookshelf & entryway', done: true },
          { id: 'ms_13', text: 'Maintain 30 evening kitchen resets', done: false },
        ],
      },
    ],
    journalEntries: [
      {
        id: 'jrn_1',
        date: today,
        title: 'Slow mornings & small clarity',
        content:
          'Woke up without rushing today. Keeping my task list focused on just three meaningful things makes the whole afternoon feel lighter.',
        mood: 'Good',
      },
      {
        id: 'jrn_2',
        date: yesterday,
        title: 'Notes from an afternoon walk',
        content:
          'Noticed how crisp the air felt after 4pm. Stepping away from the desk for twenty minutes helped untangle a creative block.',
        mood: 'Great',
      },
    ],
    readingList: [
      {
        id: 'bk_1',
        title: 'Tomorrow, and Tomorrow, and Tomorrow',
        author: 'Gabrielle Zevin',
        status: 'reading',
        currentPage: 214,
        totalPages: 416,
        spineColor: '#C46B5E',
        notes: 'Love the chapters about creative friendship and building worlds together.',
      },
      {
        id: 'bk_2',
        title: 'Four Thousand Weeks',
        author: 'Oliver Burkeman',
        status: 'reading',
        currentPage: 142,
        totalPages: 288,
        spineColor: '#5B846B',
        notes: 'Cosmic insignificance therapy makes every day feel gentler.',
      },
      {
        id: 'bk_3',
        title: 'Wintering',
        author: 'Katherine May',
        status: 'queued',
        currentPage: 0,
        totalPages: 256,
        spineColor: '#6C93B5',
        notes: '',
      },
      {
        id: 'bk_4',
        title: 'Atomic Habits',
        author: 'James Clear',
        status: 'queued',
        currentPage: 0,
        totalPages: 320,
        spineColor: '#C99B3B',
        notes: '',
      },
      {
        id: 'bk_5',
        title: 'The Creative Act',
        author: 'Rick Rubin',
        status: 'finished',
        currentPage: 432,
        totalPages: 432,
        spineColor: '#C4826D',
        notes: 'Revisit the short meditations whenever feeling stuck.',
      },
      {
        id: 'bk_6',
        title: 'Siddhartha',
        author: 'Hermann Hesse',
        status: 'finished',
        currentPage: 152,
        totalPages: 152,
        spineColor: '#5B7C67',
        notes: 'Listening to the river is still my favorite passage.',
      },
      {
        id: 'bk_7',
        title: 'Piranesi',
        author: 'Susanna Clarke',
        status: 'finished',
        currentPage: 245,
        totalPages: 245,
        spineColor: '#7B689B',
        notes: 'Lush, dreamlike world-building.',
      },
      {
        id: 'bk_8',
        title: 'Tiny Beautiful Things',
        author: 'Cheryl Strayed',
        status: 'finished',
        currentPage: 368,
        totalPages: 368,
        spineColor: '#B87A54',
        notes: '',
      },
    ],
    budgets: {
      Bills: 8500,
      'Food & Drink': 6000,
      Shopping: 4000,
      Fun: 2500,
      Transport: 2000,
      Health: 2500,
    },
    expenses: [
      { id: 'exp_1', title: 'Wi-Fi & electricity', amount: 2450, category: 'Bills', date: dayKey(3) },
      { id: 'exp_2', title: 'Fresh produce & groceries', amount: 1280, category: 'Food & Drink', date: dayKey(5) },
      { id: 'exp_3', title: 'Matcha latte & croissant', amount: 340, category: 'Food & Drink', date: dayKey(7) },
      { id: 'exp_4', title: 'Metro card recharge', amount: 600, category: 'Transport', date: dayKey(8) },
      { id: 'exp_5', title: 'Ceramic planter & potting mix', amount: 890, category: 'Shopping', date: dayKey(10) },
      { id: 'exp_6', title: 'Yoga studio pass', amount: 1200, category: 'Health', date: dayKey(12) },
      { id: 'exp_7', title: 'Indie film tickets', amount: 540, category: 'Fun', date: dayKey(14) },
      { id: 'exp_8', title: 'Cozy neighborhood dinner', amount: 960, category: 'Food & Drink', date: yesterday },
    ],
    visionItems: [
      {
        id: 'vis_1',
        type: 'art',
        artPreset: 'sunset-sea',
        title: 'Slow summers by the sea',
        progressLabel: '2 weeks booked',
        progressPct: 68,
        rotation: -2,
      },
      {
        id: 'vis_2',
        type: 'art',
        artPreset: 'mountain-hike',
        title: 'Hike the Dolomites',
        progressLabel: '42 of 100 training km',
        progressPct: 42,
        rotation: 1.5,
      },
      {
        id: 'vis_3',
        type: 'text',
        title: '2027: calm, strong, free.',
        progressLabel: '5 habits daily',
        progressPct: 76,
        rotation: -1,
      },
      {
        id: 'vis_4',
        type: 'art',
        artPreset: 'sunlit-plant',
        title: 'Calm home corner',
        progressLabel: '1 room to go',
        progressPct: 80,
        rotation: 2,
      },
      {
        id: 'vis_5',
        type: 'art',
        artPreset: 'starry-cabin',
        title: 'Starry nights in a cabin',
        progressLabel: '5 nights this season',
        progressPct: 55,
        rotation: -1.5,
      },
      {
        id: 'vis_6',
        type: 'art',
        artPreset: 'euro-tram',
        title: 'Golden afternoons in Lisbon',
        progressLabel: '65% travel fund saved',
        progressPct: 65,
        rotation: 1.5,
      },
    ],
    notes: [
      {
        id: 'note_1',
        title: 'Matcha oat latte recipe',
        content: '2g ceremonial matcha whisked in 60ml 75°C water, poured over iced oat milk with a touch of vanilla syrup.',
        tags: ['Recipes', 'Cozy'],
        color: 'sage',
        updatedAt: today,
      },
      {
        id: 'note_2',
        title: 'Evening wind-down checklist',
        content: 'Dim warm lamps at 9:30pm, herbal chamomile tea, 10 pages of fiction, phone on charger outside bedroom.',
        tags: ['Wellness', 'Routines'],
        color: 'lavender',
        updatedAt: yesterday,
      },
      {
        id: 'note_3',
        title: 'Weekend farmers market list',
        content: 'Country sourdough loaf, honeycrisp apples, fresh eucalyptus bundle, local wildflower honey, heirloom carrots.',
        tags: ['Home', 'Errands'],
        color: 'butter',
        updatedAt: twoDaysAgo,
      },
      {
        id: 'note_4',
        title: 'Book quotes to remember',
        content: '"How we spend our days is, of course, how we spend our lives." — Annie Dillard',
        tags: ['Reading', 'Quotes'],
        color: 'blush',
        updatedAt: twoDaysAgo,
      },
    ],
    sundayResets: {
      [weekStart]: {
        proudOf: 'Protected slow mornings and stayed consistent with skincare and meditation.',
        letGo: 'The pressure to finish every non-urgent task in a single sitting.',
        nextWeekFocus: 'Keep afternoons lighter and read before bed.',
        rituals: {
          tidySpace: true,
          reviewCalendar: true,
          freshSheets: false,
          planMeals: false,
        },
      },
    },
    seedlings: [
      {
        id: 'seed_sample_1',
        title: '5-min stretch after lunch',
        color: 'sage',
        area: 'Body',
        checkedDates: [yesterday],
        createdAt: yesterday,
      },
    ],
    herbarium: [
      {
        id: 'herb_sample_1',
        milestoneKey: 'sample_1',
        title: 'First 7-day Meditation rhythm',
        flowerType: 'white-sage',
        color: 'sage',
        date: twoDaysAgo,
        milestoneLabel: '7-day streak',
        note: 'Kept it down to five slow minutes each morning before opening messages.',
      },
      {
        id: 'herb_sample_2',
        milestoneKey: 'sample_2',
        title: 'Four Thousand Weeks',
        flowerType: 'peach-tulip',
        color: 'blush',
        date: yesterday,
        milestoneLabel: 'Finished book',
        note: 'A quiet reminder that time feels spacious when we stop rushing every hour.',
      },
    ],
  };
}

function buildEmptyState() {
  return {
    profile: {
      name: '',
      accountType: 'personal', // 'personal' | 'work'
      dailyIntention: '',
      focusMinutes: 25,
      dailyWaterGoal: 8,
      currency: 'INR',
      roomTheme: 'midnight',
      accentColor: '#6C9BF5',
      meadowSky: 'auto',
      heroScene: 'meadow',
      seasonMode: 'spring',
      readingGoalYear: 12,
      finishedBooksBaseline: 0,
    },
    work: {
      monthlyWfhAllowance: 8,
      yearlyLeaveAllowance: 18,
      attendanceByDate: {},
      weekendPlans: [],
    },
    usedDayOffDatesByHabit: {},
    dayOffBank: { passes: 0, progress: 0 },
    bonusXpByDate: {},
    unscheduledBlocks: [],
    topThreeByDate: {},
    tasks: [],
    habits: [],
    seedlings: [],
    herbarium: [],
    moodByDate: {},
    sleepByDate: {},
    healthByDate: {},
    gratitudeByDate: {},
    waterByDate: {},
    timeBlocks: [],
    goals: [],
    journalEntries: [],
    readingList: [],
    budgets: {
      Bills: 0,
      'Food & Drink': 0,
      Shopping: 0,
      Fun: 0,
      Transport: 0,
      Health: 0,
    },
    expenses: [],
    visionItems: [],
    notes: [],
    sundayResets: {},
  };
}

function sanitizeUserState(parsed) {
  const empty = buildEmptyState();
  if (!parsed || typeof parsed !== 'object') return empty;
  const todayKey = getTodayKey();
  const topThreeByDate =
    parsed.topThreeByDate && typeof parsed.topThreeByDate === 'object'
      ? parsed.topThreeByDate
      : Array.isArray(parsed.topThree) && parsed.topThree.length > 0
      ? { [todayKey]: parsed.topThree }
      : {};
  const { topThree: _legacyTopThree, ...restParsed } = parsed;
  return {
    ...empty,
    ...restParsed,
    topThreeByDate,
    seedlings: Array.isArray(parsed.seedlings) ? parsed.seedlings : [],
    herbarium: Array.isArray(parsed.herbarium) ? parsed.herbarium : [],
    healthByDate:
      parsed.healthByDate && typeof parsed.healthByDate === 'object' && !Array.isArray(parsed.healthByDate)
        ? parsed.healthByDate
        : {},
    profile: {
      ...empty.profile,
      ...(parsed.profile || {}),
      accountType: parsed.profile?.accountType === 'work' ? 'work' : 'personal',
      roomTheme: normalizeThemeKey(parsed.profile?.roomTheme || empty.profile.roomTheme),
      heroScene: HERO_SCENES[parsed.profile?.heroScene] ? parsed.profile.heroScene : 'meadow',
      seasonMode: parsed.profile?.seasonMode || empty.profile.seasonMode,
    },
    work: {
      ...empty.work,
      ...(parsed.work || {}),
      attendanceByDate:
        parsed.work?.attendanceByDate && typeof parsed.work.attendanceByDate === 'object'
          ? parsed.work.attendanceByDate
          : {},
      weekendPlans: Array.isArray(parsed.work?.weekendPlans) ? parsed.work.weekendPlans : [],
    },
    budgets: { ...empty.budgets, ...(parsed.budgets || {}) },
    visionItems: Array.isArray(parsed.visionItems) ? parsed.visionItems : [],
  };
}

function loadInitialState() {
  try {
    const profiles = loadProfilesMap();
    let activeKey = localStorage.getItem(ACTIVE_PROFILE_KEY) || '';

    // One-time migration from legacy single-slot storage
    if (Object.keys(profiles).length === 0) {
      const legacyRaw = localStorage.getItem(STORAGE_KEY);
      if (legacyRaw) {
        const legacyState = sanitizeUserState(JSON.parse(legacyRaw));
        const legacyKey = normalizeProfileKey(legacyState.profile?.name);
        if (legacyKey) {
          profiles[legacyKey] = legacyState;
          saveProfilesMap(profiles);
          activeKey = legacyKey;
          localStorage.setItem(ACTIVE_PROFILE_KEY, activeKey);
        }
      }
    }

    if (activeKey && profiles[activeKey]) {
      return sanitizeUserState(profiles[activeKey]);
    }
    return buildEmptyState();
  } catch {
    return buildEmptyState();
  }
}

const BloomContext = createContext(null);

export function BloomProvider({ children }) {
  const [data, setData] = useState(loadInitialState);
  const [currentDayKey, setCurrentDayKey] = useState(getTodayKey);
  const [memoryDate, setMemoryDate] = useState(null);
  const [navStack, setNavStack] = useState(['today']);
  const navStackRef = useRef(navStack);
  navStackRef.current = navStack;
  const prevProfileKeyRef = useRef(normalizeProfileKey(data.profile?.name));
  const skipRenameCleanupRef = useRef(false);

  // Automatically roll over across midnight or when resuming on Android after sleeping overnight
  useEffect(() => {
    const syncDay = () => {
      const next = getTodayKey();
      setCurrentDayKey((prev) => (prev === next ? prev : next));
    };
    const onVisibility = () => {
      if (document.visibilityState === 'visible') syncDay();
    };
    const interval = setInterval(syncDay, 60000);
    window.addEventListener('focus', syncDay);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', syncDay);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  const activeTab = navStack[navStack.length - 1] || 'today';
  const canGoBack = navStack.length > 1;

  const setActiveTab = useCallback((nextTab) => {
    const prev = navStackRef.current;
    const current = prev[prev.length - 1];
    if (current === nextTab) {
      if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (!Capacitor.isNativePlatform()) {
      try {
        window.history.pushState({ bloomTab: nextTab }, '');
      } catch {
        // Ignore history errors
      }
    }
    const nextStack = nextTab === 'today' ? ['today'] : [...prev, nextTab];
    navStackRef.current = nextStack;
    setNavStack(nextStack);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, []);

  const goBack = useCallback(() => {
    const stack = navStackRef.current;
    if (stack.length <= 1) return false;
    const nextStack = stack.slice(0, -1);
    navStackRef.current = nextStack;
    setNavStack(nextStack);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
    return true;
  }, []);

  // Browser back button support when running outside Capacitor native shell
  useEffect(() => {
    if (Capacitor.isNativePlatform()) return undefined;
    try {
      window.history.replaceState({ bloomTab: 'today' }, '');
    } catch {
      // Ignore
    }
    const onPopState = () => {
      setNavStack((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev));
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);
  // Collapsed icon rail by default (w-16), expandable via >> button
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    try {
      const saved = localStorage.getItem('bloom_sidebar_collapsed');
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });

  useEffect(() => {
    try {
      const nextKey = normalizeProfileKey(data.profile?.name);
      const prevKey = prevProfileKeyRef.current;
      const profiles = loadProfilesMap();

      if (nextKey) {
        if (!skipRenameCleanupRef.current && prevKey && prevKey !== nextKey) {
          delete profiles[prevKey];
        }
        profiles[nextKey] = data;
        saveProfilesMap(profiles);
        localStorage.setItem(ACTIVE_PROFILE_KEY, nextKey);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      } else {
        localStorage.removeItem(ACTIVE_PROFILE_KEY);
      }

      prevProfileKeyRef.current = nextKey;
      skipRenameCleanupRef.current = false;
    } catch {
      // Ignore storage quota errors
    }
  }, [data]);

  useEffect(() => {
    try {
      localStorage.setItem('bloom_sidebar_collapsed', String(sidebarCollapsed));
    } catch {
      // Ignore
    }
  }, [sidebarCollapsed]);

  // Apply data-theme & data-mode attributes + CSS Custom Properties on <html>
  useEffect(() => {
    const themeKey = normalizeThemeKey(data.profile?.roomTheme);
    const theme = ROOM_THEMES[themeKey];
    const accent = data.profile?.accentColor || theme.accent;
    const root = document.documentElement;
    root.setAttribute('data-theme', themeKey);
    root.setAttribute('data-mode', theme.isDark ? 'dark' : 'light');
    root.style.setProperty('--bloom-bg', theme.bg);
    root.style.setProperty('--bloom-sidebar', theme.sidebar);
    root.style.setProperty('--bloom-surface', theme.surface);
    root.style.setProperty('--bloom-surface-alt', theme.surfaceAlt);
    root.style.setProperty('--bloom-border', theme.border);
    root.style.setProperty('--bloom-text', theme.text);
    root.style.setProperty('--bloom-muted', theme.muted);
    root.style.setProperty('--bloom-accent', accent);
    root.classList.toggle('bloom-dark', Boolean(theme.isDark));
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', theme.bg);
  }, [data.profile?.roomTheme, data.profile?.accentColor]);

  const actions = useMemo(
    () => ({
      getProfileLockState: (rawName) => {
        const key = normalizeProfileKey(rawName);
        if (!key) return { exists: false, isCreator: false, hasPin: false, hasRecovery: false };
        const profiles = loadProfilesMap();
        const pins = loadPinsMap();
        const recovery = loadRecoveryMap();
        return {
          exists: Boolean(profiles[key]),
          isCreator: key === CREATOR_PROFILE_KEY,
          hasPin: Boolean(pins[key]),
          hasRecovery: Array.isArray(recovery[key]) && recovery[key].length > 0,
        };
      },
      getRecoveryQuestions: (rawName) => {
        const key = normalizeProfileKey(rawName);
        if (!key) return [];
        const items = loadRecoveryMap()[key];
        return Array.isArray(items) ? items.map((i) => i.question) : [];
      },
      saveRecoveryQuestions: async (items = []) => {
        const key = prevProfileKeyRef.current;
        if (!key) return { ok: false, error: 'No active profile.' };
        const cleaned = items
          .map((it) => ({
            question: String(it.question || '').trim(),
            answer: normalizeAnswer(it.answer),
          }))
          .filter((it) => it.question && it.answer.length >= 2);
        if (cleaned.length < 2) {
          return { ok: false, error: 'Please answer both recovery questions (2+ characters each).' };
        }
        const hashed = [];
        for (let i = 0; i < cleaned.length; i += 1) {
          hashed.push({
            question: cleaned[i].question,
            answerHash: await hashProfilePin(cleaned[i].answer, `${key}:q${i}`),
          });
        }
        const recovery = loadRecoveryMap();
        recovery[key] = hashed;
        saveRecoveryMap(recovery);
        return { ok: true };
      },
      recoverProfileWithAnswers: async (rawName, answers = [], newPin = '') => {
        const trimmed = String(rawName || '').trim();
        const key = normalizeProfileKey(trimmed);
        const recovery = loadRecoveryMap()[key];
        if (!Array.isArray(recovery) || recovery.length === 0) {
          return { ok: false, error: 'No recovery questions were set for this profile yet.' };
        }
        const cleanPin = String(newPin || '').trim();
        if (cleanPin.length < 4) {
          return { ok: false, error: 'New PIN must be at least 4 characters.' };
        }
        for (let i = 0; i < recovery.length; i += 1) {
          const normalized = normalizeAnswer(answers[i] || '');
          const attemptHash = await hashProfilePin(normalized, `${key}:q${i}`);
          if (attemptHash !== recovery[i].answerHash) {
            return { ok: false, error: 'One or more recovery answers did not match.' };
          }
        }
        const pins = loadPinsMap();
        pins[key] = await hashProfilePin(cleanPin, key);
        savePinsMap(pins);

        const profiles = loadProfilesMap();
        skipRenameCleanupRef.current = true;
        navStackRef.current = ['today'];
        setNavStack(['today']);
        if (profiles[key]) {
          const restored = sanitizeUserState(profiles[key]);
          setData({ ...restored, profile: { ...restored.profile, name: trimmed } });
        } else {
          const fresh = buildEmptyState();
          fresh.profile.name = trimmed;
          setData(fresh);
        }
        return { ok: true };
      },
      enterUserProfile: async (rawName, options = {}) => {
        const trimmed = String(rawName || '').trim();
        if (!trimmed) return { ok: false, error: 'Please enter your name.' };
        const key = normalizeProfileKey(trimmed);
        const profiles = loadProfilesMap();
        const pins = loadPinsMap();
        const existing = profiles[key];
        const isCreator = key === CREATOR_PROFILE_KEY;
        const storedHash = pins[key];
        const providedPin = String(options.pin || '').trim();

        // Creator ("Neha") must ALWAYS have a PIN set on first setup or matched when locked
        if (storedHash) {
          if (!providedPin) {
            return {
              ok: false,
              needsPin: 'unlock',
              error: `Enter the private PIN to unlock ${trimmed}.`,
            };
          }
          const attemptHash = await hashProfilePin(providedPin, key);
          if (attemptHash !== storedHash) {
            return {
              ok: false,
              needsPin: 'unlock',
              error: isCreator
                ? 'Incorrect PIN — only the creator or someone they shared it with can open Neha.'
                : 'Incorrect PIN for this profile.',
            };
          }
        } else if (isCreator) {
          if (providedPin.length < 4) {
            return {
              ok: false,
              needsPin: 'setup',
              error: 'Creator profile: please set a private PIN (at least 4 characters) to protect Neha.',
            };
          }
          pins[key] = await hashProfilePin(providedPin, key);
          savePinsMap(pins);
          if (Array.isArray(options.recoveryItems) && options.recoveryItems.length >= 2) {
            const valid = options.recoveryItems
              .map((it) => ({
                question: String(it.question || '').trim(),
                answer: normalizeAnswer(it.answer),
              }))
              .filter((it) => it.question && it.answer.length >= 2);
            if (valid.length >= 2) {
              const hashed = [];
              for (let i = 0; i < valid.length; i += 1) {
                hashed.push({
                  question: valid[i].question,
                  answerHash: await hashProfilePin(valid[i].answer, `${key}:q${i}`),
                });
              }
              const recovery = loadRecoveryMap();
              recovery[key] = hashed;
              saveRecoveryMap(recovery);
            }
          }
        }

        skipRenameCleanupRef.current = true;
        navStackRef.current = ['today'];
        setNavStack(['today']);

        if (existing) {
          const restored = sanitizeUserState(existing);
          setData({
            ...restored,
            profile: {
              ...restored.profile,
              name: trimmed,
              accountType:
                options.accountType && options.applyAccountType
                  ? options.accountType
                  : restored.profile.accountType || 'personal',
            },
          });
          return { ok: true, returning: true };
        }

        const fresh = buildEmptyState();
        const acctType = options.accountType === 'work' ? 'work' : 'personal';
        fresh.profile.name = trimmed;
        fresh.profile.accountType = acctType;
        if (acctType === 'work') {
          fresh.profile.roomTheme = 'studio-desk';
          fresh.profile.accentColor = ROOM_THEMES['studio-desk'].accent;
        }
        profiles[key] = fresh;
        saveProfilesMap(profiles);
        try {
          localStorage.setItem(ACTIVE_PROFILE_KEY, key);
        } catch {
          // Ignore
        }
        setData(fresh);
        return { ok: true, returning: false };
      },
      setProfilePin: async (newPin) => {
        const key = prevProfileKeyRef.current;
        const cleanPin = String(newPin || '').trim();
        if (!key) return { ok: false, error: 'No active profile.' };
        if (cleanPin.length < 4) return { ok: false, error: 'PIN must be at least 4 characters.' };
        const pins = loadPinsMap();
        pins[key] = await hashProfilePin(cleanPin, key);
        savePinsMap(pins);
        return { ok: true };
      },
      removeProfilePin: async (currentPin) => {
        const key = prevProfileKeyRef.current;
        if (!key) return { ok: false, error: 'No active profile.' };
        if (key === CREATOR_PROFILE_KEY) {
          return { ok: false, error: 'Creator profile Neha stays PIN-protected.' };
        }
        const pins = loadPinsMap();
        if (!pins[key]) return { ok: true };
        const attemptHash = await hashProfilePin(String(currentPin || '').trim(), key);
        if (attemptHash !== pins[key]) {
          return { ok: false, error: 'Current PIN did not match.' };
        }
        delete pins[key];
        savePinsMap(pins);
        return { ok: true };
      },
      hasProfilePin: (rawName) => {
        const key = normalizeProfileKey(rawName);
        if (!key) return false;
        return Boolean(loadPinsMap()[key]);
      },
      // Work Hub: Office / WFH / Leaves & Weekend Planner
      setWorkAttendance: (dateKey, status) =>
        setData((prev) => {
          const prevWork = prev.work || buildEmptyState().work;
          const nextMap = { ...(prevWork.attendanceByDate || {}) };
          if (!status) {
            delete nextMap[dateKey];
          } else {
            nextMap[dateKey] = status;
          }
          return {
            ...prev,
            work: { ...prevWork, attendanceByDate: nextMap },
          };
        }),
      updateWorkAllowances: ({ monthlyWfhAllowance, yearlyLeaveAllowance }) =>
        setData((prev) => {
          const prevWork = prev.work || buildEmptyState().work;
          return {
            ...prev,
            work: {
              ...prevWork,
              ...(monthlyWfhAllowance !== undefined
                ? { monthlyWfhAllowance: Math.max(0, Math.min(31, Number(monthlyWfhAllowance) || 0)) }
                : {}),
              ...(yearlyLeaveAllowance !== undefined
                ? { yearlyLeaveAllowance: Math.max(0, Math.min(120, Number(yearlyLeaveAllowance) || 0)) }
                : {}),
            },
          };
        }),
      addWeekendPlan: ({ day = 'Saturday', title }) => {
        const trimmed = String(title || '').trim();
        if (!trimmed) return;
        setData((prev) => {
          const prevWork = prev.work || buildEmptyState().work;
          return {
            ...prev,
            work: {
              ...prevWork,
              weekendPlans: [
                ...(prevWork.weekendPlans || []),
                { id: createId('wkd'), day, title: trimmed, done: false },
              ],
            },
          };
        });
      },
      toggleWeekendPlan: (id) =>
        setData((prev) => {
          const prevWork = prev.work || buildEmptyState().work;
          return {
            ...prev,
            work: {
              ...prevWork,
              weekendPlans: (prevWork.weekendPlans || []).map((item) =>
                item.id === id ? { ...item, done: !item.done } : item
              ),
            },
          };
        }),
      deleteWeekendPlan: (id) =>
        setData((prev) => {
          const prevWork = prev.work || buildEmptyState().work;
          return {
            ...prev,
            work: {
              ...prevWork,
              weekendPlans: (prevWork.weekendPlans || []).filter((item) => item.id !== id),
            },
          };
        }),
      switchUserSession: () => {
        skipRenameCleanupRef.current = true;
        try {
          localStorage.removeItem(ACTIVE_PROFILE_KEY);
        } catch {
          // Ignore
        }
        navStackRef.current = ['today'];
        setNavStack(['today']);
        setData(buildEmptyState());
      },
      updateProfile: (patch) =>
        setData((prev) => {
          const nextProfile = { ...prev.profile, ...patch };
          let nextHabits = prev.habits;
          if (Object.prototype.hasOwnProperty.call(patch, 'dailyWaterGoal')) {
            const today = getTodayKey();
            const nextGoal = Math.max(1, Math.min(12, Number(patch.dailyWaterGoal) || 8));
            nextProfile.dailyWaterGoal = nextGoal;
            const todayWater = prev.waterByDate?.[today] ?? 0;
            const reachedGoal = todayWater >= nextGoal;
            nextHabits = prev.habits.map((h) => {
              if (!isWaterHabit(h)) return h;
              const hasToday = h.completedDates.includes(today);
              if (reachedGoal && !hasToday) {
                return { ...h, completedDates: [...h.completedDates, today] };
              }
              if (!reachedGoal && hasToday) {
                return { ...h, completedDates: h.completedDates.filter((d) => d !== today) };
              }
              return h;
            });
          }
          return {
            ...prev,
            profile: nextProfile,
            habits: nextHabits,
          };
        }),
      cycleRoomTheme: () =>
        setData((prev) => {
          const keys = Object.keys(ROOM_THEMES);
          const current = normalizeThemeKey(prev.profile?.roomTheme);
          const nextKey = keys[(keys.indexOf(current) + 1) % keys.length];
          return {
            ...prev,
            profile: {
              ...prev.profile,
              roomTheme: nextKey,
              accentColor: ROOM_THEMES[nextKey].accent,
            },
          };
        }),

      // Top 3 Today (date-scoped so priorities reset fresh each calendar day)
      addTopThreeItem: (title, dateKey = getTodayKey()) => {
        const trimmed = title.trim();
        if (!trimmed) return;
        setData((prev) => {
          const map = prev.topThreeByDate || {};
          const current = map[dateKey] || [];
          if (current.length >= 3) return prev;
          return {
            ...prev,
            topThreeByDate: {
              ...map,
              [dateKey]: [...current, { id: createId('top'), title: trimmed, completed: false }],
            },
          };
        });
      },
      toggleTopThree: (id, dateKey = getTodayKey()) =>
        setData((prev) => {
          const map = prev.topThreeByDate || {};
          const current = map[dateKey] || [];
          return {
            ...prev,
            topThreeByDate: {
              ...map,
              [dateKey]: current.map((item) =>
                item.id === id ? { ...item, completed: !item.completed } : item
              ),
            },
          };
        }),
      updateTopThreeItem: (id, title, dateKey = getTodayKey()) =>
        setData((prev) => {
          const map = prev.topThreeByDate || {};
          const current = map[dateKey] || [];
          return {
            ...prev,
            topThreeByDate: {
              ...map,
              [dateKey]: current.map((item) =>
                item.id === id ? { ...item, title } : item
              ),
            },
          };
        }),
      deleteTopThreeItem: (id, dateKey = getTodayKey()) =>
        setData((prev) => {
          const map = prev.topThreeByDate || {};
          const current = map[dateKey] || [];
          return {
            ...prev,
            topThreeByDate: {
              ...map,
              [dateKey]: current.filter((item) => item.id !== id),
            },
          };
        }),
      carryOverTopThree: (fromDateKey, toDateKey = getTodayKey()) =>
        setData((prev) => {
          const map = prev.topThreeByDate || {};
          const existing = map[toDateKey] || [];
          const fromItems = (map[fromDateKey] || []).filter((item) => !item.completed);
          if (fromItems.length === 0 || existing.length >= 3) return prev;
          const cloned = fromItems.slice(0, 3 - existing.length).map((item) => ({
            id: createId('top'),
            title: item.title,
            completed: false,
          }));
          return {
            ...prev,
            topThreeByDate: {
              ...map,
              [toDateKey]: [...existing, ...cloned],
            },
          };
        }),

      // Tasks
      addTask: (title, tag = 'Personal', dueDate = getTodayKey()) => {
        const trimmed = title.trim();
        if (!trimmed) return;
        setData((prev) => ({
          ...prev,
          tasks: [
            { id: createId('task'), title: trimmed, completed: false, tag, dueDate },
            ...prev.tasks,
          ],
        }));
      },
      toggleTask: (id) =>
        setData((prev) => ({
          ...prev,
          tasks: prev.tasks.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)),
        })),
      deleteTask: (id) =>
        setData((prev) => ({
          ...prev,
          tasks: prev.tasks.filter((t) => t.id !== id),
        })),
      clearCompletedTasks: () =>
        setData((prev) => ({
          ...prev,
          tasks: prev.tasks.filter((t) => !t.completed),
        })),

      // Habits (with Drink water sync + linked Goal auto-counting)
      addHabit: (title, color = 'sage', area = 'Life', flowerType = 'daisy', progressLabel = 'Done') => {
        const trimmed = title.trim();
        if (!trimmed) return;
        setData((prev) => ({
          ...prev,
          habits: [
            ...prev.habits,
            {
              id: createId('hab'),
              title: trimmed,
              color,
              area,
              flowerType,
              timed: false,
              progressLabel: progressLabel.trim() || 'Done',
              completedDates: [],
            },
          ],
        }));
      },
      updateHabit: (id, patch) =>
        setData((prev) => ({
          ...prev,
          habits: prev.habits.map((h) => {
            if (h.id !== id) return h;
            const nextTitle =
              typeof patch.title === 'string' && patch.title.trim()
                ? patch.title.trim()
                : h.title;
            return {
              ...h,
              ...patch,
              title: nextTitle,
              progressLabel:
                typeof patch.progressLabel === 'string'
                  ? patch.progressLabel.trim() || 'Done'
                  : h.progressLabel,
            };
          }),
        })),
      toggleHabitDate: (id, dateKey = getTodayKey()) =>
        setData((prev) => {
          const targetHabit = prev.habits.find((h) => h.id === id);
          if (!targetHabit) return prev;
          const willComplete = !targetHabit.completedDates.includes(dateKey);

          const nextHabits = prev.habits.map((h) => {
            if (h.id !== id) return h;
            return {
              ...h,
              completedDates: willComplete
                ? [...h.completedDates, dateKey]
                : h.completedDates.filter((d) => d !== dateKey),
            };
          });

          let nextWaterByDate = prev.waterByDate;
          let nextBonusXpByDate = prev.bonusXpByDate;
          if (isWaterHabit(targetHabit)) {
            const goal = prev.profile.dailyWaterGoal || 8;
            const currentWater = prev.waterByDate[dateKey] ?? 0;
            const nextWater = willComplete
              ? Math.max(currentWater, goal)
              : Math.min(currentWater, Math.max(0, goal - 1));
            nextWaterByDate = {
              ...prev.waterByDate,
              [dateKey]: nextWater,
            };
            const waterDelta = nextWater - currentWater;
            if (waterDelta !== 0) {
              const prevBonusMap = prev.bonusXpByDate || {};
              nextBonusXpByDate = {
                ...prevBonusMap,
                [dateKey]: Math.max(0, (prevBonusMap[dateKey] || 0) + waterDelta * 2),
              };
            }
          }

          // Auto-increment/decrement any Goal linked to this habit
          const delta = willComplete ? 1 : -1;
          const nextGoals = prev.goals.map((g) => {
            if (g.linkedHabitId !== id || !g.targetCount) return g;
            const nextCount = Math.max(0, Math.min(g.targetCount, (g.currentCount || 0) + delta));
            return {
              ...g,
              currentCount: nextCount,
              progress: Math.round((nextCount / g.targetCount) * 100),
            };
          });

          const prevBank = prev.dayOffBank || { passes: 0, progress: 0 };
          let nextPasses = prevBank.passes;
          let nextProgress = prevBank.progress + (willComplete ? 1 : -1);
          if (nextProgress >= 7) {
            nextPasses += 1;
            nextProgress -= 7;
          } else if (nextProgress < 0) {
            nextProgress = 0;
          }

          let nextHerbarium = prev.herbarium || [];
          if (willComplete) {
            const updatedHabit = nextHabits.find((h) => h.id === id);
            const rescued = prev.usedDayOffDatesByHabit?.[id] || [];
            const streakNow = calculateHabitStreak(
              updatedHabit?.completedDates || [],
              dateKey,
              rescued
            );
            if (streakNow === 7 || streakNow === 21 || streakNow === 50) {
              nextHerbarium = maybePressMilestoneSpecimen(nextHerbarium, {
                milestoneKey: `habit_${id}_${streakNow}`,
                title: targetHabit.title,
                flowerType: targetHabit.flowerType || 'cosmos',
                color: targetHabit.color || 'sage',
                milestoneLabel: `${streakNow}-day streak`,
                note: `Kept "${targetHabit.title}" alive for ${streakNow} consecutive days.`,
                date: dateKey,
              });
            }
          }

          return {
            ...prev,
            habits: nextHabits,
            waterByDate: nextWaterByDate,
            bonusXpByDate: nextBonusXpByDate,
            goals: nextGoals,
            dayOffBank: { passes: nextPasses, progress: nextProgress },
            herbarium: nextHerbarium,
          };
        }),
      deleteHabit: (id) =>
        setData((prev) => ({
          ...prev,
          habits: prev.habits.filter((h) => h.id !== id),
        })),

      // Mood & Energy
      setMoodForDate: (dateKey, mood, energy) =>
        setData((prev) => ({
          ...prev,
          moodByDate: {
            ...prev.moodByDate,
            [dateKey]: {
              ...(prev.moodByDate[dateKey] || { mood: 'Good', energy: 7 }),
              ...(mood !== undefined ? { mood } : {}),
              ...(energy !== undefined ? { energy } : {}),
            },
          },
        })),

      // Sleep tracker (synced with any Sleep habit when >= 7h)
      setSleepHours: (dateKey, hours) => {
        const clamped = Math.max(4, Math.min(12, Math.round(hours * 2) / 2));
        setData((prev) => {
          const metSleepGoal = clamped >= 7;
          const nextHabits = prev.habits.map((h) => {
            if (!isSleepHabit(h)) return h;
            const hasDate = h.completedDates.includes(dateKey);
            if (metSleepGoal && !hasDate) {
              return { ...h, completedDates: [...h.completedDates, dateKey] };
            }
            if (!metSleepGoal && hasDate) {
              return { ...h, completedDates: h.completedDates.filter((d) => d !== dateKey) };
            }
            return h;
          });
          return {
            ...prev,
            sleepByDate: {
              ...prev.sleepByDate,
              [dateKey]: clamped,
            },
            habits: nextHabits,
          };
        });
      },
      clearSleepHours: (dateKey) =>
        setData((prev) => {
          const nextSleep = { ...(prev.sleepByDate || {}) };
          delete nextSleep[dateKey];
          const nextHabits = prev.habits.map((h) => {
            if (!isSleepHabit(h)) return h;
            return {
              ...h,
              completedDates: h.completedDates.filter((d) => d !== dateKey),
            };
          });
          return {
            ...prev,
            sleepByDate: nextSleep,
            habits: nextHabits,
          };
        }),

      // Structured Health & Symptom Log (healthByDate)
      setHealthLog: (dateKey, patch = {}) =>
        setData((prev) => {
          const existing = prev.healthByDate?.[dateKey] || {
            symptoms: [],
            severity: 'mild',
            temperature: '',
            notes: '',
          };
          const nextEntry = {
            ...existing,
            ...patch,
            symptoms: Array.isArray(patch.symptoms) ? patch.symptoms : existing.symptoms || [],
            severity: patch.severity || existing.severity || 'mild',
            temperature:
              typeof patch.temperature === 'string'
                ? patch.temperature
                : existing.temperature || '',
            notes: typeof patch.notes === 'string' ? patch.notes : existing.notes || '',
            updatedAt: dateKey,
          };
          const isEmpty =
            nextEntry.symptoms.length === 0 &&
            !nextEntry.temperature.trim() &&
            !nextEntry.notes.trim();
          const nextMap = { ...(prev.healthByDate || {}) };
          if (isEmpty) {
            delete nextMap[dateKey];
          } else {
            nextMap[dateKey] = nextEntry;
          }
          return { ...prev, healthByDate: nextMap };
        }),
      toggleSymptom: (dateKey, symptomId) =>
        setData((prev) => {
          const existing = prev.healthByDate?.[dateKey] || {
            symptoms: [],
            severity: 'mild',
            temperature: '',
            notes: '',
          };
          const currentList = Array.isArray(existing.symptoms) ? existing.symptoms : [];
          const hasSymptom = currentList.includes(symptomId);
          const nextSymptoms = hasSymptom
            ? currentList.filter((s) => s !== symptomId)
            : [...currentList, symptomId];
          const nextMap = { ...(prev.healthByDate || {}) };
          if (
            nextSymptoms.length === 0 &&
            !(existing.temperature || '').trim() &&
            !(existing.notes || '').trim()
          ) {
            delete nextMap[dateKey];
          } else {
            nextMap[dateKey] = {
              ...existing,
              symptoms: nextSymptoms,
              severity: existing.severity || 'mild',
              updatedAt: dateKey,
            };
          }
          return { ...prev, healthByDate: nextMap };
        }),
      clearHealthLog: (dateKey) =>
        setData((prev) => {
          const nextMap = { ...(prev.healthByDate || {}) };
          delete nextMap[dateKey];
          return { ...prev, healthByDate: nextMap };
        }),

      // Gratitude
      addGratitudeItem: (dateKey, text) => {
        const trimmed = text.trim();
        if (!trimmed) return;
        setData((prev) => ({
          ...prev,
          gratitudeByDate: {
            ...prev.gratitudeByDate,
            [dateKey]: [...(prev.gratitudeByDate[dateKey] || []), trimmed],
          },
        }));
      },
      setGratitudeSlot: (dateKey, slotIndex, text) =>
        setData((prev) => {
          const existing = [...(prev.gratitudeByDate[dateKey] || ['', '', ''])];
          while (existing.length <= slotIndex) existing.push('');
          existing[slotIndex] = text;
          return {
            ...prev,
            gratitudeByDate: {
              ...prev.gratitudeByDate,
              [dateKey]: existing,
            },
          };
        }),
      removeGratitudeItem: (dateKey, index) =>
        setData((prev) => ({
          ...prev,
          gratitudeByDate: {
            ...prev.gratitudeByDate,
            [dateKey]: (prev.gratitudeByDate[dateKey] || []).filter((_, i) => i !== index),
          },
        })),

      // Water tracker (+2 XP per glass poured, synced with Drink water habit)
      setWaterCount: (dateKey, count) =>
        setData((prev) => {
          const goal = prev.profile.dailyWaterGoal || 8;
          const prevCount = prev.waterByDate[dateKey] ?? 0;
          const clamped = Math.max(0, Math.min(12, count));
          const delta = clamped - prevCount;
          const reachedGoal = clamped >= goal;

          const nextHabits = prev.habits.map((h) => {
            if (!isWaterHabit(h)) return h;
            const hasDate = h.completedDates.includes(dateKey);
            if (reachedGoal && !hasDate) {
              return { ...h, completedDates: [...h.completedDates, dateKey] };
            }
            if (!reachedGoal && hasDate) {
              return { ...h, completedDates: h.completedDates.filter((d) => d !== dateKey) };
            }
            return h;
          });

          const prevBonusMap = prev.bonusXpByDate || {};
          const nextDateBonus = Math.max(0, (prevBonusMap[dateKey] || 0) + delta * 2);

          return {
            ...prev,
            waterByDate: { ...prev.waterByDate, [dateKey]: clamped },
            habits: nextHabits,
            bonusXpByDate: {
              ...prevBonusMap,
              [dateKey]: nextDateBonus,
            },
          };
        }),

      // Weekly Time Blocks
      addTimeBlock: ({ title, dayIndex = 0, startHour = 9, durationHours = 1, color = 'sage' }) => {
        const trimmed = title.trim();
        if (!trimmed) return;
        setData((prev) => ({
          ...prev,
          timeBlocks: [
            ...prev.timeBlocks,
            {
              id: createId('blk'),
              title: trimmed,
              dayIndex: Number(dayIndex),
              startHour: Number(startHour),
              durationHours: Number(durationHours),
              color,
            },
          ],
        }));
      },
      deleteTimeBlock: (id) =>
        setData((prev) => ({
          ...prev,
          timeBlocks: prev.timeBlocks.filter((b) => b.id !== id),
        })),
      toggleTimeBlockDone: (id, dateKey = getTodayKey()) =>
        setData((prev) => {
          const map = prev.completedBlocksByDate || {};
          const list = Array.isArray(map[dateKey]) ? map[dateKey] : [];
          const nextList = list.includes(id)
            ? list.filter((x) => x !== id)
            : [...list, id];
          return {
            ...prev,
            completedBlocksByDate: { ...map, [dateKey]: nextList },
          };
        }),

      // Goals
      addGoal: ({
        title,
        subtitle = '',
        category = 'Mind',
        color = 'sage',
        dueDate = 'Dec 31',
        targetCount = 10,
        unit = 'sessions',
        milestones = [],
      }) => {
        const trimmed = title.trim();
        if (!trimmed) return;
        const target = Math.max(1, Number(targetCount) || 10);
        setData((prev) => ({
          ...prev,
          goals: [
            {
              id: createId('goal'),
              title: trimmed,
              subtitle: subtitle.trim(),
              category,
              color,
              dueDate,
              currentCount: 0,
              targetCount: target,
              unit: unit.trim() || 'sessions',
              progress: 0,
              milestones: milestones
                .map((m) => m.trim())
                .filter(Boolean)
                .map((text) => ({ id: createId('ms'), text, done: false })),
            },
            ...prev.goals,
          ],
        }));
      },
      toggleGoalMilestone: (goalId, milestoneId) =>
        setData((prev) => ({
          ...prev,
          goals: prev.goals.map((g) => {
            if (g.id !== goalId) return g;
            const nextMilestones = g.milestones.map((m) =>
              m.id === milestoneId ? { ...m, done: !m.done } : m
            );
            const doneCount = nextMilestones.filter((m) => m.done).length;
            const computedProgress =
              nextMilestones.length > 0
                ? Math.round((doneCount / nextMilestones.length) * 100)
                : g.progress || 0;
            return { ...g, milestones: nextMilestones, progress: computedProgress };
          }),
        })),
      adjustGoalCount: (goalId, delta) =>
        setData((prev) => ({
          ...prev,
          goals: prev.goals.map((g) => {
            if (g.id !== goalId) return g;
            if (typeof g.targetCount === 'number' && g.targetCount > 0) {
              const nextCount = Math.max(0, Math.min(g.targetCount, (g.currentCount || 0) + delta));
              return {
                ...g,
                currentCount: nextCount,
                progress: Math.round((nextCount / g.targetCount) * 100),
              };
            }
            const nextProg = Math.max(0, Math.min(100, (g.progress || 0) + delta * 10));
            return { ...g, progress: nextProg };
          }),
        })),
      adjustGoalProgress: (goalId, delta) =>
        setData((prev) => ({
          ...prev,
          goals: prev.goals.map((g) => {
            if (g.id !== goalId) return g;
            return { ...g, progress: Math.max(0, Math.min(100, (g.progress || 0) + delta)) };
          }),
        })),
      addGoalMilestone: (goalId, text) => {
        const trimmed = text.trim();
        if (!trimmed) return;
        setData((prev) => ({
          ...prev,
          goals: prev.goals.map((g) => {
            if (g.id !== goalId) return g;
            const nextMilestones = [...g.milestones, { id: createId('ms'), text: trimmed, done: false }];
            const doneCount = nextMilestones.filter((m) => m.done).length;
            return {
              ...g,
              milestones: nextMilestones,
              progress: Math.round((doneCount / nextMilestones.length) * 100),
            };
          }),
        }));
      },
      deleteGoal: (id) =>
        setData((prev) => ({
          ...prev,
          goals: prev.goals.filter((g) => g.id !== id),
        })),

      // Journal
      addJournalEntry: ({ title, content, mood = 'Good', date = getTodayKey() }) => {
        const trimmedContent = content.trim();
        if (!trimmedContent) return;
        setData((prev) => ({
          ...prev,
          journalEntries: [
            {
              id: createId('jrn'),
              date,
              title: title.trim() || 'Daily Reflection',
              content: trimmedContent,
              mood,
            },
            ...prev.journalEntries,
          ],
        }));
      },
      deleteJournalEntry: (id) =>
        setData((prev) => ({
          ...prev,
          journalEntries: prev.journalEntries.filter((entry) => entry.id !== id),
        })),

      // Library Books
      addBook: ({
        title,
        author = '',
        status = 'reading',
        totalPages = 280,
        spineColor = '#6F9277',
        notes = '',
      }) => {
        const trimmed = title.trim();
        if (!trimmed) return;
        const pages = Math.max(20, Number(totalPages) || 280);
        setData((prev) => ({
          ...prev,
          readingList: [
            {
              id: createId('bk'),
              title: trimmed,
              author: author.trim() || 'Unknown author',
              status,
              currentPage: status === 'finished' ? pages : 0,
              totalPages: pages,
              spineColor,
              notes,
            },
            ...prev.readingList,
          ],
        }));
      },
      updateBook: (id, patch) =>
        setData((prev) => ({
          ...prev,
          readingList: prev.readingList.map((b) => (b.id === id ? { ...b, ...patch } : b)),
        })),
      updateBookProgress: (id, currentPage) =>
        setData((prev) => {
          let nextHerbarium = prev.herbarium || [];
          const nextBooks = prev.readingList.map((b) => {
            if (b.id !== id) return b;
            const total = b.totalPages || 250;
            const clamped = Math.max(0, Math.min(total, Number(currentPage) || 0));
            const nextStatus = clamped >= total ? 'finished' : 'reading';
            if (nextStatus === 'finished' && b.status !== 'finished') {
              nextHerbarium = maybePressMilestoneSpecimen(nextHerbarium, {
                milestoneKey: `book_${b.id}`,
                title: b.title,
                flowerType: 'peach-tulip',
                color: 'blush',
                milestoneLabel: 'Finished book',
                note: b.notes?.trim() || `Closed the final page of "${b.title}".`,
              });
            }
            return { ...b, currentPage: clamped, status: nextStatus };
          });
          return { ...prev, readingList: nextBooks, herbarium: nextHerbarium };
        }),
      setBookStatus: (id, status) =>
        setData((prev) => {
          let nextHerbarium = prev.herbarium || [];
          const nextBooks = prev.readingList.map((b) => {
            if (b.id !== id) return b;
            const total = b.totalPages || 250;
            if (status === 'finished' && b.status !== 'finished') {
              nextHerbarium = maybePressMilestoneSpecimen(nextHerbarium, {
                milestoneKey: `book_${b.id}`,
                title: b.title,
                flowerType: 'peach-tulip',
                color: 'blush',
                milestoneLabel: 'Finished book',
                note: b.notes?.trim() || `Closed the final page of "${b.title}".`,
              });
            }
            return {
              ...b,
              status,
              currentPage: status === 'finished' ? total : status === 'queued' ? 0 : b.currentPage,
            };
          });
          return { ...prev, readingList: nextBooks, herbarium: nextHerbarium };
        }),
      deleteBook: (id) =>
        setData((prev) => ({
          ...prev,
          readingList: prev.readingList.filter((b) => b.id !== id),
        })),

      // Money & Expenses
      addExpense: ({ title, amount, category = 'Food & Drink', date = getTodayKey() }) => {
        const trimmed = title.trim();
        const numeric = Number(amount);
        if (!trimmed || !Number.isFinite(numeric) || numeric <= 0) return;
        setData((prev) => ({
          ...prev,
          expenses: [
            {
              id: createId('exp'),
              title: trimmed,
              amount: Math.round(numeric * 100) / 100,
              category,
              date,
            },
            ...prev.expenses,
          ],
        }));
      },
      deleteExpense: (id) =>
        setData((prev) => ({
          ...prev,
          expenses: prev.expenses.filter((e) => e.id !== id),
        })),

      // Vision Board
      addVisionItem: ({
        type = 'text',
        title,
        subtitle = '',
        color = 'sage',
        artPreset = '',
        imageData = '',
        progressLabel = 'Getting started',
        progressPct = 20,
      }) => {
        const trimmed = title.trim();
        if (!trimmed && !imageData && !artPreset) return;
        const rotations = [-2, 1.5, -1, 2, -1.5, 1];
        const clampedPct = Math.max(0, Math.min(100, Number(progressPct) || 0));
        setData((prev) => ({
          ...prev,
          visionItems: [
            {
              id: createId('vis'),
              type,
              title: trimmed || 'Visual inspiration',
              subtitle: subtitle.trim(),
              progressLabel: progressLabel.trim() || `${clampedPct}% complete`,
              progressPct: clampedPct,
              color,
              rotation: rotations[prev.visionItems.length % rotations.length],
              ...(artPreset ? { artPreset } : {}),
              ...(imageData ? { imageData } : {}),
            },
            ...prev.visionItems,
          ],
        }));
      },
      adjustVisionProgress: (id, delta) =>
        setData((prev) => ({
          ...prev,
          visionItems: prev.visionItems.map((item) => {
            if (item.id !== id) return item;
            const nextPct = Math.max(0, Math.min(100, (item.progressPct ?? 0) + delta));
            return { ...item, progressPct: nextPct };
          }),
        })),
      reorderVisionItems: (fromIndex, toIndex) =>
        setData((prev) => {
          if (
            fromIndex === toIndex ||
            fromIndex < 0 ||
            toIndex < 0 ||
            fromIndex >= prev.visionItems.length ||
            toIndex >= prev.visionItems.length
          ) {
            return prev;
          }
          const updated = [...prev.visionItems];
          const [moved] = updated.splice(fromIndex, 1);
          updated.splice(toIndex, 0, moved);
          return { ...prev, visionItems: updated };
        }),
      deleteVisionItem: (id) =>
        setData((prev) => ({
          ...prev,
          visionItems: prev.visionItems.filter((v) => v.id !== id),
        })),

      // Notes
      addNote: ({ title, content, tags = [], color = 'butter' }) => {
        const trimmedTitle = title.trim();
        const trimmedContent = content.trim();
        if (!trimmedTitle && !trimmedContent) return;
        setData((prev) => ({
          ...prev,
          notes: [
            {
              id: createId('note'),
              title: trimmedTitle || 'Untitled note',
              content: trimmedContent,
              tags: tags.map((t) => t.trim()).filter(Boolean),
              color,
              updatedAt: getTodayKey(),
            },
            ...prev.notes,
          ],
        }));
      },
      updateNote: (id, patch) =>
        setData((prev) => ({
          ...prev,
          notes: prev.notes.map((n) =>
            n.id === id ? { ...n, ...patch, updatedAt: getTodayKey() } : n
          ),
        })),
      deleteNote: (id) =>
        setData((prev) => ({
          ...prev,
          notes: prev.notes.filter((n) => n.id !== id),
        })),

      // Sunday Reset
      saveSundayReset: (weekKey, patch) =>
        setData((prev) => {
          const nextEntry = {
            proudOf: '',
            letGo: '',
            nextWeekFocus: '',
            rituals: {
              tidySpace: false,
              reviewCalendar: false,
              freshSheets: false,
              planMeals: false,
            },
            ...(prev.sundayResets[weekKey] || {}),
            ...patch,
          };
          const rituals = nextEntry.rituals || {};
          const allRitualsDone =
            rituals.tidySpace &&
            rituals.reviewCalendar &&
            rituals.freshSheets &&
            rituals.planMeals;

          const nextHerbarium = allRitualsDone
            ? maybePressMilestoneSpecimen(prev.herbarium || [], {
                milestoneKey: `sunday_${weekKey}`,
                title: `Week of ${weekKey}`,
                flowerType: 'lavender',
                color: 'lavender',
                milestoneLabel: 'Sunday Reset',
                note:
                  nextEntry.proudOf?.trim() ||
                  'Closed the week gently with every reset ritual completed.',
              })
            : prev.herbarium || [];

          return {
            ...prev,
            sundayResets: {
              ...prev.sundayResets,
              [weekKey]: nextEntry,
            },
            herbarium: nextHerbarium,
          };
        }),

      // Seedling Nursery (Low-pressure 3-day habit trials)
      addSeedling: (title, color = 'sage', area = 'Body') => {
        const trimmed = title.trim();
        if (!trimmed) return;
        setData((prev) => ({
          ...prev,
          seedlings: [
            ...(prev.seedlings || []),
            {
              id: createId('seed'),
              title: trimmed,
              color,
              area,
              checkedDates: [],
              createdAt: getTodayKey(),
            },
          ],
        }));
      },
      toggleSeedlingDate: (id, dateKey = getTodayKey()) =>
        setData((prev) => {
          const target = (prev.seedlings || []).find((s) => s.id === id);
          if (!target) return prev;
          const willCheck = !(target.checkedDates || []).includes(dateKey);
          const nextSeedlings = (prev.seedlings || []).map((s) => {
            if (s.id !== id) return s;
            const dates = s.checkedDates || [];
            return {
              ...s,
              checkedDates: willCheck ? [...dates, dateKey] : dates.filter((d) => d !== dateKey),
            };
          });
          const prevBonusMap = prev.bonusXpByDate || {};
          const nextBonus = Math.max(0, (prevBonusMap[dateKey] || 0) + (willCheck ? 8 : -8));
          return {
            ...prev,
            seedlings: nextSeedlings,
            bonusXpByDate: { ...prevBonusMap, [dateKey]: nextBonus },
          };
        }),
      promoteSeedling: (id) =>
        setData((prev) => {
          const target = (prev.seedlings || []).find((s) => s.id === id);
          if (!target) return prev;
          const promotedHabit = {
            id: createId('hab'),
            title: target.title,
            color: target.color || 'sage',
            area: target.area || 'Body',
            flowerType: 'daisy',
            progressLabel: 'Done',
            completedDates: target.checkedDates || [],
          };
          const nextHerbarium = maybePressMilestoneSpecimen(prev.herbarium || [], {
            milestoneKey: `seedling_${id}`,
            title: target.title,
            flowerType: 'daisy',
            color: target.color || 'sage',
            milestoneLabel: 'Seedling sprouted',
            note: `Completed the gentle 3-day trial and promoted "${target.title}" to the meadow.`,
          });
          return {
            ...prev,
            seedlings: (prev.seedlings || []).filter((s) => s.id !== id),
            habits: [...prev.habits, promotedHabit],
            herbarium: nextHerbarium,
          };
        }),
      deleteSeedling: (id) =>
        setData((prev) => ({
          ...prev,
          seedlings: (prev.seedlings || []).filter((s) => s.id !== id),
        })),

      // Pressed-Flower Memory Herbarium
      addHerbariumSpecimen: ({
        title,
        flowerType = 'blossom',
        color = 'blush',
        date = getTodayKey(),
        milestoneLabel = 'Pressed keepsake',
        note = '',
      }) => {
        const trimmed = title.trim();
        if (!trimmed) return;
        setData((prev) => ({
          ...prev,
          herbarium: [
            {
              id: createId('herb'),
              title: trimmed,
              flowerType,
              color,
              date,
              milestoneLabel: milestoneLabel.trim() || 'Pressed keepsake',
              note: note.trim(),
            },
            ...(prev.herbarium || []),
          ],
        }));
      },
      deleteHerbariumSpecimen: (id) =>
        setData((prev) => ({
          ...prev,
          herbarium: (prev.herbarium || []).filter((s) => s.id !== id),
        })),

      // Forgiving Streaks: Saved Day Off Pass
      useDayOffPass: (habitId, dateKey) =>
        setData((prev) => {
          const bank = prev.dayOffBank || { passes: 0, progress: 0 };
          if (bank.passes <= 0) return prev;

          const usedMap = prev.usedDayOffDatesByHabit || {};
          const existing = usedMap[habitId] || [];
          if (existing.includes(dateKey)) return prev;

          return {
            ...prev,
            dayOffBank: { ...bank, passes: bank.passes - 1 },
            usedDayOffDatesByHabit: {
              ...usedMap,
              [habitId]: [...existing, dateKey],
            },
          };
        }),

      // Guided Breathing Session
      completeBreathingSession: (minutes = 1) =>
        setData((prev) => {
          const today = getTodayKey();
          const prevBonusMap = prev.bonusXpByDate || {};
          const xpGain = Math.max(10, minutes * 10);
          const nextHabits = prev.habits.map((h) => {
            const isMeditation =
              h.id === 'hab_meditation' || h.title.trim().toLowerCase().includes('meditat');
            if (!isMeditation || h.completedDates.includes(today)) return h;
            return { ...h, completedDates: [...h.completedDates, today] };
          });

          return {
            ...prev,
            habits: nextHabits,
            bonusXpByDate: {
              ...prevBonusMap,
              [today]: (prevBonusMap[today] || 0) + xpGain,
            },
          };
        }),

      // Unscheduled Tray
      addUnscheduledBlock: ({ title, durationHours = 1, color = 'sage' }) => {
        const trimmed = title.trim();
        if (!trimmed) return;
        setData((prev) => ({
          ...prev,
          unscheduledBlocks: [
            ...(prev.unscheduledBlocks || []),
            {
              id: createId('un'),
              title: trimmed,
              durationHours: Number(durationHours) || 1,
              color,
            },
          ],
        }));
      },
      deleteUnscheduledBlock: (id) =>
        setData((prev) => ({
          ...prev,
          unscheduledBlocks: (prev.unscheduledBlocks || []).filter((u) => u.id !== id),
        })),

      // Backup / Reset
      importAllData: (imported) => {
        if (!imported || typeof imported !== 'object') return false;
        const sanitized = sanitizeUserState(imported);
        skipRenameCleanupRef.current = true;
        setData(sanitized);
        return true;
      },
      resetToSample: () => {
        skipRenameCleanupRef.current = true;
        navStackRef.current = ['today'];
        setNavStack(['today']);
        setData(buildSeedState());
      },
      clearAllData: () => {
        skipRenameCleanupRef.current = true;
        try {
          const currentKey = prevProfileKeyRef.current;
          if (currentKey) {
            const profiles = loadProfilesMap();
            delete profiles[currentKey];
            saveProfilesMap(profiles);
          }
          localStorage.removeItem(ACTIVE_PROFILE_KEY);
          localStorage.removeItem(STORAGE_KEY);
        } catch {
          // Ignore storage error
        }
        navStackRef.current = ['today'];
        setNavStack(['today']);
        setData(buildEmptyState());
      },
    }),
    []
  );

  const forestStats = useMemo(() => {
    const totalCheckIns = data.habits.reduce(
      (sum, habit) => sum + (habit.completedDates?.length || 0),
      0
    );
    const today = currentDayKey;
    const todayCompleted = data.habits.filter((h) => h.completedDates.includes(today)).length;
    const usedMap = data.usedDayOffDatesByHabit || {};
    const bestStreak = data.habits.reduce(
      (max, h) =>
        Math.max(max, calculateHabitStreak(h.completedDates, today, usedMap[h.id] || [])),
      0
    );
    const bonusMap = data.bonusXpByDate || {};
    const totalBonusXp = Object.values(bonusMap).reduce((s, v) => s + v, 0);
    const todayBonusXp = bonusMap[today] || 0;

    // 10 XP per habit completion + bonus XP; Level thresholds of 800 XP per level
    const totalXp = totalCheckIns * 10 + totalBonusXp;
    const todayXp = todayCompleted * 10 + todayBonusXp;
    const xpPerLevel = 800;
    const level = Math.floor(totalXp / xpPerLevel) + 1;
    const xpIntoLevel = totalXp % xpPerLevel;
    const xpToNext = xpPerLevel - xpIntoLevel;

    const bank = data.dayOffBank || { passes: 0, progress: 0 };
    const dayOffPasses = bank.passes;
    const completionsTowardNextPass = bank.progress;

    // Area balance stats for Life Balance widget
    const calcAreaPct = (areaName) => {
      const areaHabits = data.habits.filter((h) => (h.area || 'Life') === areaName);
      if (areaHabits.length === 0) return 0;
      let totalHits = 0;
      for (const h of areaHabits) {
        const set = new Set(h.completedDates);
        for (let d = 0; d < 7; d += 1) {
          if (set.has(shiftDateKey(today, -d))) totalHits += 1;
        }
      }
      return Math.round((totalHits / (areaHabits.length * 7)) * 100);
    };

    const bodyPct = calcAreaPct('Body');
    const mindPct = calcAreaPct('Mind');
    const lifePct = calcAreaPct('Life');
    const overallBalance = Math.round((bodyPct + mindPct + lifePct) / 3);

    return {
      totalCheckIns,
      todayCompleted,
      bestStreak,
      totalXp,
      todayXp,
      level,
      xpIntoLevel,
      xpPerLevel,
      xpToNext,
      dayOffPasses,
      completionsTowardNextPass,
      bodyPct,
      mindPct,
      lifePct,
      overallBalance,
    };
  }, [data.habits, data.usedDayOffDatesByHabit, data.bonusXpByDate, currentDayKey]);

  const value = {
    data,
    todayKey: currentDayKey,
    memoryDate,
    openDayMemory: (dateKey = shiftDateKey(currentDayKey, -1)) => setMemoryDate(dateKey),
    closeDayMemory: () => setMemoryDate(null),
    forestStats,
    activeTab,
    setActiveTab,
    goBack,
    canGoBack,
    sidebarCollapsed,
    setSidebarCollapsed,
    toggleSidebar: () => setSidebarCollapsed((c) => !c),
    ...actions,
  };

  return <BloomContext.Provider value={value}>{children}</BloomContext.Provider>;
}

export function useBloom() {
  const ctx = useContext(BloomContext);
  if (!ctx) {
    throw new Error('useBloom must be used inside a BloomProvider');
  }
  return ctx;
}
