"use client";

import { ArrowLeft } from "lucide-react";
import { useExperienceStore } from "@/lib/store";
import { audioEngine } from "@/lib/audio";
import { AchievementsContent } from "./AchievementsContent";

/**
 * Dedicated portrait/mobile achievements screen. Opaque broadcast interface
 * between the top bar and persistent bottom nav; the WebGL scene pauses while
 * this view is open because the canvas is fully covered.
 */
export function MobileAchievementsView() {
  const layout = useExperienceStore((s) => s.layout);
  const zone = useExperienceStore((s) => s.zone);
  const closeAchievements = useExperienceStore((s) => s.closeAchievements);

  if (layout !== "mobile" || zone !== "achievements") return null;

  return (
    <section className="achievements-view" data-testid="achievements-view" aria-label="Honours and journey">
      <div className="achievements-view__bg" aria-hidden="true" />
      <div className="achievements-view__bar">
        <button
          type="button"
          className="icon-btn"
          aria-label="Back to lockers"
          data-testid="achievements-back"
          onClick={() => {
            audioEngine.play("click");
            closeAchievements();
          }}
        >
          <ArrowLeft size={20} aria-hidden="true" />
        </button>
        <p className="eyebrow">Honours &amp; journey</p>
        <span className="achievements-view__badge">Broadcast</span>
      </div>
      <div className="achievements-view__scroll" data-scroll-region="achievements">
        <AchievementsContent />
      </div>
    </section>
  );
}
