/**
 * Offline, zero-judgment emotional companion for Dear Diary.
 * Reads the day's reflection, mood, energy, sleep, hydration, and habits
 * to respond gently like an understanding friend — never scolding or clinical.
 */

const THEMES = [
  {
    key: 'selfCriticism',
    words: [
      'failed',
      'messed up',
      'lazy',
      'procrastin',
      'guilty',
      'should have',
      "couldn't",
      'couldnt',
      "didn't",
      'didnt',
      'wasted',
      'behind',
      'worthless',
      'bad at',
    ],
  },
  {
    key: 'exhaustion',
    words: [
      'tired',
      'exhausted',
      'drained',
      'sleepy',
      'burnout',
      'burnt out',
      'heavy',
      'fatigue',
      'no energy',
      'worn out',
      'headache',
    ],
  },
  {
    key: 'overwhelm',
    words: [
      'overwhelmed',
      'too much',
      'deadline',
      'busy',
      'rushed',
      'stress',
      'stressed',
      'anxious',
      'worried',
      'panic',
      'pressure',
      'chaos',
    ],
  },
  {
    key: 'sadness',
    words: [
      'lonely',
      'alone',
      'miss',
      'nobody',
      'isolated',
      'sad',
      'cried',
      'cry',
      'hurt',
      'heartbreak',
      'upset',
      'down',
    ],
  },
  {
    key: 'joy',
    words: [
      'proud',
      'happy',
      'finished',
      'completed',
      'laugh',
      'peaceful',
      'calm',
      'grateful',
      'excited',
      'love',
      'friend',
      'sunshine',
      'walk',
    ],
  },
  {
    key: 'focus',
    words: ['work', 'study', 'exam', 'project', 'meeting', 'code', 'class', 'office', 'assignment'],
  },
];

function detectThemes(text) {
  const lower = (text || '').toLowerCase();
  const found = new Set();
  for (const theme of THEMES) {
    if (theme.words.some((w) => lower.includes(w))) {
      found.add(theme.key);
    }
  }
  return found;
}

