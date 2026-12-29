import * as THREE from "three";
import { getBrandImage } from "@/lib/brandAssets";
import {
  BODY_FONT,
  DISPLAY_FONT,
  MONO_FONT,
  createCanvas,
  drawCrest,
  drawSpacedText,
  fitFont,
  get2d,
  hexToRgba,
  makeTexture,
  mulberry32,
  wrapText,
} from "./common";

const cache = new Map<string, THREE.CanvasTexture>();

function cached(key: string, factory: () => THREE.CanvasTexture): THREE.CanvasTexture {
  const existing = cache.get(key);
  if (existing) return existing;
  const created = factory();
  cache.set(key, created);
  return created;
}

/* ────────────────────────────────────────────────────────────────────────────
 *  FLOOR — light oak planks, navy border and a huge inlaid portfolio emblem
 * ──────────────────────────────────────────────────────────────────────────── */
export function getFloorTexture(resolution: 1024 | 1536 | 2048 = 2048): THREE.CanvasTexture {
  return cached(`floor-${resolution}`, () => {
    const W = resolution;
    const H = Math.round(resolution * (14 / 18));
    const canvas = createCanvas(W, H);
    const ctx = get2d(canvas);
    const rng = mulberry32(29042026);
    const wx = (x: number) => ((x + 9) / 18) * W;
    const wz = (z: number) => ((z + 7) / 14) * H;

    // Base tone
    ctx.fillStyle = "#b99a77";
    ctx.fillRect(0, 0, W, H);

    // Planks running along Z (vertical on canvas)
    const plankWidth = W / 40;
    const tones = ["#bea07d", "#b39370", "#c6a886", "#ab8b68", "#b99a76", "#c1a381"];
    for (let i = 0; i < 40; i += 1) {
      const x = i * plankWidth;
      ctx.fillStyle = tones[Math.floor(rng() * tones.length)];
      ctx.fillRect(x, 0, plankWidth + 1, H);

      // tonal variation within plank
      const grad = ctx.createLinearGradient(x, 0, x + plankWidth, 0);
      grad.addColorStop(0, "rgba(255,255,255,0.05)");
      grad.addColorStop(0.5, "rgba(255,255,255,0)");
      grad.addColorStop(1, "rgba(40,20,5,0.09)");
      ctx.fillStyle = grad;
      ctx.fillRect(x, 0, plankWidth, H);

      // grain
      for (let g = 0; g < 5; g += 1) {
        const gx = x + rng() * plankWidth;
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        for (let y = 0; y <= H; y += 48) {
          ctx.lineTo(gx + Math.sin(y * 0.008 + i + g) * 3 + (rng() - 0.5) * 2, y);
        }
        ctx.strokeStyle = hexToRgba(g < 3 ? "#5f4129" : "#f2dfc2", 0.05 + rng() * 0.08);
        ctx.lineWidth = 1 + rng() * 1.5;
        ctx.stroke();
      }

      // plank seams
      ctx.fillStyle = "rgba(52,32,18,0.34)";
      ctx.fillRect(x, 0, 1.6, H);
      ctx.fillStyle = "rgba(255,245,225,0.10)";
      ctx.fillRect(x + 1.6, 0, 1.2, H);

      // butt joints
      let y = (i % 2) * 140 + rng() * 100;
      while (y < H) {
        ctx.fillStyle = "rgba(45,27,14,0.42)";
        ctx.fillRect(x, y, plankWidth, 1.6);
        y += 260 + rng() * 200;
      }
    }

    // Soft vignette + light pools from overhead lighting
    const pool1 = ctx.createRadialGradient(wx(0), wz(1.8), 20, wx(0), wz(1.8), W * 0.46);
    pool1.addColorStop(0, "rgba(255,246,228,0.24)");
    pool1.addColorStop(1, "rgba(255,246,228,0)");
    ctx.fillStyle = pool1;
    ctx.fillRect(0, 0, W, H);
    const vignette = ctx.createRadialGradient(W / 2, H * 0.52, H * 0.25, W / 2, H * 0.52, W * 0.68);
    vignette.addColorStop(0, "rgba(8,12,26,0)");
    vignette.addColorStop(1, "rgba(8,12,26,0.43)");
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, W, H);

    // Outer navy border + brass inlay lines
    const border = W * 0.03;
    ctx.fillStyle = "#0a1226";
    ctx.fillRect(0, 0, W, border);
    ctx.fillRect(0, H - border, W, border);
    ctx.fillRect(0, 0, border, H);
    ctx.fillRect(W - border, 0, border, H);

    const brass = Math.max(2, W * 0.0022);
    ctx.strokeStyle = "#c9a760";
    ctx.lineWidth = brass;
    ctx.strokeRect(border + brass, border + brass, W - 2 * (border + brass), H - 2 * (border + brass));
    ctx.strokeStyle = "rgba(201,167,96,0.35)";
    ctx.lineWidth = Math.max(1, brass * 0.5);
    ctx.strokeRect(border * 1.8, border * 1.8, W - border * 3.6, H - border * 3.6);

    // ── Central floor emblem ────────────────────────────────────────────────
    const cx = wx(0);
    const cy = wz(2.75);
    const R = (2.05 / 18) * W;
    const total = W / 18;
    const m = (meters: number) => meters * total;

    // drop shadow
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.45)";
    ctx.shadowBlur = m(0.22);
    ctx.shadowOffsetY = m(0.06);
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.fillStyle = "#0a132c";
    ctx.fill();
    ctx.restore();

    // outer gold rim
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.strokeStyle = "#d5b36b";
    ctx.lineWidth = m(0.055);
    ctx.stroke();

    // navy ring
    ctx.beginPath();
    ctx.arc(cx, cy, R - m(0.06), 0, Math.PI * 2);
    ctx.fillStyle = "#0c1634";
    ctx.fill();
    ctx.strokeStyle = "rgba(213,179,107,0.55)";
    ctx.lineWidth = m(0.022);
    ctx.stroke();

    // royal blue enamel field
    const disc = ctx.createRadialGradient(cx - R * 0.2, cy - R * 0.3, R * 0.1, cx, cy, R * 0.86);
    disc.addColorStop(0, "#2c46b8");
    disc.addColorStop(0.55, "#162a78");
    disc.addColorStop(1, "#0b1440");
    ctx.beginPath();
    ctx.arc(cx, cy, R - m(0.14), 0, Math.PI * 2);
    ctx.fillStyle = disc;
    ctx.fill();

    // geometric star rays
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = "rgba(213,179,107,0.28)";
    ctx.lineWidth = Math.max(1.5, m(0.014));
    for (let i = 0; i < 24; i += 1) {
      const a = (i / 24) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * R * 0.43, Math.sin(a) * R * 0.43);
      ctx.lineTo(Math.cos(a) * R * 0.83, Math.sin(a) * R * 0.83);
      ctx.stroke();
    }
    ctx.restore();

    // micro pattern in the text ring area
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, R - m(0.15), 0, Math.PI * 2);
    ctx.arc(cx, cy, R * 0.64, 0, Math.PI * 2, true);
    ctx.clip();
    ctx.strokeStyle = "rgba(255,255,255,0.055)";
    ctx.lineWidth = 1;
    for (let i = -40; i < 40; i += 1) {
      ctx.beginPath();
      ctx.moveTo(cx - R + i * 22, cy - R);
      ctx.lineTo(cx - R + i * 22 + R * 2, cy + R);
      ctx.stroke();
    }
    ctx.restore();

    // ring lines
    [R - m(0.14), R - m(0.155), R * 0.645, R * 0.63].forEach((radius, i) => {
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.strokeStyle = i % 2 === 0 ? "#d5b36b" : "rgba(213,179,107,0.65)";
      ctx.lineWidth = i % 2 === 0 ? m(0.024) : m(0.012);
      ctx.stroke();
    });

    // Top arc (upright for the viewer at the entrance).
    {
      const text = "ABDULLAH";
      const radius = R * 0.75;
      ctx.save();
      ctx.font = `800 ${m(0.34)}px ${DISPLAY_FONT}`;
      ctx.fillStyle = "#f4f0e6";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.shadowColor = "rgba(0,0,0,0.35)";
      ctx.shadowBlur = 6;
      const chars = Array.from(text);
      const widths = chars.map((ch) => ctx.measureText(ch).width * 1.12);
      const totalAngle = widths.reduce((s, w) => s + w, 0) / radius;
      let cursor = -Math.PI / 2 - totalAngle / 2;
      chars.forEach((ch, i) => {
        const w = widths[i];
        const a = cursor + w / 2 / radius;
        ctx.save();
        ctx.translate(cx + Math.cos(a) * radius, cy + Math.sin(a) * radius);
        ctx.rotate(a + Math.PI / 2);
        ctx.fillText(ch, 0, 0);
        ctx.restore();
        cursor += w / radius;
      });
      ctx.restore();
    }

    // Bottom arc text (upright along bottom).
    {
      const text = "PORTFOLIO";
      const radius = R * 0.755;
      ctx.save();
      ctx.font = `600 ${m(0.155)}px ${MONO_FONT}`;
      ctx.fillStyle = "#d5b36b";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const chars = Array.from(text);
      const widths = chars.map((ch) => ctx.measureText(ch).width * 1.18);
      const totalAngle = widths.reduce((s, w) => s + w, 0) / radius;
      let cursor = Math.PI / 2 + totalAngle / 2;
      chars.forEach((ch, i) => {
        const w = widths[i];
        const a = cursor - w / 2 / radius;
        ctx.save();
        ctx.translate(cx + Math.cos(a) * radius, cy + Math.sin(a) * radius);
        ctx.rotate(a - Math.PI / 2);
        ctx.fillText(ch, 0, 0);
        ctx.restore();
        cursor -= w / radius;
      });
      ctx.restore();
    }

    // side stars in the ring
    [-1, 1].forEach((dir) => {
      ctx.save();
      ctx.translate(cx + dir * R * 0.75, cy);
      ctx.fillStyle = "#d5b36b";
      ctx.beginPath();
      for (let i = 0; i < 8; i += 1) {
        const a = (i / 8) * Math.PI * 2;
        const rr = i % 2 === 0 ? m(0.11) : m(0.035);
        ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    });

    // inner cream disc + crest
    ctx.beginPath();
    ctx.arc(cx, cy, R * 0.6, 0, Math.PI * 2);
    ctx.fillStyle = "#f2eee4";
    ctx.fill();
    ctx.strokeStyle = "#c9a760";
    ctx.lineWidth = m(0.03);
    ctx.stroke();

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, R * 0.54, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(12,22,52,0.25)";
    ctx.lineWidth = m(0.012);
    ctx.stroke();
    ctx.restore();
    drawCrest(ctx, cx, cy, R * 0.43);

    // compass diamonds outside the emblem
    for (let i = 0; i < 4; i += 1) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const dx = cx + Math.cos(a) * (R + m(0.2));
      const dy = cy + Math.sin(a) * (R + m(0.2));
      ctx.save();
      ctx.translate(dx, dy);
      ctx.rotate(a + Math.PI / 4);
      ctx.fillStyle = "#c9a760";
      ctx.fillRect(-m(0.07), -m(0.07), m(0.14), m(0.14));
      ctx.strokeStyle = "rgba(10,18,38,0.6)";
      ctx.lineWidth = 2;
      ctx.strokeRect(-m(0.07), -m(0.07), m(0.14), m(0.14));
      ctx.restore();
    }

    return makeTexture(canvas, { anisotropy: 16 });
  });
}

