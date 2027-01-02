import { shiftDateKey } from '../context/BloomContext';

/**
 * Aggregates daily check-ins (habits, seedlings, hydration, mood, sleep, Top 3,
 * journal, and completed tasks) keyed by YYYY-MM-DD, plus computes Weekly (7d)
 * and Monthly (30d) consistency percentages that drive the Forest tree bloom stage.
 */
export function buildDailyActivityMap(data) {
  const countsByDate = {};
  const bump = (dateKey, amount = 1) => {
    if (!dateKey) return;
    countsByDate[dateKey] = (countsByDate[dateKey] || 0) + amount;
  };

  let hasWaterHabit = false;
  for (const habit of data.habits || []) {
    const lower = (habit.title || '').toLowerCase();
    if (lower.includes('water') || lower.includes('hydrat')) {
      hasWaterHabit = true;
    }
    for (const d of habit.completedDates || []) {
      bump(d, 1);
    }
  }

  for (const seed of data.seedlings || []) {
    for (const d of seed.checkedDates || []) {
      bump(d, 1);
    }
  }

  const waterGoal = data.profile?.dailyWaterGoal || 8;
  for (const [d, glasses] of Object.entries(data.waterByDate || {})) {
    if (glasses > 0 && (!hasWaterHabit || glasses < waterGoal)) {
      bump(d, 1);
    }
  }

  for (const [d, entry] of Object.entries(data.moodByDate || {})) {
    if (entry && entry.mood) {
      bump(d, 1);
    }
  }

  for (const [d, hrs] of Object.entries(data.sleepByDate || {})) {
    if (typeof hrs === 'number' && hrs > 0) {
      bump(d, 1);
    }
  }

  // Sick/symptom days count gently so resting protects momentum instead of breaking streaks
  for (const [d, hLog] of Object.entries(data.healthByDate || {})) {
    if (hLog && Array.isArray(hLog.symptoms) && hLog.symptoms.length > 0) {
      bump(d, 1);
    }
  }

  for (const [d, items] of Object.entries(data.topThreeByDate || {})) {
    const done = (items || []).filter((item) => item.completed).length;
    if (done > 0) bump(d, done);
  }

  for (const entry of data.journalEntries || []) {
    if (entry?.date) bump(entry.date, 1);
  }

  for (const task of data.tasks || []) {
    if (task?.completed && task?.dueDate) bump(task.dueDate, 1);
  }

  return countsByDate;
}

export function getWindowConsistency(data, countsByDate, todayKey, windowDays = 7) {
  let activeDays = 0;
  let restDays = 0;
  let totalCheckIns = 0;
  let habitHits = 0;

  const windowSet = new Set();
  for (let i = 0; i < windowDays; i += 1) {
    const d = shiftDateKey(todayKey, -i);
    windowSet.add(d);
    const c = countsByDate[d] || 0;
    const isRest = Array.isArray(data.healthByDate?.[d]?.symptoms) && data.healthByDate[d].symptoms.length > 0;
    if (isRest) restDays += 1;
    if (c > 0 || isRest) activeDays += 1;
    totalCheckIns += c;
  }

  const habitCount = (data.habits || []).length;
  for (const h of data.habits || []) {
    for (const d of h.completedDates || []) {
      if (windowSet.has(d)) habitHits += 1;
    }
  }

  const dayConsistency = activeDays / windowDays;
  const habitRatio = habitCount > 0 ? Math.min(1, habitHits / (habitCount * windowDays)) : dayConsistency;

  // Weighted consistency: rewarding steady daily presence + habit completion rate
  const pct =
    activeDays === 0
      ? 0
      : Math.min(100, Math.round((dayConsistency * 0.55 + habitRatio * 0.45) * 100));

  let stage = 0;
  let stageLabel = 'Resting Bud';
  let nextHint = 'Check in today to wake the first buds';

  if (pct === 0) {
    stage = 0;
    stageLabel = 'Resting Bud';
    nextHint = 'Complete any habit or log today to sprout';
  } else if (pct < 25) {
    stage = 1;
    stageLabel = 'Opening Buds';
    nextHint = `Reach 25% ${windowDays === 7 ? 'weekly' : 'monthly'} consistency for leafy shoots`;
  } else if (pct < 50) {
    stage = 2;
    stageLabel = 'Leafy Sapling';
    nextHint = `Reach 50% ${windowDays === 7 ? 'weekly' : 'monthly'} consistency to blossom`;
  } else if (pct < 75) {
    stage = 3;
    stageLabel = 'Blooming Boughs';
    nextHint = `Reach 75% ${windowDays === 7 ? 'weekly' : 'monthly'} consistency for full canopy`;
  } else {
    stage = 4;
    stageLabel = 'Full Canopy';
    nextHint = 'Radiant rhythm — your tree is in full bloom';
  }

  return {
    windowDays,
    activeDays,
    restDays,
    totalCheckIns,
    pct,
    stage,
    stageLabel,
    nextHint,
  };
}