export function analyzeDiaryDay({
  name = '',
  title = '',
  content = '',
  mood = 'Good',
  energy = 6,
  sleepHours,
  waterGlasses = 0,
  targetWater = 8,
  habitsCompleted = 0,
  totalHabits = 0,
  gratitudeList = [],
}) {
  const firstName = name?.trim() ? name.trim().split(' ')[0] : '';
  const combinedText = `${title} ${content}`.trim();
  const themes = detectThemes(combinedText);
  const hasWriting = combinedText.length >= 12;
  const filledGratitude = gratitudeList.filter((g) => g && g.trim()).length;

  const isHeavyMood = mood === 'Rough' || mood === 'Low';
  const isSteadyMood = mood === 'Okay';
  const isBrightMood = mood === 'Good' || mood === 'Great';
  const lowSleep = typeof sleepHours === 'number' && sleepHours > 0 && sleepHours < 6.5;
  const lowWater = waterGlasses > 0 ? waterGlasses < Math.max(2, Math.floor(targetWater * 0.45)) : targetWater > 0;
  const lowEnergy = typeof energy === 'number' && energy <= 4;

  let toneLabel = 'A gentle note back';
  if (themes.has('selfCriticism')) toneLabel = 'Kindness over perfection';
  else if (isHeavyMood || themes.has('sadness')) toneLabel = 'Sitting beside you today';
  else if (themes.has('overwhelm') || themes.has('exhaustion')) toneLabel = 'Permission to exhale';
  else if (isBrightMood && themes.has('joy')) toneLabel = 'Savoring what went right';

  // 1. What stood out — validating how they showed up today
  let whatStoodOut = '';
  if (themes.has('selfCriticism')) {
    whatStoodOut = `${firstName ? `${firstName}, ` : ''}it sounds like you're being really hard on yourself right now. Even on days that didn't match the plan in your head, showing up here to be honest about how it felt still counts.`;
  } else if (isHeavyMood && lowSleep) {
    whatStoodOut = `You felt ${mood.toLowerCase()} today with ${sleepHours}h of sleep and energy around ${energy}/10. Carrying a whole day on short rest takes quiet grit — of course things felt heavier than usual.`;
  } else if (isHeavyMood) {
    whatStoodOut = `${firstName ? `${firstName}, ` : ''}today felt heavy (${mood.toLowerCase()} mood, energy ${energy}/10)${
      habitsCompleted > 0
        ? `, and you still managed ${habitsCompleted} small ${habitsCompleted === 1 ? 'habit' : 'habits'} for yourself.`
        : '. Getting through a tough day intact is already enough.'
    }`;
  } else if (themes.has('overwhelm') || themes.has('focus')) {
    whatStoodOut = `You had a lot spinning at once today${
      habitsCompleted > 0 ? ` while still checking off ${habitsCompleted} daily habits` : ''
    }. Mental load drains energy fast even when you're sitting still.`;
  } else if (isBrightMood && hasWriting) {
    whatStoodOut = `There's real warmth in today's page — ${mood.toLowerCase()} mood, ${energy}/10 energy${
      filledGratitude > 0 ? `, and ${filledGratitude} good things you noticed along the way` : ''
    }. You gave today space to breathe.`;
  } else if (hasWriting) {
    whatStoodOut = `You paused long enough to put today into words${
      totalHabits > 0 ? ` and tended to ${habitsCompleted} of ${totalHabits} habits` : ''
    }. Checking in like this keeps you anchored even on ordinary or mixed days.`;
  } else {
    whatStoodOut = `You checked in with a "${mood}" mood and ${energy}/10 energy${
      filledGratitude > 0 ? `, noticing ${filledGratitude} small bright spots` : ''
    }. Even one honest sentence on a blank page helps clear the mental static.`;
  }

  // 2. What we could have done differently — helpful perspective with ZERO guilt
  let whatCouldHaveHelped = '';
  if (themes.has('selfCriticism')) {
    whatCouldHaveHelped =
      'Nothing about today makes you lazy or behind. Next time a day starts slipping sideways, lowering the bar to one tiny 5-minute win — instead of demanding full speed — could take the sting out of the afternoon.';
  } else if (lowSleep || themes.has('exhaustion')) {
    whatCouldHaveHelped =
      'When your battery starts low, treating the afternoon like recovery instead of push-mode helps a lot. Stepping away 20 minutes earlier or letting non-urgent tasks move to tomorrow isn’t quitting — it’s pacing.';
  } else if (themes.has('overwhelm')) {
    whatCouldHaveHelped =
      'On crowded days, picking just one anchor task before noon and letting the rest wait in line often quiets the noise. You don’t have to solve the whole week in one afternoon.';
  } else if (lowWater && lowEnergy) {
    whatCouldHaveHelped = `Your water stayed light today (${waterGlasses} of ${targetWater} glasses). Sometimes a subtle dip in focus or mood softens just from a tall glass of water, a stretch, and five minutes away from screens.`;
  } else if (isHeavyMood || isSteadyMood) {
    whatCouldHaveHelped =
      'Maybe today just needed a softer cushion around the edges — a warm drink mid-afternoon, less multitasking, or letting yourself stop slightly earlier without earning it first.';
  } else {
    whatCouldHaveHelped =
      'Days like this give great clues: notice what protected your energy today (sleep, movement, pacing, or boundaries) so you can lean on that same habit when heavier days show up.';
  }

  // 3. One tiny gentle suggestion for tonight / tomorrow
  let gentleNextStep = '';
  if (lowSleep || themes.has('exhaustion') || isHeavyMood) {
    gentleNextStep =
      'Tonight: dim the lights a little earlier, drink half a glass of water, and forgive whatever stayed undone. Tomorrow only asks for one gentle priority.';
  } else if (themes.has('overwhelm') || themes.has('selfCriticism')) {
    gentleNextStep =
      'Before tomorrow starts: pick just 1 small thing for your Top 3 list that feels genuinely doable in under 20 minutes, and let the rest be bonus.';
  } else if (lowWater) {
    gentleNextStep = `Easy care move: keep a full glass or bottle within reach tonight and first thing tomorrow morning so hydration happens without thinking.`;
  } else if (isBrightMood) {
    gentleNextStep =
      'Keep tomorrow simple too: protect the same little pocket of calm that made today feel good, and write one line again before bed.';
  } else {
    gentleNextStep =
      'Leave today right here on the paper. Tomorrow morning, take three slow breaths before opening messages — let the day meet you slowly.';
  }

  return {
    toneLabel,
    whatStoodOut,
    whatCouldHaveHelped,
    gentleNextStep,
    botanicalRitual: pickBotanicalRitual({
      themes,
      mood,
      lowSleep,
      isHeavyMood,
      isBrightMood,
    }),
  };
}

function pickBotanicalRitual({ themes, mood, lowSleep, isHeavyMood, isBrightMood }) {
  if (themes.has('selfCriticism')) {
    return {
      name: 'Lavender Mercy',
      latin: 'Lavandula angustifolia',
      cue: 'Rest one palm gently over your heart for ten seconds and let "good enough for today" be a complete sentence.',
      accent: '#9B8CE0',
    };
  }
  if (lowSleep || themes.has('exhaustion')) {
    return {
      name: 'Chamomile & Early Dusk',
      latin: 'Matricaria chamomilla',
      cue: 'Sip warm water or caffeine-free chamomile tea, drop your shoulders 2 cm, and treat tonight as gentle recovery.',
      accent: '#E8B86D',
    };
  }
  if (themes.has('overwhelm')) {
    return {
      name: 'Peppermint Clear-Air',
      latin: 'Mentha piperita',
      cue: 'Splash cool water on your wrists, inhale for 4 seconds, exhale for 6, and write only one priority for tomorrow.',
      accent: '#6CC4A1',
    };
  }
  if (isHeavyMood || themes.has('sadness') || mood === 'Low') {
    return {
      name: 'Rosehip & Window Light',
      latin: 'Rosa canina',
      cue: 'Sit near a window or step outside for two quiet minutes, or send one small unhurried hello to someone safe.',
      accent: '#E58D9D',
    };
  }
  if (isBrightMood || themes.has('joy')) {
    return {
      name: 'Jasmine Savoring',
      latin: 'Jasminum officinale',
      cue: 'Pause for 30 quiet seconds before moving on — let the lightness of today sink in instead of rushing past it.',
      accent: '#7EC89B',
    };
  }
  return {
    name: 'Green Tea Cadence',
    latin: 'Camellia sinensis',
    cue: 'Tidy one small corner within arm’s reach tonight so tomorrow morning greets you with open space.',
    accent: '#74B2D8',
  };
}
