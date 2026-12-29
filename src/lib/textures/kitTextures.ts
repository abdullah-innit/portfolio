import * as THREE from "three";
import type { LanguageProfile, Project, Skill, ToolProfile } from "@/types/portfolio";
import { portfolioData } from "@/data/portfolio";
import {
  DISPLAY_FONT,
  BODY_FONT,
  MONO_FONT,
  createCanvas,
  drawCrest,
  drawSpacedText,
  fitFont,
  get2d,
  hexToRgba,
  lighten,
  makeTexture,
  mulberry32,
  roundRectPath,
  wrapText,
} from "./common";
import { getVerifiedAchievements } from "@/lib/portfolio";

import { KIT_PALETTES, SKILL_CATEGORY_COLORS, type KitPalette } from "@/lib/kits";

export { KIT_PALETTES, SKILL_CATEGORY_COLORS };
export type { KitPalette };

const cache = new Map<string, THREE.CanvasTexture>();
function cached(key: string, factory: () => THREE.CanvasTexture): THREE.CanvasTexture {
  const existing = cache.get(key);
  if (existing) return existing;
  const tex = factory();
  cache.set(key, tex);
  return tex;
}

/** Convert jersey silhouette coordinates (metres, origin at centre) to canvas pixels. */
function jerseyMapper(W: number, H: number) {
  const pxPerM = W / 1.9;
  return {
    x: (x: number) => W / 2 + x * pxPerM,
    y: (y: number) => ((0.86 - y) / 1.72) * H,
  };
}

