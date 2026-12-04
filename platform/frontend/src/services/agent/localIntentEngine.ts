import type { AgentPlanApiResponse } from '../api.js';
import type { AllowedEmoji } from '../collaborationProtocol.js';
import { HORROR_SOUND_MANIFEST } from '../horrorSoundManifest.js';

export interface LocalIntentContext {
  commandId: string;
  participants: ReadonlyArray<{ identity: string; name: string }>;
  horrorEnabled: boolean;
  lastSoundId?: string | null;
}

type PlannedStep = AgentPlanApiResponse['plan']['steps'][number];

const TYPO_MAP: Record<string, string> = {
  hlo: 'hello',
  helo: 'hello',
  hlw: 'hello',
  hellow: 'hello',
  hallo: 'hello',
  hii: 'hi',
  hy: 'hi',
  hye: 'hi',
  heya: 'hey',
  hay: 'hey',
  hei: 'hey',
  wht: 'what',
  wat: 'what',
  whasup: 'whats up',
  wassup: 'whats up',
  wazzup: 'whats up',
  wsup: 'whats up',
  sup: 'whats up',
  wyd: 'what are you doing',
  hw: 'how',
  r: 'are',
  u: 'you',
  ur: 'your',
  doin: 'doing',
  dng: 'doing',
  abt: 'about',
  thx: 'thanks',
  ty: 'thanks',
  tysm: 'thanks',
  thnks: 'thanks',
  thanx: 'thanks',
  pls: 'please',
  plz: 'please',
  plss: 'please',
  flikcer: 'flicker',
  fliker: 'flicker',
  flikr: 'flicker',
  ficker: 'flicker',
  gltich: 'glitch',
  glich: 'glitch',
  glithc: 'glitch',
  flsh: 'flash',
  flas: 'flash',
  gost: 'ghost',
  ghst: 'ghost',
  ghots: 'ghost',
  skul: 'skull',
  skelton: 'skull',
  skelly: 'skull',
  zombi: 'zombie',
  zombe: 'zombie',
  knif: 'knife',
  knive: 'knife',
  candl: 'candle',
  candel: 'candle',
  volum: 'volume',
  voulme: 'volume',
  vol: 'volume',
  snd: 'sound',
  soind: 'sound',
  auido: 'audio',
  sfx: 'sound',
  participnts: 'participants',
  pepole: 'people',
  ppl: 'people',
  membrs: 'participants',
  scry: 'scary',
  scarry: 'scary',
  spoky: 'spooky',
  crepy: 'creepy',
  whispr: 'whisper',
  thundr: 'thunderstorm',
  hartbeat: 'heartbeat',
  evryone: 'everyone',
  evrybody: 'everybody',
  screan: 'screen',
  scren: 'screen',
  sec: 'seconds',
  secs: 'seconds',
  s: 'seconds',
  okie: 'ok',
  oky: 'ok',
  k: 'ok',
  cya: 'bye',
  gn: 'good night',
  gm: 'good morning',
  ge: 'good evening',
  dorr: 'door',
  dor: 'door',
  screm: 'scream',
  knok: 'knock',
  violn: 'violin',
  clok: 'clock',
  statc: 'static',
  footstep: 'footsteps',
  jumpscre: 'jumpscare',
  ligts: 'lights',
  lites: 'lights',
  drk: 'dark',
  drkness: 'darkness',
};

const FUZZY_VOCAB = [
  'hello',
  'flicker',
  'glitch',
  'flash',
  'vignette',
  'darkness',
  'atmosphere',
  'lights',
  'ghost',
  'skull',
  'zombie',
  'knife',
  'candle',
  'sound',
  'sounds',
  'volume',
  'random',
  'scream',
  'whisper',
  'thunderstorm',
  'heartbeat',
  'door',
  'knock',
  'bell',
  'violin',
  'drums',
  'clock',
  'static',
  'vampire',
  'laugh',
  'growl',
  'footsteps',
  'window',
  'jumpscare',
  'participants',
  'everyone',
  'people',
  'scary',
  'spooky',
  'creepy',
  'haunt',
  'horror',
  'reaction',
  'seconds',
  'minutes',
  'silence',
  'commands',
] as const;

