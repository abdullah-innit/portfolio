import type { KitVariant, Skill } from "@/types/portfolio";

/** Kit colour palettes shared by the 3D canvas textures and the 2D SVG shirts. */
export interface KitPalette {
  base: string;
  base2: string;
  ink: string;
  accent: string;
  trim: string;
  panel: string;
  pattern: string;
}

export const KIT_PALETTES: Record<KitVariant, KitPalette> = {
  home: {
    base: "#f4f1e9",
    base2: "#e7e2d7",
    ink: "#0c1a3d",
    accent: "#c8a45c",
    trim: "#101f4a",
    panel: "#e8e3d8",
    pattern: "#1a2d66",
  },
  away: {
    base: "#0b1838",
    base2: "#060f26",
    ink: "#f5f1e7",
    accent: "#d6b16a",
    trim: "#d6b16a",
    panel: "#132657",
    pattern: "#f5f1e7",
  },
  third: {
    base: "#2d2b8f",
    base2: "#1b1a5e",
    ink: "#ffffff",
    accent: "#a6d5ff",
    trim: "#0b0d3c",
    panel: "#3e37a8",
    pattern: "#a6d5ff",
  },
  fourth: {
    base: "#10181e",
    base2: "#070c10",
    ink: "#f4f1e9",
    accent: "#67e8d5",
    trim: "#67e8d5",
    panel: "#17262d",
    pattern: "#67e8d5",
  },
};

export const SKILL_CATEGORY_COLORS: Record<Skill["category"], string> = {
  attack: "#e7b25d",
  midfield: "#6d86ff",
  defence: "#dfe5f2",
  goalkeeper: "#45d2bf",
};

export const KIT_LABELS: Record<KitVariant, string> = {
  home: "Home kit",
  away: "Away kit",
  third: "Third kit",
  fourth: "Fourth kit",
};