/**
 * Computes current calendar-month tree growth (resets to Stage 0 Seed each month)
 * based on active consistent days elapsed in the month and habit completion rate.
 */
export function getMonthlyTreeProgress(data, countsByDate, todayKey) {
  const [yr, mo, dy] = todayKey.split('-').map(Number);
  const daysInMonth = new Date(yr, mo, 0).getDate();
  const monthPrefix = `${yr}-${String(mo).padStart(2, '0')}-`;
  const monthName = new Date(yr, mo - 1, 1).toLocaleDateString(undefined, { month: 'long' });

  let activeDays = 0;
  let restDays = 0;
  for (let day = 1; day <= dy; day += 1) {
    const key = `${monthPrefix}${String(day).padStart(2, '0')}`;
    const c = countsByDate[key] || 0;
    const isRest =
      Array.isArray(data.healthByDate?.[key]?.symptoms) &&
      data.healthByDate[key].symptoms.length > 0;
    if (isRest) restDays += 1;
    if (c > 0 || isRest) activeDays += 1;
  }

  const habits = data.habits || [];
  let habitHits = 0;
  for (const h of habits) {
    for (const d of h.completedDates || []) {
      if (d.startsWith(monthPrefix) && d <= todayKey) {
        habitHits += 1;
      }
    }
  }

  const elapsedConsistencyPct =
    dy > 0
      ? Math.min(
          100,
          Math.round(
            ((activeDays / dy) * 0.6 +
              (habits.length > 0 ? Math.min(1, habitHits / (habits.length * dy)) : activeDays / dy) * 0.4) *
              100
          )
        )
      : 0;

  // Target ~22 consistent days in a month to reach full canopy bloom (scales 0..100%)
  const targetDays = Math.min(22, Math.max(18, Math.round(daysInMonth * 0.72)));
  const dayProgress = Math.min(1, activeDays / targetDays);
  const habitFactor = habits.length > 0 ? Math.min(1, habitHits / (habits.length * Math.max(4, dy))) : dayProgress;
  const pct = activeDays === 0 ? 0 : Math.min(100, Math.round((dayProgress * 0.8 + habitFactor * 0.2) * 100));

  let stage = 0;
  let stageLabel = 'Seed';
  let nextHint = `Check in today to sprout your ${monthName} seed`;

  if (activeDays === 0 || pct === 0) {
    stage = 0;
    stageLabel = 'Seed';
    nextHint = `Check in today to sprout your ${monthName} seed`;
  } else if (pct < 20) {
    stage = 1;
    stageLabel = 'Sprout';
    nextHint = `${Math.max(1, 5 - activeDays)} more consistent days for a sapling`;
  } else if (pct < 45) {
    stage = 2;
    stageLabel = 'Sapling';
    nextHint = 'Keep daily check-ins going to grow budding boughs';
  } else if (pct < 75) {
    stage = 3;
    stageLabel = 'Young Tree';
    nextHint = 'Reach 75% monthly growth for full canopy bloom';
  } else {
    stage = 4;
    stageLabel = 'Full Bloom';
    nextHint = `${monthName} tree is in radiant full bloom`;
  }

  return {
    monthName,
    dayOfMonth: dy,
    daysInMonth,
    activeDays,
    restDays,
    elapsedConsistencyPct,
    pct,
    stage,
    stageLabel,
    nextHint,
  };
}
