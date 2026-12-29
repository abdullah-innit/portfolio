import * as THREE from "three";
import { getBrandImage } from "@/lib/brandAssets";

export const DISPLAY_FONT = '"Barlow Condensed", "Arial Narrow", sans-serif';
export const BODY_FONT = '"Manrope Variable", "Manrope", sans-serif';
export const MONO_FONT = '"JetBrains Mono Variable", "JetBrains Mono", monospace';

export function createCanvas(width: number, height: number): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

export function get2d(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2D canvas context is unavailable");
  return ctx;
}

export function makeTexture(
  canvas: HTMLCanvasElement,
  options: {
    anisotropy?: number;
    wrapS?: THREE.Wrapping;
    wrapT?: THREE.Wrapping;
    repeat?: [number, number];
  } = {},
): THREE.CanvasTexture {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = options.anisotropy ?? 8;
  texture.wrapS = options.wrapS ?? THREE.ClampToEdgeWrapping;
  texture.wrapT = options.wrapT ?? THREE.ClampToEdgeWrapping;
  if (options.repeat) texture.repeat.set(options.repeat[0], options.repeat[1]);
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}

/** Deterministic pseudo-random generator so textures look consistent. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

export function fitFont(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  opts: {
    weight?: number | string;
    family?: string;
    size: number;
    minSize?: number;
    style?: string;
  },
): number {
  const { weight = 800, family = DISPLAY_FONT, size, minSize = 12, style = "" } = opts;
  let current = size;
  while (current > minSize) {
    ctx.font = `${style} ${weight} ${current}px ${family}`;
    if (ctx.measureText(text).width <= maxWidth) break;
    current -= 2;
  }
  ctx.font = `${style} ${weight} ${current}px ${family}`;
  return current;
}

/** Draw text with manual letter spacing (works across all canvas implementations). */
export function drawSpacedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  spacing: number,
  align: "left" | "center" | "right" = "left",
): number {
  const chars = Array.from(text);
  const widths = chars.map((char) => ctx.measureText(char).width);
  const total = widths.reduce((sum, w) => sum + w, 0) + spacing * Math.max(0, chars.length - 1);
  let cursor = x;
  if (align === "center") cursor = x - total / 2;
  if (align === "right") cursor = x - total;
  const prevAlign = ctx.textAlign;
  ctx.textAlign = "left";
  chars.forEach((char, i) => {
    ctx.fillText(char, cursor, y);
    cursor += widths[i] + spacing;
  });
  ctx.textAlign = prevAlign;
  return total;
}

export function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace("#", "");
  const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean;
  const num = parseInt(full, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function lighten(hex: string, amount: number): string {
  const clean = hex.replace("#", "");
  const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean;
  const num = parseInt(full, 16);
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  const r = clamp(((num >> 16) & 255) + 255 * amount);
  const g = clamp(((num >> 8) & 255) + 255 * amount);
  const b = clamp((num & 255) + 255 * amount);
  return `rgb(${r}, ${g}, ${b})`;
}

/**
 * Draw the real supplied monogram inside a midnight-navy / metallic-silver /
 * electric-blue roundel. Only the pale corners of the supplied image are
 * clipped; the mark itself keeps its native proportions.
 */
function drawMarkBadge(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  mark: HTMLImageElement,
  options: {
    navy?: string;
    blue?: string;
    flat?: boolean;
  },
): void {
  ctx.save();
  ctx.translate(cx, cy);

  if (!options.flat) {
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.38)";
    ctx.shadowBlur = r * 0.16;
    ctx.shadowOffsetY = r * 0.06;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = options.navy ?? "#0b1738";
    ctx.fill();
    ctx.restore();
  }

  // metallic silver outer rim
  const rim = ctx.createLinearGradient(-r, -r, r, r);
  rim.addColorStop(0, "#ffffff");
  rim.addColorStop(0.28, "#d7e2f8");
  rim.addColorStop(0.52, "#8fa1c7");
  rim.addColorStop(0.76, "#e8efff");
  rim.addColorStop(1, "#6d7fa6");
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fillStyle = rim;
  ctx.fill();

  // midnight navy enamel rim
  const navy = ctx.createLinearGradient(-r, -r, r, r);
  navy.addColorStop(0, "#16295f");
  navy.addColorStop(0.55, options.navy ?? "#0b1738");
  navy.addColorStop(1, "#040918");
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.925, 0, Math.PI * 2);
  ctx.fillStyle = navy;
  ctx.fill();

  // electric-blue accent hairline
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.882, 0, Math.PI * 2);
  ctx.strokeStyle = hexToRgba(options.blue ?? "#3f6dff", 0.9);
  ctx.lineWidth = Math.max(1.5, r * 0.042);
  ctx.stroke();

  // pale inner disc
  const disc = ctx.createRadialGradient(-r * 0.25, -r * 0.3, r * 0.05, 0, 0, r * 0.86);
  disc.addColorStop(0, "#f8fbff");
  disc.addColorStop(0.7, "#e7f0ff");
  disc.addColorStop(1, "#cfdcf5");
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.855, 0, Math.PI * 2);
  ctx.fillStyle = disc;
  ctx.fill();

  // real monogram clipped to the disc
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.855, 0, Math.PI * 2);
  ctx.clip();
  const size = r * 1.62;
  ctx.drawImage(mark, -size / 2, -size / 2, size, size);
  ctx.restore();

  // subtle glass highlight on the rim
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.962, Math.PI * 1.08, Math.PI * 1.72);
  ctx.strokeStyle = "rgba(255,255,255,0.55)";
  ctx.lineWidth = Math.max(1, r * 0.025);
  ctx.stroke();

  ctx.restore();
}

