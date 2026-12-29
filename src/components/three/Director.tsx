"use client";

import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { gsap } from "gsap";
import * as THREE from "three";
import { useExperienceStore } from "@/lib/store";
import {
  resetIntroRuntime,
  sceneRuntime,
  setFinalIntroRuntime,
} from "@/lib/sceneRuntime";
import {
  getPoseForState,
  INTRO_START_POSE,
  type CameraPose,
} from "@/lib/cameraPresets";
import { getMainProjects } from "@/lib/portfolio";
import { audioEngine } from "@/lib/audio";

// Timelines must track real elapsed time even on very slow renderers (software
// WebGL, remote desktops). With GSAP's default lag smoothing a 1 fps device
// would stretch the 8s intro or the 3.3s tunnel walk into minutes.
gsap.ticker.lagSmoothing(0);

type CameraMode = "loading" | "intro" | "explore" | "tunnel";

/** Compute the resting camera pose for the current store state + canvas size. */
function computeTargetPose(width: number, height: number): CameraPose {
  const s = useExperienceStore.getState();
  const main = getMainProjects();
  const selectedIndex = s.selectedProjectId
    ? main.findIndex((p) => p.id === s.selectedProjectId)
    : -1;
  const shortLandscape = s.layout === "mobile" && width > height && height < 560;
  return getPoseForState({
    zone: s.zone,
    layout: s.layout,
    width,
    height,
    activeLockerIndex: s.activeLockerIndex,
    selectedProjectIndex: selectedIndex >= 0 ? selectedIndex : null,
    activeTableObject: s.activeTableObject,
    tablePanelOpen: s.tablePanelOpen,
    shortLandscape,
    projectSheetOpen: s.projectPanelVisible,
  });
}

function windowSize() {
  if (typeof window === "undefined") return { width: 1440, height: 900 };
  return { width: window.innerWidth, height: window.innerHeight };
}

/**
 * Camera director + cinematic timelines.
 *
 * The camera is driven by a single mutable `pose` object. GSAP tweens that
 * object during the intro and tunnel walk; during exploration it is damped
 * towards the pose derived from the experience store. Subtle mouse parallax is
 * layered on top only on desktop with motion enabled.
 */