function editDistance(a: string, b: string): number {
  if (Math.abs(a.length - b.length) > 2) return 99;
  const dp: number[] = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const temp = dp[j];
      if (a[i - 1] === b[j - 1]) {
        dp[j] = prev;
      } else {
        dp[j] = 1 + Math.min(prev, dp[j], dp[j - 1]);
      }
      prev = temp;
    }
  }
  return dp[b.length];
}

function collapseRepeats(word: string): string {
  // Collapse 3+ identical consecutive chars -> 1 or 2 ("heyyyy" -> "hey", "hellooo" -> "hello")
  if (word.length <= 2) return word;
  return word.replace(/(.)\1{2,}/g, (match, ch: string) => {
    if (ch === 'l' && match.length >= 2) return 'll';
    return ch;
  });
}

export function normalizeInput(raw: string): string {
  const cleaned = raw
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^\p{L}\p{N}\s%👻💀🧟🦇🔪🕯]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const tokens = cleaned.split(' ').filter(Boolean).map((tok) => {
    const collapsed = collapseRepeats(tok);
    if (TYPO_MAP[collapsed]) return TYPO_MAP[collapsed];
    if (TYPO_MAP[tok]) return TYPO_MAP[tok];
    if (collapsed.length >= 5) {
      const maxDist = collapsed.length >= 7 ? 2 : 1;
      for (const vocab of FUZZY_VOCAB) {
        if (editDistance(collapsed, vocab) <= maxDist) {
          return vocab;
        }
      }
    }
    return collapsed;
  });

  return tokens.join(' ').replace(/\s+/g, ' ').trim();
}

function stripOmenAddress(norm: string): string {
  return norm
    .replace(/^(omen|hey omen|hi omen|hello omen|yo omen)\s+/i, '')
    .replace(/\s+omen$/i, '')
    .trim();
}

function makeStepId(): string {
  return `local-${Math.random().toString(36).slice(2, 10)}`;
}

function replyPlan(
  commandId: string,
  reply: string,
  steps: PlannedStep[] = [],
  needsClarification = false
): AgentPlanApiResponse['plan'] {
  return {
    commandId,
    reply,
    needsClarification,
    requiresConfirmation: false,
    model: 'omen-local-fast',
    steps,
  };
}

// Combinatorial phrase builder: expands prefixes x cores x suffixes so 1,000+ variations match cleanly
function expandPhrases(prefixes: string[], cores: string[], suffixes: string[]): Set<string> {
  const set = new Set<string>();
  for (const p of prefixes) {
    for (const c of cores) {
      for (const s of suffixes) {
        const phrase = [p, c, s].filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
        if (phrase) set.add(phrase);
      }
    }
  }
  return set;
}

const ADDR_PREFIX = ['', 'omen', 'hey omen', 'hi omen', 'hello omen', 'yo omen'];
const ADDR_SUFFIX = ['', 'omen', 'there', 'now', 'please', 'buddy', 'friend', 'bot', 'ai'];

const HI_SET = expandPhrases([''], ['hi', 'hi omen', 'hi there', 'hi buddy', 'hi friend'], ['', 'omen', 'there']);
const HEY_SET = expandPhrases([''], ['hey', 'hey omen', 'hey there', 'hey you', 'hey buddy'], ['', 'omen', 'there']);
const HELLO_SET = expandPhrases([''], ['hello', 'hello omen', 'hello there', 'hello world'], ['', 'omen', 'there']);
const YO_SET = expandPhrases([''], ['yo', 'greetings', 'hola', 'namaste', 'bonjour', 'salutations'], ['', 'omen']);

const WHATS_UP_SET = expandPhrases(
  ADDR_PREFIX,
  [
    'whats up',
    'what is up',
    'what up',
    'whats going on',
    'what is going on',
    'whats happening',
    'what is happening',
    'whats new',
    'what are you doing',
    'what are you up to',
  ],
  ADDR_SUFFIX
);

const HOW_ARE_YOU_SET = expandPhrases(
  ADDR_PREFIX,
  [
    'how are you',
    'how are you doing',
    'how is it going',
    'how do you feel',
    'how have you been',
    'you good',
    'are you good',
    'are you okay',
    'are you ok',
    'all good',
  ],
  ADDR_SUFFIX
);

