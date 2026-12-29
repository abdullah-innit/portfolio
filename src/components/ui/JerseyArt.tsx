import { useId } from "react";
import type { Project } from "@/types/portfolio";
import { KIT_PALETTES } from "@/lib/kits";

function Motif({ motif, color }: { motif: Project["motif"]; color: string }) {
  switch (motif) {
    case "pitch":
      return (
        <g fill="none" stroke={color} strokeWidth="2.2" opacity="0.3">
          <line x1="100" y1="42" x2="100" y2="208" />
          <circle cx="100" cy="124" r="30" />
          <circle cx="100" cy="124" r="2.6" fill={color} />
          <rect x="54" y="42" width="92" height="32" />
        </g>
      );
    case "grid":
      return (
        <g fill="none" stroke={color} strokeWidth="1.6" opacity="0.24">
          {[70, 90, 110, 130, 150, 170, 190].map((x) => (
            <line key={`v-${x}`} x1={x} y1="30" x2={x} y2="212" />
          ))}
          {[70, 100, 130, 160, 190].map((y) => (
            <line key={`h-${y}`} x1="20" y1={y} x2="180" y2={y} />
          ))}
        </g>
      );
    case "orbit":
      return (
        <g fill="none" stroke={color} strokeWidth="2" opacity="0.28">
          <ellipse cx="100" cy="118" rx="68" ry="26" transform="rotate(-24 100 118)" />
          <ellipse cx="100" cy="118" rx="68" ry="26" transform="rotate(36 100 118)" />
          <circle cx="100" cy="118" r="42" />
          <circle cx="150" cy="80" r="4" fill={color} />
        </g>
      );
    case "wave":
      return (
        <g fill="none" stroke={color} strokeWidth="2.4" opacity="0.28" strokeLinecap="round">
          <path d="M22 150 C 46 126, 70 174, 100 150 S 154 126, 178 150" />
          <path d="M22 168 C 46 144, 70 192, 100 168 S 154 144, 178 168" />
          <path d="M22 186 C 46 162, 70 210, 100 186 S 154 162, 178 186" />
        </g>
      );
    case "pulse":
      return (
        <g fill="none" stroke={color} strokeWidth="2.6" opacity="0.34" strokeLinejoin="round" strokeLinecap="round">
          <path d="M22 152 L 64 152 L 76 132 L 90 174 L 104 118 L 118 158 L 128 152 L 178 152" />
        </g>
      );
    case "crown":
      return (
        <g fill="none" stroke={color} strokeWidth="2.2" opacity="0.3" strokeLinejoin="round">
          <path d="M62 86 L 56 62 L 76 74 L 100 52 L 124 74 L 144 62 L 138 86 Z" />
          <line x1="62" y1="94" x2="138" y2="94" />
          <circle cx="100" cy="46" r="3" fill={color} />
        </g>
      );
    default:
      return null;
  }
}

/**
 * 2D SVG shirt used in project panels, Quick Roster, fallback and empty states.
 * Mirrors the 3D kit textures: kit variant, motif and shirt name, plus an
 * optional squad number only when the project explicitly configures one.
 */
