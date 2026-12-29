"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useExperienceStore } from "@/lib/store";
import { sceneRuntime } from "@/lib/sceneRuntime";
import { SCREEN } from "@/lib/world";
import { createTacticalScreen } from "@/lib/screenArt";
import { hoverBinding } from "./interactive";

export function TacticalScreen() {
  const controller = useMemo(() => createTacticalScreen(), []);
  const matRef = useRef<THREE.MeshBasicMaterial>(null);
  const ledRef = useRef<THREE.MeshStandardMaterial>(null);
  const phase = useExperienceStore((s) => s.phase);
  const openAchievements = useExperienceStore((s) => s.openAchievements);

  useEffect(() => () => controller.dispose(), [controller]);

  useFrame((state, delta) => {
    if (phase === "loading") return;
    controller.update(state.clock.elapsedTime);
    const dt = Math.min(delta, 0.05);
    const level = sceneRuntime.lights.screen;
    if (matRef.current) {
      const v = 0.025 + 0.975 * level;
      matRef.current.color.setRGB(v, v, v);
    }
    if (ledRef.current) {
      ledRef.current.emissiveIntensity = THREE.MathUtils.damp(
        ledRef.current.emissiveIntensity,
        0.1 + 2.2 * level,
        3,
        dt,
      );
    }
  });

  const binding = hoverBinding("screen", "Honours board: open achievements & journey");

  return (
    <group position={[SCREEN.x, SCREEN.y, 0]}>
      {/* Wall mount */}
      <mesh position={[0, 0, SCREEN.z - 0.12]}>
        <boxGeometry args={[7.82, 3.64, 0.1]} />
        <meshStandardMaterial color="#050914" roughness={0.4} metalness={0.7} />
      </mesh>
      {/* Bezel */}
      <mesh position={[0, 0, SCREEN.z - 0.01]} castShadow>
        <boxGeometry args={[7.72, 3.52, 0.13]} />
        <meshStandardMaterial color="#070b16" roughness={0.28} metalness={0.72} />
      </mesh>
      {/* Thin gold bezel inlay */}
      <mesh position={[0, SCREEN.height / 2 + 0.075, SCREEN.z + 0.056]}>
        <boxGeometry args={[7.72, 0.026, 0.026]} />
        <meshStandardMaterial color="#c8a45c" roughness={0.28} metalness={0.85} />
      </mesh>
      {/* Active screen */}
      <mesh
        position={[0, 0, SCREEN.z + 0.061]}
        {...binding}
        onClick={(event) => {
          event.stopPropagation();
          openAchievements();
        }}
      >
        <planeGeometry args={[SCREEN.width, SCREEN.height]} />
        <meshBasicMaterial ref={matRef} map={controller.texture} toneMapped={false} />
      </mesh>
      {/* Bottom LED accent bar */}
      <mesh position={[0, -SCREEN.height / 2 - 0.11, SCREEN.z + 0.02]}>
        <boxGeometry args={[7.2, 0.035, 0.05]} />
        <meshStandardMaterial
          ref={ledRef}
          color="#91a2ff"
          emissive="#5c6eff"
          emissiveIntensity={0.8}
          toneMapped={false}
          roughness={0.35}
        />
      </mesh>
      {/* Little broadcast lamp dots */}
      {[-1, 1].map((dir) => (
        <mesh key={dir} position={[dir * 3.6, 1.55, SCREEN.z + 0.064]}>
          <sphereGeometry args={[0.025, 10, 10]} />
          <meshBasicMaterial color={dir === 1 ? "#e3bd72" : "#64e6c1"} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}
