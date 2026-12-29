"use client";

import {
  Component,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import dynamic from "next/dynamic";
import { useExperienceStore } from "@/lib/store";
import { audioEngine } from "@/lib/audio";
import { useBrandAssetsReady } from "@/lib/brandAssets";
import { getAllProjects, getMainProjects } from "@/lib/portfolio";
import { useCompactLayout, usePrefersReducedMotion } from "@/hooks/useMediaQuery";
import { usePageVisible } from "@/hooks/useSceneVisibility";
import {
  buildDeviceProfile,
  detectQualityTier,
  type DeviceProfile,
} from "@/hooks/useDeviceProfile";
import { BootScreen } from "@/components/ui/BootScreen";
import { IntroOverlay } from "@/components/ui/IntroOverlay";
import { LandingHero } from "@/components/ui/LandingHero";
import { TopBar } from "@/components/ui/TopBar";
import { MobileNav } from "@/components/ui/MobileNav";
import { Hud } from "@/components/ui/Hud";
import { LockersRail } from "@/components/ui/LockersRail";
import { MobileLockersView } from "@/components/ui/MobileLockersView";
import { ProjectDialog } from "@/components/ui/ProjectDialog";
import { TablePanel } from "@/components/ui/TablePanel";
import { MobileTableView } from "@/components/ui/MobileTableView";
import { AchievementsPanel } from "@/components/ui/AchievementsPanel";
import { MobileAchievementsView } from "@/components/ui/MobileAchievementsView";
import { ContactOverlay } from "@/components/ui/ContactOverlay";
import { TunnelTransit } from "@/components/ui/TunnelTransit";
import { QuickRoster } from "@/components/ui/QuickRoster";
import { TABLE_OBJECT_ORDER } from "@/components/ui/TableContent";
import { FallbackExperience } from "@/components/fallback/FallbackExperience";

/**
 * Three.js / R3F / post-processing is loaded lazily, client-side only, so the
 * initial HTML, fonts and accessible chrome never wait on the 3D bundle.
 */
const SceneCanvas = dynamic(() => import("@/components/three/SceneCanvas"), {
  ssr: false,
  loading: () => null,
});

interface BoundaryProps {
  onError: () => void;
  children: ReactNode;
}

/** If the 3D scene throws (during import, creation or render), swap to fallback. */
class SceneErrorBoundary extends Component<BoundaryProps, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.error("[portfolio] 3D scene failed — switching to the accessible view.", error);
    this.props.onError();
  }

  render() {
    if (this.state.failed) return null;
    return this.props.children;
  }
}

function supportsWebGL2(): boolean {
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: false });
    if (!gl) return false;
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}

function forcedFallbackFromQuery(): boolean {
  const params = new URLSearchParams(window.location.search);
  const fallback = params.get("fallback");
  const webgl = params.get("webgl");
  if (fallback === "1" || fallback === "true") return true;
  if (webgl === "0" || webgl === "false") return true;
  return false;
}

/**
 * Top-level experience orchestrator.
 *  • Detects WebGL2 / forced fallback / reduced motion / layout / quality tier.
 *  • Gates the intro on web fonts + first real WebGL frames.
 *  • Owns audio scene sync, render-loop pausing, swipe gestures and the root
 *    data attributes CSS uses for layout / quality / motion fallbacks.
 */
