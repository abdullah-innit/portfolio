"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import { SkipForward } from "lucide-react";
import { useExperienceStore } from "@/lib/store";
import { audioEngine } from "@/lib/audio";

/**
 * Cinematic tunnel transition HUD. The camera follows the player down the
 * tunnel for ~3.2s; the visitor can skip at any time with the button or Esc.
 * Pointer events pass through everywhere except the small skip card.
 */
export function TunnelTransit() {
  const phase = useExperienceStore((s) => s.phase);
  const tunnelBusy = useExperienceStore((s) => s.tunnelBusy);
  const contactOpen = useExperienceStore((s) => s.contactOpen);
  const layout = useExperienceStore((s) => s.layout);
  const reducedMotion = useExperienceStore((s) => s.reducedMotion);

  const active = phase === "explore" && tunnelBusy && !contactOpen && !reducedMotion;

  const cancel = () => {
    audioEngine.play("click");
    useExperienceStore.getState().setZone(layout === "mobile" ? "lockers" : "home");
  };

  useEffect(() => {
    if (!active) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        useExperienceStore.getState().setZone(layout === "mobile" ? "lockers" : "home");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [active, layout]);

  return (
    <AnimatePresence>
      {active ? (
        <motion.div
          key="tunnel-transit"
          className="tunnel-transit"
          data-testid="tunnel-transit"
          role="status"
          aria-live="polite"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
        >
          <div className="tunnel-transit__bars" aria-hidden="true" />
          <div className="tunnel-transit__card glass glass--strong">
            <div className="tunnel-transit__text">
              <p className="eyebrow">Player tunnel</p>
              <p>Walking out toward the contact zone…</p>
            </div>
            <div className="tunnel-transit__progress" aria-hidden="true">
              <i />
            </div>
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              data-testid="tunnel-skip"
              onClick={cancel}
            >
              Skip walk
              <SkipForward size={14} aria-hidden="true" />
            </button>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
