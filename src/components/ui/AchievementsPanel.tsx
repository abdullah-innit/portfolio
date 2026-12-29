"use client";

import { useRef } from "react";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import { useExperienceStore } from "@/lib/store";
import { audioEngine } from "@/lib/audio";
import { useDialogA11y } from "@/hooks/useDialogA11y";
import { AchievementsContent } from "./AchievementsContent";

/**
 * Desktop achievements / journey side panel. The 3D broadcast screen on the
 * back wall stays visible on the left while the panel presents readable cards.
 */
export function AchievementsPanel() {
  const layout = useExperienceStore((s) => s.layout);
  const zone = useExperienceStore((s) => s.zone);
  const panelOpen = useExperienceStore((s) => s.achievementsPanelOpen);
  const selectedProjectId = useExperienceStore((s) => s.selectedProjectId);
  const closeAchievements = useExperienceStore((s) => s.closeAchievements);

  const open =
    layout === "desktop" && zone === "achievements" && panelOpen && !selectedProjectId;

  return (
    <AnimatePresence>
      {open ? (
        <AchievementsPanelInner key="achievements-panel" onClose={closeAchievements} />
      ) : null}
    </AnimatePresence>
  );
}

function AchievementsPanelInner({ onClose }: { onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const reducedMotion = useExperienceStore((s) => s.reducedMotion);
  const dialogRef = useDialogA11y<HTMLElement>(true, onClose, {
    modal: true,
    initialFocusRef: closeRef,
  });

  return (
    <motion.aside
      ref={dialogRef as React.RefObject<HTMLElement>}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-labelledby="achievements-panel-title"
      className="side-panel side-panel--achievements glass glass--strong"
      data-testid="achievements-panel"
      data-panel="achievements"
      initial={{ opacity: 0, x: 44 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 44 }}
      transition={{ duration: reducedMotion ? 0 : 0.32, ease: [0.22, 1, 0.36, 1] }}
    >
      <header className="panel-head panel-head--compact">
        <div className="panel-head__text">
          <p className="eyebrow">Portfolio TV · Broadcast wall</p>
          <h2 id="achievements-panel-title" className="sr-only">
            Honours and journey
          </h2>
          <p className="panel-head__display">
            The record <span>book.</span>
          </p>
        </div>
        <div className="panel-head__actions">
          <button
            ref={closeRef}
            type="button"
            className="icon-btn icon-btn--close"
            aria-label="Close honours panel and return to the room"
            title="Close (Esc)"
            data-testid="achievements-close"
            onClick={() => {
              audioEngine.play("click");
              onClose();
            }}
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>
      </header>

      <div className="side-panel__body side-panel__body--broadcast">
        <AchievementsContent />
      </div>
    </motion.aside>
  );
}
