export type SoundCategoryId =
  | 'ghost'
  | 'creatures'
  | 'jumpscares'
  | 'haunted-house'
  | 'atmosphere'
  | 'suspense';

export type SoundKind = 'sfx' | 'ambience';

export interface SoundCategoryMeta {
  id: SoundCategoryId;
  label: string;
  accentColor: string;
}

export interface HorrorSoundEntry {
  id: string;
  name: string;
  category: SoundCategoryId;
  kind: SoundKind;
  filePath: string;
  format: 'ogg' | 'mp3';
  durationMs: number;
  description: string;
  defaultVolume: number; // 0.0 - 1.0 loudness normalization
  loopable: boolean;
  cooldownMs: number;
  source: string;
  license: string;
  assetStatus: 'pending' | 'ready';
}

export const SOUND_CATEGORIES: SoundCategoryMeta[] = [
  { id: 'ghost', label: 'Ghost & Paranormal', accentColor: 'text-sky-400' },
  { id: 'creatures', label: 'Monsters & Creatures', accentColor: 'text-emerald-400' },
  { id: 'jumpscares', label: 'Jump Scares', accentColor: 'text-rose-400' },
  { id: 'haunted-house', label: 'Haunted House', accentColor: 'text-amber-400' },
  { id: 'atmosphere', label: 'Horror Atmosphere', accentColor: 'text-purple-400' },
  { id: 'suspense', label: 'Suspense & Tension', accentColor: 'text-red-400' },
];

export const STANDARD_SFX_COOLDOWN_MS = 1500;
export const AMBIENCE_COOLDOWN_MS = 2000;
export const JUMPSCARE_COOLDOWN_MS = 4000;

/**
 * Centralized OMEN Horror Sound Manifest.
 * Note: Audio files under /sounds/<category>/ will be integrated in TASK-706.
 * Until supplied, entries are marked assetStatus: 'pending'.
 */
