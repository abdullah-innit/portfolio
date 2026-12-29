"use client";

import { useEffect, useState } from "react";
import type { QualityTier } from "@/lib/store";

export interface DeviceProfile {
  quality: QualityTier;
  devicePixelRatio: [number, number];
  dustCount: number;
  shadowMapSize: number;
  enableShadows: boolean;
  enablePostFx: boolean;
  envResolution: number;
  /** Low-tier devices skip the real-time environment cubemap. */
  enableEnvironment: boolean;
  backdropBlur: boolean;
}

function readQualityOverride(): QualityTier | null {
  if (typeof window === "undefined") return null;
  const value = new URLSearchParams(window.location.search).get("quality");
  if (value === "low" || value === "medium" || value === "high") return value;
  return null;
}

export function detectQualityTier(): QualityTier {
  const override = readQualityOverride();
  if (override) return override;

  const nav = navigator as Navigator & { deviceMemory?: number };
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const width = window.innerWidth;
  const cores = nav.hardwareConcurrency ?? 4;
  const memory = nav.deviceMemory ?? 4;

  // Phones and small touch devices always start conservative.
  if (coarse && Math.min(window.screen.width, window.screen.height) < 820) return "low";
  if (coarse || width < 1024) return "medium";
  if (cores <= 4 || memory <= 4) return "medium";
  return "high";
}

export function buildDeviceProfile(quality: QualityTier): DeviceProfile {
  if (quality === "high") {
    return {
      quality,
      devicePixelRatio: [1, 2],
      dustCount: 220,
      shadowMapSize: 2048,
      enableShadows: true,
      enablePostFx: true,
      envResolution: 256,
      enableEnvironment: true,
      backdropBlur: true,
    };
  }
  if (quality === "medium") {
    return {
      quality,
      devicePixelRatio: [1, 1.6],
      dustCount: 100,
      shadowMapSize: 1024,
      enableShadows: true,
      enablePostFx: true,
      envResolution: 128,
      enableEnvironment: true,
      backdropBlur: true,
    };
  }
  return {
    quality,
    devicePixelRatio: [1, 1.35],
    dustCount: 44,
    shadowMapSize: 512,
    enableShadows: false,
    enablePostFx: false,
    envResolution: 64,
    enableEnvironment: false,
    backdropBlur: false,
  };
}

export function useDeviceProfile(): { profile: DeviceProfile; mounted: boolean } {
  const [quality, setQuality] = useState<QualityTier>("medium");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setQuality(detectQualityTier());
    setMounted(true);
  }, []);

  return { profile: buildDeviceProfile(quality), mounted };
}
