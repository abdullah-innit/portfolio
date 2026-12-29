/**
 * Mutable, non-reactive values shared between GSAP timelines (Director) and
 * per-frame Three.js code. Never store React state here.
 */
export interface LightLevels {
  ceiling: number;
  lockers: number;
  screen: number;
  tunnel: number;
  foyer: number;
  character: number;
  accent: number;
}

export const sceneRuntime = {
  /** 0 closed → 1 fully open (entrance doors). */
  doors: 0,
  /** Multipliers for the intro light banks (1 = final atmosphere value). */
  lights: {
    ceiling: 0,
    lockers: 0,
    screen: 0,
    tunnel: 0,
    foyer: 0,
    character: 0,
    accent: 0,
  } as LightLevels,
  /** 0 resting in locker → 1 lifted and flying toward the camera. */
  jerseyReveal: 0,
  /** 0 at home position → 1 disappeared into the tunnel. */
  tunnelWalk: 0,
  /** True once the intro has been skipped or completed at least once. */
  introCompleted: false,
  /** 0 normal → 1 peak tunnel / cinematic flash. */
  cinematicFlash: 0,
  /** Current hovered 3D object id (used for subtle rim pulses). */
  hovered: null as string | null,
};

export function setFinalIntroRuntime() {
  sceneRuntime.doors = 1;
  sceneRuntime.lights.ceiling = 1;
  sceneRuntime.lights.lockers = 1;
  sceneRuntime.lights.screen = 1;
  sceneRuntime.lights.tunnel = 1;
  sceneRuntime.lights.foyer = 1;
  sceneRuntime.lights.character = 1;
  sceneRuntime.lights.accent = 1;
  sceneRuntime.jerseyReveal = 0;
  sceneRuntime.tunnelWalk = 0;
  sceneRuntime.cinematicFlash = 0;
  sceneRuntime.introCompleted = true;
}

export function resetIntroRuntime() {
  sceneRuntime.doors = 0;
  sceneRuntime.lights.ceiling = 0;
  sceneRuntime.lights.lockers = 0;
  sceneRuntime.lights.screen = 0;
  sceneRuntime.lights.tunnel = 0;
  sceneRuntime.lights.foyer = 0;
  sceneRuntime.lights.character = 0;
  sceneRuntime.lights.accent = 0;
  sceneRuntime.jerseyReveal = 0;
  sceneRuntime.tunnelWalk = 0;
  sceneRuntime.cinematicFlash = 0;
  sceneRuntime.introCompleted = false;
}