/**
 * Abdullah | Portfolio crest. Prefers the real supplied monogram inside a
 * navy / silver / electric-blue roundel; falls back to the original generated
 * vector roundel only if the image is unavailable. It never carries a number.
 */
export function drawCrest(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  options: {
    gold?: string;
    navy?: string;
    ink?: string;
    blue?: string;
    flat?: boolean;
  } = {},
): void {
  const gold = options.gold ?? "#d0ad68";
  const navy = options.navy ?? "#0b1738";
  const ink = options.ink ?? "#f6f2e8";
  const blue = options.blue ?? "#233ea8";

  const mark = getBrandImage("mark");
  if (mark) {
    drawMarkBadge(ctx, cx, cy, r, mark, { navy, blue, flat: options.flat });
    return;
  }

  ctx.save();
  ctx.translate(cx, cy);

  // soft outer shadow
  if (!options.flat) {
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.35)";
    ctx.shadowBlur = r * 0.14;
    ctx.shadowOffsetY = r * 0.05;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = navy;
    ctx.fill();
    ctx.restore();
  }

  // outer gold ring
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fillStyle = gold;
  ctx.fill();

  // navy enamel body
  const body = ctx.createLinearGradient(-r, -r, r, r);
  body.addColorStop(0, "#14265e");
  body.addColorStop(0.55, navy);
  body.addColorStop(1, "#060d22");
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.895, 0, Math.PI * 2);
  ctx.fillStyle = body;
  ctx.fill();

  // royal blue inner sash
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.86, 0, Math.PI * 2);
  ctx.clip();
  ctx.globalAlpha = 0.55;
  ctx.fillStyle = blue;
  ctx.beginPath();
  ctx.moveTo(-r, r * 0.2);
  ctx.lineTo(r, -r * 0.7);
  ctx.lineTo(r, -r * 0.28);
  ctx.lineTo(-r, r * 0.62);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // thin gold inner ring
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.78, 0, Math.PI * 2);
  ctx.strokeStyle = gold;
  ctx.lineWidth = r * 0.026;
  ctx.stroke();

  // coronet star (5-point)
  const starY = -r * 0.49;
  const starR = r * 0.15;
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const angle = -Math.PI / 2 + (i * Math.PI) / 5;
    const radius = i % 2 === 0 ? starR : starR * 0.42;
    const px = Math.cos(angle) * radius;
    const py = starY + Math.sin(angle) * radius;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = gold;
  ctx.fill();

  // flanking dots
  [-1, 1].forEach((dir) => {
    ctx.beginPath();
    ctx.arc(dir * r * 0.21, -r * 0.54, r * 0.03, 0, Math.PI * 2);
    ctx.fillStyle = gold;
    ctx.fill();
  });

  // single stylised A
  ctx.beginPath();
  ctx.moveTo(0, -r * 0.27);
  ctx.lineTo(r * 0.335, r * 0.46);
  ctx.lineTo(r * 0.165, r * 0.46);
  ctx.lineTo(0, r * 0.135);
  ctx.lineTo(-r * 0.165, r * 0.46);
  ctx.lineTo(-r * 0.335, r * 0.46);
  ctx.closePath();
  ctx.fillStyle = ink;
  ctx.fill();
  ctx.fillRect(-r * 0.2, r * 0.25, r * 0.4, r * 0.075);

  // baseline bar
  ctx.fillStyle = gold;
  ctx.fillRect(-r * 0.335, r * 0.565, r * 0.67, Math.max(2, r * 0.055));

  ctx.restore();
}

/** Procedural wood texture with long grain streaks. Cached by key. */
const woodCache = new Map<string, THREE.CanvasTexture>();

