"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { CHARACTER_HOME } from "@/lib/world";
import { sceneRuntime } from "@/lib/sceneRuntime";
import { useExperienceStore } from "@/lib/store";
import type { DeviceProfile } from "@/hooks/useDeviceProfile";
import { getRadialTexture } from "@/lib/textures/common";
import {
  getCharacterDecalTexture,
  getShortsDecalTexture,
} from "@/lib/textures/kitTextures";

function smooth(t: number): number {
  const c = THREE.MathUtils.clamp(t, 0, 1);
  return c * c * (3 - 2 * c);
}

const P0 = { x: CHARACTER_HOME.x, z: CHARACTER_HOME.z };
const P1 = { x: 6.3, z: -5.3 };
const P2 = { x: 6.3, z: -7.05 };
const P3 = { x: 6.3, z: -13.35 };

function walkTransform(t: number) {
  if (t <= 0.001) {
    return { x: P0.x, z: P0.z, rotation: CHARACTER_HOME.rotationY };
  }
  if (t < 0.24) {
    const p = smooth(t / 0.24);
    return {
      x: THREE.MathUtils.lerp(P0.x, P1.x, p),
      z: THREE.MathUtils.lerp(P0.z, P1.z, p),
      rotation: THREE.MathUtils.lerp(
        CHARACTER_HOME.rotationY,
        Math.atan2(P1.x - P0.x, P1.z - P0.z),
        p,
      ),
    };
  }
  const heading1 = Math.atan2(P1.x - P0.x, P1.z - P0.z);
  if (t < 0.44) {
    const p = smooth((t - 0.24) / 0.2);
    return {
      x: THREE.MathUtils.lerp(P1.x, P2.x, p),
      z: THREE.MathUtils.lerp(P1.z, P2.z, p),
      rotation: THREE.MathUtils.lerp(heading1, Math.PI, p),
    };
  }
  const p = smooth((t - 0.44) / 0.56);
  return {
    x: THREE.MathUtils.lerp(P2.x, P3.x, p),
    z: THREE.MathUtils.lerp(P2.z, P3.z, p),
    rotation: Math.PI,
  };
}

/**
 * Procedural, faceless stylised footballer #29. Built entirely from geometry
 * and canvas kit decals — no facial likeness is invented.
 */