/* ────────────────────────────────────────────────────────────────────────────
 *  ROYAL BLUE / VIOLET UPPER WALL BAND (inspired by the reference photo)
 * ──────────────────────────────────────────────────────────────────────────── */
export function getBlueBandTexture(): THREE.CanvasTexture {
  return cached("blue-band", () => {
    const W = 2048;
    const H = 256;
    const canvas = createCanvas(W, H);
    const ctx = get2d(canvas);

    const grad = ctx.createLinearGradient(0, 0, W, 0);
    grad.addColorStop(0, "#1b2bd6");
    grad.addColorStop(0.24, "#3c27cc");
    grad.addColorStop(0.5, "#1a34e0");
    grad.addColorStop(0.74, "#4b25b9");
    grad.addColorStop(1, "#1b2bd6");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // glossy diagonal light streaks
    for (let i = 0; i < 9; i += 1) {
      ctx.save();
      ctx.translate(i * 280 - 100, 0);
      ctx.transform(1, 0, -0.55, 1, 0, 0);
      const lightGrad = ctx.createLinearGradient(0, 0, 80, 0);
      lightGrad.addColorStop(0, "rgba(255,255,255,0)");
      lightGrad.addColorStop(0.5, "rgba(180,200,255,0.20)");
      lightGrad.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = lightGrad;
      ctx.fillRect(0, 0, 80, H);
      ctx.restore();
    }

    // subtle diagonal grid
    ctx.strokeStyle = "rgba(255,255,255,0.07)";
    ctx.lineWidth = 1;
    for (let x = -H; x < W + H; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + H, H);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x + H, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }

    // repeated wordmarks
    ctx.textBaseline = "middle";
    const items = [
      { text: "ABDULLAH", size: 92, weight: 900, family: DISPLAY_FONT, alpha: 0.88, spacing: 12 },
      { text: "PORTFOLIO", size: 58, weight: 800, family: DISPLAY_FONT, alpha: 0.72, spacing: 14 },
      { text: "SOFTWARE ENGINEERING · AI & ML", size: 22, weight: 600, family: MONO_FONT, alpha: 0.62, spacing: 4 },
    ];
    for (let i = 0; i < 4; i += 1) {
      const item = items[i % items.length];
      ctx.font = `${item.weight} ${item.size}px ${item.family}`;
      ctx.fillStyle = `rgba(240,245,255,${item.alpha})`;
      drawSpacedText(ctx, item.text, 250 + i * 512, H * 0.5, item.spacing, "center");
    }

    // little stars between phrases
    for (let i = 0; i < 4; i += 1) {
      ctx.save();
      ctx.translate(512 + i * 512, H * 0.5);
      ctx.fillStyle = "#dbe6ff";
      ctx.beginPath();
      for (let j = 0; j < 8; j += 1) {
        const a = (j / 8) * Math.PI * 2;
        const rr = j % 2 === 0 ? 18 : 6;
        ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // top and bottom luminous edges
    const edge = ctx.createLinearGradient(0, 0, 0, H);
    edge.addColorStop(0, "rgba(180,200,255,0.45)");
    edge.addColorStop(0.06, "rgba(255,255,255,0)");
    edge.addColorStop(0.93, "rgba(255,255,255,0)");
    edge.addColorStop(1, "rgba(8,10,40,0.55)");
    ctx.fillStyle = edge;
    ctx.fillRect(0, 0, W, H);

    return makeTexture(canvas, {
      wrapS: THREE.RepeatWrapping,
      anisotropy: 8,
    });
  });
}

/* ────────────────────────────────────────────────────────────────────────────
 *  LUMINOUS CEILING CANOPY WITH WATERMARK EMBLEM
 * ──────────────────────────────────────────────────────────────────────────── */
export function getCeilingTexture(): THREE.CanvasTexture {
  return cached("ceiling", () => {
    const W = 1024;
    const H = 768;
    const canvas = createCanvas(W, H);
    const ctx = get2d(canvas);

    const bg = ctx.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, W * 0.7);
    bg.addColorStop(0, "#ffffff");
    bg.addColorStop(0.55, "#f8f5ee");
    bg.addColorStop(1, "#ece6da");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // diffuse seam lines (stretched fabric ceiling)
    ctx.strokeStyle = "rgba(30,40,70,0.045)";
    ctx.lineWidth = 2;
    for (let i = 1; i < 6; i += 1) {
      ctx.beginPath();
      ctx.moveTo((W / 6) * i, 0);
      ctx.lineTo((W / 6) * i, H);
      ctx.stroke();
    }
    for (let i = 1; i < 4; i += 1) {
      ctx.beginPath();
      ctx.moveTo(0, (H / 4) * i);
      ctx.lineTo(W, (H / 4) * i);
      ctx.stroke();
    }

    // inset line
    ctx.strokeStyle = "rgba(190,160,100,0.5)";
    ctx.lineWidth = 5;
    ctx.strokeRect(28, 28, W - 56, H - 56);
    ctx.strokeStyle = "rgba(10,20,50,0.22)";
    ctx.lineWidth = 2;
    ctx.strokeRect(44, 44, W - 88, H - 88);

    // watermark crest (faded, as if embossed into the fabric)
    ctx.save();
    ctx.globalAlpha = 0.2;
    drawCrest(ctx, W / 2, H / 2, 120, { flat: true, navy: "#c9c6c2", blue: "#b7b9c8", gold: "#b9a583", ink: "#f7f4ee" });
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = 0.3;
    ctx.font = `700 24px ${DISPLAY_FONT}`;
    ctx.fillStyle = "#7c7f8d";
    ctx.textAlign = "center";
    drawSpacedText(ctx, "ABDULLAH | PORTFOLIO", W / 2, H - 74, 5, "center");
    ctx.restore();

    return makeTexture(canvas);
  });
}

