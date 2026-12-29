"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { portfolioData } from "@/data/portfolio";
import { TUNNEL } from "@/lib/world";
import { sceneRuntime } from "@/lib/sceneRuntime";
import { useExperienceStore } from "@/lib/store";
import { getWoodTexture } from "@/lib/textures/common";
import {
  getTunnelEndTexture,
  getTunnelSignTexture,
  getTunnelWallTexture,
} from "@/lib/textures/roomTextures";

function getAtmosphere(id: string) {
  return (portfolioData.atmospheres.find((a) => a.id === id) ?? portfolioData.atmospheres[0]).scene;
}

const LENGTH = TUNNEL.frontZ - TUNNEL.endZ;
const MID_Z = (TUNNEL.frontZ + TUNNEL.endZ) / 2;

export function Tunnel() {
  const activeAtmosphere = useExperienceStore((s) => s.activeAtmosphere);
  const wallTex = useMemo(() => getTunnelWallTexture(), []);
  const endTex = useMemo(() => getTunnelEndTexture(), []);
  const signTex = useMemo(() => getTunnelSignTexture(), []);
  const wood = useMemo(() => getWoodTexture("dark-walnut", "vertical"), []);

  const endMat = useRef<THREE.MeshBasicMaterial>(null);
  const ledMat = useRef<THREE.MeshStandardMaterial>(null);
  const wallMat = useRef<THREE.MeshStandardMaterial>(null);
  const lightFront = useRef<THREE.PointLight>(null);
  const lightEnd = useRef<THREE.PointLight>(null);
  const tempColor = useMemo(() => new THREE.Color(), []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const L = sceneRuntime.lights.tunnel;
    const atm = getAtmosphere(activeAtmosphere);
    if (endMat.current) {
      endMat.current.color.setScalar(0.08 + 1.25 * L + sceneRuntime.cinematicFlash * 0.8);
    }
    if (ledMat.current) {
      ledMat.current.emissiveIntensity = THREE.MathUtils.damp(
        ledMat.current.emissiveIntensity,
        0.08 + 2.8 * L,
        3,
        dt,
      );
    }
    if (wallMat.current) {
      tempColor.set(atm.tunnelColor);
      wallMat.current.emissive.lerp(tempColor, 1 - Math.exp(-3 * dt));
      wallMat.current.emissiveIntensity = THREE.MathUtils.damp(
        wallMat.current.emissiveIntensity,
        0.02 + 0.35 * L,
        3,
        dt,
      );
    }
    [lightFront, lightEnd].forEach((ref, i) => {
      const light = ref.current;
      if (!light) return;
      light.color.lerp(tempColor, 1 - Math.exp(-3 * dt));
      light.intensity = THREE.MathUtils.damp(
        light.intensity,
        atm.tunnelIntensity * (i === 0 ? 20 : 38) * L,
        3,
        dt,
      );
    });
  });

  return (
    <group>
      {/* Corridor floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[TUNNEL.x, 0.004, MID_Z]} receiveShadow>
        <planeGeometry args={[TUNNEL.halfWidth * 2, LENGTH + 0.1]} />
        <meshStandardMaterial color="#090f22" roughness={0.3} metalness={0.55} envMapIntensity={0.8} />
      </mesh>
      {/* Central pitch runner */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[TUNNEL.x, 0.012, MID_Z]}>
        <planeGeometry args={[1.15, LENGTH]} />
        <meshStandardMaterial color="#122a6a" roughness={0.42} metalness={0.3} />
      </mesh>
      {[-0.61, 0.61].map((offset) => (
        <mesh
          key={offset}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[TUNNEL.x + offset, 0.016, MID_Z]}
        >
          <planeGeometry args={[0.045, LENGTH]} />
          <meshStandardMaterial color="#d5b36b" roughness={0.3} metalness={0.8} />
        </mesh>
      ))}

      {/* Side walls */}
      <mesh
        position={[TUNNEL.x - TUNNEL.halfWidth, TUNNEL.height / 2, MID_Z]}
        rotation={[0, Math.PI / 2, 0]}
      >
        <planeGeometry args={[LENGTH, TUNNEL.height]} />
        <meshStandardMaterial
          ref={wallMat}
          map={wallTex}
          emissiveMap={wallTex}
          emissive="#dfe7ff"
          emissiveIntensity={0.05}
          roughness={0.52}
          metalness={0.18}
        />
      </mesh>
      <mesh
        position={[TUNNEL.x + TUNNEL.halfWidth, TUNNEL.height / 2, MID_Z]}
        rotation={[0, -Math.PI / 2, 0]}
      >
        <planeGeometry args={[LENGTH, TUNNEL.height]} />
        <meshStandardMaterial
          map={wallTex}
          emissiveMap={wallTex}
          emissive="#dfe7ff"
          emissiveIntensity={0.05}
          roughness={0.52}
          metalness={0.18}
        />
      </mesh>
      {/* Ceiling */}
      <mesh position={[TUNNEL.x, TUNNEL.height, MID_Z]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[TUNNEL.halfWidth * 2, LENGTH]} />
        <meshStandardMaterial color="#070c1c" roughness={0.55} metalness={0.25} />
      </mesh>

      {/* Ceiling light rails */}
      {[-1.08, 1.08].map((offset) => (
        <mesh key={offset} position={[TUNNEL.x + offset, TUNNEL.height - 0.07, MID_Z]}>
          <boxGeometry args={[0.075, 0.05, LENGTH - 0.5]} />
          <meshStandardMaterial
            ref={offset === -1.08 ? ledMat : undefined}
            color="#dbe5ff"
            emissive="#dbe5ff"
            emissiveIntensity={0.6}
            toneMapped={false}
            roughness={0.35}
          />
        </mesh>
      ))}

      {/* Structural ribs + vertical accent lights */}
      {[-7.7, -9.1, -10.5, -11.9, -13.3, -14.7].map((z) => (
        <group key={z} position={[0, 0, z]}>
          {[-1, 1].map((dir) => (
            <mesh
              key={dir}
              position={[TUNNEL.x + dir * (TUNNEL.halfWidth - 0.09), TUNNEL.height / 2, 0]}
            >
              <boxGeometry args={[0.2, TUNNEL.height, 0.2]} />
              <meshStandardMaterial map={wood} color="#b39172" roughness={0.48} metalness={0.18} />
            </mesh>
          ))}
          <mesh position={[TUNNEL.x, TUNNEL.height - 0.11, 0]}>
            <boxGeometry args={[TUNNEL.halfWidth * 2, 0.2, 0.22]} />
            <meshStandardMaterial map={wood} color="#b39172" roughness={0.48} metalness={0.18} />
          </mesh>
          {[-1, 1].map((dir) => (
            <mesh
              key={`glow-${dir}`}
              position={[TUNNEL.x + dir * (TUNNEL.halfWidth - 0.2), 2.25, 0.04]}
            >
              <boxGeometry args={[0.035, 1.9, 0.035]} />
              <meshStandardMaterial
                color="#aab9ff"
                emissive="#7788ff"
                emissiveIntensity={1.5}
                toneMapped={false}
                roughness={0.35}
              />
            </mesh>
          ))}
          {/* thin gold floor threshold cross-lines */}
          <mesh position={[TUNNEL.x, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[TUNNEL.halfWidth * 2 - 0.3, 0.025]} />
            <meshBasicMaterial color="#9b8558" transparent opacity={0.55} />
          </mesh>
        </group>
      ))}

      {/* Glowing pitch light at the end of the tunnel */}
      <mesh position={[TUNNEL.x, TUNNEL.height / 2, TUNNEL.endZ + 0.025]}>
        <planeGeometry args={[TUNNEL.halfWidth * 2 - 0.06, TUNNEL.height - 0.06]} />
        <meshBasicMaterial ref={endMat} map={endTex} toneMapped={false} fog={false} />
      </mesh>
      {/* End wall sides so the corridor is sealed around the pitch glow */}
      <mesh position={[TUNNEL.x, TUNNEL.height / 2, TUNNEL.endZ - 0.06]}>
        <boxGeometry args={[TUNNEL.halfWidth * 2 + 0.3, TUNNEL.height + 0.3, 0.1]} />
        <meshStandardMaterial color="#050916" roughness={0.8} />
      </mesh>

      {/* Lights */}
      <pointLight
        ref={lightFront}
        position={[TUNNEL.x, 3.2, -9.3]}
        color="#eef3ff"
        intensity={0}
        distance={9}
        decay={2}
      />
      <pointLight
        ref={lightEnd}
        position={[TUNNEL.x, 2.3, -13.9]}
        color="#eef3ff"
        intensity={0}
        distance={10}
        decay={2}
      />

      {/* Entrance sign above the tunnel mouth */}
      <mesh position={[TUNNEL.x, 4.54, -6.93]}>
        <planeGeometry args={[2.36, 0.37]} />
        <meshStandardMaterial
          map={signTex}
          emissiveMap={signTex}
          emissive="#ffffff"
          emissiveIntensity={0.55}
          roughness={0.4}
          metalness={0.2}
        />
      </mesh>
      {/* Entrance threshold glow */}
      <mesh position={[TUNNEL.x, 0.022, TUNNEL.frontZ - 0.07]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[TUNNEL.halfWidth * 2 - 0.12, 0.08]} />
        <meshBasicMaterial color="#d5b36b" toneMapped={false} transparent opacity={0.85} />
      </mesh>
    </group>
  );
}
