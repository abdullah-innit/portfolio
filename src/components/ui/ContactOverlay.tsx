"use client";

import { useRef } from "react";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import { useExperienceStore } from "@/lib/store";
import { portfolioData } from "@/data/portfolio";
import { audioEngine } from "@/lib/audio";
import { useDialogA11y } from "@/hooks/useDialogA11y";
import { ContactChannels } from "./ContactChannels";
import { Crest } from "./Crest";

/**
 * The tunnel-exit contact experience. Opaque full-area overlay between the
 * top bar and (on mobile) the persistent bottom nav. Non-modal: the persistent
 * navigation and top bar stay clickable, focus moves to the close button,
 * Escape closes it and focus is restored.
 */
export function ContactOverlay() {
  const contactOpen = useExperienceStore((s) => s.contactOpen);

  return (
    <AnimatePresence>
      {contactOpen ? <ContactOverlayPanel key="contact-overlay" /> : null}
    </AnimatePresence>
  );
}

function ContactOverlayPanel() {
  const closeContact = useExperienceStore((s) => s.closeContact);
  const reducedMotion = useExperienceStore((s) => s.reducedMotion);
  const closeRef = useRef<HTMLButtonElement>(null);
  const { profile } = portfolioData;

  const dialogRef = useDialogA11y<HTMLDivElement>(true, closeContact, {
    modal: false,
    initialFocusRef: closeRef,
  });

  return (
    <motion.div
      ref={dialogRef}
      tabIndex={-1}
      role="dialog"
      aria-modal="false"
      aria-labelledby="contact-overlay-title"
      className="contact-overlay"
      data-testid="contact-overlay"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 12 }}
      transition={{ duration: reducedMotion ? 0 : 0.32, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="contact-overlay__bg" aria-hidden="true">
        <svg
          className="contact-tunnel-lines"
          viewBox="0 0 1200 800"
          preserveAspectRatio="none"
          focusable="false"
        >
          <g fill="none" stroke="#9fb9ff" strokeOpacity="0.18" strokeWidth="1.2">
            <path d="M0 0 L430 290 M1200 0 L770 290 M0 800 L430 510 M1200 800 L770 510" />
            <path d="M0 400 L430 400 M1200 400 L770 400" />
            <rect x="430" y="290" width="340" height="220" rx="44" />
            <rect x="492" y="336" width="216" height="128" rx="34" opacity="0.8" />
            <rect x="546" y="372" width="108" height="56" rx="24" opacity="0.7" />
            <ellipse cx="600" cy="400" rx="270" ry="168" opacity="0.3" />
          </g>
        </svg>
        <div className="contact-overlay__glow" />
      </div>

      <div className="contact-overlay__scroll">
        <div className="contact-overlay__inner">
          <header className="contact-overlay__top">
            <div>
              <p className="eyebrow">Player tunnel · Contact</p>
              <p className="contact-overlay__crumb">
                Full time? Let&apos;s build the next match. Reach Abdullah directly by email,
                GitHub or LinkedIn, or request the CV.
              </p>
            </div>
            <button
              ref={closeRef}
              type="button"
              className="icon-btn icon-btn--close contact-close"
              aria-label="Close contact and return to the room"
              title="Close (Esc)"
              data-testid="contact-close"
              onClick={() => {
                audioEngine.play("click");
                closeContact();
              }}
            >
              <X size={20} aria-hidden="true" />
            </button>
          </header>

          <div className="contact-overlay__grid">
            <section className="contact-intro" aria-label="Contact introduction">
              <h2 id="contact-overlay-title" className="contact-title">
                Let&apos;s talk <span>ball.</span>
              </h2>
              <p className="contact-lead">
                Collaborations, AI experiments, project ideas or a good football debate. Step out of
                the tunnel and reach Abdullah directly by email, GitHub or LinkedIn, or request the
                CV.
              </p>

              <div className="contact-role">
                <Crest className="contact-role__crest" title="Abdullah | Portfolio crest" />
                <div>
                  <strong>{profile.name}</strong>
                  <span>{profile.role}</span>
                </div>
              </div>

              <ContactChannels />
            </section>
          </div>

          <footer className="contact-overlay__foot">
            <span>Abdullah | Portfolio</span>
            <span>Player tunnel exit</span>
          </footer>
        </div>
      </div>
    </motion.div>
  );
}