export function Director() {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const size = useThree((s) => s.size);

  const poseRef = useRef<CameraPose>({ ...INTRO_START_POSE });
  const modeRef = useRef<CameraMode>("loading");
  const parallaxRef = useRef({ x: 0, y: 0 });
  const pointerRef = useRef({ x: 0, y: 0 });
  const introDoneRef = useRef(false);

  const phase = useExperienceStore((s) => s.phase);
  const introKey = useExperienceStore((s) => s.introKey);
  const tunnelBusy = useExperienceStore((s) => s.tunnelBusy);
  const selectedProjectId = useExperienceStore((s) => s.selectedProjectId);
  const layout = useExperienceStore((s) => s.layout);

  const forward = useRef(new THREE.Vector3()).current;
  const right = useRef(new THREE.Vector3()).current;
  const upVec = useRef(new THREE.Vector3(0, 1, 0)).current;

  /* ── Pointer parallax input ───────────────────────────────────────────── */
  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      pointerRef.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointerRef.current.y = (event.clientY / window.innerHeight) * 2 - 1;
    };
    const onLeave = () => {
      pointerRef.current.x = 0;
      pointerRef.current.y = 0;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  /* ── Intro / replay timeline (~8.2s, skippable) ───────────────────────── */
  useEffect(() => {
    if (phase !== "intro") return;
    const store = useExperienceStore.getState();
    const pose = poseRef.current;

    // Reduced motion: light the room instantly and enter without a cinematic.
    if (store.reducedMotion) {
      modeRef.current = "explore";
      setFinalIntroRuntime();
      const { width, height } = windowSize();
      Object.assign(pose, computeTargetPose(width, height));
      const timer = window.setTimeout(() => {
        const current = useExperienceStore.getState();
        if (current.phase === "intro") current.skipIntro();
      }, 320);
      return () => window.clearTimeout(timer);
    }

    modeRef.current = "intro";
    introDoneRef.current = false;
    resetIntroRuntime();
    Object.assign(pose, INTRO_START_POSE);

    const L = sceneRuntime.lights;
    const tl = gsap.timeline({
      onComplete: () => {
        introDoneRef.current = true;
        setFinalIntroRuntime();
        const current = useExperienceStore.getState();
        if (current.phase === "intro") current.finishIntro();
      },
    });

    // Foyer glow wakes up outside the closed doors.
    tl.to(L, { foyer: 0.95, duration: 1.2, ease: "power2.out" }, 0.15);
    tl.call(() => audioEngine.play("door"), [], 1.3);

    // Doors open.
    tl.to(sceneRuntime, { doors: 1, duration: 1.6, ease: "power2.inOut" }, 1.35);

    // Camera: outside approach → through the doorway.
    tl.to(
      pose,
      {
        x: 0,
        y: 2.04,
        z: 10.15,
        tx: 0,
        ty: 2.38,
        tz: 4.2,
        fov: 39.5,
        duration: 1.9,
        ease: "power1.inOut",
      },
      0.6,
    );
    tl.to(
      pose,
      {
        x: 0,
        y: 2.52,
        z: 5.75,
        tx: 0,
        ty: 2.28,
        tz: -2.2,
        fov: 43,
        duration: 1.7,
        ease: "power2.inOut",
      },
      2.5,
    );

    // Light banks come alive in sequence as the room reveals itself.
    tl.to(L, { ceiling: 0.8, duration: 1.7, ease: "power2.inOut" }, 2.55);
    tl.to(L, { lockers: 1, duration: 1.3, ease: "power2.out" }, 3.35);
    tl.to(L, { accent: 1, duration: 1.3, ease: "power2.out" }, 3.3);
    tl.to(L, { screen: 1, duration: 1.2, ease: "power2.out" }, 4.55);

    // Sweep across the left locker wall.
    tl.to(
      pose,
      {
        x: -1.45,
        y: 2.64,
        z: 4.25,
        tx: -7.05,
        ty: 2.58,
        tz: 0.15,
        fov: 45,
        duration: 1.25,
        ease: "power2.inOut",
      },
      4.15,
    );
    tl.call(() => audioEngine.play("whoosh"), [], 4.15);

    // Pan to the player #29 under the character spotlight + broadcast wall.
    tl.to(
      pose,
      {
        x: 0.95,
        y: 2.56,
        z: 4.55,
        tx: 5.0,
        ty: 1.86,
        tz: -3.35,
        fov: 45,
        duration: 1.25,
        ease: "power2.inOut",
      },
      5.4,
    );
    tl.to(L, { character: 1, duration: 1.15, ease: "power2.out" }, 5.25);
    tl.to(L, { tunnel: 1, duration: 1.2, ease: "power2.out" }, 5.4);
    tl.to(L, { ceiling: 1, duration: 1.4, ease: "power2.inOut" }, 6.5);

    // Settle into the hero home pose.
    tl.to(
      pose,
      {
        x: 0,
        y: 2.62,
        z: 6.1,
        tx: 0,
        ty: 2.12,
        tz: -2.6,
        fov: 43,
        duration: 1.25,
        ease: "power2.inOut",
      },
      6.55,
    );

    return () => {
      tl.kill();
      if (!introDoneRef.current) {
        // Skipped (or interrupted): light the room and jump to the resting pose.
        setFinalIntroRuntime();
        modeRef.current = "explore";
        const { width, height } = windowSize();
        Object.assign(pose, computeTargetPose(width, height));
      }
    };
  }, [phase, introKey]);

  /* ── Jersey reveal when a main-locker project is selected ─────────────── */
  useEffect(() => {
    const main = getMainProjects();
    const index = selectedProjectId
      ? main.findIndex((p) => p.id === selectedProjectId)
      : -1;

    gsap.killTweensOf(sceneRuntime, "jerseyReveal");

    if (selectedProjectId && index >= 0) {
      const id = selectedProjectId;
      const state = useExperienceStore.getState();
      const finish = () => {
        const current = useExperienceStore.getState();
        if (current.selectedProjectId === id) current.revealProjectPanel();
      };

      if (state.reducedMotion) {
        sceneRuntime.jerseyReveal = 1;
        finish();
        return;
      }

      sceneRuntime.jerseyReveal = 0;
      gsap.to(sceneRuntime, {
        jerseyReveal: 1,
        duration: state.layout === "mobile" ? 0.7 : 0.95,
        delay: 0.1,
        ease: "power3.out",
        onComplete: finish,
      });
    } else if (sceneRuntime.jerseyReveal > 0) {
      gsap.to(sceneRuntime, {
        jerseyReveal: 0,
        duration: 0.55,
        ease: "power2.inOut",
      });
    }
  }, [selectedProjectId, layout]);

  /* ── Tunnel walk → contact overlay ────────────────────────────────────── */
  useEffect(() => {
    if (!tunnelBusy) return;
    const store = useExperienceStore.getState();
    if (store.phase !== "explore") return;
    if (store.reducedMotion) {
      // No cinematic walk: open the contact overlay straight away.
      modeRef.current = "explore";
      store.openContactOverlay();
      return;
    }

    modeRef.current = "tunnel";
    const pose = poseRef.current;
    let done = false;

    sceneRuntime.tunnelWalk = 0;
    sceneRuntime.cinematicFlash = 0;
    sceneRuntime.lights.tunnel = 0;
    sceneRuntime.lights.accent = 1;

    const tl = gsap.timeline({
      onComplete: () => {
        if (done) return;
        done = true;
        // Reset the walker + camera while the opaque contact overlay covers the
        // canvas, so closing the overlay returns cleanly to the room.
        sceneRuntime.tunnelWalk = 0;
        sceneRuntime.cinematicFlash = 0;
        sceneRuntime.lights.tunnel = 1;
        sceneRuntime.lights.accent = 1;
        modeRef.current = "explore";
        const { width, height } = windowSize();
        Object.assign(pose, computeTargetPose(width, height));
        const current = useExperienceStore.getState();
        if (current.tunnelBusy || current.zone === "tunnel") current.openContactOverlay();
      },
    });

    tl.to(sceneRuntime.lights, { tunnel: 1, duration: 0.8, ease: "power2.out" }, 0.05);
    tl.to(sceneRuntime, { tunnelWalk: 1, duration: 3.2, ease: "power1.inOut" }, 0);

    // Camera swings from the room towards the tunnel mouth, follows the player
    // in, then pushes towards the pitch-light glare at the end.
    tl.to(
      pose,
      {
        x: 3.15,
        y: 2.5,
        z: 2.55,
        tx: 6.25,
        ty: 2.2,
        tz: -4.2,
        fov: 48,
        duration: 1.3,
        ease: "power2.inOut",
      },
      0,
    );
    tl.to(
      pose,
      {
        x: 6.3,
        y: 2.24,
        z: -3.0,
        tx: 6.3,
        ty: 2.05,
        tz: -11.6,
        fov: 52,
        duration: 1.4,
        ease: "power2.inOut",
      },
      1.1,
    );
    tl.to(
      pose,
      {
        x: 6.3,
        y: 2.08,
        z: -6.4,
        tx: 6.3,
        ty: 2.0,
        tz: -15.4,
        fov: 56,
        duration: 1.1,
        ease: "power2.in",
      },
      2.3,
    );
    tl.to(sceneRuntime, { cinematicFlash: 1, duration: 0.85, ease: "power2.in" }, 2.35);
    tl.to(sceneRuntime, { cinematicFlash: 0.25, duration: 0.2 }, 3.25);
    tl.call(() => audioEngine.play("whoosh"), [], 0.15);
    tl.call(() => audioEngine.play("flash"), [], 2.55);

    return () => {
      tl.kill();
      if (!done) {
        // Walk cancelled mid-way (nav tap, layout change…) — restore the room.
        modeRef.current = "explore";
        sceneRuntime.tunnelWalk = 0;
        sceneRuntime.cinematicFlash = 0;
        sceneRuntime.lights.tunnel = 1;
        sceneRuntime.lights.accent = 1;
        const { width, height } = windowSize();
        Object.assign(pose, computeTargetPose(width, height));
      }
    };
  }, [tunnelBusy]);

  /* ── Per-frame camera update ──────────────────────────────────────────── */
  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const pose = poseRef.current;
    const state = useExperienceStore.getState();
    const reduced = state.reducedMotion;
    let activeMode = modeRef.current;

    if (state.phase === "loading") {
      activeMode = "loading";
      modeRef.current = "loading";
      Object.assign(pose, INTRO_START_POSE);
    } else if (activeMode === "loading") {
      activeMode = "explore";
      modeRef.current = "explore";
    }

    // While the tunnel timeline is busy, never let the explore damping fight it.
    if (activeMode === "explore" && !state.tunnelBusy) {
      const target = computeTargetPose(size.width, size.height);
      if (reduced) {
        Object.assign(pose, target);
      } else {
        const rate = 4.4;
        pose.x = THREE.MathUtils.damp(pose.x, target.x, rate, dt);
        pose.y = THREE.MathUtils.damp(pose.y, target.y, rate, dt);
        pose.z = THREE.MathUtils.damp(pose.z, target.z, rate, dt);
        pose.tx = THREE.MathUtils.damp(pose.tx, target.tx, rate, dt);
        pose.ty = THREE.MathUtils.damp(pose.ty, target.ty, rate, dt);
        pose.tz = THREE.MathUtils.damp(pose.tz, target.tz, rate, dt);
        pose.fov = THREE.MathUtils.damp(pose.fov, target.fov, rate, dt);
      }
    }

    // Pointer parallax — desktop explore only, never on mobile or reduced motion.
    const wantParallax =
      activeMode === "explore" && state.layout === "desktop" && !reduced && !state.contactOpen;
    const px = wantParallax ? pointerRef.current.x : 0;
    const py = wantParallax ? pointerRef.current.y : 0;
    parallaxRef.current.x = THREE.MathUtils.damp(parallaxRef.current.x, px, 3, dt);
    parallaxRef.current.y = THREE.MathUtils.damp(parallaxRef.current.y, py, 3, dt);
    const par = parallaxRef.current;

    camera.position.set(pose.x, pose.y, pose.z);
    let lookX = pose.tx;
    const lookY = pose.ty;
    let lookZ = pose.tz;

    if (Math.abs(par.x) > 0.0005 || Math.abs(par.y) > 0.0005) {
      forward.set(pose.tx - pose.x, pose.ty - pose.y, pose.tz - pose.z);
      const dist = forward.length() || 1;
      forward.divideScalar(dist);
      right.crossVectors(forward, upVec).normalize();
      camera.position.addScaledVector(right, par.x * 0.26);
      camera.position.y += -par.y * 0.07;
      lookX += right.x * par.x * 0.1;
      lookZ += right.z * par.x * 0.1;
    }

    camera.lookAt(lookX, lookY, lookZ);
    if (Math.abs(camera.fov - pose.fov) > 0.01) {
      camera.fov = pose.fov;
      camera.updateProjectionMatrix();
    }
  });

  return null;
}
