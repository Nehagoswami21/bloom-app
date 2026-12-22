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
