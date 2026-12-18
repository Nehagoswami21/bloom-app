const WEEKDAY_MAP = {
  mon: 0,
  monday: 0,
  tue: 1,
  tues: 1,
  tuesday: 1,
  wed: 2,
  wednesday: 2,
  thu: 3,
  thur: 3,
  thurs: 3,
  thursday: 3,
  fri: 4,
  friday: 4,
  sat: 5,
  saturday: 5,
  sun: 6,
  sunday: 6,
};

function getTodayDayIndex() {
  const d = new Date().getDay();
  return d === 0 ? 6 : d - 1;
}

function guessExpenseCategory(titleLower) {
  if (/(grocer|coffee|tea|matcha|lunch|dinner|breakfast|cafe|food|snack|bakery|milk|fruit)/.test(titleLower)) {
    return 'Food & Drink';
  }
  if (/(uber|ola|cab|metro|bus|train|fuel|petrol|auto|flight|ticket|parking)/.test(titleLower)) {
    return 'Transport';
  }
  if (/(rent|bill|wifi|internet|electric|water|phone|mobile|recharge|gas)/.test(titleLower)) {
    return 'Bills';
  }
  if (/(doctor|dentist|pharmacy|med|gym|yoga|pilates|health|clinic)/.test(titleLower)) {
    return 'Health';
  }
  if (/(movie|cinema|concert|game|fun|party|book|museum)/.test(titleLower)) {
    return 'Fun';
  }
  return 'Shopping';
}

function capitalizeTitle(str) {
  const clean = str.trim().replace(/\s+/g, ' ');
  if (!clean) return '';
  return clean.charAt(0).toUpperCase() + clean.slice(1);
}

export function parseQuickAdd(rawInput, habits = []) {
  const input = (rawInput || '').trim();
  if (!input) return null;
  const lower = input.toLowerCase();

  // 1. Hydration detection: "drank 2 glasses of water", "2 glasses water", "had 3 water"
  const waterCountMatch =
    lower.match(/(?:drank|drink|had|log|pour)?\s*(\d+)\s*(?:glass|glasses|cup|cups)?\s*(?:of)?\s*water\b/) ||
    lower.match(/\bwater\s*(\d+)\s*(?:glass|glasses|cup|cups)?\b/);

  if (waterCountMatch || /^(?:drank|drink|pour)\s+water$/i.test(lower)) {
    const glasses = waterCountMatch ? Math.max(1, Math.min(12, Number(waterCountMatch[1]))) : 1;
    return {
      kind: 'water',
      glasses,
      summary: `Add +${glasses} ${glasses === 1 ? 'glass' : 'glasses'} of water (syncs Drink water)`,
    };
  }

  // 2. Money / Expense detection: "groceries ₹250", "coffee $5", "lunch rs 180", "₹450 dinner"
  const expenseMatch =
    input.match(/(₹|\$|rs\.?|inr|usd)\s*(\d+(?:\.\d{1,2})?)/i) ||
    input.match(/(\d+(?:\.\d{1,2})?)\s*(₹|\$|rs\.?|inr|usd)\b/i);

  if (expenseMatch) {
    const firstIsNum = /^\d/.test(expenseMatch[1]);
    const amount = Number(firstIsNum ? expenseMatch[1] : expenseMatch[2]);
    const symbol = (firstIsNum ? expenseMatch[2] : expenseMatch[1]).toLowerCase();
    const cleanedTitle = capitalizeTitle(
      input.replace(expenseMatch[0], '').replace(/\b(spent|paid|for|on)\b/gi, '')
    );
    const title = cleanedTitle || 'Quick expense';
    const category = guessExpenseCategory(title.toLowerCase());
    const currencyHint = symbol === '$' || symbol === 'usd' ? 'USD' : 'INR';

    return {
      kind: 'expense',
      title,
      amount,
      category,
      currencyHint,
      summary: `Log ${currencyHint === 'USD' ? '$' : '₹'}${amount} for "${title}" (${category})`,
    };
  }

  // 3. Calendar time-block detection: "dentist friday 3pm", "yoga tomorrow 8:30am", "study mon 14:00"
  const dayRegex = /\b(monday|mon|tuesday|tues|tue|wednesday|wed|thursday|thurs|thur|thu|friday|fri|saturday|sat|sunday|sun|today|tomorrow)\b/i;
  const timeRegex = /\b(\d{1,2})(?::(\d{2}))?\s*(am|pm)?\b/i;

  const dayMatch = input.match(dayRegex);
  const timeMatch = input.match(/\b(\d{1,2})(?::(\d{2}))?\s*(am|pm)\b/i) ||
    input.match(/\b(\d{1,2}):(\d{2})\b/);

  if (dayMatch || timeMatch) {
    let dayIndex = getTodayDayIndex();
    if (dayMatch) {
      const token = dayMatch[1].toLowerCase();
      if (token === 'tomorrow') {
        dayIndex = (dayIndex + 1) % 7;
      } else if (token !== 'today' && token in WEEKDAY_MAP) {
        dayIndex = WEEKDAY_MAP[token];
      }
    }

    let startHour = 9;
    if (timeMatch) {
      let hr = Number(timeMatch[1]);
      const mins = Number(timeMatch[2] || 0);
      const meridiem = (timeMatch[3] || '').toLowerCase();
      if (meridiem === 'pm' && hr < 12) hr += 12;
      if (meridiem === 'am' && hr === 12) hr = 0;
      startHour = Math.max(6, Math.min(21.5, hr + (mins >= 30 ? 0.5 : 0)));
    }

    let titlePart = input;
    if (dayMatch) titlePart = titlePart.replace(dayMatch[0], '');
    if (timeMatch) titlePart = titlePart.replace(timeMatch[0], '');
    titlePart = capitalizeTitle(titlePart.replace(/\b(at|on)\b/gi, '')) || 'Scheduled block';

    const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const displayHr = Math.floor(startHour);
    const period = displayHr >= 12 ? 'PM' : 'AM';
    const hr12 = displayHr % 12 === 0 ? 12 : displayHr % 12;
    const minsStr = startHour % 1 === 0.5 ? '30' : '00';

    return {
      kind: 'calendar',
      title: titlePart,
      dayIndex,
      startHour,
      durationHours: 1,
      color: 'sky',
      summary: `Schedule "${titlePart}" on ${dayNames[dayIndex]} at ${hr12}:${minsStr} ${period}`,
    };
  }

  // 4. Habit matching: "gym", "meditation", "read", "skincare", etc.
  const matchedHabit = habits.find((h) => {
    const hTitle = h.title.toLowerCase();
    const hWords = hTitle.split(/[\s/]+/).filter((w) => w.length >= 3);
    if (lower === hTitle) return true;
    if (hWords.some((w) => lower === w || lower.includes(w))) return true;
    if (lower === 'meditate' && hTitle.includes('meditation')) return true;
    if (lower === 'workout' && hTitle.includes('gym')) return true;
    if (lower === 'reading' && hTitle.includes('read')) return true;
    return false;
  });

  if (matchedHabit) {
    return {
      kind: 'habit',
      habitId: matchedHabit.id,
      habitTitle: matchedHabit.title,
      summary: `Mark "${matchedHabit.title}" habit done for today`,
    };
  }

  // 5. Fallback: Today's Gentle List (To-Do)
  return {
    kind: 'task',
    title: capitalizeTitle(input),
    tag: 'Personal',
    summary: `Add "${capitalizeTitle(input)}" to Today's Gentle List`,
  };
}