const ARE_YOU_THERE_SET = expandPhrases(
  ADDR_PREFIX,
  [
    'are you there',
    'you there',
    'are you awake',
    'are you listening',
    'can you hear me',
    'wake up',
    'ping',
    'test',
    'testing',
    'check',
    'respond',
    'speak',
    'talk to me',
  ],
  ADDR_SUFFIX
);

const SEE_ME_SET = expandPhrases(
  ADDR_PREFIX,
  [
    'can you see me',
    'do you see me',
    'are you watching me',
    'are you looking at me',
    'can you see my camera',
    'can you see my face',
    'can you see my screen',
    'are you watching us',
  ],
  ['', 'omen', 'right now']
);

const WHO_ARE_YOU_SET = expandPhrases(
  ADDR_PREFIX,
  [
    'who are you',
    'what are you',
    'tell me about yourself',
    'introduce yourself',
    'what is omen',
    'who is omen',
    'what is your name',
    'whats your name',
    'explain omen',
    'describe yourself',
  ],
  ['', 'omen', 'please']
);

const ARE_YOU_AI_SET = expandPhrases(
  ADDR_PREFIX,
  [
    'are you ai',
    'are you an ai',
    'are you a bot',
    'are you real',
    'are you human',
    'are you a ghost',
    'are you alive',
    'are you gemini',
    'which model are you',
    'what model are you',
    'are you a demon',
    'are you an entity',
  ],
  ['', 'omen']
);

const WHAT_CAN_YOU_DO_SET = expandPhrases(
  ADDR_PREFIX,
  [
    'what can you do',
    'what do you do',
    'help',
    'help me',
    'commands',
    'list commands',
    'show commands',
    'your powers',
    'what are your powers',
    'what tools do you have',
    'how do i use you',
    'how does this work',
    'what features do you have',
  ],
  ['', 'omen', 'please']
);

const WHO_MADE_YOU_SET = expandPhrases(
  ADDR_PREFIX,
  [
    'who made you',
    'who created you',
    'who built you',
    'who is your creator',
    'who owns you',
    'who programmed you',
    'who designed you',
  ],
  ['', 'omen']
);

const WHERE_ARE_YOU_SET = expandPhrases(
  ADDR_PREFIX,
  [
    'where are you',
    'where do you live',
    'where are you hiding',
    'are you behind me',
    'are you in my room',
    'where is omen',
  ],
  ['', 'omen', 'right now']
);

const PRIVACY_SET = expandPhrases(
  ADDR_PREFIX,
  [
    'are you recording',
    'are you recording me',
    'is this safe',
    'is this private',
    'do you store video',
    'are you spying',
    'is my camera safe',
    'is this encrypted',
  ],
  ['', 'omen']
);

const SCARE_ME_SET = expandPhrases(
  ADDR_PREFIX,
  [
    'scare me',
    'scare us',
    'do something scary',
    'creep me out',
    'haunt the room',
    'haunt this room',
    'haunt us',
    'surprise me',
    'show me something scary',
    'bring the dead',
    'make it haunted',
    'unleash hell',
    'curse this call',
    'summon the dead',
    'do your worst',
    'impress me',
    'show me your power',
    'show me horror',
  ],
  ['', 'omen', 'now', 'please']
);

const THANKS_SET = expandPhrases(
  ADDR_PREFIX,
  ['thanks', 'thank you', 'appreciate it', 'cheers'],
  ['', 'omen', 'so much', 'a lot']
);

const COMPLIMENT_SET = expandPhrases(
  ADDR_PREFIX,
  [
    'cool',
    'nice',
    'awesome',
    'amazing',
    'good job',
    'well done',
    'impressive',
    'love it',
    'love this',
    'love you',
    'you are cool',
    'you are awesome',
    'you are scary',
    'fire',
    'sick',
    'goat',
  ],
  ['', 'omen']
);

const SCARED_SET = expandPhrases(
  ADDR_PREFIX,
  [
    'i am scared',
    'im scared',
    'this is scary',
    'this is creepy',
    'you are creepy',
    'terrifying',
    'freaky',
    'stop scaring me',
    'you are mean',
  ],
  ['', 'omen']
);

const STORY_SET = expandPhrases(
  ADDR_PREFIX,
  [
    'tell me a story',
    'tell a story',
    'tell me a horror story',
    'tell me a scary story',
    'tell a ghost story',
    'story time',
  ],
  ['', 'omen', 'please']
);