/* ────────────────────────────────────────────────────────────────────────────
 *  ABDULLAH WALL POSTER (left of the broadcast screen)
 *  Real portrait + monogram, navy / silver / electric-blue art direction.
 *  Never pairs the name with a shirt number.
 * ──────────────────────────────────────────────────────────────────────────── */
export function getPosterTexture(): THREE.CanvasTexture {
  return cached("poster", () => {
    const W = 768;
    const H = 1440;
    const canvas = createCanvas(W, H);
    const ctx = get2d(canvas);

    // midnight navy → electric blue backdrop
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, "#14286f");
    bg.addColorStop(0.42, "#0c1a4c");
    bg.addColorStop(1, "#050b22");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // stadium light rays
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    for (let i = 0; i < 6; i += 1) {
      const g = ctx.createLinearGradient(0, 0, W * 0.5, H);
      g.addColorStop(0, "rgba(150,178,255,0.32)");
      g.addColorStop(0.5, "rgba(84,110,255,0.05)");
      g.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(80 + i * 120, 0);
      ctx.lineTo(40 + i * 120, 0);
      ctx.lineTo(360 + i * 80, H * 0.7);
      ctx.lineTo(520 + i * 70, H * 0.7);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // faint diagonal pattern
    ctx.save();
    ctx.globalAlpha = 0.07;
    ctx.strokeStyle = "#b9cbff";
    ctx.lineWidth = 2;
    for (let x = -H; x < W; x += 46) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + H, H);
      ctx.stroke();
    }
    ctx.restore();

    // top crest & label
    drawCrest(ctx, 98, 96, 48);
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#f2f6ff";
    ctx.font = `700 25px ${MONO_FONT}`;
    drawSpacedText(ctx, "PLAYER PROFILE", 168, 84, 4, "left");
    ctx.fillStyle = "#a9c2ff";
    ctx.font = `600 17px ${MONO_FONT}`;
    drawSpacedText(ctx, "SEASON 2026 · UET TAXILA", 168, 114, 2.6, "left");

    // portrait card
    const px = 56;
    const py = 164;
    const pw = W - 112;
    const ph = 800;
    const portrait = getBrandImage("portrait");

    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.5)";
    ctx.shadowBlur = 34;
    ctx.shadowOffsetY = 16;
    ctx.beginPath();
    ctx.roundRect(px, py, pw, ph, 26);
    ctx.fillStyle = "#0d1b45";
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(px, py, pw, ph, 26);
    ctx.clip();
    if (portrait) {
      const iw = portrait.naturalWidth;
      const ih = portrait.naturalHeight;
      const boxRatio = pw / ph;
      const imgRatio = iw / ih;
      if (imgRatio > boxRatio) {
        const sw = ih * boxRatio;
        ctx.drawImage(portrait, (iw - sw) / 2, 0, sw, ih, px, py, pw, ph);
      } else {
        const sh = iw / boxRatio;
        ctx.drawImage(portrait, 0, (ih - sh) * 0.25, iw, sh, px, py, pw, ph);
      }
    } else {
      const fallback = ctx.createLinearGradient(px, py, px + pw, py + ph);
      fallback.addColorStop(0, "#243a8f");
      fallback.addColorStop(1, "#0b1338");
      ctx.fillStyle = fallback;
      ctx.fillRect(px, py, pw, ph);
      ctx.fillStyle = "rgba(238,243,255,0.7)";
      ctx.font = `900 260px ${DISPLAY_FONT}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("A", px + pw / 2, py + ph / 2);
    }

    // lower gradient + name strip
    const shade = ctx.createLinearGradient(0, py + ph * 0.58, 0, py + ph);
    shade.addColorStop(0, "rgba(5,10,28,0)");
    shade.addColorStop(1, "rgba(5,10,28,0.74)");
    ctx.fillStyle = shade;
    ctx.fillRect(px, py + ph * 0.5, pw, ph * 0.5);

    ctx.fillStyle = "#f2f6ff";
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.font = `800 30px ${DISPLAY_FONT}`;
    drawSpacedText(ctx, "ABDULLAH", px + 26, py + ph - 28, 4, "left");
    ctx.fillStyle = "#a9c2ff";
    ctx.font = `600 17px ${MONO_FONT}`;
    drawSpacedText(ctx, "SOFTWARE ENGINEERING", px + 26, py + ph - 58, 2.2, "left");
    ctx.restore();

    ctx.beginPath();
    ctx.roundRect(px, py, pw, ph, 26);
    ctx.strokeStyle = "rgba(185,203,255,0.62)";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = "#6d8bff";
    ctx.fillRect(px, py, 96, 6);
    ctx.fillRect(px, py, 6, 64);

    // name + positioning
    ctx.fillStyle = "#f4f7ff";
    fitFont(ctx, "ABDULLAH", W - 112, { weight: 900, size: 156, family: DISPLAY_FONT });
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.fillText("ABDULLAH", W / 2, 1108);

    ctx.fillStyle = "#6d8bff";
    ctx.fillRect(W / 2 - 72, 1134, 144, 6);

    ctx.fillStyle = "#dbe6ff";
    ctx.font = `700 31px ${DISPLAY_FONT}`;
    drawSpacedText(ctx, "BS SOFTWARE ENGINEERING · UET TAXILA", W / 2, 1182, 2.2, "center");
    ctx.fillStyle = "#9db8ff";
    ctx.font = `600 20px ${MONO_FONT}`;
    drawSpacedText(ctx, "AI AGENTS · AI & ML · SOFTWARE ENGINEERING", W / 2, 1222, 1.4, "center");

    // stat row
    const stats = [
      { value: "06", label: "LOCKER PROJECTS" },
      { value: "11", label: "CORE SKILLS" },
      { value: "10", label: "VERIFIED HONOURS" },
    ];
    stats.forEach((stat, i) => {
      const cx = 152 + i * 232;
      const y = 1268;
      ctx.fillStyle = "rgba(255,255,255,0.055)";
      ctx.strokeStyle = "rgba(169,194,255,0.3)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(cx - 98, y, 196, 84, 12);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#f2f6ff";
      ctx.font = `900 46px ${DISPLAY_FONT}`;
      ctx.textAlign = "left";
      ctx.fillText(stat.value, cx - 82, y + 56);
      ctx.fillStyle = "#a9c2ff";
      ctx.font = `600 17px ${DISPLAY_FONT}`;
      ctx.textAlign = "center";
      drawSpacedText(ctx, stat.label, cx, y + 42, 2, "center");
    });

    ctx.fillStyle = "rgba(222,232,255,0.6)";
    ctx.font = `600 19px ${MONO_FONT}`;
    drawSpacedText(ctx, "PORTFOLIO · MATCHDAY READY", W / 2, 1394, 3, "center");

    // metallic silver frame with electric inner hairline
    ctx.strokeStyle = "rgba(222,232,255,0.82)";
    ctx.lineWidth = 8;
    ctx.strokeRect(16, 16, W - 32, H - 32);
    ctx.strokeStyle = "rgba(109,139,255,0.55)";
    ctx.lineWidth = 2;
    ctx.strokeRect(34, 34, W - 68, H - 68);

    return makeTexture(canvas);
  });
}

/* ────────────────────────────────────────────────────────────────────────────
 *  WALL PLAQUE — ABDULLAH (real monogram, no shirt number)
 * ──────────────────────────────────────────────────────────────────────────── */
export function getBrandPlaqueTexture(): THREE.CanvasTexture {
  return cached("brand-plaque", () => {
    const W = 640;
    const H = 800;
    const canvas = createCanvas(W, H);
    const ctx = get2d(canvas);

    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, "#122154");
    bg.addColorStop(0.55, "#0a1436");
    bg.addColorStop(1, "#050a1e");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // metallic silver frame + electric inner line
    ctx.strokeStyle = "#dbe6ff";
    ctx.lineWidth = 10;
    ctx.strokeRect(18, 18, W - 36, H - 36);
    ctx.strokeStyle = "rgba(109,139,255,0.75)";
    ctx.lineWidth = 3;
    ctx.strokeRect(40, 40, W - 80, H - 80);

    // radial light behind the mark
    const glow = ctx.createRadialGradient(W / 2, H * 0.36, 20, W / 2, H * 0.36, W * 0.62);
    glow.addColorStop(0, "rgba(86,116,255,0.42)");
    glow.addColorStop(1, "rgba(86,116,255,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    // real monogram badge
    drawCrest(ctx, W / 2, 268, 148);

    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = "#f4f7ff";
    ctx.font = `900 74px ${DISPLAY_FONT}`;
    drawSpacedText(ctx, "ABDULLAH", W / 2, 544, 12, "center");

    ctx.fillStyle = "#6d8bff";
    ctx.fillRect(W / 2 - 46, 570, 92, 5);

    ctx.fillStyle = "#dbe6ff";
    ctx.font = `700 30px ${DISPLAY_FONT}`;
    drawSpacedText(ctx, "SOFTWARE ENGINEERING", W / 2, 622, 2.6, "center");

    ctx.fillStyle = "#9db8ff";
    ctx.font = `600 20px ${MONO_FONT}`;
    drawSpacedText(ctx, "AI AGENTS · AI & ML", W / 2, 664, 2.4, "center");

    ctx.fillStyle = "rgba(222,232,255,0.55)";
    ctx.font = `600 17px ${MONO_FONT}`;
    drawSpacedText(ctx, "UET TAXILA · PORTFOLIO", W / 2, 722, 2.4, "center");

    return makeTexture(canvas);
  });
}

/* ────────────────────────────────────────────────────────────────────────────
 *  TUNNEL SIGNAGE & LIGHT AT THE END OF THE TUNNEL
 * ──────────────────────────────────────────────────────────────────────────── */
export function getTunnelSignTexture(): THREE.CanvasTexture {
  return cached("tunnel-sign", () => {
    const W = 1024;
    const H = 160;
    const canvas = createCanvas(W, H);
    const ctx = get2d(canvas);

    ctx.fillStyle = "#070d22";
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "#a9c2ff";
    ctx.lineWidth = 4;
    ctx.strokeRect(6, 6, W - 12, H - 12);

    ctx.fillStyle = "#f5f2ea";
    ctx.font = `800 64px ${DISPLAY_FONT}`;
    ctx.textBaseline = "middle";
    drawSpacedText(ctx, "PLAYERS' TUNNEL", 70, H / 2 + 4, 10, "left");

    ctx.fillStyle = "#a9c2ff";
    ctx.font = `700 26px ${MONO_FONT}`;
    drawSpacedText(ctx, "TO THE PITCH", W - 130, H / 2 + 2, 4, "right");

    // arrow
    ctx.strokeStyle = "#a9c2ff";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(W - 108, H / 2);
    ctx.lineTo(W - 44, H / 2);
    ctx.moveTo(W - 64, H / 2 - 18);
    ctx.lineTo(W - 44, H / 2);
    ctx.lineTo(W - 64, H / 2 + 18);
    ctx.stroke();

    return makeTexture(canvas);
  });
}

export function getTunnelEndTexture(): THREE.CanvasTexture {
  return cached("tunnel-end", () => {
    const W = 512;
    const H = 512;
    const canvas = createCanvas(W, H);
    const ctx = get2d(canvas);
    const g = ctx.createRadialGradient(W / 2, H * 0.45, 10, W / 2, H * 0.5, W * 0.62);
    g.addColorStop(0, "#ffffff");
    g.addColorStop(0.32, "#f4f7ff");
    g.addColorStop(0.62, "#bfd0ff");
    g.addColorStop(0.86, "#5f77ff");
    g.addColorStop(1, "#1a2470");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    return makeTexture(canvas);
  });
}

/* ────────────────────────────────────────────────────────────────────────────
 *  PLAYER TUNNEL MURAL — vertical text panels inside the corridor
 * ──────────────────────────────────────────────────────────────────────────── */
export function getTunnelWallTexture(): THREE.CanvasTexture {
  return cached("tunnel-wall", () => {
    const W = 1024;
    const H = 512;
    const canvas = createCanvas(W, H);
    const ctx = get2d(canvas);
    const g = ctx.createLinearGradient(0, 0, W, 0);
    g.addColorStop(0, "#080f2a");
    g.addColorStop(0.5, "#15235f");
    g.addColorStop(1, "#0a1233");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    // glowing vertical slats
    for (let i = 0; i < 9; i += 1) {
      const x = 40 + i * 118;
      ctx.fillStyle = i % 2 === 0 ? "rgba(92,116,255,0.16)" : "rgba(140,110,255,0.10)";
      ctx.fillRect(x, 0, 42, H);
    }

    ctx.save();
    ctx.translate(W / 2, H / 2);
    ctx.fillStyle = "rgba(245,247,255,0.9)";
    ctx.font = `900 150px ${DISPLAY_FONT}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    drawSpacedText(ctx, "ABDULLAH", 0, -54, 14, "center");
    ctx.fillStyle = "#a9c2ff";
    ctx.font = `600 30px ${MONO_FONT}`;
    drawSpacedText(ctx, "SOFTWARE ENGINEERING · AI AGENTS · AI & ML", 0, 46, 4, "center");
    ctx.fillStyle = "rgba(213,224,255,0.72)";
    ctx.font = `600 21px ${MONO_FONT}`;
    drawSpacedText(ctx, "PORTFOLIO · EVERY PROJECT STARTS HERE", 0, 96, 3.4, "center");
    ctx.restore();

    // glowing top / bottom trim
    ctx.fillStyle = "rgba(160,185,255,0.55)";
    ctx.fillRect(0, 10, W, 6);
    ctx.fillRect(0, H - 16, W, 6);

    return makeTexture(canvas);
  });
}