function drawMotif(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  project: Project,
  palette: KitPalette,
  map: ReturnType<typeof jerseyMapper>,
): void {
  const cx = W / 2;
  ctx.save();
  ctx.strokeStyle = hexToRgba(palette.pattern, 0.28);
  ctx.fillStyle = hexToRgba(palette.pattern, 0.2);
  ctx.lineWidth = 4;

  switch (project.motif) {
    case "pitch": {
      ctx.beginPath();
      ctx.moveTo(cx, 70);
      ctx.lineTo(cx, H - 60);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, H * 0.52, W * 0.18, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeRect(cx - W * 0.29, 50, W * 0.58, H * 0.22);
      ctx.strokeRect(cx - W * 0.19, 50, W * 0.38, H * 0.1);
      ctx.strokeRect(cx - W * 0.29, H - 50 - H * 0.22, W * 0.58, H * 0.22);
      ctx.fillStyle = hexToRgba(palette.accent, 0.28);
      ctx.beginPath();
      ctx.arc(cx, H * 0.52, 12, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case "grid": {
      ctx.lineWidth = 2;
      ctx.strokeStyle = hexToRgba(palette.pattern, 0.16);
      for (let x = 0; x <= W; x += 48) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, H);
        ctx.stroke();
      }
      for (let y = 0; y <= H; y += 48) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.stroke();
      }
      ctx.fillStyle = hexToRgba(palette.accent, 0.32);
      for (let yy = 48; yy < H; yy += 96) {
        for (let xx = 48; xx < W; xx += 96) {
          ctx.beginPath();
          ctx.arc(xx, yy, 4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      break;
    }
    case "orbit": {
      ctx.translate(cx, H * 0.44);
      for (let i = 0; i < 5; i += 1) {
        ctx.beginPath();
        ctx.ellipse(0, 0, W * (0.2 + i * 0.09), H * (0.13 + i * 0.07), -0.32, 0, Math.PI * 2);
        ctx.strokeStyle = hexToRgba(i % 2 === 0 ? palette.pattern : palette.accent, 0.28);
        ctx.lineWidth = i === 0 ? 6 : 3;
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(W * 0.09, -H * 0.07, 9, 0, Math.PI * 2);
      ctx.fillStyle = palette.accent;
      ctx.fill();
      break;
    }
    case "wave": {
      for (let row = 0; row < 5; row += 1) {
        ctx.beginPath();
        const baseY = H * 0.3 + row * 78;
        for (let x = 0; x <= W; x += 16) {
          const y = baseY + Math.sin(x * 0.014 + row * 0.8) * (22 + row * 4);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = hexToRgba(row % 2 === 0 ? palette.pattern : palette.accent, 0.24);
        ctx.lineWidth = row === 2 ? 7 : 3;
        ctx.stroke();
      }
      break;
    }
    case "pulse": {
      const y = H * 0.36;
      ctx.beginPath();
      ctx.moveTo(40, y);
      ctx.lineTo(W * 0.26, y);
      ctx.lineTo(W * 0.31, y - 46);
      ctx.lineTo(W * 0.37, y + 52);
      ctx.lineTo(W * 0.43, y - 80);
      ctx.lineTo(W * 0.5, y + 26);
      ctx.lineTo(W * 0.56, y - 24);
      ctx.lineTo(W * 0.61, y);
      ctx.lineTo(W - 40, y);
      ctx.strokeStyle = hexToRgba(palette.accent, 0.5);
      ctx.lineWidth = 7;
      ctx.lineJoin = "round";
      ctx.stroke();
      // faint duplicate lower
      ctx.translate(0, 96);
      ctx.globalAlpha = 0.4;
      ctx.stroke();
      break;
    }
    case "crown": {
      ctx.translate(cx, H * 0.3);
      for (let i = 0; i < 11; i += 1) {
        const a = (-70 + i * 14) * (Math.PI / 180);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.sin(a) * W * 0.7, -Math.cos(a) * H * 0.6);
        ctx.strokeStyle = hexToRgba(i % 2 === 0 ? palette.pattern : palette.accent, 0.2);
        ctx.lineWidth = 4;
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(0, 0, W * 0.26, Math.PI * 1.08, Math.PI * 1.92);
      ctx.strokeStyle = hexToRgba(palette.accent, 0.42);
      ctx.lineWidth = 9;
      ctx.stroke();
      break;
    }
  }
  ctx.restore();

  // Diagonal tailor chalk marks near the hem
  ctx.save();
  ctx.strokeStyle = hexToRgba(palette.accent, 0.22);
  ctx.lineWidth = 3;
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(map.x(-0.78) + i * 22, map.y(-0.78));
    ctx.lineTo(map.x(-0.64) + i * 22, map.y(-0.78));
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Canvas texture for a hanging project shirt. The 2D silhouette UVs are
 * normalised to the bounding box in [0,1]², so the artwork can be drawn in
 * the same coordinate system as the geometry.
 */
export function getJerseyTexture(project: Project): THREE.CanvasTexture {
  const squadNumber = project.squadNumber?.trim();
  return cached(`jersey-${project.id}-${project.shirtName ?? project.title}-${squadNumber ?? "no-number"}-${project.kit}`, () => {
    const W = 768;
    const H = 696;
    const canvas = createCanvas(W, H);
    const ctx = get2d(canvas);
    const palette = KIT_PALETTES[project.kit];
    const map = jerseyMapper(W, H);
    const rng = mulberry32(project.id.length * 71 + (squadNumber?.charCodeAt(0) ?? 0));

    // Base cloth gradient
    const base = ctx.createLinearGradient(0, 0, W, H);
    base.addColorStop(0, lighten(palette.base, 0.05));
    base.addColorStop(0.45, palette.base);
    base.addColorStop(1, palette.base2);
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, W, H);

    // Fabric weave
    ctx.save();
    ctx.globalAlpha = palette.ink === "#ffffff" || palette.ink === "#f4f1e9" ? 0.035 : 0.045;
    ctx.strokeStyle = palette.ink;
    ctx.lineWidth = 1;
    for (let i = -H; i < W; i += 7) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + H, H);
      ctx.stroke();
    }
    ctx.restore();
    for (let i = 0; i < 900; i += 1) {
      ctx.fillStyle = hexToRgba(rng() > 0.5 ? "#ffffff" : "#000000", 0.018);
      ctx.fillRect(rng() * W, rng() * H, 2, 2);
    }

    // Large tonal crest watermark on the lower torso
    ctx.save();
    ctx.globalAlpha = 0.05;
    drawCrest(ctx, W / 2, H * 0.78, 128, {
      flat: true,
      navy: palette.ink,
      gold: palette.accent,
      blue: palette.ink,
      ink: palette.ink,
    });
    ctx.restore();

    drawMotif(ctx, W, H, project, palette, map);

    // Side panels / piping
    const sideGrad = ctx.createLinearGradient(0, 0, W, 0);
    sideGrad.addColorStop(0, palette.trim);
    sideGrad.addColorStop(0.5, palette.accent);
    sideGrad.addColorStop(1, palette.trim);
    ctx.fillStyle = sideGrad;
    [-1, 1].forEach((side) => {
      ctx.beginPath();
      const edge = map.x(side * 0.61);
      const inner = map.x(side * 0.585);
      ctx.moveTo(edge, map.y(0.42));
      ctx.quadraticCurveTo(map.x(side * 0.59), map.y(0.0), inner, map.y(-0.86));
      ctx.lineTo(edge, map.y(-0.86));
      ctx.closePath();
      ctx.fill();
    });

    // Sleeve cuff bands
    [-1, 1].forEach((side) => {
      ctx.save();
      ctx.strokeStyle = palette.trim;
      ctx.lineWidth = 20;
      ctx.beginPath();
      ctx.moveTo(map.x(side * 0.94), map.y(0.4));
      ctx.lineTo(map.x(side * 0.8), map.y(0.2));
      ctx.stroke();
      ctx.strokeStyle = palette.accent;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(map.x(side * 0.9), map.y(0.43));
      ctx.lineTo(map.x(side * 0.76), map.y(0.23));
      ctx.stroke();
      ctx.restore();
    });

    // Shoulder stripes
    [-1, 1].forEach((side) => {
      ctx.save();
      ctx.strokeStyle = palette.trim;
      ctx.lineCap = "butt";
      for (let i = 0; i < 3; i += 1) {
        ctx.lineWidth = i === 1 ? 16 : 10;
        ctx.beginPath();
        ctx.moveTo(map.x(side * 0.21), map.y(0.865 - i * 0.038));
        ctx.quadraticCurveTo(
          map.x(side * 0.52),
          map.y(0.84 - i * 0.036),
          map.x(side * 0.93),
          map.y(0.5 - i * 0.045),
        );
        ctx.stroke();
      }
      ctx.restore();
    });

    // Collar
    ctx.save();
    ctx.strokeStyle = palette.trim;
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.ellipse(W / 2, map.y(0.855), map.x(0.18) - map.x(0), map.y(0.74) - map.y(0.855), 0, 0.08, Math.PI - 0.08);
    ctx.stroke();
    ctx.strokeStyle = palette.accent;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(
      W / 2,
      map.y(0.855) + 14,
      map.x(0.18) - map.x(0) + 3,
      map.y(0.74) - map.y(0.855) + 4,
      0,
      0.12,
      Math.PI - 0.12,
    );
    ctx.stroke();
    ctx.restore();

    // Crest (left chest = viewer's left, character's right)
    drawCrest(ctx, map.x(-0.23), map.y(0.52), 34, {
      navy: project.kit === "home" || project.kit === "away" ? "#0b1738" : "#081024",
      gold: palette.accent,
      ink: palette.ink === "#0c1a3d" ? "#f6f2e8" : "#f6f2e8",
    });

    // Maker mark (right chest)
    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = palette.ink;
    ctx.font = `800 23px ${DISPLAY_FONT}`;
    drawSpacedText(ctx, "PORTFOLIO", map.x(0.24), map.y(0.54), 1.4, "center");
    ctx.font = `600 11px ${MONO_FONT}`;
    drawSpacedText(ctx, "ABDULLAH", map.x(0.24), map.y(0.495), 2, "center");
    ctx.restore();

    // Project name (large when no squad number is configured)
    const shirtName = (project.shirtName ?? project.title).toUpperCase();
    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = palette.ink;
    if (squadNumber) {
      fitFont(ctx, shirtName, W * 0.62, { weight: 700, size: 48, minSize: 26, family: DISPLAY_FONT });
      drawSpacedText(ctx, shirtName, W / 2, map.y(0.37), 5, "center");
    } else {
      fitFont(ctx, shirtName, W * 0.58, { weight: 800, size: 84, minSize: 40, family: DISPLAY_FONT });
      drawSpacedText(ctx, shirtName, W / 2, map.y(0.11), 4, "center");
    }
    ctx.restore();

    // Optional squad number — only drawn when explicitly configured on the project
    if (squadNumber) {
      ctx.save();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.translate(W / 2, map.y(0.06));
      ctx.rotate(-0.035);
      const size = squadNumber.length >= 2 ? 226 : 264;
      ctx.font = `900 ${size}px ${DISPLAY_FONT}`;
      ctx.lineJoin = "round";
      ctx.strokeStyle = hexToRgba(palette.accent, 0.92);
      ctx.lineWidth = 6;
      ctx.strokeText(squadNumber, 0, 0);
      ctx.fillStyle = palette.ink;
      ctx.fillText(squadNumber, 0, 0);
      ctx.restore();
    }

    // Kit line below the project name / optional number
    ctx.save();
    ctx.textAlign = "center";
    ctx.fillStyle = hexToRgba(palette.ink, 0.74);
    ctx.font = `600 19px ${MONO_FONT}`;
    drawSpacedText(
      ctx,
      `PROJECT KIT · ${project.year}`,
      W / 2,
      map.y(squadNumber ? -0.36 : -0.18),
      2.6,
      "center",
    );
    ctx.restore();

    // Hem band
    ctx.fillStyle = palette.accent;
    ctx.fillRect(0, H - 18, W, 8);

    // Subtle cloth folds baked in for depth
    ctx.save();
    const fold = ctx.createLinearGradient(W * 0.1, 0, W * 0.9, H);
    fold.addColorStop(0, "rgba(255,255,255,0.10)");
    fold.addColorStop(0.3, "rgba(255,255,255,0)");
    fold.addColorStop(0.55, "rgba(0,0,0,0.07)");
    fold.addColorStop(0.7, "rgba(255,255,255,0.05)");
    fold.addColorStop(1, "rgba(0,0,0,0.12)");
    ctx.fillStyle = fold;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();

    return makeTexture(canvas, { anisotropy: 8 });
  });
}

/** Enamel locker nameplate showing the project name (and an optional configured number). */
export function getLockerPlateTexture(project: Project, lockerIndex: number): THREE.CanvasTexture {
  const squadNumber = project.squadNumber?.trim();
  return cached(`plate-${project.id}-${lockerIndex}-${squadNumber ?? "no-number"}`, () => {
    const W = 768;
    const H = 248;
    const canvas = createCanvas(W, H);
    const ctx = get2d(canvas);

    // Plate base
    roundRectPath(ctx, 4, 4, W - 8, H - 8, 26);
    ctx.fillStyle = "#f1ece0";
    ctx.fill();
    ctx.strokeStyle = "#c8a45c";
    ctx.lineWidth = 7;
    ctx.stroke();

    // Left accent block
    ctx.save();
    roundRectPath(ctx, 16, 16, 200, H - 32, 18);
    ctx.clip();
    const block = ctx.createLinearGradient(0, 0, 200, H);
    block.addColorStop(0, project.accent);
    block.addColorStop(1, "#0a1431");
    ctx.fillStyle = block;
    ctx.fillRect(16, 16, 200, H - 32);
    ctx.fillStyle = "rgba(8,14,34,0.34)";
    ctx.fillRect(16, 16, 200, H - 32);
    ctx.restore();

    if (squadNumber) {
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#f8f5ed";
      fitFont(ctx, squadNumber, 160, { weight: 900, size: 150, minSize: 80 });
      ctx.fillText(squadNumber, 116, H / 2 + 8);
    } else {
      drawCrest(ctx, 116, H / 2, 68, { navy: "#0b1738", gold: "#e6c987", ink: "#f6f2e8" });
    }

    // right area
    ctx.textAlign = "left";
    ctx.fillStyle = "#5d6170";
    ctx.font = `600 24px ${MONO_FONT}`;
    drawSpacedText(ctx, `LOCKER ${String(lockerIndex + 1).padStart(2, "0")} · SEASON ${project.year}`, 246, 62, 2.2, "left");

    const name = (project.shirtName ?? project.title).toUpperCase();
    ctx.fillStyle = "#0a1431";
    fitFont(ctx, name, 480, { weight: 800, size: 86, minSize: 42, family: DISPLAY_FONT });
    ctx.fillText(name, 244, 132);

    // accent strip
    ctx.fillStyle = project.accent;
    ctx.fillRect(246, 180, 70, 10);
    ctx.fillStyle = "#6b6f7d";
    ctx.font = `600 22px ${MONO_FONT}`;
    const meta = `${project.status.toUpperCase()} · ${project.ownership === "team" ? "TEAM PROJECT" : "INDIVIDUAL"}`;
    drawSpacedText(ctx, meta, 334, 185, 1.8, "left");

    // screw dots
    [
      [W - 28, 28],
      [W - 28, H - 28],
    ].forEach(([x, y]) => {
      ctx.beginPath();
      ctx.arc(x, y, 7, 0, Math.PI * 2);
      ctx.fillStyle = "#b5a17c";
      ctx.fill();
      ctx.strokeStyle = "rgba(0,0,0,0.25)";
      ctx.lineWidth = 2;
      ctx.stroke();
    });

    return makeTexture(canvas, { anisotropy: 8 });
  });
}

/** Transparent chest / back decal for the player's #29 kit: ABDULLAH above 29. */
export function getCharacterDecalTexture(side: "front" | "back"): THREE.CanvasTexture {
  return cached(`character-decal-${side}`, () => {
    const W = 512;
    const H = 512;
    const canvas = createCanvas(W, H);
    const ctx = get2d(canvas);
    ctx.clearRect(0, 0, W, H);

    const navy = "#0c1a3d";
    const gold = "#c8a45c";

    if (side === "front") {
      drawCrest(ctx, 108, 104, 52, { navy: "#0b1738", gold, ink: "#f6f2e8" });
      ctx.fillStyle = navy;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = `800 23px ${DISPLAY_FONT}`;
      drawSpacedText(ctx, "PORTFOLIO", 404, 106, 1.4, "center");

      fitFont(ctx, "ABDULLAH", 300, { weight: 700, size: 48, family: DISPLAY_FONT });
      drawSpacedText(ctx, "ABDULLAH", 256, 214, 6, "center");

      ctx.font = `900 250px ${DISPLAY_FONT}`;
      ctx.lineJoin = "round";
      ctx.strokeStyle = "rgba(200,164,92,0.9)";
      ctx.lineWidth = 6;
      ctx.strokeText("29", 256, 366);
      ctx.fillStyle = navy;
      ctx.fillText("29", 256, 366);
    } else {
      ctx.fillStyle = navy;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      fitFont(ctx, "ABDULLAH", 420, { weight: 800, size: 92, family: DISPLAY_FONT });
      drawSpacedText(ctx, "ABDULLAH", 256, 112, 8, "center");

      // arc of small stars under the name
      ctx.fillStyle = gold;
      for (let i = -2; i <= 2; i += 1) {
        ctx.beginPath();
        ctx.arc(256 + i * 30, 164, i === 0 ? 5 : 3.5, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.font = `900 300px ${DISPLAY_FONT}`;
      ctx.strokeStyle = "rgba(200,164,92,0.9)";
      ctx.lineWidth = 7;
      ctx.strokeText("29", 256, 336);
      ctx.fillStyle = navy;
      ctx.fillText("29", 256, 336);

      ctx.fillStyle = rgbaText(navy, 0.7);
      ctx.font = `600 24px ${MONO_FONT}`;
      drawSpacedText(ctx, "PORTFOLIO", 256, 474, 6, "center");
    }

    return makeTexture(canvas, { anisotropy: 8 });
  });
}

function rgbaText(hex: string, alpha: number): string {
  return hexToRgba(hex, alpha);
}

/** Small shorts number decal. */
export function getShortsDecalTexture(): THREE.CanvasTexture {
  return cached("shorts-decal", () => {
    const canvas = createCanvas(128, 128);
    const ctx = get2d(canvas);
    ctx.clearRect(0, 0, 128, 128);
    ctx.fillStyle = "#0c1a3d";
    ctx.font = `900 92px ${DISPLAY_FONT}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("29", 64, 68);
    return makeTexture(canvas);
  });
}

/** Tactical board pitch. */
export function getPitchTexture(): THREE.CanvasTexture {
  return cached("pitch", () => {
    const W = 1024;
    const H = 648;
    const canvas = createCanvas(W, H);
    const ctx = get2d(canvas);
    const rng = mulberry32(2904);

    // mowed grass stripes
    const stripes = 12;
    for (let i = 0; i < stripes; i += 1) {
      ctx.fillStyle = i % 2 === 0 ? "#2f7f4d" : "#2a7546";
      ctx.fillRect((i * W) / stripes, 0, W / stripes + 1, H);
    }
    // grass texture flecks
    for (let i = 0; i < 3600; i += 1) {
      ctx.fillStyle = hexToRgba(rng() > 0.5 ? "#8fd19a" : "#133c22", 0.05 + rng() * 0.06);
      ctx.fillRect(rng() * W, rng() * H, 2 + rng() * 4, 1 + rng() * 2);
    }
    const light = ctx.createRadialGradient(W * 0.35, H * 0.2, 40, W * 0.5, H * 0.5, W * 0.65);
    light.addColorStop(0, "rgba(255,255,230,0.16)");
    light.addColorStop(1, "rgba(0,0,0,0.28)");
    ctx.fillStyle = light;
    ctx.fillRect(0, 0, W, H);

    // white markings
    ctx.strokeStyle = "rgba(245,246,238,0.9)";
    ctx.fillStyle = "rgba(245,246,238,0.9)";
    ctx.lineWidth = 5.5;
    ctx.lineJoin = "round";
    const m = 38;
    ctx.strokeRect(m, m, W - 2 * m, H - 2 * m);
    // halfway line
    ctx.beginPath();
    ctx.moveTo(W / 2, m);
    ctx.lineTo(W / 2, H - m);
    ctx.stroke();
    // centre circle + spot
    ctx.beginPath();
    ctx.arc(W / 2, H / 2, 104, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(W / 2, H / 2, 9, 0, Math.PI * 2);
    ctx.fill();
    // penalty areas
    [true, false].forEach((left) => {
      const sign = left ? 1 : -1;
      const baseX = left ? m : W - m;
      const boxW = 190;
      const boxH = 336;
      ctx.strokeRect(left ? baseX : baseX - boxW, (H - boxH) / 2, boxW, boxH);
      const smallW = 78;
      const smallH = 170;
      ctx.strokeRect(left ? baseX : baseX - smallW, (H - smallH) / 2, smallW, smallH);
      // penalty spot
      const spotX = baseX + sign * 128;
      ctx.beginPath();
      ctx.arc(spotX, H / 2, 7, 0, Math.PI * 2);
      ctx.fill();
      // arc outside box
      ctx.beginPath();
      const arcR = 92;
      const arcX = baseX + sign * (boxW - 14);
      ctx.arc(
        arcX,
        H / 2,
        arcR,
        left ? -0.82 : Math.PI - 0.82,
        left ? 0.82 : Math.PI + 0.82,
      );
      ctx.stroke();
    });
    // corner arcs
    [
      [m, m, 0, Math.PI / 2],
      [W - m, m, Math.PI / 2, Math.PI],
      [W - m, H - m, Math.PI, Math.PI * 1.5],
      [m, H - m, Math.PI * 1.5, Math.PI * 2],
    ].forEach(([x, y, start, end]) => {
      ctx.beginPath();
      ctx.arc(x, y, 26, start, end);
      ctx.stroke();
    });

    // golden goal frames
    ctx.strokeStyle = "#e8d9a8";
    ctx.lineWidth = 8;
    ctx.strokeRect(m - 14, H / 2 - 70, 14, 140);
    ctx.strokeRect(W - m, H / 2 - 70, 14, 140);

    // board vignette
    const vig = ctx.createRadialGradient(W / 2, H / 2, H * 0.25, W / 2, H / 2, W * 0.62);
    vig.addColorStop(0, "rgba(0,0,0,0)");
    vig.addColorStop(1, "rgba(0,0,0,0.34)");
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, W, H);

    return makeTexture(canvas, { anisotropy: 8 });
  });
}

/** Round magnet cap texture. */
export function getMagnetTexture(skill: Skill): THREE.CanvasTexture {
  return cached(`magnet-${skill.id}-${skill.shortLabel}-${skill.role}`, () => {
    const S = 256;
    const canvas = createCanvas(S, S);
    const ctx = get2d(canvas);
    const color = SKILL_CATEGORY_COLORS[skill.category];
    const cx = S / 2;

    // outer disc
    ctx.beginPath();
    ctx.arc(cx, cx, 124, 0, Math.PI * 2);
    const outer = ctx.createRadialGradient(cx - 35, cx - 45, 8, cx, cx, 130);
    outer.addColorStop(0, lighten(color, 0.28));
    outer.addColorStop(1, color);
    ctx.fillStyle = outer;
    ctx.fill();

    // inner enamel
    ctx.beginPath();
    ctx.arc(cx, cx, 105, 0, Math.PI * 2);
    const inner = ctx.createLinearGradient(0, 0, S, S);
    inner.addColorStop(0, "#182a57");
    inner.addColorStop(1, "#080f24");
    ctx.fillStyle = inner;
    ctx.fill();

    // subtle sheen
    ctx.beginPath();
    ctx.arc(cx, cx, 99, Math.PI * 1.05, Math.PI * 1.62);
    ctx.strokeStyle = "rgba(255,255,255,0.28)";
    ctx.lineWidth = 6;
    ctx.lineCap = "round";
    ctx.stroke();

    // role code
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = color;
    ctx.font = `700 24px ${MONO_FONT}`;
    drawSpacedText(ctx, skill.role, cx, 66, 3, "center");

    // label
    ctx.fillStyle = "#f8f5ed";
    const label = skill.shortLabel.toUpperCase();
    const size = fitFont(ctx, label, 172, { weight: 900, size: label.length > 5 ? 52 : 62, minSize: 30, family: DISPLAY_FONT });
    ctx.font = `900 ${size}px ${DISPLAY_FONT}`;
    ctx.fillText(label, cx, 136);

    // category pips
    ctx.fillStyle = color;
    ctx.fillRect(cx - 20, 178, 40, 5);

    return makeTexture(canvas, { anisotropy: 8 });
  });
}

/** Wrap-around sports bottle label. */
export function getBottleLabelTexture(language: LanguageProfile): THREE.CanvasTexture {
  return cached(`bottle-${language.id}-${language.color}`, () => {
    const W = 512;
    const H = 256;
    const canvas = createCanvas(W, H);
    const ctx = get2d(canvas);

    const grad = ctx.createLinearGradient(0, 0, W, 0);
    grad.addColorStop(0, language.color);
    grad.addColorStop(0.35, lighten(language.color, 0.1));
    grad.addColorStop(0.5, language.color);
    grad.addColorStop(0.75, lighten(language.color, 0.06));
    grad.addColorStop(1, language.color);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // grip ridges
    ctx.fillStyle = "rgba(255,255,255,0.07)";
    for (let y = 10; y < H; y += 18) ctx.fillRect(0, y, W, 4);

    // top / bottom trims
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.fillRect(0, 0, W, 14);
    ctx.fillRect(0, H - 14, W, 14);

    // Front panel (centered; the label mesh is rotated so U=0.5 faces the room)
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#ffffff";
    const name = language.name.toUpperCase();
    const size = fitFont(ctx, name, 262, { weight: 900, size: 100, minSize: 44, family: DISPLAY_FONT });
    ctx.font = `900 ${size}px ${DISPLAY_FONT}`;
    drawSpacedText(ctx, name, 256, 128, 4, "center");

    ctx.fillStyle = "rgba(255,255,255,0.82)";
    ctx.font = `600 19px ${MONO_FONT}`;
    drawSpacedText(ctx, `MATCHDAY FUEL · ${language.shortLabel}`, 256, 202, 3.2, "center");

    // repeated side marks (visible when the bottle rotates around the crate)
    ctx.save();
    ctx.fillStyle = "rgba(255,255,255,0.55)";
    ctx.font = `700 30px ${DISPLAY_FONT}`;
    ctx.textAlign = "center";
    ctx.fillText("FUEL", 42, 128);
    ctx.fillText("FUEL", 470, 128);
    ctx.restore();

    return makeTexture(canvas, { anisotropy: 8 });
  });
}

/** Coach's clipboard team sheet rendered from portfolio data. */
export function getClipboardTexture(): THREE.CanvasTexture {
  return cached("clipboard", () => {
    const W = 640;
    const H = 900;
    const canvas = createCanvas(W, H);
    const ctx = get2d(canvas);
    const education = portfolioData.profile.education;
    const rng = mulberry32(77);

    // paper
    ctx.fillStyle = "#f2eee3";
    ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 1200; i += 1) {
      ctx.fillStyle = hexToRgba(rng() > 0.5 ? "#ffffff" : "#7c6e56", 0.035);
      ctx.fillRect(rng() * W, rng() * H, 2, 2);
    }

    // header band
    ctx.fillStyle = "#0a1431";
    ctx.fillRect(0, 0, W, 156);
    drawCrest(ctx, 78, 78, 46);
    ctx.fillStyle = "#f6f2e8";
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.font = `900 50px ${DISPLAY_FONT}`;
    ctx.fillText("MATCHDAY TEAM SHEET", 146, 74);
    ctx.fillStyle = "#a9c2ff";
    ctx.font = `600 16px ${MONO_FONT}`;
    drawSpacedText(ctx, "ABDULLAH · SOFTWARE ENGINEERING", 148, 106, 2.2, "left");
    ctx.fillStyle = "rgba(255,255,255,0.34)";
    ctx.font = `500 14px ${MONO_FONT}`;
    drawSpacedText(ctx, "UET TAXILA · PORTFOLIO PROFILE", 148, 134, 1.6, "left");

    let y = 196;

    const section = (title: string, accent = "#3f66d8") => {
      ctx.fillStyle = "#0a1431";
      ctx.font = `800 34px ${DISPLAY_FONT}`;
      ctx.textAlign = "left";
      ctx.fillText(title, 44, y);
      ctx.fillStyle = accent;
      ctx.fillRect(44, y + 10, 72, 5);
      ctx.fillStyle = "rgba(10,20,49,0.16)";
      ctx.fillRect(126, y + 12, W - 170, 2);
      y += 42;
    };

    const entry = education.entries[0];
    section("01 · EDUCATION");
    if (entry) {
      ctx.fillStyle = "#0a1431";
      fitFont(ctx, entry.degree, W - 120, { weight: 700, size: 28, family: BODY_FONT, minSize: 18 });
      ctx.fillText(entry.degree, 44, y);
      y += 30;
      ctx.fillStyle = "#5b6070";
      fitFont(ctx, `${entry.institution}  ·  ${entry.period}`, W - 110, {
        weight: 600,
        size: 19,
        family: BODY_FONT,
        minSize: 14,
      });
      ctx.fillText(`${entry.institution}  ·  ${entry.period}`, 44, y);
      y += 27;
      ctx.font = `500 18px ${BODY_FONT}`;
      ctx.fillStyle = "#4b5060";
      wrapText(ctx, entry.details, W - 88).slice(0, 2).forEach((line) => {
        ctx.fillText(line, 44, y);
        y += 23;
      });
    } else {
      ctx.fillStyle = "#5b6070";
      ctx.font = `500 19px ${BODY_FONT}`;
      ctx.fillText("Education details will be added here.", 44, y);
      y += 26;
    }
    y += 14;

    // 02 — focus areas, derived from the verified headline and bio
    const focusItems = [
      "AI Agents & Tool Calling",
      "AI & ML",
      "Software Engineering",
      "Agent Orchestration & Applied AI",
    ];
    section("02 · FOCUS AREAS");
    ctx.font = `500 20px ${BODY_FONT}`;
    focusItems.forEach((item) => {
      ctx.fillStyle = "#3f66d8";
      ctx.beginPath();
      ctx.arc(54, y - 7, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#262c3d";
      fitFont(ctx, item, W - 110, { weight: 500, size: 20, family: BODY_FONT, minSize: 15 });
      ctx.fillText(item, 72, y);
      y += 27;
    });
    y += 12;

    // 03 — verified honours only (top three entries)
    const verified = getVerifiedAchievements().slice(0, 3);
    section("03 · VERIFIED HONOURS");
    if (verified.length > 0) {
      verified.forEach((item) => {
        ctx.fillStyle = "#3f66d8";
        ctx.beginPath();
        ctx.arc(54, y - 7, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#262c3d";
        fitFont(ctx, item.title, W - 104, { weight: 600, size: 19, family: BODY_FONT, minSize: 14 });
        ctx.fillText(item.title, 72, y);
        y += 21;
        ctx.fillStyle = "#6b6f7d";
        fitFont(ctx, `${item.category} · ${item.organisation} · ${item.date}`, W - 104, {
          weight: 500,
          size: 14,
          family: BODY_FONT,
          minSize: 11,
        });
        ctx.fillText(`${item.category} · ${item.organisation} · ${item.date}`, 72, y);
        y += 25;
      });
    } else {
      ctx.fillStyle = "#5b6070";
      ctx.font = `500 18px ${BODY_FONT}`;
      ctx.fillText("Verified honours will appear on this sheet.", 44, y);
      y += 24;
    }
    y += 8;

    section("04 · CERTIFICATIONS & EVENTS");
    ctx.fillStyle = "#4b5060";
    ctx.font = `500 17px ${BODY_FONT}`;
    wrapText(ctx, education.certificationsNote, W - 88).slice(0, 2).forEach((line) => {
      ctx.fillText(line, 44, y);
      y += 22;
    });

    // signature line
    ctx.strokeStyle = "rgba(10,20,49,0.35)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(44, H - 102);
    ctx.lineTo(240, H - 102);
    ctx.stroke();
    ctx.fillStyle = "#5b6070";
    ctx.font = `600 15px ${MONO_FONT}`;
    drawSpacedText(ctx, "PLAYER SIGNATURE", 44, H - 78, 2, "left");

    // verified profile seal (no placeholder tape)
    drawCrest(ctx, W - 80, H - 70, 30, { flat: true });
    ctx.fillStyle = "#0a1431";
    ctx.textAlign = "right";
    ctx.font = `700 15px ${MONO_FONT}`;
    drawSpacedText(ctx, "ABDULLAH · UET TAXILA", W - 126, H - 74, 1.6, "right");
    ctx.fillStyle = "#6b6f7d";
    ctx.font = `500 13px ${MONO_FONT}`;
    drawSpacedText(ctx, "VERIFIED PROFILE · 2026", W - 126, H - 52, 1.4, "right");

    // fold crease
    ctx.fillStyle = "rgba(0,0,0,0.06)";
    ctx.fillRect(0, H / 2 - 2, W, 4);
    ctx.fillStyle = "rgba(255,255,255,0.2)";
    ctx.fillRect(0, H / 2 + 2, W, 2);

    return makeTexture(canvas, { anisotropy: 8 });
  });
}

/** Kraft tag attached to the boots, listing dev tools. */
export function getBootTagTexture(tools: ToolProfile[]): THREE.CanvasTexture {
  return cached(`boot-tag-${tools.map((t) => t.id).join("-")}`, () => {
    const W = 512;
    const H = 320;
    const canvas = createCanvas(W, H);
    const ctx = get2d(canvas);

    roundRectPath(ctx, 6, 6, W - 12, H - 12, 22);
    ctx.fillStyle = "#efe7d5";
    ctx.fill();
    ctx.strokeStyle = "#b89d6c";
    ctx.lineWidth = 5;
    ctx.stroke();

    // hole
    ctx.beginPath();
    ctx.arc(54, 54, 17, 0, Math.PI * 2);
    ctx.fillStyle = "#0b132b";
    ctx.fill();
    ctx.strokeStyle = "#c8a45c";
    ctx.lineWidth = 5;
    ctx.stroke();

    ctx.fillStyle = "#0a1431";
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.font = `900 46px ${DISPLAY_FONT}`;
    ctx.fillText("KIT BAG · TOOLS", 92, 70);
    ctx.fillStyle = "#b08a3c";
    ctx.font = `600 17px ${MONO_FONT}`;
    drawSpacedText(ctx, "MATCHDAY DEPLOYMENT KIT", 94, 98, 2.2, "left");

    // two-column tool list
    const half = Math.ceil(tools.length / 2);
    tools.forEach((tool, i) => {
      const col = i < half ? 0 : 1;
      const row = i < half ? i : i - half;
      const x = 44 + col * 236;
      const y = 152 + row * 34;
      ctx.fillStyle = "#0a1431";
      ctx.font = `700 22px ${BODY_FONT}`;
      ctx.fillText(tool.name, x + 20, y);
      ctx.beginPath();
      ctx.arc(x + 5, y - 7, 4, 0, Math.PI * 2);
      ctx.fillStyle = "#b08a3c";
      ctx.fill();
    });

    ctx.strokeStyle = "rgba(10,20,49,0.25)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(30, H - 48);
    ctx.lineTo(W - 30, H - 48);
    ctx.stroke();
    ctx.fillStyle = "#7c6a45";
    ctx.font = `600 15px ${MONO_FONT}`;
    drawSpacedText(ctx, "ABDULLAH · DEVELOPER TOOLKIT", 44, H - 22, 1.6, "left");

    return makeTexture(canvas, { anisotropy: 8 });
  });
}

/** Stylised modern football texture (equirectangular). */
export function getBallTexture(): THREE.CanvasTexture {
  return cached("ball", () => {
    const W = 1024;
    const H = 512;
    const canvas = createCanvas(W, H);
    const ctx = get2d(canvas);

    const base = ctx.createLinearGradient(0, 0, 0, H);
    base.addColorStop(0, "#f7f4ec");
    base.addColorStop(0.5, "#f1ede3");
    base.addColorStop(1, "#e4dfd3");
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, W, H);

    // subtle leather grain
    const rng = mulberry32(11);
    for (let i = 0; i < 1600; i += 1) {
      ctx.fillStyle = hexToRgba(rng() > 0.5 ? "#ffffff" : "#6b665b", 0.04);
      ctx.fillRect(rng() * W, rng() * H, 2, 2);
    }

    const drawPoly = (cx: number, cy: number, rx: number, ry: number, sides: number, rot: number) => {
      ctx.beginPath();
      for (let i = 0; i < sides; i += 1) {
        const a = rot + (i / sides) * Math.PI * 2;
        const px = cx + Math.cos(a) * rx;
        const py = cy + Math.sin(a) * ry;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };

    // panels on a hex-like layout
    const cols = 8;
    const rows = 4;
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const cx = (c + (r % 2 === 0 ? 0.5 : 0)) * (W / cols) + 20;
        const cy = 64 + r * 128 + (c % 2 === 0 ? 8 : -6);
        const rx = 62;
        const ry = 56;
        const dark = (r + c) % 3 === 0;
        const accent = (r + c) % 7 === 3;
        drawPoly(cx, cy, rx, ry, 6, Math.PI / 6);
        if (dark) {
          ctx.fillStyle = "#0e1d4a";
          ctx.fill();
          drawPoly(cx, cy, rx * 0.55, ry * 0.55, 6, Math.PI / 6);
          ctx.strokeStyle = "rgba(200,164,92,0.85)";
          ctx.lineWidth = 4;
          ctx.stroke();
        } else if (accent) {
          ctx.fillStyle = "#263ea8";
          ctx.fill();
        } else {
          ctx.fillStyle = "rgba(255,255,255,0.4)";
          ctx.fill();
        }
        ctx.strokeStyle = "#14224d";
        ctx.lineWidth = 4.5;
        drawPoly(cx, cy, rx, ry, 6, Math.PI / 6);
        ctx.stroke();
      }
    }

    // small gold star motifs between panels
    ctx.fillStyle = "#c8a45c";
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const px = (c + 0.5) * (W / cols) + 20;
        const py = 64 + r * 128 + 64;
        if ((r + c) % 2 === 0) {
          ctx.beginPath();
          ctx.arc(px, py, 6, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // Portfolio crest on the front-facing band
    drawCrest(ctx, W * 0.5, H * 0.5, 44);

    return makeTexture(canvas, { anisotropy: 8 });
  });
}