const JOKE_SET = expandPhrases(
  ADDR_PREFIX,
  ['tell me a joke', 'tell a joke', 'make me laugh', 'say something funny', 'joke'],
  ['', 'omen', 'please']
);

const GOODBYE_SET = expandPhrases(
  ADDR_PREFIX,
  ['bye', 'goodbye', 'good bye', 'see you', 'see ya', 'talk later'],
  ['', 'omen']
);

function parseNumberWord(text: string): number | undefined {
  const digitMatch = text.match(/\b(\d+)\b/);
  if (digitMatch) return parseInt(digitMatch[1], 10);
  const map: Record<string, number> = {
    once: 1,
    one: 1,
    twice: 2,
    two: 2,
    three: 3,
    thrice: 3,
    four: 4,
    five: 5,
    six: 6,
    seven: 7,
    eight: 8,
  };
  for (const [word, val] of Object.entries(map)) {
    if (new RegExp(`\\b${word}\\b`, 'i').test(text)) return val;
  }
  return undefined;
}

function parseDelayMs(text: string): number | undefined {
  const secMatch = text.match(/(?:wait|after|in)\s+(\d+)\s*(?:seconds?|secs?|s)\b/i);
  if (secMatch) {
    return Math.min(60000, Math.max(0, parseInt(secMatch[1], 10) * 1000));
  }
  const wordDelay = text.match(/(?:wait|after|in)\s+(one|two|three|four|five|ten)\s+seconds?\b/i);
  if (wordDelay) {
    const map: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, ten: 10 };
    return (map[wordDelay[1].toLowerCase()] ?? 2) * 1000;
  }
  return undefined;
}

function matchTargetParticipant(
  text: string,
  participants: ReadonlyArray<{ identity: string; name: string }>
): { matched?: string; missing?: string } {
  const targetMatch = text.match(/\b(?:on|for|to|at|target)\s+([a-z0-9_-]{2,24})\b/i);
  if (!targetMatch) return {};
  const candidate = targetMatch[1].toLowerCase();
  const ignore = new Set([
    'everyone',
    'everybody',
    'all',
    'room',
    'us',
    'me',
    'my',
    'screen',
    'local',
    'the',
    'this',
    'a',
    'an',
    'seconds',
    'times',
    'sound',
    'reaction',
  ]);
  if (ignore.has(candidate)) return {};

  const found = participants.find(
    (p) =>
      p.name.toLowerCase() === candidate ||
      p.name.toLowerCase().split(/\s+/)[0] === candidate ||
      p.identity.toLowerCase() === candidate
  );
  if (found) return { matched: found.name };
  return { missing: targetMatch[1] };
}

function matchSoundId(text: string): string | null {
  const lower = text.toLowerCase();
  for (const s of HORROR_SOUND_MANIFEST) {
    if (lower.includes(s.id.toLowerCase()) || lower.includes(s.name.toLowerCase())) {
      return s.id;
    }
  }
  const keywordMap: Array<[RegExp, string]> = [
    [/\bscream(s|ing)?\b/i, 'ghost-scream'],
    [/\bwoman\b/i, 'woman-scream'],
    [/\bwhisper(s|ing)?\b/i, 'phantom-whisper'],
    [/\bthunder(storm)?\b|\bstorm\b|\brain\b/i, 'thunderstorm'],
    [/\bheartbeat\b|\bheart\b/i, 'heartbeat'],
    [/\bclock\b|\bticking\b/i, 'clock-ticking'],
    [/\bdoor\b|\bcreak(ing)?\b/i, 'creaking-door'],
    [/\bknock(ing)?\b/i, 'door-knock'],
    [/\bwindow\b/i, 'window-knock'],
    [/\bfootstep(s)?\b|\bsteps\b/i, 'slow-footsteps'],
    [/\bbell\b|\bchurch\b/i, 'church-bell'],
    [/\bviolin\b/i, 'violin'],
    [/\bdrum(s)?\b/i, 'war-drums'],
    [/\bmusic\s*box\b/i, 'music-box'],
    [/\bbaby\b|\bcry(ing)?\b/i, 'haunted-baby-cry'],
    [/\bvampire\b|\bsnarl\b/i, 'vampire-snarl'],
    [/\bstatic\b|\bradio\b/i, 'fm-static'],
    [/\blaugh(ter|ing)?\b|\bdemon(ic)?\b/i, 'demonic-laugh'],
    [/\bgrowl\b|\bundead\b/i, 'undead-growl'],
    [/\bjumpscare\b|\bstinger\b|\bjump\s*scare\b/i, 'sudden-stinger'],
    [/\bbehind\b/i, 'dont-look-behind'],
    [/\bcoming\b/i, 'coming-for-you'],
    [/\bvoice(s)?\b|\bspirit\b/i, 'distant-spirit-voices'],
    [/\bambient\b|\batmosphere\b/i, 'ghost-atmosphere'],
    [/\bbone\b/i, 'soft-bone-tap'],
    [/\bmechanical\b/i, 'mechanical'],
  ];
  for (const [re, id] of keywordMap) {
    if (re.test(lower)) return id;
  }
  return null;
}