/* ────────────────────────────────────────────────────────────────────────────
 *  ENTRANCE PORTAL SIGN (outside the dressing-room doors)
 * ──────────────────────────────────────────────────────────────────────────── */
export function getDoorSignTexture(): THREE.CanvasTexture {
  return cached("door-sign", () => {
    const W = 1536;
    const H = 320;
    const canvas = createCanvas(W, H);
    const ctx = get2d(canvas);

    // transparent background — only lettering + emblem lines
    ctx.clearRect(0, 0, W, H);
    drawCrest(ctx, 190, H / 2, 96);

    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = "#f4f0e6";
    ctx.font = `900 158px ${DISPLAY_FONT}`;
    ctx.fillText("ABDULLAH", 320, 170);
    const nameWidth = ctx.measureText("ABDULLAH").width;

    ctx.fillStyle = "#b9cbff";
    ctx.fillRect(320 + nameWidth + 30, 62, 5, 108);
    ctx.font = `900 92px ${DISPLAY_FONT}`;
    ctx.fillText("PORTFOLIO", 320 + nameWidth + 62, 166);

    ctx.fillStyle = "rgba(236,240,255,0.82)";
    ctx.font = `600 34px ${MONO_FONT}`;
    drawSpacedText(ctx, "PROJECTS · SKILLS · HONOURS · CONTACT", 326, 232, 8, "left");

    // electric blue rule
    ctx.fillStyle = "#6d8bff";
    ctx.fillRect(328, 256, W - 420, 3);

    ctx.fillStyle = "rgba(236,240,255,0.55)";
    ctx.font = `600 23px ${MONO_FONT}`;
    drawSpacedText(ctx, "PLAYER ENTRANCE · MATCHDAY READY", 328, 292, 4.4, "left");

    return makeTexture(canvas, { anisotropy: 8 });
  });
}

/** Small helper used by the fallback / hero sections as a CSS data URL. */
export function getCrestDataUrl(): string {
  const canvas = createCanvas(256, 256);
  const ctx = get2d(canvas);
  drawCrest(ctx, 128, 128, 112);
  return canvas.toDataURL("image/png");
}

export { fitFont, wrapText, BODY_FONT };
