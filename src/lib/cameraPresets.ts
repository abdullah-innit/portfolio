import { LOCKER, LOCKER_SLOTS, TABLE, TABLE_OBJECT_LAYOUT } from "@/lib/world";
import type { TableObjectId } from "@/types/portfolio";
import type { Layout, Zone } from "@/lib/store";

export interface CameraPose {
  x: number;
  y: number;
  z: number;
  tx: number;
  ty: number;
  tz: number;
  fov: number;
}

export const HOME_POSE: CameraPose = {
  x: 0,
  y: 2.62,
  z: 6.1,
  tx: 0,
  ty: 2.12,
  tz: -2.6,
  fov: 43,
};

/** Camera pose before the entrance doors open (outside the room). */
export const INTRO_START_POSE: CameraPose = {
  x: 0,
  y: 1.92,
  z: 14.6,
  tx: 0,
  ty: 2.3,
  tz: 7,
  fov: 38,
};

type Vec3 = [number, number, number];

function normalize(v: Vec3): Vec3 {
  const len = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / len, v[1] / len, v[2] / len];
}
function cross(a: Vec3, b: Vec3): Vec3 {
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
}
/**
 * Pans the camera and its look-at target together along the camera's right/up
 * axes. Used to place a subject left/right/up/down in the viewport without
 * changing perspective.
 */
export function panPose(pose: CameraPose, panRight: number, panUp: number): CameraPose {
  const forward = normalize([pose.tx - pose.x, pose.ty - pose.y, pose.tz - pose.z]);
  const right = normalize(cross(forward, [0, 1, 0]));
  const up = normalize(cross(right, forward));
  const offset: Vec3 = [
    right[0] * panRight + up[0] * panUp,
    right[1] * panRight + up[1] * panUp,
    right[2] * panRight + up[2] * panUp,
  ];
  return {
    ...pose,
    x: pose.x + offset[0],
    y: pose.y + offset[1],
    z: pose.z + offset[2],
    tx: pose.tx + offset[0],
    ty: pose.ty + offset[1],
    tz: pose.tz + offset[2],
  };
}

/** The main exploration overview on desktop. */
export function getDesktopHomePose(aspect: number): CameraPose {
  const narrow = Math.max(0, 1.62 - aspect);
  return {
    x: 0,
    y: 2.62 + narrow * 0.08,
    z: 6.1 + narrow * 1.5,
    tx: 0,
    ty: 2.12 - narrow * 0.1,
    tz: -2.6,
    fov: 43 + narrow * 7.5,
  };
}

/** Desktop LOCKERS zone: slightly closer overview of both locker walls. */
export function getDesktopLockersPose(aspect: number): CameraPose {
  const narrow = Math.max(0, 1.62 - aspect);
  return {
    x: 0,
    y: 2.8 + narrow * 0.05,
    z: 4.55 + narrow * 1.4,
    tx: 0,
    ty: 2.34,
    tz: -2.35,
    fov: 49 + narrow * 6,
  };
}

/**
 * Desktop focus pose facing one locker (used before and during the kit reveal).
 * `panelFraction` is the share of the viewport taken by the right-hand project
 * panel; the locker is panned into the remaining left stage.
 */
export function getDesktopProjectPose(
  lockerIndex: number,
  aspect: number,
  panelFraction = 0,
): CameraPose {
  const slot = LOCKER_SLOTS[lockerIndex] ?? LOCKER_SLOTS[0];
  const side = slot.side === "left" ? -1 : 1;
  const narrow = Math.max(0, 1.62 - aspect);
  const wallTargetX = side * (LOCKER.wallX - 0.42);
  // Generous distance so the lifted, scaled-up shirt still fits the frame.
  const distance = 6.55 + narrow * 3.2;
  const base: CameraPose = {
    x: side * (LOCKER.wallX - 0.42 - distance),
    y: 2.58,
    z: slot.z + 1.55 + narrow * 0.4,
    tx: wallTargetX,
    ty: 2.52,
    tz: slot.z,
    fov: 40 + narrow * 5,
  };
  if (panelFraction <= 0) return base;
  const dist = Math.hypot(base.tx - base.x, base.ty - base.y, base.tz - base.z);
  const visH = 2 * dist * Math.tan((base.fov * Math.PI) / 360);
  const visW = visH * aspect;
  return panPose(base, panelFraction * 0.5 * visW, 0);
}

/**
 * Mobile LOCKERS view: one locker, framed in the stage above the bottom card
 * (or above the taller project sheet once it opens). The camera always sits
 * inside the room, between the room centre and the locker wall.
 */
