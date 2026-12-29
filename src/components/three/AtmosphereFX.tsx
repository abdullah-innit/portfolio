"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Bloom, EffectComposer, Vignette } from "@react-three/postprocessing";
import * as THREE from "three";
import { portfolioData } from "@/data/portfolio";
import { useExperienceStore } from "@/lib/store";
import { sceneRuntime } from "@/lib/sceneRuntime";
import { getRadialTexture, mulberry32 } from "@/lib/textures/common";
import type { DeviceProfile } from "@/hooks/useDeviceProfile";

function getAtmosphere(id: string) {
  return (portfolioData.atmospheres.find((a) => a.id === id) ?? portfolioData.atmospheres[0]).scene;
}

/** Floating dust motes in the floodlight beams. Cheap points, adaptive count. */
function DustMotes({ count }: { count: number }) {
  const pointsRef = useRef<THREE.Points>(null);
  const matRef = useRef<THREE.PointsMaterial>(null);
  const activeAtmosphere = useExperienceStore((s) => s.activeAtmosphere);
  const reducedMotion = useExperienceStore((s) => s.reducedMotion);

  const { geometry, seeds } = useMemo(() => {
    const rng = mulberry32(2907);
    const positions = new Float32Array(count * 3);
    const drift = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      positions[i * 3] = (rng() - 0.5) * 16.2;
      positions[i * 3 + 1] = 0.35 + rng() * 4.9;
      positions[i * 3 + 2] = -6.4 + rng() * 12.4;
      drift[i * 3] = (rng() - 0.5) * 0.16;
      drift[i * 3 + 1] = 0.025 + rng() * 0.06;
      drift[i * 3 + 2] = (rng() - 0.5) * 0.16;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return { geometry: geo, seeds: { base: positions.slice(), drift, phase: rng() * 10 } };
  }, [count]);

  const texture = useMemo(() => getRadialTexture("dust"), []);
  const tempColor = useMemo(() => new THREE.Color(), []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const atm = getAtmosphere(activeAtmosphere);
    const zone = useExperienceStore.getState().zone;
    const mat = matRef.current;
    if (mat) {
      tempColor.set(atm.dustColor);
      mat.color.lerp(tempColor, 1 - Math.exp(-3 * dt));
      const target =
        atm.dustOpacity * sceneRuntime.lights.ceiling * (zone === "tunnel" ? 0.2 : 1) * 0.75;
      mat.opacity = THREE.MathUtils.damp(mat.opacity, target, 3.2, dt);
    }

    const points = pointsRef.current;
    if (!points || reducedMotion) return;
    const attr = geometry.getAttribute("position") as THREE.BufferAttribute;
    const arr = attr.array as Float32Array;
    const t = state.clock.elapsedTime;
    const { base, drift } = seeds;
    for (let i = 0; i < count; i += 1) {
      const ix = i * 3;
      arr[ix] = base[ix] + Math.sin(t * 0.19 + base[ix + 1] * 1.7) * 0.32;
      let y = base[ix + 1] + ((t * drift[ix + 1]) % 0.9) * Math.sin(t * 0.11 + base[ix] * 0.3);
      if (y > 5.5) y = 0.3 + (y - 5.5);
      arr[ix + 1] = y;
      arr[ix + 2] = base[ix + 2] + Math.cos(t * 0.16 + base[ix] * 1.3) * 0.3;
    }
    attr.needsUpdate = true;
  });

  if (count <= 0) return null;

  return (
    <points ref={pointsRef} geometry={geometry} frustumCulled={false}>
      <pointsMaterial
        ref={matRef}
        map={texture}
        size={0.075}
        sizeAttenuation
        transparent
        opacity={0}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </points>
  );
}

/**
 * Atmosphere post-processing + particles. PostFX only runs on high/medium
 * devices (the composer is simply not mounted on the low tier).
 */
export function AtmosphereFX({ profile }: { profile: DeviceProfile }) {
  return (
    <>
      <DustMotes count={profile.dustCount} />
      {profile.enablePostFx ? (
        <EffectComposer multisampling={profile.quality === "high" ? 4 : 2} enableNormalPass={false}>
          <Bloom
            luminanceThreshold={0.82}
            luminanceSmoothing={0.28}
            intensity={profile.quality === "high" ? 0.52 : 0.36}
            mipmapBlur
          />
          <Vignette eskil={false} offset={0.24} darkness={0.52} />
        </EffectComposer>
      ) : null}
    </>
  );
}
