export interface ScenePhaseRange {
  start: number;
  end: number;
}

export interface PalaceSceneDefinition {
  id: string;
  name: string;
  navLabel: string;
  depthMeters: number;
  range: { start: number; end: number };
  phases: {
    arrival: ScenePhaseRange;
    presentation: ScenePhaseRange;
    departure: ScenePhaseRange;
  };
}

export interface SceneTimelineState {
  progress: number;
  activeScene: PalaceSceneDefinition;
  sceneIndex: number;
  phase: "arrival" | "presentation" | "departure";
  phaseProgress: number; // 0..1 within current phase
  contentOpacity: number;
  contentScale: number;
  contentVisible: boolean;
}

export const PALACE_SCENES: PalaceSceneDefinition[] = [
  {
    id: "approach",
    name: "SCENE 01: THE APPROACH",
    navLabel: "Exterior",
    depthMeters: 0,
    range: { start: 0.0, end: 0.08 },
    phases: {
      arrival: { start: 0.0, end: 0.01 },
      presentation: { start: 0.01, end: 0.06 },
      departure: { start: 0.06, end: 0.08 },
    },
  },
  {
    id: "gates",
    name: "SCENE 02: THE OUTER GATES",
    navLabel: "Gates",
    depthMeters: 38,
    range: { start: 0.08, end: 0.18 },
    phases: {
      arrival: { start: 0.08, end: 0.10 },
      presentation: { start: 0.10, end: 0.15 },
      departure: { start: 0.15, end: 0.18 },
    },
  },
  {
    id: "courtyard",
    name: "SCENE 03: THE COURTYARD",
    navLabel: "Courtyard",
    depthMeters: 68,
    range: { start: 0.18, end: 0.30 },
    phases: {
      arrival: { start: 0.18, end: 0.21 },
      presentation: { start: 0.21, end: 0.27 },
      departure: { start: 0.27, end: 0.30 },
    },
  },
  {
    id: "foyer",
    name: "SCENE 04: THE GRAND FOYER",
    navLabel: "Foyer",
    depthMeters: 125,
    range: { start: 0.30, end: 0.44 },
    phases: {
      arrival: { start: 0.30, end: 0.34 },
      presentation: { start: 0.34, end: 0.40 },
      departure: { start: 0.40, end: 0.44 },
    },
  },
  {
    id: "portraits",
    name: "SCENE 05: GALLERY OF PORTRAITS",
    navLabel: "Portraits",
    depthMeters: 180,
    range: { start: 0.44, end: 0.58 },
    phases: {
      arrival: { start: 0.44, end: 0.47 },
      presentation: { start: 0.47, end: 0.55 },
      departure: { start: 0.55, end: 0.58 },
    },
  },
  {
    id: "simulator",
    name: "SCENE 06: COMMUNICATION CHAMBER",
    navLabel: "Simulator",
    depthMeters: 240,
    range: { start: 0.58, end: 0.72 },
    phases: {
      arrival: { start: 0.58, end: 0.61 },
      presentation: { start: 0.61, end: 0.69 },
      departure: { start: 0.69, end: 0.72 },
    },
  },
  {
    id: "nursery",
    name: "SCENE 07: THE POSSESSION NURSERY",
    navLabel: "Nursery",
    depthMeters: 290,
    range: { start: 0.72, end: 0.84 },
    phases: {
      arrival: { start: 0.72, end: 0.75 },
      presentation: { start: 0.75, end: 0.81 },
      departure: { start: 0.81, end: 0.84 },
    },
  },
  {
    id: "crypt",
    name: "SCENE 08: THE OCCULT CRYPT",
    navLabel: "Crypt",
    depthMeters: 340,
    range: { start: 0.84, end: 0.94 },
    phases: {
      arrival: { start: 0.84, end: 0.86 },
      presentation: { start: 0.86, end: 0.92 },
      departure: { start: 0.92, end: 0.94 },
    },
  },
  {
    id: "throne",
    name: "SCENE 09: THE THRONE HALL",
    navLabel: "Throne",
    depthMeters: 415,
    range: { start: 0.94, end: 1.0 },
    phases: {
      arrival: { start: 0.94, end: 0.96 },
      presentation: { start: 0.96, end: 1.0 },
      departure: { start: 1.0, end: 1.0 },
    },
  },
];

export function getSceneTimelineState(rawProgress: number): SceneTimelineState {
  const progress = Math.max(0, Math.min(1, rawProgress));

  let sceneIndex = PALACE_SCENES.findIndex(
    (s) => progress >= s.range.start && progress <= s.range.end
  );
  if (sceneIndex === -1) {
    sceneIndex = progress >= 1.0 ? PALACE_SCENES.length - 1 : 0;
  }

  const activeScene = PALACE_SCENES[sceneIndex];
  const { arrival, presentation, departure } = activeScene.phases;

  let phase: "arrival" | "presentation" | "departure" = "presentation";
  let phaseProgress = 0;
  let contentOpacity = 0;
  let contentScale = 1.0;

  if (progress < presentation.start) {
    phase = "arrival";
    const span = Math.max(0.001, presentation.start - arrival.start);
    phaseProgress = Math.max(0, Math.min(1, (progress - arrival.start) / span));
    // Soft ease-in opacity
    contentOpacity = Math.sin((phaseProgress * Math.PI) / 2);
    contentScale = 0.96 + 0.04 * phaseProgress;
  } else if (progress <= presentation.end) {
    phase = "presentation";
    const span = Math.max(0.001, presentation.end - presentation.start);
    phaseProgress = Math.max(0, Math.min(1, (progress - presentation.start) / span));
    // 100% solid opacity and rock-solid stable position during reading
    contentOpacity = 1.0;
    contentScale = 1.0;
  } else {
    phase = "departure";
    const span = Math.max(0.001, departure.end - departure.start);
    phaseProgress = Math.max(0, Math.min(1, (progress - departure.start) / span));
    // Soft ease-out opacity
    contentOpacity = 1.0 - Math.sin((phaseProgress * Math.PI) / 2);
    contentScale = 1.0 + 0.03 * phaseProgress;
  }

  const contentVisible = contentOpacity > 0.02;

  return {
    progress,
    activeScene,
    sceneIndex,
    phase,
    phaseProgress,
    contentOpacity,
    contentScale,
    contentVisible,
  };
}
