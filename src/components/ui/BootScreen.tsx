"use client";

import { AnimatePresence, motion } from "motion/react";
import { useExperienceStore } from "@/lib/store";

/**
 * Loading curtain. Visible while fonts, the adaptive device profile and the
 * first WebGL frames are being prepared. If loading is slow, offers the
 * accessible non-WebGL view immediately.
 */
export function BootScreen({
  slow,
  onSwitchToFallback,
}: {
  slow: boolean;
  onSwitchToFallback: () => void;
}) {
  const phase = useExperienceStore((s) => s.phase);
  const loading = phase === "loading";

  return (
    <AnimatePresence>
      {loading ? (
        <motion.div
          key="boot"
          className="boot-screen"
          data-testid="boot-screen"
          role="status"
          aria-live="polite"
          initial={{ opacity: 1 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
        >
          <div className="boot-screen__glow" aria-hidden="true" />
          {/* eslint-disable-next-line @next/next/no-img-element -- supplied logo displayed at native aspect */}
          <img
            className="boot-screen__logo"
            src="/media/abdullah-logo.png"
            alt="Abdullah | Portfolio logo"
            width={480}
            height={480}
          />
          <p className="eyebrow boot-screen__eyebrow">Portfolio</p>
          <h1 className="boot-screen__title">Abdullah</h1>
          <p className="boot-screen__sub">Opening the doors to the room…</p>

          <div className="boot-bar" aria-hidden="true">
            <i />
          </div>

          {slow ? (
            <div className="boot-screen__slow">
              <p>
                This device is taking longer than expected to start the 3D room. You can keep
                waiting or use the accessible overview with the same projects, table and contact
                details.
              </p>
              <button
                type="button"
                className="btn btn--ghost"
                onClick={onSwitchToFallback}
                data-testid="boot-fallback"
              >
                Open accessible view
              </button>
            </div>
          ) : (
            <p className="boot-screen__note">
              Preparing the room for Abdullah | Portfolio · No autoplay sound
            </p>
          )}
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
