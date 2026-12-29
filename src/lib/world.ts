import type { TableObjectId } from "@/types/portfolio";

/**
 * Shared spatial constants for the 3D dressing room.
 * All units are metres. The room is centred on X=0; the entrance doors sit at
 * z=+7 and the back wall (broadcast screen + tunnel) at z=-7.
 */
export const ROOM = {
  halfWidth: 9,
  halfDepth: 7,
  height: 5.8,
  frontZ: 7,
  backZ: -7,
} as const;

export const DOOR = {
  z: 6.98,
  halfWidth: 2.0,
  height: 4.4,
} as const;

/** Locker placement in the room. Index matches mainProjects order. */
export const LOCKER_SLOTS = [
  { side: "left", z: -4.1 },
  { side: "right", z: -4.1 },
  { side: "left", z: -1.0 },
  { side: "right", z: -1.0 },
  { side: "left", z: 2.1 },
  { side: "right", z: 2.1 },
] as const;

export type LockerSide = (typeof LOCKER_SLOTS)[number]["side"];

export const LOCKER = {
  /** Distance from room centre to the wall plane behind the lockers. */
  wallX: 8.98,
  width: 2.95,
  height: 4.55,
  /** Local +Z points into the room after placement rotation. */
  depth: 0.86,
  benchHeight: 0.66,
  jerseyY: 2.64,
} as const;

export const SCREEN = {
  x: -2.15,
  y: 3.35,
  z: -6.9,
  width: 7.4,
  height: 3.25,
} as const;

export const TUNNEL = {
  x: 6.3,
  halfWidth: 1.35,
  height: 4.2,
  frontZ: -6.95,
  endZ: -15.4,
} as const;

export const TABLE = {
  centerX: 0,
  centerZ: -0.8,
  width: 4.6,
  depth: 2.2,
  topY: 0.92,
  matTopY: 0.927,
} as const;

/** Object anchor positions in table-local coordinates (x, z). */
export const TABLE_OBJECT_LAYOUT: Record<
  TableObjectId,
  { x: number; z: number; y: number; label: string; kicker: string }
> = {
  tactics: {
    x: -1.23,
    z: -0.05,
    y: TABLE.matTopY + 0.04,
    label: "Tactical Board",
    kicker: "01 · ATTACK / MIDFIELD / DEFENCE",
  },
  fuel: {
    x: 0.55,
    z: -0.52,
    y: TABLE.matTopY + 0.02,
    label: "Fuel Crate",
    kicker: "02 · LANGUAGES",
  },
  clipboard: {
    x: 1.72,
    z: -0.38,
    y: TABLE.matTopY + 0.014,
    label: "Coach's Clipboard",
    kicker: "03 · TEAM SHEET & CV",
  },
  boots: {
    x: -0.04,
    z: 0.58,
    y: TABLE.matTopY + 0.012,
    label: "Match Boots",
    kicker: "04 · TOOLS & DEPLOYMENT",
  },
  discipline: {
    x: 0.82,
    z: 0.56,
    y: TABLE.matTopY + 0.014,
    label: "Shin Guards & Tape",
    kicker: "05 · ENGINEERING DISCIPLINE",
  },
  ball: {
    x: 1.78,
    z: 0.56,
    y: TABLE.matTopY,
    label: "Match Ball",
    kicker: "06 · ATMOSPHERE",
  },
};

export function tableObjectWorld(id: TableObjectId): { x: number; y: number; z: number } {
  const layout = TABLE_OBJECT_LAYOUT[id];
  return { x: TABLE.centerX + layout.x, y: layout.y, z: TABLE.centerZ + layout.z };
}

export const CHARACTER_HOME = {
  x: 3.05,
  z: -3.55,
  rotationY: -0.36,
} as const;

export const FLOOR_EMBLEM = { x: 0, z: 2.75, radius: 2.05 } as const;

/** Broadcast wall positions (world) for hotspots. */
export const SCREEN_HOTSPOT = { x: SCREEN.x, y: SCREEN.y - 0.2, z: SCREEN.z + 0.2 } as const;
export const TUNNEL_HOTSPOT = { x: TUNNEL.x, y: 2.2, z: TUNNEL.frontZ + 0.2 } as const;

export function lockerFrontPosition(index: number): { x: number; y: number; z: number } {
  const slot = LOCKER_SLOTS[index] ?? LOCKER_SLOTS[0];
  const dir = slot.side === "left" ? 1 : -1;
  return {
    x: dir * (LOCKER.wallX - 0.45),
    y: LOCKER.jerseyY + 1.35,
    z: slot.z,
  };
}