export function getWoodTexture(
  key: "walnut" | "dark-walnut" | "oak" | "light-oak" | "mahogany",
  grain: "horizontal" | "vertical" = "horizontal",
  repeat: [number, number] = [1, 1],
): THREE.CanvasTexture {
  const cacheKey = `${key}-${grain}-${repeat.join("x")}`;
  const cached = woodCache.get(cacheKey);
  if (cached) return cached;

  const palettes: Record<string, [string, string, string]> = {
    walnut: ["#5a3a26", "#3d2517", "#7d5638"],
    "dark-walnut": ["#352116", "#1f120b", "#573828"],
    oak: ["#b08859", "#8a633c", "#d0aa79"],
    "light-oak": ["#c8a474", "#9f7c51", "#e2c295"],
    mahogany: ["#6a3222", "#3f1b11", "#904b32"],
  };
  const [base, dark, light] = palettes[key];
  const canvas = createCanvas(1024, 512);
  const ctx = get2d(canvas);
  const rng = mulberry32(key.length * 991 + grain.length * 37);

  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 1024, 512);

  // wide tonal bands
  for (let i = 0; i < 16; i += 1) {
    const band = 20 + rng() * 80;
    const y = rng() * 512;
    ctx.fillStyle = hexToRgba(rng() > 0.5 ? dark : light, 0.08 + rng() * 0.12);
    ctx.fillRect(0, y, 1024, band);
  }

  // fine grain lines
  for (let i = 0; i < 340; i += 1) {
    const y = rng() * 512;
    const x0 = rng() * 1024 - 100;
    const len = 180 + rng() * 700;
    const amp = 2 + rng() * 6;
    ctx.beginPath();
    ctx.moveTo(x0, y);
    for (let x = 0; x <= len; x += 32) {
      ctx.lineTo(x0 + x, y + Math.sin((x + i * 13) * 0.01) * amp + (rng() - 0.5) * 3);
    }
    ctx.strokeStyle = hexToRgba(rng() > 0.45 ? dark : light, 0.05 + rng() * 0.16);
    ctx.lineWidth = 0.6 + rng() * 2.2;
    ctx.stroke();
  }

  // subtle knots
  for (let i = 0; i < 3; i += 1) {
    const kx = 120 + rng() * 780;
    const ky = 80 + rng() * 352;
    for (let ring = 0; ring < 4; ring += 1) {
      ctx.beginPath();
      ctx.ellipse(kx, ky, 14 + ring * 9, 5 + ring * 3.2, 0.1, 0, Math.PI * 2);
      ctx.strokeStyle = hexToRgba(dark, 0.14 - ring * 0.025);
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
  }

  // soft sheen
  const sheen = ctx.createLinearGradient(0, 0, 1024, 512);
  sheen.addColorStop(0, "rgba(255,255,255,0.06)");
  sheen.addColorStop(0.5, "rgba(255,255,255,0)");
  sheen.addColorStop(1, "rgba(0,0,0,0.10)");
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, 1024, 512);

  if (grain === "vertical") {
    const rotated = createCanvas(512, 1024);
    const rctx = get2d(rotated);
    rctx.translate(256, 512);
    rctx.rotate(Math.PI / 2);
    rctx.drawImage(canvas, -512, -256);
    const tex = makeTexture(rotated, { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, repeat });
    woodCache.set(cacheKey, tex);
    return tex;
  }

  const tex = makeTexture(canvas, { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, repeat });
  woodCache.set(cacheKey, tex);
  return tex;
}

/** Soft radial falloff texture, used for glows, fake shadows and dust sprites. */
const radialCache = new Map<string, THREE.CanvasTexture>();

export function getRadialTexture(
  kind: "glow" | "shadow" | "dust",
  color = "#ffffff",
): THREE.CanvasTexture {
  const key = `${kind}-${color}`;
  const cached = radialCache.get(key);
  if (cached) return cached;
  const size = 128;
  const canvas = createCanvas(size, size);
  const ctx = get2d(canvas);
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  if (kind === "shadow") {
    g.addColorStop(0, "rgba(0,0,0,0.62)");
    g.addColorStop(0.45, "rgba(0,0,0,0.34)");
    g.addColorStop(1, "rgba(0,0,0,0)");
  } else if (kind === "dust") {
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.25, "rgba(255,255,255,0.75)");
    g.addColorStop(0.6, "rgba(255,255,255,0.16)");
    g.addColorStop(1, "rgba(255,255,255,0)");
  } else {
    g.addColorStop(0, hexToRgba(color, 1));
    g.addColorStop(0.28, hexToRgba(color, 0.5));
    g.addColorStop(0.62, hexToRgba(color, 0.14));
    g.addColorStop(1, hexToRgba(color, 0));
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  radialCache.set(key, tex);
  return tex;
}