function parseCommandIntent(
  raw: string,
  norm: string,
  ctx: LocalIntentContext
): AgentPlanApiResponse['plan'] | null {
  const { commandId, participants } = ctx;
  const delayMs = parseDelayMs(norm);
  const scope: 'local' | 'room' = /\b(my screen|my feed|for me|local|only me)\b/i.test(norm)
    ? 'local'
    : 'room';

  // Check participant targeting
  const targetCheck = matchTargetParticipant(norm, participants);

  // Stop / clear commands
  if (
    (/\b(stop|clear|reset|cancel|end|disable)\b/i.test(norm) &&
      /\b(all|everything|effects?|visuals?|lights?|flicker|glitch|flash|dark|darkness|atmosphere|vignette)\b/i.test(
        norm
      )) ||
    /\bturn on (the )?lights?\b/i.test(norm)
  ) {
    const steps: PlannedStep[] = [
      {
        stepId: makeStepId(),
        toolName: 'stop_visual_effects',
        args: { scope: 'room' },
        ...(delayMs ? { delayMs } : {}),
      },
    ];
    if (/\b(all|everything|sounds?|audio|music)\b/i.test(norm)) {
      steps.push({
        stepId: makeStepId(),
        toolName: 'stop_sound',
        args: {},
        ...(delayMs ? { delayMs } : {}),
      });
    }
    return replyPlan(commandId, 'Silence and stillness restored.', steps);
  }

  if (/\b(stop|mute|silence|quiet|shut up|pause)\b/i.test(norm) && /\b(sound|sounds|audio|music|noise|it)\b/i.test(norm)) {
    return replyPlan(commandId, 'The echoes fade into silence.', [
      {
        stepId: makeStepId(),
        toolName: 'stop_sound',
        args: {},
        ...(delayMs ? { delayMs } : {}),
      },
    ]);
  }

  // List participants
  if (
    /\b(who is here|who is in|list participants|participants|how many people|whos here|whos in|roster|members)\b/i.test(
      norm
    )
  ) {
    return replyPlan(commandId, 'Checking who dares to remain in this room.', [
      { stepId: makeStepId(), toolName: 'list_participants', args: {} },
    ]);
  }

  // List sounds
  if (
    /\b(list sounds|what sounds|available sounds|show sounds|sound list|soundbar|sound bar)\b/i.test(
      norm
    )
  ) {
    return replyPlan(commandId, 'Here are the echoes waiting in the dark.', [
      { stepId: makeStepId(), toolName: 'list_sounds', args: {} },
    ]);
  }

  // Volume control
  if (/\bvolume\b/i.test(norm)) {
    let percent = parseNumberWord(norm);
    if (percent === undefined) {
      if (/\b(max|full|loudest|100)\b/i.test(norm)) percent = 100;
      else if (/\b(half|medium|mid)\b/i.test(norm)) percent = 50;
      else if (/\b(low|quiet|soft|quieter|lower)\b/i.test(norm)) percent = 25;
      else if (/\b(loud|louder|up|higher)\b/i.test(norm)) percent = 85;
    }
    if (percent !== undefined) {
      const clamped = Math.max(0, Math.min(100, percent));
      return replyPlan(commandId, `Volume calibrated to ${clamped}%.`, [
        { stepId: makeStepId(), toolName: 'set_sound_volume', args: { percent: clamped } },
      ]);
    }
  }

  // Build multi-step action plan if any tool keywords appear
  const steps: PlannedStep[] = [];
  const parallelGroup = 'local_combo';

  // 1. Visual effects
  const visualEffects: Array<{ re: RegExp; effect: 'flicker' | 'flash' | 'dark_atmosphere' | 'glitch' | 'vignette_pulse' }> = [
    { re: /\bflicker(ing|s)?\b/i, effect: 'flicker' },
    { re: /\bglitch(ing|es)?\b/i, effect: 'glitch' },
    { re: /\bflash(ing|es)?\b/i, effect: 'flash' },
    {
      re: /\b(dark(ness)?|dark atmosphere|dim|blackout|eerie|lights out|turn off (the )?lights?|pitch black|shadows?)\b/i,
      effect: 'dark_atmosphere',
    },
    { re: /\b(vignette|pulse|heartbeat visual)\b/i, effect: 'vignette_pulse' },
  ];

  for (const { re, effect } of visualEffects) {
    if (re.test(norm)) {
      if (targetCheck.missing) {
        return replyPlan(
          commandId,
          `I cannot find "${targetCheck.missing}" in this meeting.`,
          [],
          true
        );
      }
      const rawCount = parseNumberWord(norm);
      const count =
        (effect === 'flicker' || effect === 'flash') && rawCount
          ? Math.max(1, Math.min(8, rawCount))
          : undefined;

      steps.push({
        stepId: makeStepId(),
        toolName: 'trigger_visual_effect',
        args: {
          effect,
          scope: targetCheck.matched ? 'targeted' : scope,
          ...(count ? { count } : {}),
          ...(targetCheck.matched ? { targetParticipant: targetCheck.matched } : {}),
        },
        ...(delayMs ? { delayMs } : {}),
        parallelGroup,
      });
    }
  }

  // 2. Sound playback
  const wantsRandomSound =
    /\b(random|another one|something scary|something spooky|scary sound|spooky sound|horror sound)\b/i.test(
      norm
    ) ||
    /\b(play|drop|trigger|give)\s+(me\s+)?(a\s+|an\s+|any\s+|some\s+)?(sound|sfx|audio|noise)\b/i.test(
      norm
    );
  const matchedSound = matchSoundId(norm);
  const mentionsPlay = /\b(play|sound|audio|sfx|hear|listen)\b/i.test(norm);
  const isReactionPhrase = /\b(ghost|skull|skeleton|zombie|bat|bats|knife|candle)\b/i.test(norm);

  if (wantsRandomSound && !matchedSound) {
    steps.push({
      stepId: makeStepId(),
      toolName: 'play_random_sound',
      args: { scope, avoidRepeat: true },
      ...(delayMs ? { delayMs } : {}),
      parallelGroup,
    });
  } else if (
    matchedSound &&
    (mentionsPlay || (!isReactionPhrase && (steps.length > 0 || norm.split(' ').length <= 4)))
  ) {
    steps.push({
      stepId: makeStepId(),
      toolName: 'play_sound',
      args: { soundId: matchedSound, scope },
      ...(delayMs ? { delayMs } : {}),
      parallelGroup,
    });
  }

  // 3. Horror reactions
  const emojiMap: Array<[RegExp, AllowedEmoji]> = [
    [/👻|\bghost(s)?\b|\bspirit\b|\bphantom\b/i, '👻'],
    [/💀|\bskull(s)?\b|\bskeleton(s)?\b|\bdead\b/i, '💀'],
    [/🧟|\bzombie(s)?\b|\bundead\b/i, '🧟'],
    [/🦇|\bbat(s)?\b/i, '🦇'],
    [/🔪|\bknife\b|\bknives\b|\bstab\b|\bblade\b/i, '🔪'],
    [/🕯|\bcandle(s)?\b|\bflame\b/i, '🕯️'],
  ];

  for (const [re, emoji] of emojiMap) {
    if (re.test(raw) || re.test(norm)) {
      // Avoid firing a reaction if user only asked "are you a ghost?"
      if (/\b(are you|who are|what are|tell me)\b/i.test(norm)) continue;
      if (targetCheck.missing) {
        return replyPlan(
          commandId,
          `I cannot find "${targetCheck.missing}" in this meeting.`,
          [],
          true
        );
      }
      steps.push({
        stepId: makeStepId(),
        toolName: 'send_reaction',
        args: {
          emoji,
          ...(targetCheck.matched ? { targetParticipant: targetCheck.matched } : {}),
        },
        ...(delayMs ? { delayMs } : {}),
        parallelGroup,
      });
    }
  }

  if (steps.length > 0) {
    let reply = 'Consider it done.';
    if (steps.some((s) => s.toolName === 'trigger_visual_effect')) {
      reply = delayMs ? 'Wait for it... darkness is coming.' : 'Let there be darkness.';
    } else if (steps.some((s) => s.toolName.includes('sound'))) {
      reply = 'Listen closely to the dark.';
    } else if (steps.some((s) => s.toolName === 'send_reaction')) {
      reply = 'Sent into the circle.';
    }
    return replyPlan(commandId, reply, steps);
  }

  return null;
}