export function Character({ profile }: { profile: DeviceProfile }) {
  const reducedMotion = useExperienceStore((s) => s.reducedMotion);
  // On phones/tablets the lockers are framed one-at-a-time from the room
  // centre; the player would stand between the camera and the right-hand
  // lockers, so they step out of frame there and return for the tunnel walk.
  const hiddenForMobileLockers = useExperienceStore(
    (s) => s.layout === "mobile" && s.zone === "lockers",
  );
  const rootRef = useRef<THREE.Group>(null);
  const torsoRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const armLeftRef = useRef<THREE.Group>(null);
  const armRightRef = useRef<THREE.Group>(null);
  const legLeftRef = useRef<THREE.Group>(null);
  const legRightRef = useRef<THREE.Group>(null);
  const shadowMatRef = useRef<THREE.MeshBasicMaterial>(null);

  const frontDecal = useMemo(() => getCharacterDecalTexture("front"), []);
  const backDecal = useMemo(() => getCharacterDecalTexture("back"), []);
  const shortsDecal = useMemo(() => getShortsDecalTexture(), []);
  const shadowTex = useMemo(() => getRadialTexture("shadow"), []);

  const cast = profile.quality !== "low";
  const kit = "#f2efe6";
  const kitShade = "#e4dfd2";
  const navy = "#0e1d46";
  const gold = "#c8a45c";
  const skin = "#b88462";
  const hair = "#17120f";

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const walk = THREE.MathUtils.clamp(sceneRuntime.tunnelWalk, 0, 1);
    const moving = walk > 0.003 && walk < 0.996;
    const idle = reducedMotion ? 0.2 : 1;
    const pose = walkTransform(walk);

    const root = rootRef.current;
    if (root) {
      root.visible = !hiddenForMobileLockers;
      const bob = moving
        ? Math.abs(Math.sin(walk * 54)) * 0.024
        : Math.sin(t * 1.35) * 0.007 * idle;
      root.position.set(pose.x, bob, pose.z);
      root.rotation.y = pose.rotation;
    }

    const torso = torsoRef.current;
    if (torso) {
      const breathe = 1 + Math.sin(t * 1.55) * 0.012 * idle * (moving ? 0.3 : 1);
      torso.scale.set(1, breathe, 1);
    }

    const head = headRef.current;
    if (head) {
      head.rotation.x = Math.sin(t * 0.85 + 0.6) * 0.025 * idle * (moving ? 0.2 : 1);
      head.rotation.y = Math.sin(t * 0.45) * 0.065 * idle * (moving ? 0 : 1);
    }

    const stride = moving ? Math.sin(walk * 54) : 0;
    const legSwing = stride * 0.58;
    const armSwing = stride * 0.42;

    if (legLeftRef.current) {
      legLeftRef.current.rotation.x = moving ? legSwing : Math.sin(t * 0.9) * 0.012 * idle;
    }
    if (legRightRef.current) {
      legRightRef.current.rotation.x = moving ? -legSwing : -Math.sin(t * 0.9) * 0.012 * idle;
    }
    if (armLeftRef.current) {
      const arm = armLeftRef.current;
      arm.rotation.x = -0.08 + (moving ? -armSwing + 0.08 : Math.sin(t * 1.1) * 0.03 * idle);
      arm.rotation.z = -0.16 - (moving ? Math.abs(stride) * 0.03 : Math.sin(t * 0.8) * 0.012 * idle);
    }
    if (armRightRef.current) {
      const arm = armRightRef.current;
      arm.rotation.x = -0.08 + (moving ? armSwing + 0.08 : -Math.sin(t * 1.1) * 0.03 * idle);
      arm.rotation.z = 0.16 + (moving ? Math.abs(stride) * 0.03 : Math.sin(t * 0.8) * 0.012 * idle);
    }
    if (shadowMatRef.current) {
      shadowMatRef.current.opacity = 0.5;
    }
  });

  return (
    <group ref={rootRef} position={[CHARACTER_HOME.x, 0, CHARACTER_HOME.z]} rotation={[0, CHARACTER_HOME.rotationY, 0]}>
      {/* Soft contact shadow */}
      <mesh position={[0, 0.015, 0.03]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={1}>
        <planeGeometry args={[1.1, 0.82]} />
        <meshBasicMaterial
          ref={shadowMatRef}
          map={shadowTex}
          transparent
          opacity={0.5}
          depthWrite={false}
          color="#000000"
        />
      </mesh>

      {/* ── Shorts ─────────────────────────────────────────────────────────── */}
      <mesh position={[0, 1.0, 0]} scale={[1, 1, 0.72]} castShadow={cast}>
        <cylinderGeometry args={[0.235, 0.262, 0.33, 24]} />
        <meshStandardMaterial color={kit} roughness={0.6} metalness={0.02} envMapIntensity={0.4} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={`short-leg-${side}`} position={[side * 0.122, 0.82, 0]} scale={[1, 1, 0.82]} castShadow={cast}>
          <cylinderGeometry args={[0.132, 0.128, 0.24, 20]} />
          <meshStandardMaterial color={kitShade} roughness={0.62} metalness={0.02} />
        </mesh>
      ))}
      {[-1, 1].map((side) => (
        <mesh key={`short-stripe-${side}`} position={[side * 0.256, 0.99, 0]} rotation={[0, 0, side * 0.06]}>
          <boxGeometry args={[0.022, 0.29, 0.09]} />
          <meshStandardMaterial color={navy} roughness={0.5} />
        </mesh>
      ))}
      <mesh position={[0, 0.835, 0.015]} rotation={[0, 0, Math.PI / 2]}>
        <torusGeometry args={[0.266, 0.012, 8, 32, Math.PI]} />
        <meshStandardMaterial color={gold} roughness={0.34} metalness={0.65} />
      </mesh>
      {/* Shorts number */}
      <mesh position={[0.145, 0.875, 0.116]} rotation={[0.06, 0.12, 0]}>
        <planeGeometry args={[0.115, 0.115]} />
        <meshStandardMaterial
          map={shortsDecal}
          transparent
          alphaTest={0.12}
          roughness={0.6}
          polygonOffset
          polygonOffsetFactor={-1}
        />
      </mesh>

      {/* ── Legs (pivoted at the hips) ─────────────────────────────────────── */}
      {([-1, 1] as const).map((side) => (
        <group
          key={`leg-${side}`}
          ref={side === -1 ? legLeftRef : legRightRef}
          position={[side * 0.112, 0.98, 0]}
        >
          {/* Thigh */}
          <mesh position={[0, -0.205, 0]} castShadow={cast}>
            <capsuleGeometry args={[0.083, 0.29, 6, 14]} />
            <meshStandardMaterial color={skin} roughness={0.64} />
          </mesh>
          {/* Knee */}
          <mesh position={[0, -0.44, 0.015]} castShadow={cast}>
            <sphereGeometry args={[0.076, 16, 12]} />
            <meshStandardMaterial color={skin} roughness={0.64} />
          </mesh>
          {/* Shin */}
          <mesh position={[0, -0.6, 0]} castShadow={cast}>
            <capsuleGeometry args={[0.066, 0.25, 6, 14]} />
            <meshStandardMaterial color={skin} roughness={0.64} />
          </mesh>
          {/* White sock */}
          <mesh position={[0, -0.735, 0]} castShadow={cast}>
            <cylinderGeometry args={[0.066, 0.06, 0.25, 16]} />
            <meshStandardMaterial color={kit} roughness={0.66} />
          </mesh>
          <mesh position={[0, -0.632, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.066, 0.012, 8, 20]} />
            <meshStandardMaterial color={gold} roughness={0.35} metalness={0.55} />
          </mesh>
          <mesh position={[0, -0.715, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.065, 0.008, 8, 20]} />
            <meshStandardMaterial color={navy} roughness={0.5} />
          </mesh>
          {/* Boot */}
          <group position={[0, -0.91, 0.045]}>
            <mesh position={[0, -0.02, 0.055]} castShadow={cast}>
              <boxGeometry args={[0.118, 0.05, 0.29]} />
              <meshStandardMaterial color="#f0ece2" roughness={0.42} metalness={0.1} />
            </mesh>
            <mesh position={[0, 0.025, 0.075]} scale={[1, 0.66, 1.05]} castShadow={cast}>
              <sphereGeometry args={[0.067, 18, 12]} />
              <meshStandardMaterial color={kit} roughness={0.42} metalness={0.08} />
            </mesh>
            <mesh position={[0, 0.035, 0.145]} scale={[1, 0.44, 0.7]}>
              <sphereGeometry args={[0.066, 16, 10]} />
              <meshStandardMaterial color="#f8f5ee" roughness={0.38} metalness={0.12} />
            </mesh>
            <mesh position={[0, 0.022, 0.02]}>
              <boxGeometry args={[0.128, 0.018, 0.1]} />
              <meshStandardMaterial color={gold} roughness={0.32} metalness={0.7} />
            </mesh>
            <mesh position={[0, -0.04, 0.155]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.028, 0.022, 0.018, 10]} />
              <meshStandardMaterial color={navy} roughness={0.45} />
            </mesh>
            <mesh position={[0, -0.04, 0.055]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.028, 0.022, 0.018, 10]} />
              <meshStandardMaterial color={navy} roughness={0.45} />
            </mesh>
            <mesh position={[0, -0.04, -0.045]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.028, 0.022, 0.018, 10]} />
              <meshStandardMaterial color={navy} roughness={0.45} />
            </mesh>
          </group>
        </group>
      ))}

      {/* ── Torso, collar, decals ──────────────────────────────────────────── */}
      <group ref={torsoRef} position={[0, 1.14, 0]}>
        <mesh position={[0, 0.28, 0]} scale={[1, 1, 0.64]} castShadow={cast}>
          <cylinderGeometry args={[0.275, 0.222, 0.57, 24]} />
          <meshStandardMaterial color={kit} roughness={0.58} metalness={0.02} envMapIntensity={0.45} />
        </mesh>
        {/* Shoulder yoke */}
        <mesh position={[0, 0.535, 0]} scale={[1.12, 0.44, 0.65]} castShadow={cast}>
          <sphereGeometry args={[0.295, 22, 14]} />
          <meshStandardMaterial color={kit} roughness={0.58} metalness={0.02} envMapIntensity={0.45} />
        </mesh>
        {/* Side seam stripes */}
        {[-1, 1].map((side) => (
          <mesh key={`seam-${side}`} position={[side * 0.238, 0.27, 0]} rotation={[0, 0, side * -0.09]}>
            <boxGeometry args={[0.022, 0.52, 0.075]} />
            <meshStandardMaterial color={navy} roughness={0.52} />
          </mesh>
        ))}
        {/* Gold chest trim line */}
        <mesh position={[0, 0.08, 0.145]}>
          <boxGeometry args={[0.24, 0.014, 0.012]} />
          <meshStandardMaterial color={gold} roughness={0.34} metalness={0.68} />
        </mesh>
        {/* Collar */}
        <mesh position={[0, 0.565, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.092, 0.026, 10, 26]} />
          <meshStandardMaterial color={navy} roughness={0.48} />
        </mesh>
        <mesh position={[0, 0.548, 0.012]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.105, 0.009, 8, 26]} />
          <meshStandardMaterial color={gold} roughness={0.32} metalness={0.7} />
        </mesh>
        {/* Front kit decal */}
        <mesh position={[0, 0.31, 0.158]}>
          <planeGeometry args={[0.46, 0.46]} />
          <meshStandardMaterial
            map={frontDecal}
            transparent
            alphaTest={0.08}
            roughness={0.6}
            polygonOffset
            polygonOffsetFactor={-2}
          />
        </mesh>
        {/* Back kit decal */}
        <mesh position={[0, 0.31, -0.158]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[0.48, 0.48]} />
          <meshStandardMaterial
            map={backDecal}
            transparent
            alphaTest={0.08}
            roughness={0.6}
            polygonOffset
            polygonOffsetFactor={-2}
          />
        </mesh>
      </group>

      {/* Neck */}
      <mesh position={[0, 1.76, 0]} castShadow={cast}>
        <cylinderGeometry args={[0.062, 0.07, 0.12, 16]} />
        <meshStandardMaterial color={skin} roughness={0.64} />
      </mesh>

      {/* ── Head (faceless) ────────────────────────────────────────────────── */}
      <group ref={headRef} position={[0, 1.915, 0]}>
        <mesh scale={[0.9, 1.08, 0.96]} castShadow={cast}>
          <sphereGeometry args={[0.128, 28, 20]} />
          <meshStandardMaterial color={skin} roughness={0.62} />
        </mesh>
        {[-1, 1].map((side) => (
          <mesh key={`ear-${side}`} position={[side * 0.112, 0.0, 0.0]} scale={[0.5, 1, 0.75]}>
            <sphereGeometry args={[0.035, 12, 10]} />
            <meshStandardMaterial color={skin} roughness={0.65} />
          </mesh>
        ))}
        {/* Sculpted short hair — avoids any facial features */}
        <mesh position={[0, 0.018, -0.006]} rotation={[-0.15, 0, 0]} scale={[0.92, 1.03, 0.99]} castShadow={cast}>
          <sphereGeometry args={[0.134, 26, 16, 0, Math.PI * 2, 0, Math.PI * 0.53]} />
          <meshStandardMaterial color={hair} roughness={0.82} />
        </mesh>
        {/* Back hair taper */}
        <mesh position={[0, -0.025, -0.075]} scale={[0.78, 0.74, 0.55]}>
          <sphereGeometry args={[0.115, 18, 12]} />
          <meshStandardMaterial color={hair} roughness={0.82} />
        </mesh>
      </group>

      {/* ── Arms (pivoted at the shoulders) ────────────────────────────────── */}
      {([-1, 1] as const).map((side) => (
        <group
          key={`arm-${side}`}
          ref={side === -1 ? armLeftRef : armRightRef}
          position={[side * 0.305, 1.63, 0]}
          rotation={[-0.08, 0, side * 0.16]}
        >
          {/* Short sleeve */}
          <mesh position={[0, -0.08, 0]} castShadow={cast}>
            <capsuleGeometry args={[0.093, 0.12, 6, 16]} />
            <meshStandardMaterial color={kit} roughness={0.58} metalness={0.02} envMapIntensity={0.45} />
          </mesh>
          {/* Sleeve cuff */}
          <mesh position={[0, -0.16, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.082, 0.016, 8, 22]} />
            <meshStandardMaterial color={navy} roughness={0.48} />
          </mesh>
          <mesh position={[0, -0.142, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.086, 0.007, 8, 22]} />
            <meshStandardMaterial color={gold} roughness={0.32} metalness={0.68} />
          </mesh>
          {/* Upper arm */}
          <mesh position={[0, -0.34, 0]} castShadow={cast}>
            <capsuleGeometry args={[0.057, 0.17, 6, 14]} />
            <meshStandardMaterial color={skin} roughness={0.64} />
          </mesh>
          {/* Forearm */}
          <mesh position={[0, -0.555, 0.025]} rotation={[0.14, 0, 0]} castShadow={cast}>
            <capsuleGeometry args={[0.05, 0.17, 6, 14]} />
            <meshStandardMaterial color={skin} roughness={0.64} />
          </mesh>
          {/* Hand */}
          <mesh position={[0, -0.7, 0.05]} scale={[0.8, 1.05, 0.92]} castShadow={cast}>
            <sphereGeometry args={[0.058, 16, 12]} />
            <meshStandardMaterial color={skin} roughness={0.64} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
