import * as THREE from "three";
import { portfolioData } from "@/data/portfolio";
import { getBrandImage } from "@/lib/brandAssets";
import {
  getCategoryCounts,
  getMainProjects,
  getReserveProjects,
  getVerifiedAchievements,
} from "@/lib/portfolio";
import type { PortfolioData } from "@/types/portfolio";
import {
  BODY_FONT,
  DISPLAY_FONT,
  MONO_FONT,
  createCanvas,
  drawCrest,
  drawSpacedText,
  get2d,
  wrapText,
} from "@/lib/textures/common";

const W = 1280;
const H = 576;
const HEADER_H = 66;
const CONTENT_H = 454;
const TICKER_Y = 520;
const SLIDE_DURATION = 6.4;
const TRANSITION = 0.55;

const SILVER = "#eef3ff";
const ELECTRIC = "#6d8bff";
const ICE = "#a9c2ff";
const MUTED = "rgba(222,232,255,0.74)";
const FAINT_LINE = "rgba(170,190,255,0.26)";
const CARD_FILL = "rgba(255,255,255,0.055)";

export interface TacticalScreenController {
  texture: THREE.CanvasTexture;
  update: (time: number) => void;
  dispose: () => void;
}

function drawBackground(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  variant: number,
): void {
  const bg = ctx.createLinearGradient(0, 0, w, h);
  if (variant === 0) {
    bg.addColorStop(0, "#07132f");
    bg.addColorStop(0.55, "#0d1d4f");
    bg.addColorStop(1, "#13123e");
  } else if (variant === 1) {
    bg.addColorStop(0, "#0a0f28");
    bg.addColorStop(1, "#131a44");
  } else {
    bg.addColorStop(0, "#081a32");
    bg.addColorStop(0.5, "#0a1b3d");
    bg.addColorStop(1, "#241442");
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // electric blue / violet glow
  const glow = ctx.createRadialGradient(w * 0.82, h * 0.15, 20, w * 0.82, h * 0.15, w * 0.55);
  glow.addColorStop(0, "rgba(88,118,255,0.34)");
  glow.addColorStop(1, "rgba(88,118,255,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);
  const glow2 = ctx.createRadialGradient(w * 0.05, h * 0.95, 20, w * 0.05, h * 0.95, w * 0.4);
  glow2.addColorStop(0, "rgba(42,110,255,0.25)");
  glow2.addColorStop(1, "rgba(42,110,255,0)");
  ctx.fillStyle = glow2;
  ctx.fillRect(0, 0, w, h);

  // faint pitch geometry
  ctx.strokeStyle = "rgba(255,255,255,0.055)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(w * 0.67, 0);
  ctx.lineTo(w * 0.67, h);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(w * 0.67, h * 0.5, h * 0.24, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeRect(w * 0.67 - 150, h * 0.5 - 120, 150, 240);
  ctx.strokeRect(w * 0.67 + 4, h * 0.5 - 120, 150, 240);

  // diagonal hatch corner accent
  ctx.save();
  ctx.globalAlpha = 0.12;
  ctx.strokeStyle = "#a9b9ff";
  ctx.lineWidth = 2;
  for (let i = 0; i < 10; i += 1) {
    ctx.beginPath();
    ctx.moveTo(w - 20 - i * 22, 0);
    ctx.lineTo(w - 20 - i * 22 - 160, 160);
    ctx.stroke();
  }
  ctx.restore();
}

/** Draw an image with object-fit: cover semantics inside a box. */
function drawImageCover(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  focusY = 0.35,
): void {
  const iw = image.naturalWidth;
  const ih = image.naturalHeight;
  if (iw <= 0 || ih <= 0) return;
  const imgRatio = iw / ih;
  const boxRatio = w / h;
  let sw: number;
  let sh: number;
  let sx: number;
  let sy: number;
  if (imgRatio > boxRatio) {
    sh = ih;
    sw = sh * boxRatio;
    sx = (iw - sw) / 2;
    sy = 0;
  } else {
    sw = iw;
    sh = sw / boxRatio;
    sx = 0;
    sy = (ih - sh) * focusY;
  }
  ctx.drawImage(image, sx, sy, sw, sh, x, y, w, h);
}

/** Word-wrap and clamp text, adding an ellipsis when lines overflow. */
function drawClampedLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines: number,
): void {
  const lines = wrapText(ctx, text, maxWidth);
  const visible = lines.slice(0, maxLines);
  if (lines.length > maxLines && visible.length > 0) {
    let last = visible[visible.length - 1];
    while (last.length > 1 && ctx.measureText(`${last}…`).width > maxWidth) {
      last = last.slice(0, -1);
    }
    visible[visible.length - 1] = `${last.trimEnd()}…`;
  }
  visible.forEach((line, index) => ctx.fillText(line, x, y + index * lineHeight));
}

function profileEducationLine(data: PortfolioData): string {
  const entry = data.profile.education.entries[0];
  if (!entry) return "SOFTWARE ENGINEERING";
  const degree = entry.degree.toUpperCase();
  const institution = /UET|Taxila/i.test(entry.institution) ? "UET TAXILA" : entry.institution.toUpperCase();
  return `${degree} · ${institution}`;
}

function renderSlideProfile(data: PortfolioData): HTMLCanvasElement {
  const canvas = createCanvas(W, CONTENT_H);
  const ctx = get2d(canvas);
  drawBackground(ctx, W, CONTENT_H, 0);

  const mainProjects = getMainProjects(data);
  const verified = getVerifiedAchievements(data).length;

  // Kicker
  ctx.fillStyle = ICE;
  ctx.font = `600 18px ${MONO_FONT}`;
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  drawSpacedText(ctx, "PLAYER PROFILE · SEASON 2026", 52, 42, 3.2, "left");

  // Name — never paired with a shirt number
  ctx.fillStyle = SILVER;
  ctx.font = `900 112px ${DISPLAY_FONT}`;
  ctx.fillText(data.profile.name.toUpperCase(), 46, 160);

  // Divider
  const divider = ctx.createLinearGradient(52, 0, 842, 0);
  divider.addColorStop(0, "rgba(238,243,255,0.72)");
  divider.addColorStop(0.55, "rgba(109,139,255,0.55)");
  divider.addColorStop(1, "rgba(109,139,255,0)");
  ctx.fillStyle = divider;
  ctx.fillRect(52, 182, 790, 2);

  // Education
  ctx.fillStyle = "#b9cbff";
  ctx.font = `700 29px ${DISPLAY_FONT}`;
  drawSpacedText(ctx, profileEducationLine(data), 52, 222, 3.2, "left");

  // Grounded professional introduction
  ctx.fillStyle = "rgba(232,239,255,0.82)";
  ctx.font = `500 21px ${BODY_FONT}`;
  const intro =
    "At UET Taxila, building AI agent systems, automation tools and web & mobile apps. Focused on agent orchestration and applied AI.";
  const introLines = wrapText(ctx, intro, 790).slice(0, 3);
  introLines.forEach((line, index) => {
    ctx.fillText(line, 52, 260 + index * 29);
  });

  // Stat tiles
  const stats = [
    { value: String(mainProjects.length).padStart(2, "0"), label: "LOCKER PROJECTS" },
    { value: String(data.skills.length).padStart(2, "0"), label: "CORE SKILLS" },
    { value: String(verified).padStart(2, "0"), label: "VERIFIED HONOURS" },
  ];
  const tileW = 252;
  const tileH = 72;
  const startY = 352;
  stats.forEach((stat, i) => {
    const x = 52 + i * (tileW + 12);
    ctx.fillStyle = CARD_FILL;
    ctx.strokeStyle = FAINT_LINE;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(x, startY, tileW, tileH, 9);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = i === 2 ? "#b9cbff" : SILVER;
    ctx.font = `900 46px ${DISPLAY_FONT}`;
    ctx.textAlign = "left";
    ctx.fillText(stat.value, x + 16, startY + 52);

    ctx.fillStyle = "rgba(214,226,255,0.72)";
    ctx.font = `600 12.5px ${MONO_FONT}`;
    drawSpacedText(ctx, stat.label, x + 82, startY + 45, 1.2, "left");

    ctx.fillStyle = "rgba(109,139,255,0.75)";
    ctx.fillRect(x + 82, startY + 55, 54, 2.5);
  });

  // Portrait card on the right
  const cardX = 902;
  const cardY = 17;
  const cardW = 324;
  const cardH = 420;
  const cardR = 18;
  const portrait = getBrandImage("portrait");

  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.45)";
  ctx.shadowBlur = 28;
  ctx.shadowOffsetY = 10;
  ctx.beginPath();
  ctx.roundRect(cardX, cardY, cardW, cardH, cardR);
  ctx.fillStyle = "#0d1a44";
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(cardX, cardY, cardW, cardH, cardR);
  ctx.clip();
  if (portrait) {
    drawImageCover(ctx, portrait, cardX, cardY, cardW, cardH, 0.25);
  } else {
    const fallback = ctx.createLinearGradient(cardX, cardY, cardX + cardW, cardY + cardH);
    fallback.addColorStop(0, "#243a8f");
    fallback.addColorStop(1, "#0b1338");
    ctx.fillStyle = fallback;
    ctx.fillRect(cardX, cardY, cardW, cardH);
    ctx.fillStyle = "rgba(238,243,255,0.7)";
    ctx.font = `900 150px ${DISPLAY_FONT}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("A", cardX + cardW / 2, cardY + cardH / 2);
  }

  // soft lower gradient for a premium editorial finish
  const lower = ctx.createLinearGradient(0, cardY + cardH * 0.55, 0, cardY + cardH);
  lower.addColorStop(0, "rgba(5,10,28,0)");
  lower.addColorStop(1, "rgba(5,10,28,0.62)");
  ctx.fillStyle = lower;
  ctx.fillRect(cardX, cardY + cardH * 0.5, cardW, cardH * 0.5);

  // caption strip
  ctx.fillStyle = "rgba(5,10,28,0.55)";
  ctx.fillRect(cardX, cardY + cardH - 42, cardW, 42);
  ctx.fillStyle = SILVER;
  ctx.font = `700 17px ${DISPLAY_FONT}`;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  drawSpacedText(ctx, "ABDULLAH · UET TAXILA", cardX + 16, cardY + cardH - 21, 2, "left");
  ctx.fillStyle = ELECTRIC;
  ctx.beginPath();
  ctx.arc(cardX + cardW - 22, cardY + cardH - 21, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // portrait frame
  ctx.beginPath();
  ctx.roundRect(cardX, cardY, cardW, cardH, cardR);
  ctx.strokeStyle = "rgba(169,194,255,0.55)";
  ctx.lineWidth = 2;
  ctx.stroke();
  // electric corner accent
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(cardX, cardY, cardW, cardH, cardR);
  ctx.clip();
  ctx.fillStyle = ELECTRIC;
  ctx.fillRect(cardX, cardY, 64, 4);
  ctx.fillRect(cardX, cardY, 4, 44);
  ctx.restore();

  return canvas;
}

function renderSlideHonours(data: PortfolioData): HTMLCanvasElement {
  const canvas = createCanvas(W, CONTENT_H);
  const ctx = get2d(canvas);
  drawBackground(ctx, W, CONTENT_H, 1);

  const verifiedEntries = getVerifiedAchievements(data);
  const counts = getCategoryCounts(data);
  const activeCategories = counts.filter((row) => row.verified > 0).length;

  ctx.fillStyle = ICE;
  ctx.font = `600 18px ${MONO_FONT}`;
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  drawSpacedText(ctx, "CAREER BROADCAST · VERIFIED HONOURS", 52, 42, 3.2, "left");

  ctx.fillStyle = SILVER;
  ctx.font = `900 76px ${DISPLAY_FONT}`;
  ctx.fillText("HONOURS BOARD", 48, 126);

  ctx.fillStyle = MUTED;
  ctx.font = `500 20px ${BODY_FONT}`;
  const subtitle =
    verifiedEntries.length > 0
      ? `${verifiedEntries.length} verified ${verifiedEntries.length === 1 ? "entry" : "entries"} across ${activeCategories} ${activeCategories === 1 ? "category" : "categories"}: competitions, certifications, events and leadership.`
      : "Verified milestones will appear here as they are confirmed.";
  ctx.fillText(subtitle, 52, 164);

  // 4 × 2 grid of verified entries only
  const cardW = 282;
  const cardH = 112;
  const gapX = 16;
  const gapY = 14;
  const startX = 52;
  const startY = 192;
  const entries = verifiedEntries.slice(0, 8);

  entries.forEach((entry, i) => {
    const col = i % 4;
    const row = Math.floor(i / 4);
    const x = startX + col * (cardW + gapX);
    const y = startY + row * (cardH + gapY);

    ctx.fillStyle = CARD_FILL;
    ctx.strokeStyle = "rgba(169,194,255,0.34)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(x, y, cardW, cardH, 9);
    ctx.fill();
    ctx.stroke();

    // category tag
    ctx.fillStyle = ICE;
    ctx.font = `600 12.5px ${MONO_FONT}`;
    drawSpacedText(ctx, entry.category.toUpperCase(), x + 16, y + 26, 1.6, "left");

    // title, up to 2 lines
    ctx.fillStyle = SILVER;
    ctx.font = `700 19px ${DISPLAY_FONT}`;
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    drawClampedLines(ctx, entry.title, x + 16, y + 50, cardW - 32, 21, 2);

    // organisation + date
    ctx.fillStyle = "rgba(207,220,255,0.64)";
    ctx.font = `500 12.5px ${BODY_FONT}`;
    const meta = [entry.organisation, entry.date].filter(Boolean).join(" · ");
    drawClampedLines(ctx, meta, x + 16, y + 97, cardW - 32, 14, 1);

    // accent tick
    ctx.fillStyle = ELECTRIC;
    ctx.fillRect(x + 16, y + 7, 34, 2.5);
  });

  if (entries.length === 0) {
    ctx.fillStyle = CARD_FILL;
    ctx.strokeStyle = FAINT_LINE;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(startX, startY, W - startX * 2, cardH, 9);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = MUTED;
    ctx.font = `500 21px ${BODY_FONT}`;
    ctx.fillText("No verified honours have been published yet.", startX + 24, startY + 64);
  }

  ctx.fillStyle = "rgba(196,212,255,0.5)";
  ctx.font = `500 15px ${BODY_FONT}`;
  ctx.fillText(
    "Only verified entries appear on this board. No placeholder cards or invented awards.",
    52,
    CONTENT_H - 20,
  );

  return canvas;
}

function renderSlideRoadAhead(data: PortfolioData): HTMLCanvasElement {
  const canvas = createCanvas(W, CONTENT_H);
  const ctx = get2d(canvas);
  drawBackground(ctx, W, CONTENT_H, 2);

  const main = getMainProjects(data).length;
  const bench = getReserveProjects(data).length;
  const verified = getVerifiedAchievements(data).length;

  const stages = [
    {
      no: "01",
      title: "LEARN",
      detail:
        "BS Software Engineering at UET Taxila (2025 to 2029), currently in the 3rd semester.",
      color: "#a9c2ff",
    },
    {
      no: "02",
      title: "BUILD",
      detail: `${String(main).padStart(2, "0")} locker projects and ${String(bench).padStart(2, "0")} on the bench. AI agents, automation, web and mobile.`,
      color: "#eef3ff",
    },
    {
      no: "03",
      title: "COMPETE",
      detail: `${verified} verified honours, including Code With Affaq 10th place (96.2), NaSCon '26, AI CON'26 and more.`,
      color: "#6d8bff",
    },
    {
      no: "04",
      title: "NEXT",
      detail: "Focus: agent orchestration and applied AI.",
      color: "#7bdff2",
    },
  ];

  ctx.fillStyle = ICE;
  ctx.font = `600 18px ${MONO_FONT}`;
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  drawSpacedText(ctx, "CAREER BROADCAST · THE ROAD AHEAD", 52, 42, 3.2, "left");

  ctx.fillStyle = SILVER;
  ctx.font = `900 76px ${DISPLAY_FONT}`;
  ctx.fillText("THE ROAD AHEAD", 48, 126);

  ctx.fillStyle = MUTED;
  ctx.font = `500 20px ${BODY_FONT}`;
  ctx.fillText("Ground truth today, and what comes next.", 52, 164);

  // timeline
  const lineY = 268;
  const lineGrad = ctx.createLinearGradient(90, 0, W - 90, 0);
  lineGrad.addColorStop(0, "rgba(169,194,255,0.25)");
  lineGrad.addColorStop(0.5, "rgba(238,243,255,0.55)");
  lineGrad.addColorStop(1, "rgba(123,223,242,0.4)");
  ctx.strokeStyle = lineGrad;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(90, lineY);
  ctx.lineTo(W - 90, lineY);
  ctx.stroke();

  const colW = (W - 104) / 4;
  stages.forEach((stage, i) => {
    const cx = 52 + colW * i + colW / 2;
    ctx.beginPath();
    ctx.arc(cx, lineY, 22, 0, Math.PI * 2);
    ctx.fillStyle = "#08112c";
    ctx.fill();
    ctx.strokeStyle = stage.color;
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, lineY, 7, 0, Math.PI * 2);
    ctx.fillStyle = stage.color;
    ctx.fill();

    ctx.fillStyle = stage.color;
    ctx.font = `600 15px ${MONO_FONT}`;
    drawSpacedText(ctx, `PHASE ${stage.no}`, cx, lineY - 44, 2.2, "center");

    ctx.fillStyle = SILVER;
    ctx.font = `900 62px ${DISPLAY_FONT}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.fillText(stage.title, cx, lineY + 92);

    ctx.fillStyle = MUTED;
    ctx.font = `500 16.5px ${BODY_FONT}`;
    const lines = wrapText(ctx, stage.detail, colW - 34);
    lines.slice(0, 3).forEach((lineText, li) => {
      ctx.fillText(lineText, cx, lineY + 120 + li * 23);
    });
    ctx.textAlign = "left";
  });

  return canvas;
}

