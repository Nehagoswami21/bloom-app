import { shiftDateKey, SYMPTOM_OPTIONS } from '../context/BloomContext';

const MOOD_SCORE = {
  Rough: 1,
  Low: 2,
  Okay: 3,
  Good: 4,
  Great: 5,
};

const MOOD_LABEL_BY_SCORE = ['—', 'Rough', 'Low', 'Okay', 'Good', 'Great'];
const SYMPTOM_LABEL = Object.fromEntries(SYMPTOM_OPTIONS.map((s) => [s.id, s.label]));
const TARGET_SLEEP = 7.5;

/**
 * Generates an honest, offline 7-day holistic check-up combining sleep, mood,
 * energy, hydration, habits, and structured health logs (healthByDate).
 */
export function buildWeeklyInsights(data, todayKey) {
  const days = Array.from({ length: 7 }, (_, i) => shiftDateKey(todayKey, -(6 - i)));
  const daySet = new Set(days);
  const waterGoal = data.profile?.dailyWaterGoal || 8;
  const habitsList = data.habits || [];
  const accountType = data.profile?.accountType || 'personal';

  // Sleep metrics
  let sleepSum = 0;
  let sleepCount = 0;
  let sleepGoodMoodEnergy = [];
  let sleepLowMoodEnergy = [];

  // Mood & energy metrics
  let moodScoreSum = 0;
  let moodCount = 0;
  let energySum = 0;
  let energyCount = 0;

  // Hydration metrics
  let waterSum = 0;
  let waterDaysLogged = 0;
  let waterGoalDays = 0;
  let highWaterEnergy = [];
  let lowWaterEnergy = [];

  // Health metrics
  let symptomDays = 0;
  let severeOrFever = false;
  const symptomFreq = {};

  for (const d of days) {
    const sleep = data.sleepByDate?.[d];
    const hasSleep = typeof sleep === 'number' && Number.isFinite(sleep);
    if (hasSleep) {
      sleepSum += sleep;
      sleepCount += 1;
    }

    const moodEntry = data.moodByDate?.[d];
    const hasMood = Boolean(moodEntry?.mood && MOOD_SCORE[moodEntry.mood]);
    if (hasMood) {
      moodScoreSum += MOOD_SCORE[moodEntry.mood];
      moodCount += 1;
    }
    const hasEnergy = typeof moodEntry?.energy === 'number';
    if (hasEnergy) {
      energySum += moodEntry.energy;
      energyCount += 1;
      if (hasSleep) {
        if (sleep >= 7) sleepGoodMoodEnergy.push(moodEntry.energy);
        else sleepLowMoodEnergy.push(moodEntry.energy);
      }
    }

    const water = data.waterByDate?.[d];
    if (typeof water === 'number' && water > 0) {
      waterSum += water;
      waterDaysLogged += 1;
      if (water >= waterGoal) waterGoalDays += 1;
      if (hasEnergy) {
        if (water >= Math.max(4, Math.floor(waterGoal * 0.7))) highWaterEnergy.push(moodEntry.energy);
        else lowWaterEnergy.push(moodEntry.energy);
      }
    }

    const health = data.healthByDate?.[d];
    const symList = Array.isArray(health?.symptoms) ? health.symptoms : [];
    if (symList.length > 0) {
      symptomDays += 1;
      if (symList.includes('fever') || health.severity === 'severe') {
        severeOrFever = true;
      }
      for (const s of symList) {
        symptomFreq[s] = (symptomFreq[s] || 0) + 1;
      }
    }
  }

  // Habits across 7 days
  let habitCompletions = 0;
  let bestHabit = null;
  let gentlestHabit = null;

  for (const h of habitsList) {
    const hits = (h.completedDates || []).filter((d) => daySet.has(d)).length;
    habitCompletions += hits;
    if (!bestHabit || hits > bestHabit.hits) bestHabit = { title: h.title, hits };
    if (!gentlestHabit || hits < gentlestHabit.hits) gentlestHabit = { title: h.title, hits };
  }
  const habitPossible = habitsList.length * 7;
  const habitPct = habitPossible > 0 ? Math.round((habitCompletions / habitPossible) * 100) : null;

  const sleepAvg = sleepCount > 0 ? Math.round((sleepSum / sleepCount) * 10) / 10 : null;
  const sleepDebt =
    sleepCount > 0 ? Math.round((sleepCount * TARGET_SLEEP - sleepSum) * 10) / 10 : null;
  const moodAvgScore = moodCount > 0 ? Math.round(moodScoreSum / moodCount) : null;
  const moodLabel = moodAvgScore ? MOOD_LABEL_BY_SCORE[moodAvgScore] : '—';
  const energyAvg = energyCount > 0 ? Math.round((energySum / energyCount) * 10) / 10 : null;
  const waterAvg = waterDaysLogged > 0 ? Math.round((waterSum / waterDaysLogged) * 10) / 10 : null;

  const topSymptoms = Object.entries(symptomFreq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([id, count]) => ({ id, label: SYMPTOM_LABEL[id] || id, count }));

  const hasAnyData =
    sleepCount > 0 || moodCount > 0 || waterDaysLogged > 0 || habitCompletions > 0 || symptomDays > 0;

  const avgArr = (arr) =>
    arr.length > 0 ? Math.round((arr.reduce((s, n) => s + n, 0) / arr.length) * 10) / 10 : null;

  const correlations = [];
  const suggestions = [];
  const strengths = [];

  if (sleepGoodMoodEnergy.length > 0 && sleepLowMoodEnergy.length > 0) {
    const highE = avgArr(sleepGoodMoodEnergy);
    const lowE = avgArr(sleepLowMoodEnergy);
    if (highE > lowE) {
      correlations.push(
        `On nights with 7h+ sleep, your energy averaged ${highE}/10 vs ${lowE}/10 on shorter nights.`
      );
    }
  }
  if (highWaterEnergy.length > 0 && lowWaterEnergy.length > 0) {
    const hE = avgArr(highWaterEnergy);
    const lE = avgArr(lowWaterEnergy);
    if (hE > lE) {
      correlations.push(
        `Better hydration days averaged ${hE}/10 energy compared with ${lE}/10 on lighter water days.`
      );
    }
  }

  // Strengths
  if (sleepAvg !== null && sleepAvg >= 7.2) {
    strengths.push(`Steady rest — you averaged ${sleepAvg}h across ${sleepCount} logged nights.`);
  }
  if (waterGoalDays >= 3) {
    strengths.push(`Hit your hydration target on ${waterGoalDays} days this week.`);
  }
  if (bestHabit && bestHabit.hits >= 4) {
    strengths.push(`"${bestHabit.title}" led your rhythm (${bestHabit.hits}/7 days).`);
  }
  if (moodAvgScore !== null && moodAvgScore >= 4) {
    strengths.push(`Mostly bright mood (${moodLabel}) with ${energyAvg ?? '—'}/10 average energy.`);
  }

  // Gentle, specific suggestions
  if (symptomDays > 0) {
    const symptomNames = topSymptoms.map((s) => s.label).join(', ');
    correlations.push(
      `You logged body symptoms on ${symptomDays} day${symptomDays > 1 ? 's' : ''} (${symptomNames}).`
    );
    suggestions.push(
      severeOrFever
        ? `Your body asked for extra care (${symptomNames}). Keep next week lighter, prioritize warm fluids, and check in with a doctor if fever or strong symptoms linger.`
        : `Because you felt ${symptomNames.toLowerCase()} this week, protect one slower evening and let recovery count as progress.`
    );
  }
  if (sleepDebt !== null && sleepDebt >= 2) {
    suggestions.push(
      `You built up about ${sleepDebt}h of sleep debt across ${sleepCount} logged nights. Aiming for bedtime 30 minutes earlier twice this week will noticeably lift energy.`
    );
  } else if (sleepCount === 0) {
    suggestions.push(
      'Log even 2–3 nights on the Sleep arc so Bloom can connect your rest with mood and energy.'
    );
  }
  if (waterAvg !== null && waterAvg < waterGoal * 0.65) {
    suggestions.push(
      `Hydration averaged ${waterAvg}/${waterGoal} glasses. Keeping water within arm’s reach in the morning is the easiest win.`
    );
  }
  if (moodAvgScore !== null && moodAvgScore <= 2) {
    suggestions.push(
      accountType === 'work'
        ? 'Your mood felt heavier this week. Draw a clean line after work hours and pick one small restorative plan for the weekend.'
        : 'It was a tender week emotionally. Shrink next week’s bar to just 1–2 gentle anchors and give yourself extra kindness.'
    );
  }
  if (gentlestHabit && habitsList.length > 1 && gentlestHabit.hits <= 2 && symptomDays === 0) {
    suggestions.push(
      `"${gentlestHabit.title}" stayed quiet (${gentlestHabit.hits}/7 days) — try a tiny 2-minute version or pause it if it doesn't fit this season.`
    );
  }
  if (suggestions.length === 0) {
    suggestions.push(
      hasAnyData
        ? 'Your rhythm looks balanced — keep protecting what already feels easy and nourishing.'
        : 'Check in with sleep, mood, water, or a habit across a few days to unlock personal weekly correlations.'
    );
  }

  let headline = 'Quiet week so far';
  if (symptomDays > 0) headline = 'Recovery & gentle care week';
  else if (sleepDebt !== null && sleepDebt >= 3) headline = 'Rest recharge recommended';
  else if (moodAvgScore !== null && moodAvgScore >= 4 && (habitPct ?? 0) >= 60) {
    headline = 'Balanced, blooming rhythm';
  } else if (hasAnyData) {
    headline = 'Showing up, bit by bit';
  }

  const summaryParts = [];
  if (sleepAvg !== null) summaryParts.push(`${sleepAvg}h avg sleep`);
  if (moodAvgScore !== null) summaryParts.push(`${moodLabel} mood`);
  if (waterAvg !== null) summaryParts.push(`${waterAvg}/${waterGoal} water`);
  if (habitPct !== null) summaryParts.push(`${habitPct}% habits`);
  if (symptomDays > 0) summaryParts.push(`${symptomDays} sick/rest day${symptomDays > 1 ? 's' : ''}`);

  const summary =
    summaryParts.length > 0
      ? summaryParts.join(' · ')
      : 'Start logging sleep, mood, water, or health to see your weekly picture.';

  return {
    hasAnyData,
    headline,
    summary,
    sleep: { avg: sleepAvg, count: sleepCount, debt: sleepDebt },
    mood: { label: moodLabel, avgScore: moodAvgScore, count: moodCount, energyAvg },
    hydration: { avg: waterAvg, goal: waterGoal, daysLogged: waterDaysLogged, goalDays: waterGoalDays },
    habits: { completions: habitCompletions, pct: habitPct, bestHabit, gentlestHabit },
    health: { symptomDays, topSymptoms, severeOrFever },
    strengths,
    correlations,
    suggestions,
  };
}
