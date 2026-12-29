"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Canvas, type RootState } from "@react-three/fiber";
import * as THREE from "three";
import { INTRO_START_POSE } from "@/lib/cameraPresets";
import type { DeviceProfile } from "@/hooks/useDeviceProfile";
import { ExperienceScene } from "./ExperienceScene";

interface SceneCanvasProps {
  profile: DeviceProfile;
  /** Suspend the render loop entirely while the canvas is hidden or covered. */
  paused: boolean;
  /** Called when the user asks for the accessible view after a context loss. */
  onSwitchToFallback: () => void;
}

/**
 * WebGL host. Owns the R3F <Canvas>, adaptive renderer settings, context-loss
 * recovery UI and cleanup of every listener it registers.
 */
export function SceneCanvas({ profile, paused, onSwitchToFallback }: SceneCanvasProps) {
  const [contextLost, setContextLost] = useState(false);
  const cleanupRef = useRef<(() => void) | null>(null);
  const fallbackRef = useRef(onSwitchToFallback);
  useEffect(() => {
    fallbackRef.current = onSwitchToFallback;
  }, [onSwitchToFallback]);

  const handleCreated = useCallback((state: RootState) => {
    const gl = state.gl;
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.05;
    gl.outputColorSpace = THREE.SRGBColorSpace;

    const canvas = gl.domElement;
    const onLost = (event: Event) => {
      // Calling preventDefault allows the browser to attempt a restore.
      event.preventDefault();
      setContextLost(true);
    };
    const onRestored = () => {
      setContextLost(false);
      state.invalidate();
    };
    canvas.addEventListener("webglcontextlost", onLost, false);
    canvas.addEventListener("webglcontextrestored", onRestored, false);
    cleanupRef.current = () => {
      canvas.removeEventListener("webglcontextlost", onLost, false);
      canvas.removeEventListener("webglcontextrestored", onRestored, false);
    };
  }, []);

  useEffect(
    () => () => {
      cleanupRef.current?.();
      cleanupRef.current = null;
    },
    [],
  );

  return (
    <div className="scene-canvas-host" data-context-lost={contextLost ? "true" : "false"}>
      <Canvas
        frameloop={paused ? "never" : "always"}
        dpr={profile.devicePixelRatio}
        shadows={profile.enableShadows}
        gl={{
          antialias: profile.quality !== "low",
          alpha: false,
          powerPreference: "high-performance",
          stencil: false,
          depth: true,
          preserveDrawingBuffer: false,
        }}
        camera={{
          position: [INTRO_START_POSE.x, INTRO_START_POSE.y, INTRO_START_POSE.z],
          fov: INTRO_START_POSE.fov,
          near: 0.08,
          far: 70,
        }}
        onCreated={handleCreated}
        style={{ touchAction: "none" }}
      >
        <ExperienceScene profile={profile} />
      </Canvas>

      {contextLost ? (
        <div className="context-lost" role="alert" aria-live="assertive">
          <div className="context-lost__card">
            <p className="eyebrow">Graphics context interrupted</p>
            <h2>The 3D room lost its WebGL context.</h2>
            <p>
              Your browser may recover it automatically in a moment. You can also switch to the
              accessible Quick Roster view, which has the same projects, table and contact details.
            </p>
            <div className="context-lost__actions">
              <button
                type="button"
                className="btn btn--primary"
                onClick={() => window.location.reload()}
              >
                Reload room
              </button>
              <button
                type="button"
                className="btn btn--ghost"
                onClick={() => fallbackRef.current()}
              >
                Use accessible view
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default SceneCanvas;
