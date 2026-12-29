"use client";

import { useSyncExternalStore } from "react";

/**
 * Real brand assets shared by the 3D room textures, the broadcast wall, the
 * HTML chrome and the non-WebGL fallback. Everything is preloaded once before
 * the scene mounts so canvas textures can draw synchronously from the same
 * decoded HTMLImageElement instances.
 */
export const BRAND_ASSETS = {
  mark: "/media/abdullah-mark.png",
  logo: "/media/abdullah-logo.png",
  portrait: "/media/abdullah-portrait.webp",
} as const;

export type BrandAssetKey = keyof typeof BRAND_ASSETS;

const loaded: Partial<Record<BrandAssetKey, HTMLImageElement>> = {};
const listeners = new Set<() => void>();
let ready = false;
let pending: Promise<void> | null = null;

/** Return a fully loaded asset image, or null if it is unavailable. */
export function getBrandImage(key: BrandAssetKey): HTMLImageElement | null {
  const image = loaded[key];
  if (!image || !image.complete || image.naturalWidth === 0) return null;
  return image;
}

export function isBrandAssetsReady(): boolean {
  return ready;
}

/** Preload every brand asset once (resolves even if an asset fails to load). */
export function preloadBrandAssets(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if (pending) return pending;

  const keys = Object.keys(BRAND_ASSETS) as BrandAssetKey[];
  pending = Promise.all(
    keys.map(
      (key) =>
        new Promise<void>((resolve) => {
          const image = new Image();
          image.decoding = "async";
          const finish = (ok: boolean) => {
            if (ok && image.naturalWidth > 0) loaded[key] = image;
            resolve();
          };
          image.onload = () => finish(true);
          image.onerror = () => finish(false);
          image.src = BRAND_ASSETS[key];
        }),
    ),
  ).then(() => {
    ready = true;
    listeners.forEach((listener) => listener());
  });
  return pending;
}

export function subscribeBrandAssets(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** React hook: true once all brand assets have settled. */
export function useBrandAssetsReady(): boolean {
  return useSyncExternalStore(subscribeBrandAssets, isBrandAssetsReady, () => false);
}

// Kick off loading as soon as the client bundle is evaluated.
if (typeof window !== "undefined") {
  void preloadBrandAssets();
}