export function getMobileProjectPose(
  lockerIndex: number,
  aspect: number,
  shortLandscape: boolean,
  sheetOpen = false,
): CameraPose {
  const slot = LOCKER_SLOTS[lockerIndex] ?? LOCKER_SLOTS[0];
  const side = slot.side === "left" ? -1 : 1;
  const targetX = side * (LOCKER.wallX - 0.4);
  const targetZ = slot.z;

  if (shortLandscape) {
    const fov = 42;
    const dist = 6.3;
    const base: CameraPose = {
      x: targetX - side * dist,
      y: 2.5,
      z: targetZ + 0.5,
      tx: targetX,
      ty: 2.25,
      tz: targetZ,
      fov,
    };
    const visH = 2 * dist * Math.tan((fov * Math.PI) / 360);
    const visW = visH * aspect;
    // Side sheet lives on the left; place the locker on the right half.
    return panPose(panPose(base, -0.19 * visW, 0), 0, sheetOpen ? -0.08 * visH : 0);
  }

  const fov = 48;
  const tanHalf = Math.tan((fov * Math.PI) / 360);
  // Fit the 2.95 m locker with breathing room; pull back on tall narrow screens.
  const dist = Math.max(6.4, 1.78 / (tanHalf * Math.max(aspect, 0.35)));
  const base: CameraPose = {
    x: targetX - side * dist,
    y: 2.46,
    z: targetZ + 0.55,
    tx: targetX,
    ty: 1.92,
    tz: targetZ,
    fov,
  };
  const visH = 2 * dist * tanHalf;
  // Pan down so the locker (and the lifted jersey) sits in the upper stage,
  // clear of the compact locker card / project sheet. The sheet-open pan is
  // matched to the compact jersey reveal in Lockers.tsx so the whole shirt
  // stays visible between the top bar and the sheet.
  const shiftUp = sheetOpen ? -0.19 * visH : -0.12 * visH;
  return panPose(base, 0, shiftUp);
}

/** Desktop TABLE view. Shifts the table left when the side panel is open. */
export function getDesktopTablePose(
  aspect: number,
  panelFraction: number,
  panelOpen: boolean,
): CameraPose {
  const narrow = Math.max(0, 1.7 - aspect);
  const base: CameraPose = {
    x: 0.15,
    y: 3.05 + narrow * 1.25,
    z: 3.55 + narrow * 4.6,
    tx: 0.15,
    ty: 0.98,
    tz: -0.95,
    fov: 40 + narrow * 3,
  };
  if (!panelOpen) return base;
  const dist = Math.hypot(base.tx - base.x, base.ty - base.y, base.tz - base.z);
  const visH = 2 * dist * Math.tan((base.fov * Math.PI) / 360);
  const visW = visH * aspect;
  return panPose(base, panelFraction * 0.5 * visW, 0);
}

/** Desktop ACHIEVEMENTS view: broadcast screen fills the left region, panel right. */
export function getDesktopAchievementsPose(
  aspect: number,
  panelFraction: number,
): CameraPose {
  const pf = Math.min(0.42, Math.max(0.26, panelFraction));
  // The broadcast screen should occupy ~86% of the remaining left region.
  const visW = 7.4 / (0.86 * (1 - pf));
  const camZ = 3.4;
  const screenZ = -6.9;
  const dist = camZ - screenZ;
  const tanHalf = visW / (2 * dist * aspect);
  const fov = Math.min(54, Math.max(26, (2 * Math.atan(tanHalf) * 180) / Math.PI));
  // If fov is clamped, re-derive the target distance so framing stays honest.
  const effectiveTan = Math.tan((fov * Math.PI) / 360);
  const neededDist = visW / (2 * effectiveTan * aspect);
  const z = Math.max(-1.2, Math.min(4.6, screenZ + neededDist));
  const targetX = -2.15 + pf * 0.5 * visW;
  return {
    x: targetX - 0.15,
    y: 3.38,
    z,
    tx: targetX,
    ty: 3.28,
    tz: screenZ,
    fov,
  };
}

interface MobileTableObjectFrame {
  x: number;
  y: number;
  z: number;
  fitWidth: number;
  elevation: number;
}

const MOBILE_TABLE_FRAMES: Record<TableObjectId, MobileTableObjectFrame> = {
  tactics: { x: -1.23, y: 0.985, z: -0.85, fitWidth: 2.4, elevation: 40 },
  fuel: { x: 0.55, y: 1.08, z: -1.32, fitWidth: 1.55, elevation: 36 },
  clipboard: { x: 1.72, y: 0.955, z: -1.18, fitWidth: 1.18, elevation: 46 },
  boots: { x: -0.04, y: 0.99, z: -0.22, fitWidth: 1.2, elevation: 38 },
  discipline: { x: 0.82, y: 0.99, z: -0.24, fitWidth: 1.2, elevation: 44 },
  ball: { x: 1.78, y: 1.1, z: -0.24, fitWidth: 0.86, elevation: 22 },
};

/**
 * Mobile TABLE view: frames the active equipment piece in the upper stage area
 * (portrait) or right-hand stage (short landscape) so every object gets a clear,
 * readable hero angle. The HTML equipment strip is the primary selector.
 */