export const HORROR_SOUND_MANIFEST: HorrorSoundEntry[] = [
  // A. Ghost & Paranormal
  {
    id: 'ghost-whisper',
    name: 'Phantom Whisper',
    category: 'ghost',
    kind: 'sfx',
    filePath: '/sounds/ghost/phantom-whisper.mp3',
    format: 'mp3',
    durationMs: 3800,
    description: 'Hollow spectral whisper drifting from across the room.',
    defaultVolume: 0.75,
    loopable: false,
    cooldownMs: STANDARD_SFX_COOLDOWN_MS,
    source: 'Pending licensed asset (TASK-706)',
    license: 'Pending verification',
    assetStatus: 'pending',
  },
  {
    id: 'ghost-voices',
    name: 'Distant Spirit Voices',
    category: 'ghost',
    kind: 'sfx',
    filePath: '/sounds/ghost/distant-spirit-voices.mp3',
    format: 'mp3',
    durationMs: 5000,
    description: 'Eerie layered whispers echoing in the dark.',
    defaultVolume: 0.7,
    loopable: false,
    cooldownMs: STANDARD_SFX_COOLDOWN_MS,
    source: 'Pending licensed asset (TASK-706)',
    license: 'Pending verification',
    assetStatus: 'pending',
  },

  // B. Monsters & Creatures
  {
    id: 'creature-zombie-growl',
    name: 'Undead Growl',
    category: 'creatures',
    kind: 'sfx',
    filePath: '/sounds/creatures/undead-growl.mp3',
    format: 'mp3',
    durationMs: 3200,
    description: 'Low guttural zombie snarl.',
    defaultVolume: 0.8,
    loopable: false,
    cooldownMs: STANDARD_SFX_COOLDOWN_MS,
    source: 'Pending licensed asset (TASK-706)',
    license: 'Pending verification',
    assetStatus: 'pending',
  },
  {
    id: 'creature-demonic-laugh',
    name: 'Demonic Laugh',
    category: 'creatures',
    kind: 'sfx',
    filePath: '/sounds/creatures/demonic-laugh.mp3',
    format: 'mp3',
    durationMs: 4200,
    description: 'Sinister echoing laughter from the shadows.',
    defaultVolume: 0.75,
    loopable: false,
    cooldownMs: STANDARD_SFX_COOLDOWN_MS,
    source: 'Pending licensed asset (TASK-706)',
    license: 'Pending verification',
    assetStatus: 'pending',
  },

  // C. Jump Scares
  {
    id: 'jumpscare-stinger',
    name: 'Sudden Horror Stinger',
    category: 'jumpscares',
    kind: 'sfx',
    filePath: '/sounds/jumpscares/sudden-stinger.mp3',
    format: 'mp3',
    durationMs: 2400,
    description: 'Sharp cinematic violin & sub-bass scare impact.',
    defaultVolume: 0.65,
    loopable: false,
    cooldownMs: JUMPSCARE_COOLDOWN_MS,
    source: 'Pending licensed asset (TASK-706)',
    license: 'Pending verification',
    assetStatus: 'pending',
  },
  {
    id: 'jumpscare-shriek',
    name: 'Phantom Shriek',
    category: 'jumpscares',
    kind: 'sfx',
    filePath: '/sounds/jumpscares/phantom-shriek.mp3',
    format: 'mp3',
    durationMs: 2800,
    description: 'Sudden suspense-breaking supernatural shriek.',
    defaultVolume: 0.6,
    loopable: false,
    cooldownMs: JUMPSCARE_COOLDOWN_MS,
    source: 'Pending licensed asset (TASK-706)',
    license: 'Pending verification',
    assetStatus: 'pending',
  },

  // D. Haunted House
  {
    id: 'house-door-creak',
    name: 'Creaking Door',
    category: 'haunted-house',
    kind: 'sfx',
    filePath: '/sounds/haunted-house/creaking-door.mp3',
    format: 'mp3',
    durationMs: 3400,
    description: 'Heavy wooden door slowly creaking open.',
    defaultVolume: 0.8,
    loopable: false,
    cooldownMs: STANDARD_SFX_COOLDOWN_MS,
    source: 'Pending licensed asset (TASK-706)',
    license: 'Pending verification',
    assetStatus: 'pending',
  },
  {
    id: 'house-footsteps',
    name: 'Approaching Footsteps',
    category: 'haunted-house',
    kind: 'sfx',
    filePath: '/sounds/haunted-house/slow-footsteps.mp3',
    format: 'mp3',
    durationMs: 4800,
    description: 'Slow, deliberate footsteps on wooden floorboards.',
    defaultVolume: 0.85,
    loopable: false,
    cooldownMs: STANDARD_SFX_COOLDOWN_MS,
    source: 'Pending licensed asset (TASK-706)',
    license: 'Pending verification',
    assetStatus: 'pending',
  },
  {
    id: 'house-knocking',
    name: 'Three Knocks',
    category: 'haunted-house',
    kind: 'sfx',
    filePath: '/sounds/haunted-house/three-knocks.mp3',
    format: 'mp3',
    durationMs: 2600,
    description: 'Three sharp knocks on a solid wooden door.',
    defaultVolume: 0.85,
    loopable: false,
    cooldownMs: STANDARD_SFX_COOLDOWN_MS,
    source: 'Pending licensed asset (TASK-706)',
    license: 'Pending verification',
    assetStatus: 'pending',
  },

  // E. Horror Atmosphere
  {
    id: 'atmosphere-thunderstorm',
    name: 'Midnight Thunderstorm',
    category: 'atmosphere',
    kind: 'ambience',
    filePath: '/sounds/atmosphere/thunderstorm.mp3',
    format: 'mp3',
    durationMs: 28000,
    description: 'Rolling thunder and howling storm ambience.',
    defaultVolume: 0.55,
    loopable: true,
    cooldownMs: AMBIENCE_COOLDOWN_MS,
    source: 'Pending licensed asset (TASK-706)',
    license: 'Pending verification',
    assetStatus: 'pending',
  },
  {
    id: 'atmosphere-dark-drone',
    name: 'Abyssal Drone',
    category: 'atmosphere',
    kind: 'ambience',
    filePath: '/sounds/atmosphere/dark-drone.mp3',
    format: 'mp3',
    durationMs: 30000,
    description: 'Unsettling low-frequency supernatural drone.',
    defaultVolume: 0.5,
    loopable: true,
    cooldownMs: AMBIENCE_COOLDOWN_MS,
    source: 'Pending licensed asset (TASK-706)',
    license: 'Pending verification',
    assetStatus: 'pending',
  },

  // F. Suspense & Tension
  {
    id: 'suspense-heartbeat',
    name: 'Racing Heartbeat',
    category: 'suspense',
    kind: 'ambience',
    filePath: '/sounds/suspense/heartbeat.mp3',
    format: 'mp3',
    durationMs: 20000,
    description: 'Deep, accelerating heartbeat in tense silence.',
    defaultVolume: 0.65,
    loopable: true,
    cooldownMs: AMBIENCE_COOLDOWN_MS,
    source: 'Pending licensed asset (TASK-706)',
    license: 'Pending verification',
    assetStatus: 'pending',
  },
  {
    id: 'suspense-clock-ticking',
    name: 'Grandfather Clock',
    category: 'suspense',
    kind: 'ambience',
    filePath: '/sounds/suspense/clock-ticking.mp3',
    format: 'mp3',
    durationMs: 22000,
    description: 'Slow, ominous pendulum clock ticking.',
    defaultVolume: 0.6,
    loopable: true,
    cooldownMs: AMBIENCE_COOLDOWN_MS,
    source: 'Pending licensed asset (TASK-706)',
    license: 'Pending verification',
    assetStatus: 'pending',
  },
];

export const HORROR_SOUND_MAP: ReadonlyMap<string, HorrorSoundEntry> = new Map(
  HORROR_SOUND_MANIFEST.map((entry) => [entry.id, entry])
);

export function getSoundById(soundId: string): HorrorSoundEntry | undefined {
  return HORROR_SOUND_MAP.get(soundId);
}

