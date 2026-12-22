/**
 * Offline, deeply attentive emotional companion for Dear Diary.
 * Detects specific life situations (conflict, heartbreak, exam/rejection, body pain,
 * comparison, numbness/stuckness, anger, overthinking, exhaustion, self-criticism, joy)
 * and honors the user's chosen support mode: 'auto' | 'listen' | 'clarity' | 'step'.
 */

const SITUATION_RULES = [
  {
    key: 'conflict',
    words: [
      'fight',
      'fought',
      'argued',
      'argument',
      'misunderstood',
      'ignoring',
      'ignored me',
      'mad at me',
      'angry with me',
      'breakup',
      'broke up',
      'betrayed',
      'hurt me',
      'toxic',
      'drifted',
      'distant',
      'mom',
      'dad',
      'parents',
      'friend',
      'partner',
      'boyfriend',
      'girlfriend',
      'sister',
      'brother',
      'talked to me',
    ],
    requirePairWithEmotion: [
      'fight',
      'fought',
      'argued',
      'argument',
      'misunderstood',
      'ignoring',
      'ignored',
      'mad',
      'angry',
      'breakup',
      'broke',
      'betrayed',
      'hurt',
      'toxic',
      'distant',
      'sad',
      'cry',
      'upset',
      'awful',
      'bad',
      'tired',
      'sorry',
    ],
  },
  {
    key: 'setback',
    words: [
      'exam',
      'test',
      'grade',
      'marks',
      'result',
      'rejected',
      'rejection',
      'interview',
      'failed',
      'fail',
      'flunked',
      'did badly',
      'went poorly',
      'mistake',
      'ruined',
      'blew it',
      'not selected',
      'didn\'t get',
    ],
  },
  {
    key: 'comparison',
    words: [
      'everyone else',
      'ahead of me',
      'behind everyone',
      'falling behind',
      'compare',
      'comparing',
      'jealous',
      'envious',
      'not good enough',
      'imposter',
      'better than me',
      'nobody cares',
    ],
  },
  {
    key: 'bodyUnwell',
    words: [
      'sick',
      'fever',
      'cold',
      'flu',
      'cramps',
      'period',
      'migraine',
      'headache',
      'stomach',
      'ache',
      'pain',
      'nausea',
      'unwell',
      'dizzy',
      'body hurts',
    ],
  },
  {
    key: 'anger',
    words: [
      'angry',
      'furious',
      'frustrated',
      'annoyed',
      'irritated',
      'fed up',
      'unfair',
      'hate',
      'mad',
      'pissed',
      'exhausted with',
      'sick of',
    ],
  },
  {
    key: 'numbStuck',
    words: [
      'numb',
      'empty',
      'hollow',
      'stuck',
      'lost',
      'confused',
      'blank',
      'don\'t know what',
      'dont know what',
      'pointless',
      'hopeless',
      'unmotivated',
      'nothing feels',
      'burned out',
      'burnt out',
    ],
  },
  {
    key: 'loneliness',
    words: [
      'lonely',
      'alone',
      'isolated',
      'miss ',
      'missing ',
      'nobody',
      'no one',
      'left out',
      'invisible',
      'homesick',
    ],
  },
  {
    key: 'selfCriticism',
    words: [
      'lazy',
      'procrastin',
      'guilty',
      'should have',
      'couldn\'t',
      'couldnt',
      'didn\'t do',
      'didnt do',
      'wasted',
      'worthless',
      'bad at',
      'disappointed in myself',
      'hate myself',
      'so stupid',
      'messed up',
    ],
  },
  {
    key: 'overwhelm',
    words: [
      'overwhelmed',
      'overthinking',
      'too much',
      'deadline',
      'busy',
      'rushed',
      'stress',
      'stressed',
      'anxious',
      'anxiety',
      'worried',
      'panic',
      'pressure',
      'chaos',
      'racing thoughts',
      'can\'t stop thinking',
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
      'fatigue',
      'no energy',
      'worn out',
      'barely slept',
      'insomnia',
      'heavy eyes',
    ],
  },
  {
    key: 'sadness',
    words: ['sad', 'cried', 'crying', 'cry', 'tears', 'heartbreak', 'heartbroken', 'upset', 'grief', 'down today'],
  },
  {
    key: 'joy',
    words: [
      'proud',
      'happy',
      'finished',
      'completed',
      'laugh',
      'laughed',
      'peaceful',
      'calm',
      'grateful',
      'excited',
      'love',
      'sunshine',
      'smiling',
      'relief',
      'relieved',
      'accomplished',
      'good news',
    ],
  },
];

