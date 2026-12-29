"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { portfolioData } from "@/data/portfolio";
import { getMainProjects, projectsUsingSkill } from "@/lib/portfolio";
import { LOCKER, LOCKER_SLOTS } from "@/lib/world";
import { useExperienceStore } from "@/lib/store";
import { sceneRuntime } from "@/lib/sceneRuntime";
import { audioEngine } from "@/lib/audio";
import { getWoodTexture } from "@/lib/textures/common";
import { getJerseyTexture, getLockerPlateTexture } from "@/lib/textures/kitTextures";
import type { Project } from "@/types/portfolio";
import type { DeviceProfile } from "@/hooks/useDeviceProfile";
import { hoverBinding } from "./interactive";

let sharedJerseyGeometry: THREE.ShapeGeometry | null = null;
function getJerseyGeometry(): THREE.ShapeGeometry {
  if (sharedJerseyGeometry) return sharedJerseyGeometry;
  const s = new THREE.Shape();
  // Coordinates in metres; origin at centre of the shirt. Total 1.9m × 1.72m.
  s.moveTo(-0.2, 0.86);
  s.lineTo(-0.34, 0.83);
  s.lineTo(-0.78, 0.68);
  s.lineTo(-0.95, 0.47);
  s.lineTo(-0.92, 0.33);
  s.lineTo(-0.56, 0.25);
  s.lineTo(-0.51, -0.84);
  s.quadraticCurveTo(0, -0.885, 0.51, -0.84);
  s.lineTo(0.56, 0.25);
  s.lineTo(0.92, 0.33);
  s.lineTo(0.95, 0.47);
  s.lineTo(0.78, 0.68);
  s.lineTo(0.34, 0.83);
  s.lineTo(0.2, 0.86);
  s.quadraticCurveTo(0.12, 0.74, 0, 0.72);
  s.quadraticCurveTo(-0.12, 0.74, -0.2, 0.86);

  const geometry = new THREE.ShapeGeometry(s, 16);
  const pos = geometry.attributes.position;
  const uv = geometry.attributes.uv;
  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    uv.setXY(i, (x + 0.95) / 1.9, (y + 0.86) / 1.72);
  }
  uv.needsUpdate = true;
  geometry.computeVertexNormals();
  sharedJerseyGeometry = geometry;
  return geometry;
}