export function PortfolioExperience() {
  const [fallback, setFallback] = useState(false);
  const [webglChecked, setWebglChecked] = useState(false);
  const [profile, setProfile] = useState<DeviceProfile | null>(null);
  const [slowBoot, setSlowBoot] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);

  const phase = useExperienceStore((s) => s.phase);
  const zone = useExperienceStore((s) => s.zone);
  const layout = useExperienceStore((s) => s.layout);
  const quality = useExperienceStore((s) => s.quality);
  const reducedMotion = useExperienceStore((s) => s.reducedMotion);
  const fontsReady = useExperienceStore((s) => s.fontsReady);
  const sceneReady = useExperienceStore((s) => s.sceneReady);
  const contactOpen = useExperienceStore((s) => s.contactOpen);
  const rosterOpen = useExperienceStore((s) => s.rosterOpen);
  const tunnelBusy = useExperienceStore((s) => s.tunnelBusy);

  const markFontsReady = useExperienceStore((s) => s.markFontsReady);
  const setLayout = useExperienceStore((s) => s.setLayout);
  const setQuality = useExperienceStore((s) => s.setQuality);
  const setReducedMotion = useExperienceStore((s) => s.setReducedMotion);
  const startIntro = useExperienceStore((s) => s.startIntro);

  const compact = useCompactLayout();
  const prefersReducedMotion = usePrefersReducedMotion();
  const pageVisible = usePageVisible();
  const assetsReady = useBrandAssetsReady();

  const switchToFallback = useCallback(() => {
    useExperienceStore.getState().setHoverHint(null);
    audioEngine.dispose();
    setFallback(true);
  }, []);

  /* ── Feature detection: forced fallback or missing WebGL2 ─────────────── */
  useEffect(() => {
    // Defer one tick so the server-rendered boot screen hydrates first.
    const timer = window.setTimeout(() => {
      if (forcedFallbackFromQuery() || !supportsWebGL2()) {
        setFallback(true);
      }
      setWebglChecked(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  /* ── Quality tier + adaptive device profile ───────────────────────────── */
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const tier = detectQualityTier();
      setQuality(tier);
      setProfile(buildDeviceProfile(tier));
    }, 0);
    return () => window.clearTimeout(timer);
  }, [setQuality]);

  /* ── Responsive layout + reduced motion sync ──────────────────────────── */
  useEffect(() => {
    setLayout(compact ? "mobile" : "desktop");
  }, [compact, setLayout]);

  useEffect(() => {
    setReducedMotion(prefersReducedMotion);
  }, [prefersReducedMotion, setReducedMotion]);

  /* ── Web fonts: wait for the display + body faces (with a safety timeout) */
  useEffect(() => {
    let cancelled = false;
    let settled = false;
    const finish = () => {
      if (cancelled || settled) return;
      settled = true;
      markFontsReady();
    };

    const load = async () => {
      try {
        const fonts = document.fonts;
        if (fonts?.load) {
          await Promise.allSettled([
            fonts.load('600 1em "Barlow Condensed"'),
            fonts.load('700 1em "Barlow Condensed"'),
            fonts.load('800 1em "Barlow Condensed"'),
            fonts.load('900 1em "Barlow Condensed"'),
            fonts.load('400 1em "Manrope Variable"'),
            fonts.load('700 1em "Manrope Variable"'),
            fonts.load('400 1em "JetBrains Mono Variable"'),
          ]);
          await fonts.ready;
        }
      } catch {
        // Font loading is best-effort; the safety timeout (or this catch) still opens the room.
      }
      finish();
    };

    void load();
    const timer = window.setTimeout(finish, 3000);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [markFontsReady]);

  /* ── Boot → intro gate, and slow-boot fallback offer ──────────────────── */
  useEffect(() => {
    if (fallback || !webglChecked) return;
    if (fontsReady && sceneReady && phase === "loading") {
      // Make sure the Director sees the correct motion preference immediately.
      setReducedMotion(prefersReducedMotion);
      startIntro();
    }
  }, [
    fallback,
    webglChecked,
    fontsReady,
    sceneReady,
    phase,
    prefersReducedMotion,
    setReducedMotion,
    startIntro,
  ]);

  const waitingForBoot = phase === "loading" && !fallback;
  useEffect(() => {
    if (!waitingForBoot) return;
    const timer = window.setTimeout(() => setSlowBoot(true), 8500);
    return () => window.clearTimeout(timer);
  }, [waitingForBoot]);

  /* ── Audio: scene ambience + cleanup (stays silent unless toggled on) ─── */
  useEffect(() => {
    const scene =
      phase === "intro"
        ? "intro"
        : contactOpen || tunnelBusy || zone === "tunnel"
          ? "tunnel"
          : "room";
    audioEngine.setScene(scene);
  }, [phase, contactOpen, tunnelBusy, zone]);

  useEffect(
    () => () => {
      audioEngine.dispose();
      document.body.style.cursor = "";
    },
    [],
  );

  /* ── Swipe gestures on the 3D stage (capture phase so a swipe isn't a click) */
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || fallback || !profile) return;

    let start: { x: number; y: number; t: number; pointerId: number } | null = null;
    let suppressClickUntil = 0;

    const isUiTarget = (target: EventTarget | null) =>
      target instanceof Element &&
      Boolean(target.closest("button, a, input, textarea, select, [role='dialog']"));

    const onPointerDown = (event: PointerEvent) => {
      if (!event.isPrimary) return;
      if (event.pointerType === "mouse" && event.button !== 0) return;
      if (isUiTarget(event.target)) return;
      start = {
        x: event.clientX,
        y: event.clientY,
        t: performance.now(),
        pointerId: event.pointerId,
      };
    };

    const onPointerCancel = () => {
      start = null;
    };

    const onPointerUp = (event: PointerEvent) => {
      if (!start || event.pointerId !== start.pointerId) {
        start = null;
        return;
      }
      const dx = event.clientX - start.x;
      const dy = event.clientY - start.y;
      const elapsed = performance.now() - start.t;
      start = null;

      if (elapsed > 900) return;
      if (Math.abs(dx) < 46) return;
      if (Math.abs(dx) < Math.abs(dy) * 1.25) return;

      const store = useExperienceStore.getState();
      if (
        store.phase !== "explore" ||
        store.contactOpen ||
        store.rosterOpen ||
        store.tunnelBusy
      ) {
        return;
      }

      const dir = dx < 0 ? 1 : -1;
      let acted = false;

      if (store.layout === "mobile") {
        if (store.zone === "lockers") {
          const main = getMainProjects();
          if (store.projectPanelVisible && store.selectedProjectId) {
            const all = getAllProjects();
            const index = all.findIndex((p) => p.id === store.selectedProjectId);
            if (index >= 0 && all.length > 1) {
              const next = all[(index + dir + all.length) % all.length];
              store.openProject(next.id);
              acted = true;
            }
          } else if (!store.selectedProjectId && main.length > 1) {
            store.setActiveLockerIndex(store.activeLockerIndex + dir);
            audioEngine.play("select");
            acted = true;
          }
        } else if (store.zone === "table") {
          const order = TABLE_OBJECT_ORDER.map((item) => item.id);
          if (order.length > 0) {
            if (store.activeTableObject === null) {
              store.openTableObject(order[dir > 0 ? 0 : order.length - 1]);
              audioEngine.play("select");
              acted = true;
            } else {
              const index = order.indexOf(store.activeTableObject);
              if (index >= 0 && order.length > 1) {
                const next = order[(index + dir + order.length) % order.length];
                store.openTableObject(next);
                audioEngine.play("select");
                acted = true;
              }
            }
          }
        }
      } else if (store.zone === "lockers" && !store.selectedProjectId) {
        const main = getMainProjects();
        if (main.length > 1) {
          store.setActiveLockerIndex(store.activeLockerIndex + dir);
          audioEngine.play("select");
          acted = true;
        }
      }

      if (acted) {
        suppressClickUntil = performance.now() + 400;
        event.preventDefault();
        event.stopPropagation();
      }
    };

    const onClickCapture = (event: MouseEvent) => {
      if (performance.now() < suppressClickUntil) {
        event.preventDefault();
        event.stopPropagation();
      }
    };

    stage.addEventListener("pointerdown", onPointerDown, true);
    stage.addEventListener("pointerup", onPointerUp, true);
    stage.addEventListener("pointercancel", onPointerCancel, true);
    stage.addEventListener("click", onClickCapture, true);
    return () => {
      stage.removeEventListener("pointerdown", onPointerDown, true);
      stage.removeEventListener("pointerup", onPointerUp, true);
      stage.removeEventListener("pointercancel", onPointerCancel, true);
      stage.removeEventListener("click", onClickCapture, true);
    };
  }, [fallback, profile]);

  /* ── Global Escape safety net for the tunnel walk ─────────────────────── */
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      const store = useExperienceStore.getState();
      if (store.phase === "explore" && store.tunnelBusy && !store.contactOpen) {
        event.preventDefault();
        store.setZone(store.layout === "mobile" ? "lockers" : "home");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  /* ── Fallback (forced, missing WebGL2, context loss or scene error) ───── */
  if (fallback) {
    return <FallbackExperience />;
  }

  const readyToMountScene = webglChecked && profile !== null && assetsReady;
  const paused =
    !pageVisible ||
    contactOpen ||
    rosterOpen ||
    (layout === "mobile" && zone === "achievements");
  const exploring = phase === "explore";

  return (
    <div
      className="experience"
      data-testid="experience"
      data-layout={layout}
      data-zone={zone}
      data-phase={phase}
      data-quality={quality}
      data-reduced-motion={reducedMotion ? "true" : "false"}
      data-blur={profile ? String(profile.backdropBlur) : "true"}
    >
      <div ref={stageRef} className="scene-stage" data-testid="scene-stage">
        {readyToMountScene && profile ? (
          <SceneErrorBoundary onError={switchToFallback}>
            <SceneCanvas
              profile={profile}
              paused={paused}
              onSwitchToFallback={switchToFallback}
            />
          </SceneErrorBoundary>
        ) : null}
        <div className="scene-vignette" aria-hidden="true" />
        <div className="scene-grain" aria-hidden="true" />
      </div>

      {exploring ? (
        <>
          <TopBar />
          <LandingHero />
          <Hud />
          <LockersRail />
          <MobileLockersView />
          <ProjectDialog />
          <TablePanel />
          <MobileTableView />
          <AchievementsPanel />
          <MobileAchievementsView />
          <ContactOverlay />
          <TunnelTransit />
          {layout === "mobile" ? <MobileNav /> : null}
          <QuickRoster />
        </>
      ) : null}

      <BootScreen
        slow={slowBoot && waitingForBoot}
        onSwitchToFallback={switchToFallback}
      />
      <IntroOverlay />
    </div>
  );
}

export default PortfolioExperience;