export function JerseyArt({
  project,
  className,
  showName = true,
}: {
  project: Project;
  className?: string;
  showName?: boolean;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const palette = KIT_PALETTES[project.kit] ?? KIT_PALETTES.home;
  const shirtPath =
    "M100 22 C 87 30 70 33 50 33 L 14 60 L 36 100 L 55 85 L 55 198 Q 100 211 145 198 L 145 85 L 164 100 L 186 60 L 150 33 C 130 33 113 30 100 22 Z";
  const gradId = `jersey-grad-${uid}`;
  const clipId = `jersey-clip-${uid}`;
  const name = (project.shirtName ?? project.title).toUpperCase();
  const longName = name.length > 9;
  const squadNumber = project.squadNumber?.trim();
  const hasNumber = Boolean(squadNumber);
  const nameSize = hasNumber ? (longName ? 15 : 18) : longName ? 20 : 24;
  const nameY = hasNumber ? 92 : 106;

  return (
    <svg
      viewBox="0 0 200 220"
      className={className}
      role="img"
      aria-label={
        squadNumber
          ? `${project.title} ${project.kit} kit shirt, number ${squadNumber}`
          : `${project.title} ${project.kit} kit shirt`
      }
      focusable="false"
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={palette.base} />
          <stop offset="1" stopColor={palette.base2} />
        </linearGradient>
        <clipPath id={clipId}>
          <path d={shirtPath} />
        </clipPath>
      </defs>

      {/* Soft drop shadow */}
      <path d={shirtPath} transform="translate(0 5)" fill="#000" opacity="0.25" />
      {/* Shirt body */}
      <path d={shirtPath} fill={`url(#${gradId})`} />
      <g clipPath={`url(#${clipId})`}>
        <Motif motif={project.motif} color={palette.pattern} />
        {/* subtle diagonal shading */}
        <path d="M0 0 L 90 0 L 30 220 L 0 220 Z" fill="#ffffff" opacity="0.06" />
        <path d="M200 0 L 150 0 L 200 130 Z" fill="#000000" opacity="0.1" />
        {/* project accent pinstripe on the hem */}
        <rect x="48" y="193" width="104" height="4" fill={project.accent} opacity="0.9" />
      </g>

      {/* Trims */}
      <path d={shirtPath} fill="none" stroke={palette.trim} strokeWidth="2.6" strokeLinejoin="round" />
      {/* Sleeve cuffs */}
      <path d="M 15 61 L 37 101" fill="none" stroke={palette.trim} strokeWidth="5" strokeLinecap="round" />
      <path d="M 185 61 L 163 101" fill="none" stroke={palette.trim} strokeWidth="5" strokeLinecap="round" />
      <path d="M 18 56 L 40 96" fill="none" stroke={palette.accent} strokeWidth="1.6" strokeLinecap="round" />
      <path d="M 182 56 L 160 96" fill="none" stroke={palette.accent} strokeWidth="1.6" strokeLinecap="round" />

      {/* Collar */}
      <path
        d="M 79 27 Q 100 42 121 27 Q 112 44 100 46 Q 88 44 79 27 Z"
        fill={palette.panel}
        stroke={palette.trim}
        strokeWidth="2.2"
      />
      <path d="M 84 31 Q 100 43 116 31" fill="none" stroke={palette.accent} strokeWidth="1.5" />

      {/* Project shirt name */}
      {showName ? (
        <text
          x="100"
          y={nameY}
          textAnchor="middle"
          fontFamily="'Barlow Condensed', 'Arial Narrow', sans-serif"
          fontWeight="800"
          fontSize={nameSize}
          letterSpacing="0.6"
          fill={palette.ink}
          textLength={longName && hasNumber ? 76 : undefined}
          lengthAdjust={longName && hasNumber ? "spacingAndGlyphs" : undefined}
        >
          {name}
        </text>
      ) : null}

      {/* Optional squad number — only rendered when explicitly configured on the project */}
      {squadNumber ? (
        <>
          <text
            x="100"
            y={showName ? 162 : 150}
            textAnchor="middle"
            fontFamily="'Barlow Condensed', 'Arial Narrow', sans-serif"
            fontWeight="900"
            fontSize={showName ? 62 : 76}
            fill={palette.ink}
            stroke={palette.accent}
            strokeWidth="1.1"
            paintOrder="stroke"
          >
            {squadNumber}
          </text>
          <rect
            x="72"
            y="170"
            width="56"
            height="2.4"
            rx="1.2"
            fill={palette.accent}
            opacity="0.9"
          />
        </>
      ) : showName ? (
        <rect x="82" y="122" width="36" height="2.4" rx="1.2" fill={palette.accent} opacity="0.9" />
      ) : null}
    </svg>
  );
}