let sharedArchGeometry: THREE.ExtrudeGeometry | null = null;
function getArchGeometry(): THREE.ExtrudeGeometry {
  if (sharedArchGeometry) return sharedArchGeometry;
  const shape = new THREE.Shape();
  shape.moveTo(-1.43, 0);
  shape.lineTo(1.43, 0);
  shape.lineTo(1.43, 0.46);
  shape.lineTo(-1.43, 0.46);
  shape.closePath();

  const hole = new THREE.Path();
  hole.moveTo(-1.12, 0.03);
  hole.lineTo(-1.12, 0.18);
  hole.quadraticCurveTo(-1.12, 0.43, -0.7, 0.43);
  hole.lineTo(0.7, 0.43);
  hole.quadraticCurveTo(1.12, 0.43, 1.12, 0.18);
  hole.lineTo(1.12, 0.03);
  hole.closePath();
  shape.holes.push(hole);

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.76,
    bevelEnabled: false,
    curveSegments: 16,
  });
  geometry.computeVertexNormals();
  sharedArchGeometry = geometry;
  return geometry;
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function LockerUnit({
  project,
  index,
  profile,
  selected,
  active,
  related,
  reducedMotion,
  compact,
}: {
  project: Project;
  index: number;
  profile: DeviceProfile;
  selected: boolean;
  active: boolean;
  related: boolean;
  reducedMotion: boolean;
  /** Mobile/tablet framing: keep the lifted shirt inside the smaller stage above the sheet. */
  compact: boolean;
}) {
  const slot = LOCKER_SLOTS[index] ?? LOCKER_SLOTS[0];
  const side = slot.side;
  const dir = side === "left" ? 1 : -1;
  const rootX = side === "left" ? -LOCKER.wallX : LOCKER.wallX;
  const rotationY = side === "left" ? Math.PI / 2 : -Math.PI / 2;

  const jerseyGeom = useMemo(() => getJerseyGeometry(), []);
  const archGeom = useMemo(() => getArchGeometry(), []);
  const plateTex = useMemo(() => getLockerPlateTexture(project, index), [project, index]);
  const jerseyTex = useMemo(() => getJerseyTexture(project), [project]);
  const lightWood = useMemo(() => getWoodTexture("walnut", "vertical", [1, 1]), []);
  const darkWood = useMemo(() => getWoodTexture("dark-walnut", "vertical", [1, 1]), []);

  const jerseyMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: jerseyTex,
        roughness: 0.66,
        metalness: 0.02,
        side: THREE.DoubleSide,
        envMapIntensity: 0.5,
      }),
    [jerseyTex],
  );
  const ledMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#ffe2b5",
        emissive: "#ffd9a3",
        emissiveIntensity: 0.9,
        roughness: 0.35,
        toneMapped: false,
      }),
    [],
  );
  const plateMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: plateTex,
        roughness: 0.36,
        metalness: 0.28,
        emissiveMap: plateTex,
        emissive: "#ffffff",
        emissiveIntensity: 0.1,
      }),
    [plateTex],
  );

  useEffect(
    () => () => {
      jerseyMat.dispose();
      ledMat.dispose();
      plateMat.dispose();
    },
    [jerseyMat, ledMat, plateMat],
  );

  const jerseyRef = useRef<THREE.Group>(null);
  const ledRef = useRef(ledMat);
  ledRef.current = ledMat;
  const hoveredId = `jersey-${project.id}`;
  const binding = useMemo(
    () => hoverBinding(hoveredId, `Locker ${index + 1} · ${project.title}, open project`),
    [hoveredId, index, project.title],
  );

  const targetColor = useMemo(() => new THREE.Color(), []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const idle = reducedMotion ? 0.25 : 1;
    const hovered = sceneRuntime.hovered === hoveredId;
    const revealRaw = selected ? sceneRuntime.jerseyReveal : 0;
    const reveal = easeInOutCubic(THREE.MathUtils.clamp(revealRaw, 0, 1));

    const group = jerseyRef.current;
    if (group) {
      group.position.set(
        Math.sin(t * 0.62 + index * 1.3) * 0.012 * idle,
        LOCKER.jerseyY +
          reveal * (compact ? 0.14 : 0.22) +
          Math.sin(t * 1.22 + index * 0.9) * 0.016 * idle * (1 - reveal),
        0.47 +
          reveal * (compact ? 0.35 : 2.15) +
          Math.sin(t * 0.9 + index * 0.7) * 0.018 * idle * (1 - reveal),
      );
      group.rotation.set(
        reveal * -0.05 + Math.sin(t * 0.58 + index) * 0.012 * idle,
        reveal * (side === "left" ? -0.26 : 0.26) + Math.sin(t * 0.5 + index * 1.6) * 0.022 * idle,
        Math.sin(t * 0.85 + index * 1.1) * 0.024 * idle * (1 - reveal) + reveal * 0.045,
      );
      group.scale.setScalar(1 + reveal * (compact ? 0.03 : 0.36));
    }

    // LED strips react to selection, active locker, related-skill highlights and hover
    const level = selected
      ? 1
      : active
        ? 0.82
        : related
          ? 0.86
          : hovered
            ? 0.76
            : 0.4;
    if (level > 0.5) targetColor.set(project.accent);
    else targetColor.set("#ffd8a2");
    ledMat.emissive.lerp(targetColor, 1 - Math.exp(-5 * dt));
    ledMat.color.copy(ledMat.emissive);
    ledMat.emissiveIntensity = THREE.MathUtils.damp(
      ledMat.emissiveIntensity,
      0.55 + 2.55 * level + reveal * 1.2,
      5,
      dt,
    );
    plateMat.emissiveIntensity = THREE.MathUtils.damp(
      plateMat.emissiveIntensity,
      0.08 + (selected || active || related || hovered ? 0.42 : 0.1),
      4,
      dt,
    );
  });

  const cast = profile.quality === "high";

  return (
    <group position={[rootX, 0, slot.z]} rotation={[0, rotationY, 0]}>
      {/* Back panel */}
      <mesh position={[0, 2.275, 0.065]} castShadow={cast} receiveShadow>
        <boxGeometry args={[2.86, 4.45, 0.09]} />
        <meshStandardMaterial map={darkWood} color="#9b7b60" roughness={0.54} metalness={0.08} />
      </mesh>
      {/* Quilted navy back pad */}
      <RoundedBox args={[2.56, 2.66, 0.055]} radius={0.02} smoothness={2} position={[0, 2.55, 0.13]}>
        <meshStandardMaterial color="#0c1738" roughness={0.58} metalness={0.12} envMapIntensity={0.55} />
      </RoundedBox>
      {/* Vertical stitch channels on the pad */}
      {[-0.85, -0.42, 0, 0.42, 0.85].map((x) => (
        <mesh key={x} position={[x, 2.55, 0.159]}>
          <boxGeometry args={[0.016, 2.5, 0.012]} />
          <meshStandardMaterial color="#26386f" roughness={0.55} metalness={0.25} />
        </mesh>
      ))}
      {/* Side panels */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 1.415, 2.275, 0.46]} castShadow={cast} receiveShadow>
          <boxGeometry args={[0.09, 4.45, 0.84]} />
          <meshStandardMaterial map={lightWood} color="#c29a75" roughness={0.48} metalness={0.1} />
        </mesh>
      ))}
      {/* Bottom plinth */}
      <mesh position={[0, 0.12, 0.47]} castShadow={cast} receiveShadow>
        <boxGeometry args={[2.86, 0.24, 0.84]} />
        <meshStandardMaterial map={darkWood} color="#a17f62" roughness={0.52} metalness={0.08} />
      </mesh>
      {/* Header block */}
      <mesh position={[0, 4.28, 0.46]} castShadow={cast} receiveShadow>
        <boxGeometry args={[2.86, 0.52, 0.84]} />
        <meshStandardMaterial map={lightWood} color="#c7a07b" roughness={0.46} metalness={0.1} />
      </mesh>
      {/* Arched shoulders */}
      <mesh geometry={archGeom} position={[0, 3.58, 0.08]} castShadow={cast} receiveShadow>
        <meshStandardMaterial map={lightWood} color="#c7a07b" roughness={0.46} metalness={0.1} />
      </mesh>
      {/* Warm wood edge trim + gold inlays */}
      {[-1.41, 1.41].map((x) => (
        <mesh key={`trim-${x}`} position={[x, 2.2, 0.895]}>
          <boxGeometry args={[0.055, 4.28, 0.04]} />
          <meshStandardMaterial color="#d5b36b" roughness={0.3} metalness={0.82} />
        </mesh>
      ))}
      <mesh position={[0, 4.52, 0.895]}>
        <boxGeometry args={[2.86, 0.055, 0.04]} />
        <meshStandardMaterial color="#d5b36b" roughness={0.3} metalness={0.82} />
      </mesh>

      {/* Bench base + navy leather cushion with white piping */}
      <mesh position={[0, 0.205, 0.48]} receiveShadow castShadow={cast}>
        <boxGeometry args={[2.76, 0.41, 0.78]} />
        <meshStandardMaterial map={darkWood} color="#b18d6c" roughness={0.5} metalness={0.08} />
      </mesh>
      <mesh position={[0, 0.2, 0.875]}>
        <boxGeometry args={[2.58, 0.028, 0.018]} />
        <meshStandardMaterial color="#d5b36b" roughness={0.32} metalness={0.8} />
      </mesh>
      <RoundedBox
        args={[2.54, 0.17, 0.62]}
        radius={0.06}
        smoothness={4}
        position={[0, 0.57, 0.5]}
        castShadow={cast}
        receiveShadow
      >
        <meshStandardMaterial color="#0a1639" roughness={0.4} metalness={0.1} envMapIntensity={0.85} />
      </RoundedBox>
      {/* White piping */}
      <mesh position={[0, 0.648, 0.8]}>
        <boxGeometry args={[2.4, 0.024, 0.026]} />
        <meshStandardMaterial color="#f4f1e9" roughness={0.5} />
      </mesh>
      {[-1.255, 1.255].map((x) => (
        <mesh key={`pipe-${x}`} position={[x, 0.648, 0.5]}>
          <boxGeometry args={[0.026, 0.024, 0.58]} />
          <meshStandardMaterial color="#f4f1e9" roughness={0.5} />
        </mesh>
      ))}

      {/* LED strips inside the alcove */}
      {[-1, 1].map((s) => (
        <mesh key={`led-side-${s}`} material={ledMat} position={[s * 1.345, 2.78, 0.67]}>
          <boxGeometry args={[0.034, 2.5, 0.045]} />
        </mesh>
      ))}
      <mesh material={ledMat} position={[0, 3.95, 0.66]}>
        <boxGeometry args={[2.62, 0.034, 0.05]} />
      </mesh>
      <mesh material={ledMat} position={[0, 0.19, 0.885]}>
        <boxGeometry args={[2.42, 0.028, 0.022]} />
      </mesh>

      {/* Nameplate */}
      <mesh position={[0, 4.28, 0.888]}>
        <boxGeometry args={[1.76, 0.57, 0.028]} />
        <meshStandardMaterial color="#0a1228" roughness={0.35} metalness={0.65} />
      </mesh>
      <mesh material={plateMat} position={[0, 4.28, 0.906]}>
        <planeGeometry args={[1.66, 0.535]} />
      </mesh>

      {/* Hanger rail + hook */}
      <mesh position={[0, 3.56, 0.46]}>
        <boxGeometry args={[2.25, 0.035, 0.035]} />
        <meshStandardMaterial color="#a88956" roughness={0.28} metalness={0.85} />
      </mesh>
      {[-0.95, 0.95].map((x) => (
        <mesh key={`rail-mount-${x}`} position={[x, 3.56, 0.52]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.037, 0.037, 0.1, 10]} />
          <meshStandardMaterial color="#8e744b" roughness={0.3} metalness={0.82} />
        </mesh>
      ))}
      <mesh position={[0, 3.68, 0.46]}>
        <cylinderGeometry args={[0.012, 0.012, 0.22, 8]} />
        <meshStandardMaterial color="#b89860" roughness={0.25} metalness={0.9} />
      </mesh>

      {/* Hanging project shirt */}
      <group ref={jerseyRef} position={[0, LOCKER.jerseyY, 0.47]}>
        <mesh
          geometry={jerseyGeom}
          material={jerseyMat}
          castShadow={profile.quality !== "low"}
          receiveShadow
          {...binding}
          onClick={(event) => {
            event.stopPropagation();
            const store = useExperienceStore.getState();
            if (store.phase !== "explore") return;
            audioEngine.play("shirt");
            store.openProject(project.id);
          }}
        />
        {/* Invisible backing so the shirt is easy to grab on touch screens */}
        <mesh
          position={[0, -0.02, -0.015]}
          {...binding}
          onClick={(event) => {
            event.stopPropagation();
            const store = useExperienceStore.getState();
            if (store.phase !== "explore") return;
            audioEngine.play("shirt");
            store.openProject(project.id);
          }}
        >
          <planeGeometry args={[1.5, 1.55]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      </group>

      {/* Soft contact shadow on the bench */}
      <mesh position={[0, 0.66, 0.5]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.1, 0.5]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.16} depthWrite={false} />
      </mesh>
      {void dir}
    </group>
  );
}