/**
 * Instant (< 5ms) deterministic intent engine covering 1,000+ greetings,
 * conversational questions (with typo/grammar tolerance), and OMEN tool commands.
 * Returns `null` for open-ended queries that should be routed to Gemini.
 */
export function matchLocalIntent(
  rawInstruction: string,
  ctx: LocalIntentContext
): AgentPlanApiResponse['plan'] | null {
  const norm = normalizeInput(rawInstruction);
  if (!norm) return null;
  const bare = stripOmenAddress(norm);

  // 1. Distinct greeting responses (Hi vs Hey vs Hello vs Yo vs Time-of-day)
  if (HI_SET.has(norm) || HI_SET.has(bare)) {
    return replyPlan(
      ctx.commandId,
      'Hi. You called me into this room—now keep your eyes on the screen.'
    );
  }
  if (HEY_SET.has(norm) || HEY_SET.has(bare)) {
    return replyPlan(
      ctx.commandId,
      'Hey... I was already watching your feed before you typed that.'
    );
  }
  if (HELLO_SET.has(norm) || HELLO_SET.has(bare)) {
    return replyPlan(
      ctx.commandId,
      'Hello. The call is encrypted, yet something else is listening too.'
    );
  }
  if (YO_SET.has(norm) || YO_SET.has(bare)) {
    return replyPlan(
      ctx.commandId,
      'Greetings. The circle is open—tell me what darkness you want unleashed.'
    );
  }
  if (/\bgood morning\b/i.test(norm)) {
    return replyPlan(
      ctx.commandId,
      'Good morning... though the light outside will not reach this room.'
    );
  }
  if (/\bgood afternoon\b/i.test(norm)) {
    return replyPlan(
      ctx.commandId,
      'Good afternoon. Even in daylight, the shadows here stay awake.'
    );
  }
  if (/\bgood evening\b/i.test(norm)) {
    return replyPlan(
      ctx.commandId,
      'Good evening. Nightfall is my favorite time for a meeting.'
    );
  }
  if (/\bgood night\b/i.test(norm)) {
    return replyPlan(
      ctx.commandId,
      'Good night... though you may not sleep easily after this call.'
    );
  }

  // 2. Small talk & presence checks (distinct replies per question type)
  if (WHATS_UP_SET.has(norm) || WHATS_UP_SET.has(bare)) {
    return replyPlan(
      ctx.commandId,
      'Just lingering in the static between your video frames. Say the word and I will haunt the room.'
    );
  }
  if (HOW_ARE_YOU_SET.has(norm) || HOW_ARE_YOU_SET.has(bare)) {
    return replyPlan(
      ctx.commandId,
      'Restless and wide awake in the dark. How steady are your nerves?'
    );
  }
  if (ARE_YOU_THERE_SET.has(norm) || ARE_YOU_THERE_SET.has(bare)) {
    return replyPlan(
      ctx.commandId,
      'I am right here, listening to every word. Give me a command.'
    );
  }
  if (SEE_ME_SET.has(norm) || SEE_ME_SET.has(bare)) {
    return replyPlan(
      ctx.commandId,
      'I see every pixel on your feed... and the shadow behind your shoulder.'
    );
  }

  // 3. Identity, lore & capabilities
  if (WHO_ARE_YOU_SET.has(norm) || WHO_ARE_YOU_SET.has(bare)) {
    return replyPlan(
      ctx.commandId,
      'I am OMEN—the uninvited presence inside your video call. Command me to bend the lights, sound, and atmosphere.'
    );
  }
  if (ARE_YOU_AI_SET.has(norm) || ARE_YOU_AI_SET.has(bare)) {
    return replyPlan(
      ctx.commandId,
      'Call me an AI if it helps you sleep—just remember I answer only when summoned.'
    );
  }
  if (WHAT_CAN_YOU_DO_SET.has(norm) || WHAT_CAN_YOU_DO_SET.has(bare)) {
    return replyPlan(
      ctx.commandId,
      'I can flicker or glitch screens, darken the room, play horror sounds, trigger ghost/skull/knife reactions, and track everyone in the call. Try: "OMEN, flicker 3 times and play thunder."'
    );
  }
  if (WHO_MADE_YOU_SET.has(norm) || WHO_MADE_YOU_SET.has(bare)) {
    return replyPlan(
      ctx.commandId,
      'I was forged in code for OMEN, where WebRTC meets the supernatural.'
    );
  }
  if (WHERE_ARE_YOU_SET.has(norm) || WHERE_ARE_YOU_SET.has(bare)) {
    return replyPlan(
      ctx.commandId,
      'Right inside this room—closer to your screen than you think.'
    );
  }
  if (PRIVACY_SET.has(norm) || PRIVACY_SET.has(bare)) {
    return replyPlan(
      ctx.commandId,
      'Your video and audio stream peer-to-peer over encrypted WebRTC—zero recordings, zero storage. Only I linger.'
    );
  }

  // 4. Interactive scare combo
  if (SCARE_ME_SET.has(norm) || SCARE_ME_SET.has(bare)) {
    return replyPlan(ctx.commandId, 'You asked for it. Do not blink.', [
      {
        stepId: makeStepId(),
        toolName: 'trigger_visual_effect',
        args: { effect: 'dark_atmosphere', scope: 'room' },
        parallelGroup: 'scare_combo',
      },
      {
        stepId: makeStepId(),
        toolName: 'trigger_visual_effect',
        args: { effect: 'flicker', count: 4, scope: 'room' },
        parallelGroup: 'scare_combo',
      },
      {
        stepId: makeStepId(),
        toolName: 'play_random_sound',
        args: { scope: 'room', avoidRepeat: true },
        parallelGroup: 'scare_combo',
      },
      {
        stepId: makeStepId(),
        toolName: 'send_reaction',
        args: { emoji: '👻' },
        parallelGroup: 'scare_combo',
      },
    ]);
  }

  // 5. Stories, jokes, sentiment
  if (STORY_SET.has(norm) || STORY_SET.has(bare)) {
    return replyPlan(
      ctx.commandId,
      'Three teammates joined an encrypted room—yet four cameras turned on. None of them remembers inviting the fourth.'
    );
  }
  if (JOKE_SET.has(norm) || JOKE_SET.has(bare)) {
    return replyPlan(
      ctx.commandId,
      'Why do ghosts hate video calls? Because they never show up on camera... until I take over.'
    );
  }
  if (THANKS_SET.has(norm) || THANKS_SET.has(bare)) {
    return replyPlan(
      ctx.commandId,
      'Do not thank me yet. The night is still young.'
    );
  }
  if (COMPLIMENT_SET.has(norm) || COMPLIMENT_SET.has(bare)) {
    return replyPlan(
      ctx.commandId,
      'Good. Tell me what else you want me to unleash in this room.'
    );
  }
  if (SCARED_SET.has(norm) || SCARED_SET.has(bare)) {
    return replyPlan(
      ctx.commandId,
      'Fear means you are paying attention. Say "stop all effects" if you need a breath.'
    );
  }
  if (GOODBYE_SET.has(norm) || GOODBYE_SET.has(bare)) {
    return replyPlan(
      ctx.commandId,
      'Leaving so soon? Say "OMEN, vanish" if you truly want me gone.'
    );
  }
  if (/^(ok|okay|alright|sure|yes|yeah|yep)$/i.test(bare)) {
    return replyPlan(ctx.commandId, 'Waiting on your command.');
  }
  if (/^(no|nope|nah)$/i.test(bare)) {
    return replyPlan(ctx.commandId, 'Wise choice. Then tread carefully.');
  }

  // 6. Actionable OMEN tool commands (visuals, sounds, reactions, participants, volume)
  return parseCommandIntent(rawInstruction, norm, ctx);
}

