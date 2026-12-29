"use client";

import { Suspense, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import type { DeviceProfile } from "@/hooks/useDeviceProfile";
import { useExperienceStore } from "@/lib/store";
import { Lighting } from "./Lighting";
import { Room } from "./Room";
import { Lockers } from "./Lockers";
import { TacticalScreen } from "./TacticalScreen";
import { Tunnel } from "./Tunnel";
import { Character } from "./Character";
import { MatchdayTable } from "./MatchdayTable";
import { Director } from "./Director";
import { AtmosphereFX } from "./AtmosphereFX";

/** Marks the scene as ready after a few real WebGL frames have been presented. */
function ReadySignal() {
  const frames = useRef(0);
  const done = useRef(false);
  useFrame(() => {
    if (done.current) return;
    frames.current += 1;
    if (frames.current >= 4) {
      done.current = true;
      useExperienceStore.getState().markSceneReady();
    }
  });
  return null;
}

/** Self-contained procedural studio reflections — no external HDRI downloads. */
function StudioEnvironment({ resolution }: { resolution: number }) {
  return (
    <Environment resolution={resolution} frames={1}>
      <color attach="background" args={["#04060f"]} />
      {/* Overhead softbox */}
      <Lightformer
        form="rect"
        intensity={2.4}
        color="#fff4e3"
        position={[0, 6, 0.5]}
        rotation={[Math.PI / 2, 0, 0]}
        scale={[13, 9, 1]}
      />
      {/* Royal-blue left wall wash */}
      <Lightformer
        form="rect"
        intensity={1.5}
        color="#6d82ff"
        position={[-8.5, 3.2, 0]}
        rotation={[0, Math.PI / 2, 0]}
        scale={[9, 4.5, 1]}
      />
      {/* Violet right wall wash */}
      <Lightformer
        form="rect"
        intensity={1.3}
        color="#a184ff"
        position={[8.5, 3.2, 0]}
        rotation={[0, -Math.PI / 2, 0]}
        scale={[9, 4.5, 1]}
      />
      {/* Warm foyer glow behind the camera */}
      <Lightformer
        form="circle"
        intensity={0.9}
        color="#ffd7a8"
        position={[0, 2.4, 7.5]}
        rotation={[0, Math.PI, 0]}
        scale={4.5}
      />
      {/* Gold kicker from the floor */}
      <Lightformer
        form="rect"
        intensity={0.35}
        color="#d5b36b"
        position={[0, 0.2, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        scale={[8, 5, 1]}
      />
    </Environment>
  );
}

/**
 * The complete 3D dressing room. Loaded dynamically from the portfolio shell so
 * Three.js / Drei / PostFX never enter the initial HTML bundle or SSR pass.
 */
export function ExperienceScene({ profile }: { profile: DeviceProfile }) {
  return (
    <>
      <color attach="background" args={["#05070f"]} />
      <Lighting profile={profile} />
      <Room profile={profile} />
      <Lockers profile={profile} />
      <TacticalScreen />
      <Tunnel />
      <Character profile={profile} />
      <MatchdayTable shadows={profile.enableShadows} />
      <Director />
      <AtmosphereFX profile={profile} />
      {profile.enableEnvironment ? (
        <Suspense fallback={null}>
          <StudioEnvironment resolution={profile.envResolution} />
        </Suspense>
      ) : null}
      <ReadySignal />
    </>
  );
}