export function Lockers({ profile }: { profile: DeviceProfile }) {
  const projects = useMemo(() => getMainProjects(), []);
  const selectedProjectId = useExperienceStore((s) => s.selectedProjectId);
  const activeLockerIndex = useExperienceStore((s) => s.activeLockerIndex);
  const zone = useExperienceStore((s) => s.zone);
  const layout = useExperienceStore((s) => s.layout);
  const phase = useExperienceStore((s) => s.phase);
  const activeSkillId = useExperienceStore((s) => s.activeSkillId);
  const reducedMotion = useExperienceStore((s) => s.reducedMotion);

  const lightRef = useRef<THREE.PointLight>(null);
  const lightColor = useMemo(() => new THREE.Color(), []);
  const lightPos = useMemo(() => new THREE.Vector3(), []);
  const targetPos = useMemo(() => new THREE.Vector3(), []);

  const relatedIds = useMemo(() => {
    if (zone !== "table" || !activeSkillId) return new Set<string>();
    const skill = portfolioData.skills.find((s) => s.id === activeSkillId);
    if (!skill) return new Set<string>();
    return new Set(projectsUsingSkill(skill).map((p) => p.id));
  }, [zone, activeSkillId]);

  const selectedIndex = projects.findIndex((p) => p.id === selectedProjectId);
  const highlightIndex =
    selectedIndex >= 0
      ? selectedIndex
      : phase === "explore" && zone === "lockers"
        ? Math.min(activeLockerIndex, Math.max(0, projects.length - 1))
        : -1;

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const light = lightRef.current;
    if (!light) return;
    const project = projects[highlightIndex];
    if (!project) {
      light.intensity = THREE.MathUtils.damp(light.intensity, 0, 4, dt);
      return;
    }
    const slot = LOCKER_SLOTS[highlightIndex] ?? LOCKER_SLOTS[0];
    const dir = slot.side === "left" ? 1 : -1;
    targetPos.set(dir * (LOCKER.wallX - 1.55), 3.45, slot.z + 0.3);
    lightPos.copy(light.position);
    lightPos.lerp(targetPos, 1 - Math.exp(-4 * dt));
    light.position.copy(lightPos);
    lightColor.set(project.accent);
    light.color.lerp(lightColor, 1 - Math.exp(-4 * dt));
    const targetIntensity = selectedIndex >= 0 ? 34 : layout === "mobile" ? 20 : 24;
    light.intensity = THREE.MathUtils.damp(light.intensity, targetIntensity, 3.5, dt);
  });

  return (
    <group>
      {projects.map((project, index) => (
        <LockerUnit
          key={project.id}
          project={project}
          index={index}
          profile={profile}
          selected={project.id === selectedProjectId}
          active={phase === "explore" && zone === "lockers" && index === highlightIndex}
          related={relatedIds.has(project.id)}
          reducedMotion={reducedMotion}
          compact={layout === "mobile"}
        />
      ))}
      <pointLight
        ref={lightRef}
        position={[-6.6, 3.5, 0]}
        intensity={0}
        color="#8fa2ff"
        distance={7.5}
        decay={2}
      />
    </group>
  );
}