export function createTacticalScreen(data: PortfolioData = portfolioData): TacticalScreenController {
  const canvas = createCanvas(W, H);
  const ctx = get2d(canvas);
  const slides = [renderSlideProfile(data), renderSlideHonours(data), renderSlideRoadAhead(data)];

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = false;
  texture.needsUpdate = true;

  const tickerBase = [
    "ABDULLAH | PORTFOLIO",
    "BS SOFTWARE ENGINEERING · UET TAXILA",
    "AI AGENTS · AI & ML · SOFTWARE ENGINEERING",
    `LOCKER PROJECTS: ${String(getMainProjects(data).length).padStart(2, "0")}`,
    `VERIFIED HONOURS: ${String(getVerifiedAchievements(data).length).padStart(2, "0")}`,
    "FOCUS: AGENT ORCHESTRATION & APPLIED AI",
  ];
  const tickerText = `${tickerBase.join("  ·  ")}  ·  `;

  let lastDraw = -1;
  let slideIndex = 0;
  let lastSlideChange = 0;
  let tickerOffset = 0;

  const drawHeader = () => {
    const grad = ctx.createLinearGradient(0, 0, W, 0);
    grad.addColorStop(0, "#050a18");
    grad.addColorStop(0.6, "#0a1330");
    grad.addColorStop(1, "#10153a");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, HEADER_H);

    drawCrest(ctx, 38, HEADER_H / 2, 21, { flat: true });
    ctx.fillStyle = SILVER;
    ctx.font = `900 30px ${DISPLAY_FONT}`;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText("PORTFOLIO TV", 70, HEADER_H / 2 - 2);
    const channelWidth = ctx.measureText("PORTFOLIO TV").width;
    const dividerX = 70 + channelWidth + 18;
    ctx.fillStyle = ELECTRIC;
    ctx.fillRect(dividerX, 22, 2, 22);
    ctx.font = `600 16px ${MONO_FONT}`;
    ctx.fillStyle = "rgba(214,226,255,0.8)";
    drawSpacedText(ctx, "CAREER BROADCAST", dividerX + 18, HEADER_H / 2, 2.6, "left");

    // right side: live dot, status, clock — no demo chip
    const now = new Date();
    const time = now.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
    ctx.textAlign = "right";
    ctx.fillStyle = "#f5f7ff";
    ctx.font = `600 18px ${MONO_FONT}`;
    ctx.fillText(time, W - 30, HEADER_H / 2);

    ctx.fillStyle = ICE;
    ctx.font = `600 15px ${MONO_FONT}`;
    drawSpacedText(ctx, "MATCHDAY FEED", W - 104, HEADER_H / 2, 2.2, "right");

    ctx.beginPath();
    ctx.arc(W - 276, HEADER_H / 2, 6, 0, Math.PI * 2);
    ctx.fillStyle = "#5ee6a8";
    ctx.fill();

    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
  };

  const drawTicker = (delta: number) => {
    ctx.fillStyle = "#040814";
    ctx.fillRect(0, TICKER_Y, W, H - TICKER_Y);
    ctx.fillStyle = "rgba(109,139,255,0.6)";
    ctx.fillRect(0, TICKER_Y, W, 2);

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, TICKER_Y + 2, W - 186, H - TICKER_Y - 2);
    ctx.clip();

    ctx.font = `700 21px ${DISPLAY_FONT}`;
    ctx.fillStyle = "rgba(240,243,255,0.86)";
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    const textWidth = ctx.measureText(tickerText).width;
    tickerOffset = (tickerOffset + delta * 48) % textWidth;
    let x = -tickerOffset;
    while (x < W) {
      ctx.fillText(tickerText, x, TICKER_Y + (H - TICKER_Y) / 2 + 2);
      x += textWidth;
    }
    ctx.restore();

    // right slide indicator
    ctx.fillStyle = "rgba(5,10,24,0.94)";
    ctx.fillRect(W - 186, TICKER_Y + 2, 186, H - TICKER_Y - 2);
    ctx.fillStyle = "rgba(109,139,255,0.6)";
    ctx.fillRect(W - 186, TICKER_Y, 2, H - TICKER_Y);
    ctx.fillStyle = "#f5f7ff";
    ctx.font = `700 21px ${MONO_FONT}`;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(
      `${String(slideIndex + 1).padStart(2, "0")} / ${String(slides.length).padStart(2, "0")}`,
      W - 164,
      TICKER_Y + 28,
    );

    // progress dots
    slides.forEach((_, i) => {
      ctx.beginPath();
      ctx.roundRect(W - 164 + i * 34, TICKER_Y + 44, 26, 4, 2);
      ctx.fillStyle = i === slideIndex ? "#a9c2ff" : "rgba(255,255,255,0.22)";
      ctx.fill();
    });
  };

  const update = (time: number) => {
    if (lastDraw < 0) {
      lastDraw = time;
      lastSlideChange = time;
    }
    const delta = Math.min(0.2, time - lastDraw);
    if (time - lastDraw < 0.085) return; // ~12 fps is plenty for the broadcast UI
    lastDraw = time;

    // Slide sequencing
    if (time - lastSlideChange > SLIDE_DURATION) {
      lastSlideChange = time;
      slideIndex = (slideIndex + 1) % slides.length;
    }
    const slideElapsed = time - lastSlideChange;
    const remaining = SLIDE_DURATION - slideElapsed;
    const isEntering = slideElapsed < TRANSITION;
    const isLeaving = remaining < TRANSITION && !isEntering;

    ctx.clearRect(0, 0, W, H);
    drawHeader();

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, HEADER_H, W, CONTENT_H);
    ctx.clip();

    // Draw incoming slide (with wipe/fade in)
    if (isEntering) {
      const progress = slideElapsed / TRANSITION;
      const prev = slides[(slideIndex - 1 + slides.length) % slides.length];
      ctx.globalAlpha = 1;
      ctx.drawImage(prev, 0, HEADER_H);
      ctx.save();
      ctx.globalAlpha = 1;
      ctx.beginPath();
      const edge = progress * W;
      ctx.rect(0, HEADER_H, edge, CONTENT_H);
      ctx.clip();
      ctx.drawImage(slides[slideIndex], 0, HEADER_H);
      ctx.restore();
      // luminous wipe line
      const g = ctx.createLinearGradient(edge - 60, 0, edge + 12, 0);
      g.addColorStop(0, "rgba(140,165,255,0)");
      g.addColorStop(0.85, "rgba(180,198,255,0.55)");
      g.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = g;
      ctx.fillRect(edge - 60, HEADER_H, 72, CONTENT_H);
    } else if (isLeaving) {
      const progress = remaining / TRANSITION;
      ctx.drawImage(slides[slideIndex], 0, HEADER_H);
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - progress * 1.6);
      const prev = slides[(slideIndex - 1 + slides.length) % slides.length];
      ctx.drawImage(prev, 0, HEADER_H);
      ctx.restore();
    } else {
      ctx.drawImage(slides[slideIndex], 0, HEADER_H);
    }
    ctx.restore();

    // thin scanline sheen
    ctx.fillStyle = `rgba(160,180,255,${0.025 + 0.012 * Math.sin(time * 1.7)})`;
    ctx.fillRect(0, HEADER_H, W, 2);
    ctx.fillRect(0, HEADER_H + CONTENT_H - 2, W, 2);

    drawTicker(delta);
    texture.needsUpdate = true;
  };

  return {
    texture,
    update,
    dispose: () => {
      texture.dispose();
    },
  };
}
