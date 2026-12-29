"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { portfolioData } from "@/data/portfolio";
import { useExperienceStore } from "@/lib/store";
import { sceneRuntime } from "@/lib/sceneRuntime";
import { CHARACTER_HOME } from "@/lib/world";
import type { DeviceProfile } from "@/hooks/useDeviceProfile";

function getAtmosphere(id: string) {
  return (portfolioData.atmospheres.find((a) => a.id === id) ?? portfolioData.atmospheres[0]).scene;
}

/**
 * Central lighting + atmosphere controller. Light levels come from the active
 * atmosphere and are multiplied by the intro's progressive light banks.
 */
export function Lighting({ profile }: { profile: DeviceProfile }) {
  const activeAtmosphere = useExperienceStore((s) => s.activeAtmosphere);
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);

  const hemiRef = useRef<THREE.HemisphereLight>(null);
  const fillRef = useRef<THREE.DirectionalLight>(null);
  const keyRef = useRef<THREE.SpotLight>(null);
  const backKeyRef = useRef<THREE.SpotLight>(null);
  const characterRef = useRef<THREE.SpotLight>(null);
  const tableRef = useRef<THREE.PointLight>(null);
  const lockerLeftRef = useRef<THREE.PointLight>(null);
  const lockerRightRef = useRef<THREE.PointLight>(null);
  const ledLeftRef = useRef<THREE.PointLight>(null);
  const ledRightRef = useRef<THREE.PointLight>(null);
  const screenRef = useRef<THREE.PointLight>(null);
  const foyerRef = useRef<THREE.PointLight>(null);

  const keyTarget = useMemo(() => {
    const target = new THREE.Object3D();
    target.position.set(0, 0.75, -1.0);
    return target;
  }, []);
  const backKeyTarget = useMemo(() => {
    const target = new THREE.Object3D();
    target.position.set(-1.8, 1.2, -4.8);
    return target;
  }, []);
  const characterTarget = useMemo(() => {
    const target = new THREE.Object3D();
    target.position.set(CHARACTER_HOME.x, 1.15, CHARACTER_HOME.z);
    return target;
  }, []);

  const fog = useMemo(() => new THREE.FogExp2("#070b18", 0.011), []);
  const targetSky = useMemo(() => new THREE.Color(), []);
  const targetGround = useMemo(() => new THREE.Color(), []);
  const targetKey = useMemo(() => new THREE.Color(), []);
  const targetTable = useMemo(() => new THREE.Color(), []);
  const targetWash = useMemo(() => new THREE.Color(), []);
  const targetLed = useMemo(() => new THREE.Color(), []);
  const targetFog = useMemo(() => new THREE.Color(), []);
  const targetCeiling = useMemo(() => new THREE.Color(), []);

  useEffect(() => {
    scene.fog = fog;
    return () => {
      if (scene.fog === fog) scene.fog = null;
    };
  }, [scene, fog]);

  useFrame((_, delta) => {
    const atm = getAtmosphere(activeAtmosphere);
    const dt = Math.min(delta, 0.05);
    const k = 1 - Math.exp(-3.4 * dt);
    const L = sceneRuntime.lights;
    const room = L.ceiling;
    const exploreDim = 1;

    targetSky.set(atm.sky);
    targetGround.set(atm.ground);
    targetKey.set(atm.keyColor);
    targetTable.set(atm.tableColor);
    targetWash.set(atm.lockerWash);
    targetLed.set(atm.ledColor);
    targetFog.set(atm.fogColor);
    targetCeiling.set(atm.ceilingColor);

    const hemi = hemiRef.current;
    if (hemi) {
      hemi.color.lerp(targetSky, k);
      hemi.groundColor.lerp(targetGround, k);
      hemi.intensity = THREE.MathUtils.damp(
        hemi.intensity,
        atm.hemiIntensity * (0.1 + 0.9 * L.ceiling),
        3.4,
        dt,
      );
    }

    const fill = fillRef.current;
    if (fill) {
      fill.color.lerp(targetKey, k);
      fill.intensity = THREE.MathUtils.damp(fill.intensity, 1.55 * atm.keyIntensity * L.ceiling, 3.4, dt);
    }

    const key = keyRef.current;
    if (key) {
      key.color.lerp(targetTable, k);
      key.intensity = THREE.MathUtils.damp(key.intensity, 118 * room * exploreDim, 3.4, dt);
    }
    const backKey = backKeyRef.current;
    if (backKey) {
      backKey.color.lerp(targetKey, k);
      backKey.intensity = THREE.MathUtils.damp(backKey.intensity, 76 * room, 3.4, dt);
    }

    const charLight = characterRef.current;
    if (charLight) {
      charLight.color.lerp(targetKey, k);
      charLight.intensity = THREE.MathUtils.damp(charLight.intensity, 125 * L.character, 2.6, dt);
    }

    const table = tableRef.current;
    if (table) {
      table.color.lerp(targetTable, k);
      table.intensity = THREE.MathUtils.damp(table.intensity, atm.tableIntensity * 0.75 * L.ceiling, 3.4, dt);
    }

    [lockerLeftRef, lockerRightRef].forEach((ref) => {
      const light = ref.current;
      if (!light) return;
      light.color.lerp(targetWash, k);
      light.intensity = THREE.MathUtils.damp(
        light.intensity,
        atm.lockerWashIntensity * 1.15 * L.lockers,
        3.4,
        dt,
      );
    });

    [ledLeftRef, ledRightRef].forEach((ref) => {
      const light = ref.current;
      if (!light) return;
      light.color.lerp(targetLed, k);
      light.intensity = THREE.MathUtils.damp(
        light.intensity,
        atm.ledIntensity * 8.5 * L.accent,
        2.6,
        dt,
      );
    });

    const screen = screenRef.current;
    if (screen) {
      screen.color.lerp(targetLed, k);
      screen.intensity = THREE.MathUtils.damp(screen.intensity, 14 * L.screen, 2.6, dt);
    }

    const foyer = foyerRef.current;
    if (foyer) {
      foyer.intensity = THREE.MathUtils.damp(foyer.intensity, 34 * L.foyer, 2.4, dt);
    }

    // Fog + post exposure + environment intensity
    fog.color.lerp(targetFog, k);
    fog.density = THREE.MathUtils.damp(fog.density, atm.fogDensity, 3.2, dt);
    gl.toneMappingExposure = THREE.MathUtils.damp(gl.toneMappingExposure, atm.exposure, 3, dt);
    scene.environmentIntensity = THREE.MathUtils.damp(scene.environmentIntensity, atm.envIntensity, 3, dt);

    void targetCeiling;
    void atm.ceilingIntensity;
  });

  const shadows = profile.quality !== "low";
  const highShadows = profile.quality === "high";

  return (
    <>
      <primitive object={keyTarget} />
      <primitive object={backKeyTarget} />
      <primitive object={characterTarget} />

      <hemisphereLight ref={hemiRef} args={["#dfe7ff", "#2b1d12", 0.5]} />
      <directionalLight
        ref={fillRef}
        position={[2.5, 4.8, 5.8]}
        intensity={1.6}
        color="#fff4e6"
      />

      {/* Overhead key light — the only mid-tier shadow caster */}
      <spotLight
        ref={keyRef}
        position={[0.2, 5.62, 1.7]}
        target={keyTarget}
        angle={0.92}
        penumbra={0.9}
        intensity={0}
        color="#ffe9cf"
        distance={20}
        decay={2}
        castShadow={shadows}
        shadow-mapSize-width={profile.shadowMapSize}
        shadow-mapSize-height={profile.shadowMapSize}
        shadow-bias={-0.00035}
        shadow-normalBias={0.025}
        shadow-radius={3}
        shadow-camera-near={0.6}
        shadow-camera-far={16}
      />
      <spotLight
        ref={backKeyRef}
        position={[-2.4, 5.5, -2.0]}
        target={backKeyTarget}
        angle={0.72}
        penumbra={0.85}
        intensity={0}
        color="#fff2e2"
        distance={17}
        decay={2}
      />
      <spotLight
        ref={characterRef}
        position={[2.2, 5.5, -0.7]}
        target={characterTarget}
        angle={0.34}
        penumbra={0.8}
        intensity={0}
        color="#fff1dd"
        distance={16}
        decay={2}
        castShadow={highShadows}
        shadow-mapSize-width={profile.shadowMapSize}
        shadow-mapSize-height={profile.shadowMapSize}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
        shadow-radius={2.5}
        shadow-camera-near={1}
        shadow-camera-far={14}
      />

      {/* Table feature light */}
      <pointLight
        ref={tableRef}
        position={[0, 4.5, -0.8]}
        intensity={0}
        color="#ffe9cf"
        distance={12}
        decay={2}
      />

      {/* Locker wall washes */}
      <pointLight
        ref={lockerLeftRef}
        position={[-6.5, 4.15, 0.2]}
        intensity={0}
        color="#9fb4ff"
        distance={11}
        decay={2}
      />
      <pointLight
        ref={lockerRightRef}
        position={[6.5, 4.15, 0.2]}
        intensity={0}
        color="#9fb4ff"
        distance={11}
        decay={2}
      />

      {/* Royal-blue / violet atmosphere accents */}
      <pointLight
        ref={ledLeftRef}
        position={[-7.4, 4.9, 5.3]}
        intensity={0}
        color="#5f6dff"
        distance={13}
        decay={2}
      />
      <pointLight
        ref={ledRightRef}
        position={[7.4, 4.9, 5.3]}
        intensity={0}
        color="#7a5cff"
        distance={13}
        decay={2}
      />

      {/* Broadcast screen spill */}
      <pointLight
        ref={screenRef}
        position={[-2.15, 3.2, -5.4]}
        intensity={0}
        color="#6d7dff"
        distance={8}
        decay={2}
      />

      {/* Foyer / entrance light used by the intro */}
      <pointLight
        ref={foyerRef}
        position={[0, 3.7, 10.4]}
        intensity={0}
        color="#ffd8ad"
        distance={18}
        decay={2}
      />
    </>
  );
}
