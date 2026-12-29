"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import { SkipForward, Volume2, VolumeX } from "lucide-react";
import { useExperienceStore } from "@/lib/store";
import { portfolioData } from "@/data/portfolio";
import { audioEngine } from "@/lib/audio";
import { useSoundToggle } from "@/hooks/useSoundToggle";

/**
 * Cinematic intro presentation layer. The 3D camera, doors and lights are
 * driven in parallel by the Director; this overlay supplies the letterbox,
 * timed title cards, progress line and Skip / sound controls. Escape skips.
 */
export function IntroOverlay() {
  const phase = useExperienceStore((s) => s.phase);
  const introKey = useExperienceStore((s) => s.introKey);

  return (
    <AnimatePresence>
      {phase === "intro" ? <IntroSequence key={`intro-${introKey}`} /> : null}
    </AnimatePresence>
  );
}

function IntroSequence() {
  const skipIntro = useExperienceStore((s) => s.skipIntro);
  const { audioEnabled, toggleSound } = useSoundToggle();
  const { profile } = portfolioData;

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        skipIntro();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [skipIntro]);

  const skip = () => {
    audioEngine.play("click");
    skipIntro();
  };

  return (
    <motion.div
      className="intro-overlay"
      data-testid="intro-overlay"
      role="region"
      aria-label="Cinematic introduction"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
    >
      <div className="intro-letterbox intro-letterbox--top" aria-hidden="true" />
      <div className="intro-letterbox intro-letterbox--bottom" aria-hidden="true" />
      <div className="intro-vignette" aria-hidden="true" />
      <div className="intro-grain" aria-hidden="true" />

      <div className="intro-controls">
        {!audioEnabled ? (
          <span className="intro-sound-hint" data-testid="intro-sound-hint">
            Sound starts muted
          </span>
        ) : null}
        <button
          type="button"
          className={`icon-btn intro-icon-btn${audioEnabled ? " is-on" : ""}`}
          aria-label={audioEnabled ? "Mute sound" : "Enable sound"}
          aria-pressed={audioEnabled}
          data-testid="intro-sound-toggle"
          onClick={() => void toggleSound()}
        >
          {audioEnabled ? (
            <Volume2 size={18} aria-hidden="true" />
          ) : (
            <VolumeX size={18} aria-hidden="true" />
          )}
        </button>
        <button
          type="button"
          className="btn btn--ghost btn--sm intro-skip"
          data-testid="intro-skip"
          onClick={skip}
        >
          Skip intro
          <SkipForward size={15} aria-hidden="true" />
        </button>
      </div>

      <div className="intro-cards">
        <div className="intro-card intro-card--one">
          <p className="intro-card__eyebrow">Welcome to the portfolio</p>
          <div className="intro-card__logo-wrap">
            {/* eslint-disable-next-line @next/next/no-img-element -- supplied logo displayed at native aspect */}
            <img
              className="intro-card__logo"
              src="/media/abdullah-logo.png"
              alt=""
              width={480}
              height={480}
            />
            <div>
              <p className="intro-card__mega">Abdullah</p>
              <p className="intro-card__rule">Portfolio</p>
            </div>
          </div>
        </div>

        <div className="intro-card intro-card--two">
          <p className="intro-card__eyebrow">Matchday, every day</p>
          <p className="intro-card__line">
            Where the work <span>hangs.</span>
          </p>
          <p className="intro-card__sub">
            Six lockers. One matchday table. A broadcast wall of verified milestones.
          </p>
        </div>

        <div className="intro-card intro-card--three">
          <p className="intro-card__eyebrow">{profile.role}</p>
          <p className="intro-card__line">
            Take your <span>seat.</span>
          </p>
          <p className="intro-card__sub">The doors are opening.</p>
        </div>
      </div>

      <div className="intro-bottom">
        <span className="intro-meta">Cinematic intro · 8 seconds</span>
        <div className="intro-progress" aria-hidden="true">
          <i />
        </div>
        <span className="intro-meta intro-meta--right">Esc to skip</span>
      </div>
    </motion.div>
  );
}