export function getMobileTablePose(
  objectId: TableObjectId | null,
  aspect: number,
  shortLandscape: boolean,
): CameraPose {
  const id: TableObjectId = objectId ?? "tactics";
  const frame = MOBILE_TABLE_FRAMES[id];
  const fov = 42;
  const tanHalf = Math.tan((fov * Math.PI) / 360);

  if (shortLandscape) {
    // On short landscape screens the stage is on the right; fit by height.
    const visibleHeight = Math.max(frame.fitWidth / aspect, 3.1);
    const dist = visibleHeight / (2 * tanHalf);
    const elev = (Math.min(40, Math.max(22, frame.elevation)) * Math.PI) / 180;
    const camPos: Vec3 = [
      frame.x,
      frame.y + Math.sin(elev) * dist,
      frame.z + Math.cos(elev) * dist,
    ];
    const target: Vec3 = [frame.x, frame.y, frame.z];
    const base: CameraPose = {
      x: camPos[0],
      y: camPos[1],
      z: camPos[2],
      tx: target[0],
      ty: target[1],
      tz: target[2],
      fov,
    };
    const visW = visibleHeight * aspect;
    return panPose(base, -0.19 * visW, 0.02 * visibleHeight);
  }

  const dist = frame.fitWidth / 2 / (tanHalf * Math.max(aspect, 0.3));
  // Keep the camera below the ceiling.
  const maxSin = Math.max(0.25, Math.min(0.95, (5.35 - frame.y) / dist));
  const elev = Math.min((frame.elevation * Math.PI) / 180, Math.asin(maxSin));
  const camPos: Vec3 = [
    frame.x,
    frame.y + Math.sin(elev) * dist,
    frame.z + Math.cos(elev) * dist,
  ];
  const target: Vec3 = [frame.x, frame.y, frame.z];
  const base: CameraPose = {
    x: camPos[0],
    y: camPos[1],
    z: camPos[2],
    tx: target[0],
    ty: target[1],
    tz: target[2],
    fov,
  };
  // Place the hero object around 26–28% from the top of the viewport.
  const halfH = dist * tanHalf;
  return panPose(base, 0, -0.46 * halfH);
}

export interface PoseRequest {
  zone: Zone;
  layout: Layout;
  width: number;
  height: number;
  activeLockerIndex: number;
  selectedProjectIndex: number | null;
  activeTableObject: TableObjectId | null;
  tablePanelOpen: boolean;
  /** True on mobile when the viewport is short + landscape (side sheet layout). */
  shortLandscape: boolean;
  /**
   * True on mobile while the project detail sheet is open (rather than the
   * compact locker card). Keeps the raised shirt framed in the top stage.
   */
  projectSheetOpen?: boolean;
}

/** Determine the camera pose for the current exploration state. */
export function getPoseForState(req: PoseRequest): CameraPose {
  const aspect = Math.max(0.35, req.width / Math.max(1, req.height));
  const {
    zone,
    layout,
    activeLockerIndex,
    selectedProjectIndex,
    activeTableObject,
    tablePanelOpen,
    shortLandscape,
  } = req;

  if (layout === "mobile") {
    if (selectedProjectIndex !== null) {
      return getMobileProjectPose(
        selectedProjectIndex,
        aspect,
        shortLandscape,
        req.projectSheetOpen === true,
      );
    }
    if (zone === "table") {
      return getMobileTablePose(activeTableObject ?? "tactics", aspect, shortLandscape);
    }
    // home is never used on mobile, but fall back to lockers for safety.
    return getMobileProjectPose(activeLockerIndex, aspect, shortLandscape, false);
  }

  // Desktop side-panel widths (keep in sync with the CSS --panel-w tokens).
  const projectPanelFraction = req.width >= 1440 ? 0.3 : req.width >= 1200 ? 0.34 : 0.38;
  const tablePanelFraction = req.width >= 1300 ? 0.29 : req.width >= 1100 ? 0.315 : 0.36;
  const achievementsPanelFraction = req.width >= 1300 ? 0.3 : req.width >= 1100 ? 0.33 : 0.37;

  // Desktop
  if (selectedProjectIndex !== null) {
    return getDesktopProjectPose(selectedProjectIndex, aspect, projectPanelFraction);
  }
  if (zone === "table") {
    return getDesktopTablePose(aspect, tablePanelFraction, tablePanelOpen);
  }
  if (zone === "achievements") {
    return getDesktopAchievementsPose(aspect, achievementsPanelFraction);
  }
  if (zone === "lockers") {
    return getDesktopLockersPose(aspect);
  }
  if (zone === "tunnel") {
    return getDesktopHomePose(aspect);
  }
  return getDesktopHomePose(aspect);
}

/** World-space positions used by the mobile table object strip/hotspots. */
export function getTableObjectWorld(id: TableObjectId): { x: number; y: number; z: number } {
  const layout = TABLE_OBJECT_LAYOUT[id];
  return { x: TABLE.centerX + layout.x, y: layout.y, z: TABLE.centerZ + layout.z };
}
