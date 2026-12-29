"use client";

import { MousePointer2 } from "lucide-react";
import { useExperienceStore } from "@/lib/store";

/**
 * Desktop exploration HUD: contextual hover hints from the 3D scene and a
 * gentle home-room prompt for pointer users. Purely informational and
 * pointer-events: none so it never blocks the canvas.
 */
export function Hud() {
  const layout = useExperienceStore((s) => s.layout);
  const phase = useExperienceStore((s) => s.phase);
  const zone = useExperienceStore((s) => s.zone);
  const selectedProjectId = useExperienceStore((s) => s.selectedProjectId);
  const hoverHint = useExperienceStore((s) => s.hoverHint);
  const contactOpen = useExperienceStore((s) => s.contactOpen);
  const tunnelBusy = useExperienceStore((s) => s.tunnelBusy);
  const rosterOpen = useExperienceStore((s) => s.rosterOpen);

  if (layout !== "desktop" || phase !== "explore" || contactOpen || tunnelBusy || rosterOpen) {
    return null;
  }

  const showHome = zone === "home" && !selectedProjectId;
  const showLockerHint = zone === "lockers" && Boolean(hoverHint) && !selectedProjectId;
  if (!showHome && !showLockerHint) return null;

  return (
    <div
      className={`hud${showLockerHint ? " hud--above-rail" : ""}`}
      data-testid="hud-hint"
      role="status"
      aria-live="polite"
    >
      <MousePointer2 size={14} aria-hidden="true" />
      {hoverHint ? (
        <span data-testid="hud-hover-text">{hoverHint}</span>
      ) : (
        <span>
          Click a glowing jersey, the matchday table, the honours screen or the tunnel, or open{" "}
          <strong>Quick Roster</strong> for a keyboard-first overview.
        </span>
      )}
    </div>
  );
}
