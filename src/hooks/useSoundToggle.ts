"use client";

import { useCallback } from "react";
import { audioEngine } from "@/lib/audio";
import { useExperienceStore } from "@/lib/store";

/**
 * Shared sound toggle. Audio stays muted until the visitor explicitly turns it
 * on; the engine is never created during page load.
 */
export function useSoundToggle() {
  const audioEnabled = useExperienceStore((s) => s.audioEnabled);
  const setAudioEnabled = useExperienceStore((s) => s.setAudioEnabled);

  const toggleSound = useCallback(async () => {
    const next = !useExperienceStore.getState().audioEnabled;
    const enabled = await audioEngine.setEnabled(next);
    setAudioEnabled(next && enabled);
    if (next && enabled) audioEngine.play("click");
    return next && enabled;
  }, [setAudioEnabled]);

  return { audioEnabled, toggleSound };
}