function detectSituations(text) {
  const lower = ` ${(text || '').toLowerCase()} `;
  const found = new Set();

  for (const rule of SITUATION_RULES) {
    const matchedPrimary = rule.words.some((w) => lower.includes(w));
    if (!matchedPrimary) continue;

    if (rule.requirePairWithEmotion) {
      const hasEmotion = rule.requirePairWithEmotion.some((ew) => lower.includes(ew));
      if (!hasEmotion) continue;
    }
    found.add(rule.key);
  }
  return found;
}

function extractShortEcho(title, content, gratitudeList) {
  const cleanTitle = (title || '').trim();
  if (cleanTitle.length >= 4 && cleanTitle.length <= 42) {
    return `"${cleanTitle}"`;
  }
  const cleanGrats = (gratitudeList || []).map((g) => (g || '').trim()).filter(Boolean);
  if (cleanGrats.length > 0 && cleanGrats[0].length <= 48) {
    return `"${cleanGrats[0]}"`;
  }
  const firstSentence = (content || '')
    .split(/[.!?\n]/)[0]
    ?.trim();
  if (firstSentence && firstSentence.length >= 8 && firstSentence.length <= 54) {
    return `"${firstSentence}"`;
  }
  return '';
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
  healthLog = null,
  supportIntent = 'auto', // 'auto' | 'listen' | 'clarity' | 'step'
  accountType = 'personal', // 'personal' | 'work'
}) {
  const firstName = name?.trim() ? name.trim().split(' ')[0] : '';
  const namePrefix = firstName ? `${firstName}, ` : '';
  const combinedText = `${title} ${content}`.trim();
  const themes = detectSituations(combinedText);
  const loggedSymptoms = Array.isArray(healthLog?.symptoms) ? healthLog.symptoms : [];
  if (loggedSymptoms.length > 0) {
    themes.add('bodyUnwell');
  }
  const hasWriting = combinedText.length >= 8;
  const filledGratitude = gratitudeList.filter((g) => g && g.trim()).length;
  const echo = extractShortEcho(title, content, gratitudeList);

  const isHeavyMood = mood === 'Rough' || mood === 'Low';
  const isSteadyMood = mood === 'Okay';
  const isBrightMood = mood === 'Good' || mood === 'Great';
  const lowSleep = typeof sleepHours === 'number' && sleepHours > 0 && sleepHours < 6.5;
  const lowWater = waterGlasses > 0 ? waterGlasses < Math.max(2, Math.floor(targetWater * 0.45)) : false;
  const lowEnergy = typeof energy === 'number' && energy <= 4;

  // Pick headline tone closely matched to what they actually wrote
  let toneLabel = 'Sitting beside you';
  if (themes.has('conflict')) toneLabel = 'When people hurt or confuse us';
  else if (themes.has('setback')) toneLabel = 'You are more than one outcome';
  else if (themes.has('comparison')) toneLabel = 'Your timeline is yours alone';
  else if (themes.has('bodyUnwell')) toneLabel = 'Be gentle with your body today';
  else if (themes.has('anger')) toneLabel = 'Your frustration makes sense';
  else if (themes.has('numbStuck')) toneLabel = 'No rush to have the answers';
  else if (themes.has('loneliness')) toneLabel = 'Right here in your corner';
  else if (themes.has('selfCriticism')) toneLabel = 'Kindness over perfection';
  else if (themes.has('overwhelm')) toneLabel = 'Quieting the noise';
  else if (themes.has('exhaustion')) toneLabel = 'Permission to rest';
  else if (themes.has('joy') && isBrightMood) toneLabel = 'Holding onto this brightness';
  else if (isHeavyMood || themes.has('sadness')) toneLabel = 'Sitting beside you today';

  // 1. What stood out — specifically mirrors what they shared
  let whatStoodOut = '';
  if (themes.has('conflict')) {
    whatStoodOut = `${namePrefix}tension or hurt with someone you care about hits right in the chest. It makes complete sense that it feels heavy right now—it only hurts this much because the bond matters to you.`;
  } else if (themes.has('setback')) {
    whatStoodOut = `${namePrefix}putting effort into something and having it go sideways stings deeply. Disappointment doesn’t erase how hard you’ve been trying or who you are becoming.`;
  } else if (themes.has('comparison')) {
    whatStoodOut = `Measuring yourself against everyone else’s highlight reel can make your own quiet progress feel invisible. You are carrying your own real weight, on a path nobody else has to walk.`;
  } else if (themes.has('bodyUnwell')) {
    const symptomLabelMap = {
      fever: 'fever',
      cold: 'cold / cough',
      dizzy: 'dizziness',
      headache: 'headache',
      stomach: 'stomach discomfort',
      cramps: 'cramps',
      fatigue: 'fatigue',
      bodyPain: 'body pain',
    };
    const symptomSummary = loggedSymptoms
      .map((id) => symptomLabelMap[id] || id)
      .join(', ');
    const tempSuffix = healthLog?.temperature?.trim() ? ` (${healthLog.temperature.trim()})` : '';
    whatStoodOut = symptomSummary
      ? `Trying to move through today with ${symptomSummary}${tempSuffix} takes real strength. You didn’t fall short today — your body was actively asking for rest.`
      : `Trying to get through a whole day while your body hurts or feels unwell takes twice the strength. You didn’t fall short today—you were dealing with physical discomfort.`;
  } else if (themes.has('anger')) {
    whatStoodOut = `It sounds like you’re genuinely frustrated or fed up right now—and honestly, you don’t have to pretend to feel calm before you’re ready. Feeling angry often just means a boundary or care of yours got stepped on.`;
  } else if (themes.has('numbStuck')) {
    whatStoodOut = `${namePrefix}feeling numb, foggy, or unsure where to go next is exhausting in its own quiet way. Not knowing the next move doesn’t mean nothing is happening beneath the surface.`;
  } else if (themes.has('loneliness')) {
    whatStoodOut = `Feeling lonely or unseen—even when there are people around—is a quiet ache that's hard to explain out loud. Writing it down here means you didn't have to hold it completely alone.`;
  } else if (themes.has('selfCriticism')) {
    whatStoodOut = `${namePrefix}your inner critic got loud today. Even on days that didn't look like the plan in your head, being honest enough to pause and write about it is still self-respect.`;
  } else if (themes.has('overwhelm')) {
    whatStoodOut = `Your mind has been juggling too many tabs at once${
      echo ? ` (${echo})` : ''
    }. Overthinking and pressure drain real energy even if the day looked ordinary from outside.`;
  } else if (themes.has('exhaustion') || (isHeavyMood && lowSleep)) {
    whatStoodOut = `Running on low battery (${
      typeof sleepHours === 'number' ? `${sleepHours}h sleep, ` : ''
    }energy ${energy}/10) makes even tiny decisions feel steep. Carrying yourself through today on short rest already took real grit.`;
  } else if (themes.has('sadness') || isHeavyMood) {
    whatStoodOut = `${namePrefix}today felt heavy${echo ? ` around ${echo}` : ''}${
      habitsCompleted > 0
        ? `, and you still gently tended to ${habitsCompleted} ${habitsCompleted === 1 ? 'thing' : 'things'} for yourself`
        : ''
    }. You didn't have to sparkle today for today to be valid.`;
  } else if (themes.has('joy') || isBrightMood) {
    whatStoodOut = `${hasWriting && echo ? `Reading ${echo} carries real warmth — ` : ''}${mood.toLowerCase()} mood, ${energy}/10 energy${
      filledGratitude > 0 ? `, and ${filledGratitude} bright moments noticed` : ''
    }. Let yourself actually feel how good this pocket of peace is.`;
  } else if (hasWriting) {
    whatStoodOut = `You paused to notice ${echo || 'what was on your mind'}${
      totalHabits > 0 ? ` while tending to ${habitsCompleted} of ${totalHabits} daily habits` : ''
    }. Putting words to an ordinary day keeps you grounded in your own life.`;
  } else {
    whatStoodOut = `You checked in with a "${mood}" mood and ${energy}/10 energy${
      filledGratitude > 0 ? `, noting ${filledGratitude} small good things` : ''
    }. Whenever words feel hard, even one honest check-in keeps you connected to yourself.`;
  }

  // 2. What they most want to hear / gentle reframe without blame
  let whatCouldHaveHelped = '';
  if (supportIntent === 'listen') {
    if (themes.has('conflict') || themes.has('loneliness') || themes.has('sadness') || isHeavyMood) {
      whatCouldHaveHelped =
        'You don’t need a solution tonight, and nobody needs you to hurry up and feel better. You’re allowed to just be sad, tired, or hurt for a little while and let someone sit beside you in it.';
    } else if (themes.has('selfCriticism') || themes.has('setback') || themes.has('comparison')) {
      whatCouldHaveHelped =
        'Hear this clearly: one rough day, missed goal, or setback does not undo who you are. You are still worthy of gentleness right now, exactly as today ended.';
    } else {
      whatCouldHaveHelped =
        'Nothing is broken here. You showed up, you felt what was real, and that is genuinely enough for one human day.';
    }
  } else if (themes.has('conflict')) {
    whatCouldHaveHelped =
      'You didn’t have to solve the whole misunderstanding in one conversation—or hide what hurt just to keep things smooth. Giving both sides space to cool down can protect your voice.';
  } else if (themes.has('setback')) {
    whatCouldHaveHelped =
      'Separating "how this result went" from "who I am" would take half the sting away. Today’s outcome gives information, never a verdict on your future.';
  } else if (themes.has('comparison')) {
    whatCouldHaveHelped =
      'Comparing your behind-the-scenes to someone else’s finished chapter is an unfair fight. Shrinking your lens back to what helped YOU grow by 1% this month is much kinder.';
  } else if (themes.has('bodyUnwell')) {
    whatCouldHaveHelped =
      'Today wasn’t meant for full output. Giving yourself permission earlier to cancel one non-essential expectation and drink something warm was the wisest call.';
  } else if (themes.has('anger')) {
    whatCouldHaveHelped =
      'Instead of swallowing the irritation until it boils over, naming out loud (even just here on paper) what actually crossed your boundary helps release the steam.';
  } else if (themes.has('numbStuck')) {
    whatCouldHaveHelped =
      'When clarity feels gone, forcing a giant five-year plan only adds pressure. Choosing one tiny sensory comfort—warm shower, sunlight, music—helps thaw the freeze first.';
  } else if (themes.has('loneliness')) {
    whatCouldHaveHelped =
      'Loneliness whispers that nobody wants to hear from you, even when that isn’t true. A tiny low-pressure connection—or even stepping outside where life is moving—often softens the quiet.';
  } else if (themes.has('selfCriticism')) {
    whatCouldHaveHelped =
      'If a close friend had your exact day, you’d never speak to them the way you spoke to yourself. Lowering today’s bar to one 5-minute win would have given you air.';
  } else if (themes.has('overwhelm')) {
    whatCouldHaveHelped =
      'When everything feels urgent, picking just ONE anchor and putting the remaining list out of sight for 30 minutes stops the spinning.';
  } else if (lowSleep || themes.has('exhaustion')) {
    whatCouldHaveHelped =
      'Low sleep narrows emotional bandwidth. Moving one demanding task to tomorrow instead of pushing through on fumes isn’t quitting—it’s protecting tomorrow.';
  } else if (lowWater && lowEnergy) {
    whatCouldHaveHelped = `Your hydration stayed light (${waterGlasses}/${targetWater} glasses). Sometimes an afternoon dip lifts noticeably after a tall glass of cool water and 5 minutes off screens.`;
  } else if (isBrightMood || themes.has('joy')) {
    whatCouldHaveHelped =
      'Notice what quietly protected today—was it sleep, a good conversation, pacing, or stepping outside? Keeping note of that helps you find your way back on busier weeks.';
  } else {
    whatCouldHaveHelped =
      'Maybe today simply needed a softer pace between tasks—ten quiet minutes without checking anything before moving to the next thing.';
  }

  // 3. One tiny, realistic next step (kept ultra-light in 'listen' mode)
  let gentleNextStep = '';
  if (supportIntent === 'listen') {
    gentleNextStep =
      'Nothing heavy required from you now: take one slow exhale, drop your jaw and shoulders, and close the day gently.';
  } else if (themes.has('conflict')) {
    gentleNextStep =
      'Tonight: step back from replaying the argument in your head. If you want to talk to them tomorrow, wait until your heart rate feels steady first.';
  } else if (themes.has('setback')) {
    gentleNextStep =
      'Give yourself tonight strictly for comfort—no dissecting mistakes in the dark. Tomorrow, look at just one thing you’d adjust with fresh eyes.';
  } else if (themes.has('bodyUnwell')) {
    gentleNextStep =
      'Warm fluids, loose clothes, earlier pillows. Let tomorrow’s schedule stay half as crowded while your body recovers.';
  } else if (themes.has('anger')) {
    gentleNextStep =
      'Move the tension physically for 3 minutes—walk around the room, shake out your hands, or wash your face—before replying to anything.';
  } else if (themes.has('numbStuck')) {
    gentleNextStep =
      'Don’t try to figure out the whole month tonight. Pick just ONE tiny physical care step before sleep—water, shower, or five pages of something calm.';
  } else if (themes.has('loneliness')) {
    gentleNextStep =
      'If there is one safe person in your contacts, send a simple two-word hello or meme tomorrow—zero heavy explaining required.';
  } else if (lowSleep || themes.has('exhaustion') || isHeavyMood) {
    gentleNextStep =
      'Dim the lights a little earlier tonight, set your phone slightly out of reach, and let tomorrow start with only one gentle priority.';
  } else if (themes.has('overwhelm') || themes.has('selfCriticism') || supportIntent === 'step') {
    gentleNextStep =
      'Before tomorrow begins, pick just 1 small win under 15 minutes for Priority #1—letting that single step rebuild momentum.';
  } else {
    gentleNextStep =
      'Leave the day right here on paper. Tomorrow morning, take three slow breaths before opening notifications.';
  }

  const isWorkAccount = accountType === 'work';
  const mentionsWork = /\b(work|office|boss|manager|meeting|deadline|client|laptop|email|emails|salary|shift|wfh|overtime|colleague|coworker|job|career)\b/i.test(
    combinedText
  );
  const seemsDistantOrTroubled =
    themes.has('conflict') ||
    themes.has('loneliness') ||
    themes.has('sadness') ||
    themes.has('numbStuck') ||
    /\b(distant|troubled|disconnected|drifting|ignored|nobody talks|hard to talk)\b/i.test(
      combinedText
    );

  // Add gentle work-life separation reminder when work spills into personal feelings
  if (supportIntent !== 'listen' && (isWorkAccount || mentionsWork)) {
    if (seemsDistantOrTroubled || themes.has('overwhelm') || themes.has('exhaustion')) {
      whatCouldHaveHelped = `${whatCouldHaveHelped} Also, a gentle reminder: keep your professional and personal life apart tonight — your job shouldn’t take the warmth meant for you and the people you love.`;
    } else if (mentionsWork) {
      gentleNextStep = `${gentleNextStep} When work wraps up, truly close the door on it — keep work hours and personal peace in two separate rooms.`;
    }
  }

  // Always cheer them up with a warm everyday smile line!
  const dailySmiles = [
    `${namePrefix}here is a quiet smile for you today — you’ve survived 100% of your hardest days so far, and better mornings are already on their way.`,
    `Quick reminder to un-clench your jaw, lift your shoulders down, and borrow a tiny smile — you genuinely deserve light days too.`,
    `Even cloudy days carry hidden sunlight above them. Take one soft breath and smile gently at yourself — you’re doing better than your worried mind thinks.`,
    `Sending you a warm smile across the screen today. You matter far more than any task list, meeting, or bad afternoon.`,
  ];
  const cheerSeed = (combinedText.length + (firstName.length || 3) + new Date().getDate()) % dailySmiles.length;
  const cheerNote =
    seemsDistantOrTroubled || isHeavyMood
      ? `${namePrefix}please don’t carry today alone or stop believing in bright days. Even when people feel distant or life feels tangled, you are deeply worth loving and smiling with — take a tiny smile into tomorrow.`
      : dailySmiles[cheerSeed];

  return {
    toneLabel,
    whatStoodOut,
    whatCouldHaveHelped,
    gentleNextStep,
    cheerNote,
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
  if (themes.has('conflict') || themes.has('loneliness') || themes.has('sadness')) {
    return {
      name: 'Rosehip & Window Light',
      latin: 'Rosa canina',
      cue: 'Sit somewhere quiet with warm water or tea, wrap both hands around the cup, and let your feelings have room without apologizing for them.',
      accent: '#E58D9D',
    };
  }
  if (themes.has('selfCriticism') || themes.has('comparison') || themes.has('setback')) {
    return {
      name: 'Lavender Mercy',
      latin: 'Lavandula angustifolia',
      cue: 'Rest one palm gently over your heart for ten seconds and let "I am still learning, and I am enough today" be true.',
      accent: '#9B8CE0',
    };
  }
  if (lowSleep || themes.has('exhaustion') || themes.has('bodyUnwell')) {
    return {
      name: 'Chamomile & Early Dusk',
      latin: 'Matricaria chamomilla',
      cue: 'Sip warm water or caffeine-free chamomile, drop your shoulders 2 cm, and let tonight be pure recovery.',
      accent: '#E8B86D',
    };
  }
  if (themes.has('overwhelm') || themes.has('anger') || themes.has('numbStuck')) {
    return {
      name: 'Peppermint Clear-Air',
      latin: 'Mentha piperita',
      cue: 'Splash cool water on your wrists, inhale for 4 seconds, exhale for 6, and give your racing thoughts permission to pause until morning.',
      accent: '#6CC4A1',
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
