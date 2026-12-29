"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { portfolioData } from "@/data/portfolio";
import { TABLE, TABLE_OBJECT_LAYOUT } from "@/lib/world";
import { useExperienceStore } from "@/lib/store";
import { audioEngine } from "@/lib/audio";
import { getRadialTexture, getWoodTexture } from "@/lib/textures/common";
import {
  getBallTexture,
  getBootTagTexture,
  getBottleLabelTexture,
  getClipboardTexture,
  getMagnetTexture,
  getPitchTexture,
  SKILL_CATEGORY_COLORS,
} from "@/lib/textures/kitTextures";
import type {
  LanguageProfile,
  Skill,
  TableObjectId,
} from "@/types/portfolio";
import { hoverBinding } from "./interactive";
import { HitBox } from "./HitBox";

function getAtmosphere(id: string) {
  return (portfolioData.atmospheres.find((a) => a.id === id) ?? portfolioData.atmospheres[0]).scene;
}

/* ────────────────────────────────────────────────────────────────────────────
 *  OBJECT A — TACTICAL BOARD (magnets = skills)
 * ──────────────────────────────────────────────────────────────────────────── */
function Magnet({
  skill,
  active,
  onPick,
}: {
  skill: Skill;
  active: boolean;
  onPick: (skill: Skill) => void;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const ringMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const texture = useMemo(() => getMagnetTexture(skill), [skill]);
  const binding = useMemo(
    () => hoverBinding(`magnet-${skill.id}`, `${skill.role} · ${skill.name}, inspect skill`),
    [skill],
  );
  const x = (skill.pitch.x - 0.5) * 1.72;
  const z = (skill.pitch.y - 0.5) * 1.04;
  const color = SKILL_CATEGORY_COLORS[skill.category];

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const hovered = (typeof window !== "undefined" && document.body.style.cursor === "pointer" && false) || false;
    void hovered;
    const group = groupRef.current;
    if (!group) return;
    const targetY = 0.018 + (active ? 0.052 : 0) + Math.sin(t * 1.8 + x * 3) * 0.004;
    group.position.y = THREE.MathUtils.damp(group.position.y, targetY, 8, dt);
    const targetScale = active ? 1.16 : 1;
    const s = THREE.MathUtils.damp(group.scale.x, targetScale, 8, dt);
    group.scale.setScalar(s);
    group.rotation.y = Math.sin(t * 0.55 + z * 4) * 0.07;
    if (ringMatRef.current) {
      ringMatRef.current.opacity = THREE.MathUtils.damp(
        ringMatRef.current.opacity,
        active ? 0.95 : 0.25,
        7,
        dt,
      );
    }
  });

  return (
    <group position={[x, 0.018, z]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0]}>
        <ringGeometry args={[0.094, 0.108, 36]} />
        <meshBasicMaterial ref={ringMatRef} color={color} transparent opacity={0.25} toneMapped={false} />
      </mesh>
      <group
        ref={groupRef}
        {...binding}
        onClick={(event) => {
          event.stopPropagation();
          onPick(skill);
        }}
      >
        <mesh castShadow>
          <cylinderGeometry args={[0.088, 0.095, 0.034, 28]} />
          <meshStandardMaterial color="#111d40" roughness={0.32} metalness={0.55} />
        </mesh>
        <mesh position={[0, 0.0175, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.085, 28]} />
          <meshStandardMaterial
            map={texture}
            roughness={0.36}
            metalness={0.2}
            emissiveMap={texture}
            emissive="#ffffff"
            emissiveIntensity={active ? 0.35 : 0.08}
          />
        </mesh>
      </group>
    </group>
  );
}

function TacticalBoard({
  active,
  activeSkillId,
}: {
  active: boolean;
  activeSkillId: string | null;
}) {
  const pitchTex = useMemo(() => getPitchTexture(), []);
  const openTableObject = useExperienceStore((s) => s.openTableObject);
  const setActiveSkill = useExperienceStore((s) => s.setActiveSkill);
  const boardBinding = useMemo(
    () => hoverBinding("table-tactics", "Tactical board: inspect skills (ATTACK / MIDFIELD / DEFENCE / GK)"),
    [],
  );

  const pickBoard = () => {
    audioEngine.play("click");
    openTableObject("tactics");
  };
  const pickSkill = (skill: Skill) => {
    audioEngine.play("select");
    openTableObject("tactics");
    setActiveSkill(skill.id);
  };

  return (
    <group position={[TABLE_OBJECT_LAYOUT.tactics.x, TABLE.matTopY, TABLE_OBJECT_LAYOUT.tactics.z]}>
      <RoundedBox
        args={[2.06, 0.044, 1.35]}
        radius={0.028}
        smoothness={2}
        position={[0, 0.023, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color="#101c3e" roughness={0.42} metalness={0.35} />
      </RoundedBox>
      {/* Gold frame rails */}
      {[-1, 1].map((dir) => (
        <group key={dir}>
          <mesh position={[0, 0.047, dir * 0.655]}>
            <boxGeometry args={[2.03, 0.012, 0.026]} />
            <meshStandardMaterial color="#c8a45c" roughness={0.3} metalness={0.8} />
          </mesh>
          <mesh position={[dir * 1.005, 0.047, 0]}>
            <boxGeometry args={[0.026, 0.012, 1.3]} />
            <meshStandardMaterial color="#c8a45c" roughness={0.3} metalness={0.8} />
          </mesh>
        </group>
      ))}
      {/* Pitch */}
      <mesh
        position={[0, 0.0475, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
        {...boardBinding}
        onClick={(event) => {
          event.stopPropagation();
          pickBoard();
        }}
      >
        <planeGeometry args={[1.9, 1.2]} />
        <meshStandardMaterial map={pitchTex} roughness={0.78} metalness={0.02} />
      </mesh>
      {/* Magnets */}
      <group position={[0, 0.052, 0]}>
        {portfolioData.skills.map((skill) => (
          <Magnet key={skill.id} skill={skill} active={active && activeSkillId === skill.id} onPick={pickSkill} />
        ))}
      </group>
      {/* Soft sheen highlight when the whole board is active */}
      <mesh position={[0, 0.049, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.012, 1.03, 4, 1]} />
        <meshBasicMaterial
          color="#e3bd72"
          transparent
          opacity={active ? 0.55 : 0}
          toneMapped={false}
        />
      </mesh>
      <HitBox
        args={[2.08, 0.06, 1.37]}
        position={[0, 0.03, 0]}
        id="table-tactics-hit"
        hint="Tactical board: inspect skills (ATTACK / MIDFIELD / DEFENCE / GK)"
        onSelect={pickBoard}
      />
    </group>
  );
}

/* ────────────────────────────────────────────────────────────────────────────
 *  OBJECT B — FUEL CRATE (bottles = programming languages)
 * ──────────────────────────────────────────────────────────────────────────── */
function Bottle({
  language,
  position,
  active,
  onPick,
}: {
  language: LanguageProfile;
  position: [number, number, number];
  active: boolean;
  onPick: (language: LanguageProfile) => void;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const ringMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const texture = useMemo(() => getBottleLabelTexture(language), [language]);
  const binding = useMemo(
    () => hoverBinding(`bottle-${language.id}`, `${language.name} fuel bottle, inspect language`),
    [language],
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const group = groupRef.current;
    if (!group) return;
    const bob = active ? Math.sin(t * 2.6) * 0.004 : 0;
    group.position.y = THREE.MathUtils.damp(group.position.y, position[1] + (active ? 0.045 : 0) + bob, 7, dt);
    const targetRot = active ? state.clock.elapsedTime * 0.45 : 0;
    group.rotation.y = THREE.MathUtils.damp(group.rotation.y, active ? Math.sin(targetRot) * 0.55 : 0, 5, dt);
    if (ringMatRef.current) {
      ringMatRef.current.opacity = THREE.MathUtils.damp(ringMatRef.current.opacity, active ? 0.9 : 0, 7, dt);
    }
  });

  return (
    <group position={position}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.003, 0]}>
        <ringGeometry args={[0.082, 0.098, 28]} />
        <meshBasicMaterial ref={ringMatRef} color={language.color} transparent opacity={0} toneMapped={false} />
      </mesh>
      <group
        ref={groupRef}
        {...binding}
        onClick={(event) => {
          event.stopPropagation();
          onPick(language);
        }}
      >
        {/* White plastic base */}
        <mesh position={[0, 0.032, 0]} castShadow>
          <cylinderGeometry args={[0.066, 0.06, 0.064, 22]} />
          <meshStandardMaterial color="#eef0f3" roughness={0.32} metalness={0.05} envMapIntensity={0.8} />
        </mesh>
        {/* Label body */}
        <mesh position={[0, 0.17, 0]} rotation={[0, Math.PI, 0]} castShadow>
          <cylinderGeometry args={[0.061, 0.063, 0.23, 24, 1, true]} />
          <meshStandardMaterial
            map={texture}
            roughness={0.34}
            metalness={0.08}
            envMapIntensity={0.85}
          />
        </mesh>
        {/* White shoulder */}
        <mesh position={[0, 0.317, 0]}>
          <cylinderGeometry args={[0.037, 0.061, 0.068, 22]} />
          <meshStandardMaterial color="#eef0f3" roughness={0.3} metalness={0.05} envMapIntensity={0.8} />
        </mesh>
        {/* Coloured screw cap */}
        <mesh position={[0, 0.372, 0]} castShadow>
          <cylinderGeometry args={[0.038, 0.04, 0.048, 20]} />
          <meshStandardMaterial color={language.color} roughness={0.38} metalness={0.18} />
        </mesh>
        <mesh position={[0, 0.355, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.043, 0.008, 8, 22]} />
          <meshStandardMaterial color="#f6f5f2" roughness={0.35} />
        </mesh>
      </group>
    </group>
  );
}

function FuelCrate({
  activeLanguageId,
}: {
  activeLanguageId: string | null;
}) {
  const wood = useMemo(() => getWoodTexture("walnut", "horizontal", [1, 1]), []);
  const openTableObject = useExperienceStore((s) => s.openTableObject);
  const setActiveLanguage = useExperienceStore((s) => s.setActiveLanguage);
  const languages = portfolioData.languages.slice(0, 6);
  const crateBinding = useMemo(
    () => hoverBinding("table-fuel", "Fuel crate: inspect programming languages"),
    [],
  );
  const pickCrate = () => {
    audioEngine.play("click");
    openTableObject("fuel");
  };
  const pickLanguage = (language: LanguageProfile) => {
    audioEngine.play("select");
    openTableObject("fuel");
    setActiveLanguage(language.id);
  };
  const slots: [number, number][] = [
    [-0.28, -0.105],
    [0, -0.105],
    [0.28, -0.105],
    [-0.28, 0.11],
    [0, 0.11],
    [0.28, 0.11],
  ];

  return (
    <group position={[TABLE_OBJECT_LAYOUT.fuel.x, TABLE.matTopY, TABLE_OBJECT_LAYOUT.fuel.z]}>
      {/* Crate floor */}
      <mesh position={[0, 0.016, 0]} receiveShadow castShadow {...crateBinding} onClick={(e) => { e.stopPropagation(); pickCrate(); }}>
        <boxGeometry args={[0.98, 0.032, 0.52]} />
        <meshStandardMaterial map={wood} color="#b18a68" roughness={0.52} metalness={0.08} />
      </mesh>
      {/* Front / back slats */}
      {[-1, 1].map((dir) => (
        <mesh
          key={`slat-z-${dir}`}
          position={[0, 0.082, dir * 0.245]}
          castShadow
          {...crateBinding}
          onClick={(e) => { e.stopPropagation(); pickCrate(); }}
        >
          <boxGeometry args={[0.98, 0.105, 0.036]} />
          <meshStandardMaterial map={wood} color="#c49d7a" roughness={0.5} metalness={0.08} />
        </mesh>
      ))}
      {/* Side slats */}
      {[-1, 1].map((dir) => (
        <mesh
          key={`slat-x-${dir}`}
          position={[dir * 0.472, 0.082, 0]}
          castShadow
          {...crateBinding}
          onClick={(e) => { e.stopPropagation(); pickCrate(); }}
        >
          <boxGeometry args={[0.036, 0.105, 0.52]} />
          <meshStandardMaterial map={wood} color="#b8916e" roughness={0.5} metalness={0.08} />
        </mesh>
      ))}
      {/* Corner posts + gold corners */}
      {[
        [-0.48, -0.25],
        [0.48, -0.25],
        [-0.48, 0.25],
        [0.48, 0.25],
      ].map(([x, z]) => (
        <group key={`${x}-${z}`} position={[x, 0, z]}>
          <mesh position={[0, 0.092, 0]}>
            <boxGeometry args={[0.052, 0.17, 0.052]} />
            <meshStandardMaterial color="#1b2748" roughness={0.4} metalness={0.55} />
          </mesh>
          <mesh position={[0, 0.172, 0]}>
            <boxGeometry args={[0.06, 0.018, 0.06]} />
            <meshStandardMaterial color="#d5b36b" roughness={0.3} metalness={0.82} />
          </mesh>
        </group>
      ))}
      {/* Bottles */}
      {languages.map((language, i) => (
        <Bottle
          key={language.id}
          language={language}
          position={[slots[i][0], 0.036, slots[i][1]]}
          active={activeLanguageId === language.id}
          onPick={pickLanguage}
        />
      ))}
    </group>
  );
}

/* ────────────────────────────────────────────────────────────────────────────
 *  OBJECT C — COACH'S CLIPBOARD (team sheet + CV)
 * ──────────────────────────────────────────────────────────────────────────── */
function Clipboard() {
  const board = useMemo(() => getWoodTexture("dark-walnut", "vertical", [1, 1]), []);
  const paper = useMemo(() => getClipboardTexture(), []);
  const openTableObject = useExperienceStore((s) => s.openTableObject);
  const hint = "Coach's clipboard: team sheet, education & CV";
  const binding = useMemo(() => hoverBinding("table-clipboard", hint), [hint]);
  const pick = () => {
    audioEngine.play("click");
    openTableObject("clipboard");
  };
  const paperRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const mat = paperRef.current?.material as THREE.MeshStandardMaterial | undefined;
    if (mat) {
      mat.emissiveIntensity = 0.08 + Math.sin(state.clock.elapsedTime * 1.2) * 0.02;
    }
  });

  return (
    <group
      position={[TABLE_OBJECT_LAYOUT.clipboard.x, TABLE.matTopY, TABLE_OBJECT_LAYOUT.clipboard.z]}
      rotation={[0, -0.07, 0]}
    >
      <RoundedBox
        args={[0.46, 0.03, 0.64]}
        radius={0.022}
        smoothness={2}
        position={[0, 0.02, 0]}
        castShadow
        receiveShadow
        {...binding}
        onClick={(event) => {
          event.stopPropagation();
          pick();
        }}
      >
        <meshStandardMaterial map={board} color="#a88365" roughness={0.48} metalness={0.12} />
      </RoundedBox>
      {/* Gold corner guards */}
      {[
        [-0.208, -0.295],
        [0.208, -0.295],
        [-0.208, 0.295],
        [0.208, 0.295],
      ].map(([x, z]) => (
        <mesh key={`${x}-${z}`} position={[x, 0.037, z]}>
          <boxGeometry args={[0.055, 0.01, 0.055]} />
          <meshStandardMaterial color="#d5b36b" roughness={0.3} metalness={0.85} />
        </mesh>
      ))}
      {/* Team sheet */}
      <mesh ref={paperRef} position={[0, 0.037, 0.01]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[0.355, 0.51]} />
        <meshStandardMaterial
          map={paper}
          roughness={0.8}
          metalness={0}
          emissiveMap={paper}
          emissive="#ffffff"
          emissiveIntensity={0.09}
        />
      </mesh>
      {/* Paper stack edge */}
      <mesh position={[0.008, 0.034, 0.012]} rotation={[0, 0.03, 0]}>
        <boxGeometry args={[0.36, 0.012, 0.515]} />
        <meshStandardMaterial color="#d8d2c4" roughness={0.85} />
      </mesh>
      {/* Metal clip */}
      <mesh position={[0, 0.048, -0.292]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.018, 0.018, 0.25, 14]} />
        <meshStandardMaterial color="#d6b56f" roughness={0.24} metalness={0.9} />
      </mesh>
      <mesh position={[0, 0.043, -0.265]}>
        <boxGeometry args={[0.2, 0.016, 0.06]} />
        <meshStandardMaterial color="#b89655" roughness={0.3} metalness={0.85} />
      </mesh>
      {/* Pen resting on the right side */}
      <group position={[0.252, 0.032, 0.05]} rotation={[Math.PI / 2, 0, 0.08]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.016, 0.016, 0.4, 12]} />
          <meshStandardMaterial color="#14245a" roughness={0.32} metalness={0.45} />
        </mesh>
        <mesh position={[0, 0.21, 0]}>
          <cylinderGeometry args={[0.006, 0.016, 0.04, 12]} />
          <meshStandardMaterial color="#d5b36b" roughness={0.25} metalness={0.9} />
        </mesh>
        <mesh position={[0, -0.18, 0]}>
          <cylinderGeometry args={[0.017, 0.017, 0.045, 12]} />
          <meshStandardMaterial color="#d5b36b" roughness={0.25} metalness={0.9} />
        </mesh>
      </group>
      <HitBox args={[0.52, 0.13, 0.7]} position={[0, 0.06, 0]} id="table-clipboard-hit" hint={hint} onSelect={pick} />
    </group>
  );
}

/* ────────────────────────────────────────────────────────────────────────────
 *  OBJECT D — MATCH BOOTS (dev tools + deployment tag)
 * ──────────────────────────────────────────────────────────────────────────── */
function Boot({ side }: { side: -1 | 1 }) {
  const navy = "#0f1d44";
  const gold = "#c8a45c";
  return (
    <group position={[side * 0.094, 0, side * -0.015]} rotation={[0, side * -0.1, 0]}>
      {/* Sole */}
      <RoundedBox args={[0.126, 0.03, 0.33]} radius={0.022} smoothness={2} position={[0, 0.036, 0.02]} castShadow>
        <meshStandardMaterial color={navy} roughness={0.38} metalness={0.25} />
      </RoundedBox>
      {/* Studs */}
      {[
        [-0.036, -0.08],
        [0.036, -0.08],
        [-0.038, 0.025],
        [0.038, 0.025],
        [-0.032, 0.125],
        [0.032, 0.125],
      ].map(([x, z]) => (
        <mesh key={`${x}-${z}`} position={[x, 0.012, z + 0.02]} castShadow>
          <cylinderGeometry args={[0.016, 0.011, 0.022, 10]} />
          <meshStandardMaterial color={gold} roughness={0.3} metalness={0.8} />
        </mesh>
      ))}
      {/* Upper body */}
      <mesh position={[0, 0.092, -0.055]} scale={[1, 0.92, 1.06]} castShadow>
        <sphereGeometry args={[0.069, 22, 16]} />
        <meshStandardMaterial color="#f3f0e8" roughness={0.44} metalness={0.06} envMapIntensity={0.6} />
      </mesh>
      <mesh position={[0, 0.078, 0.06]} scale={[0.92, 0.72, 1.38]} castShadow>
        <sphereGeometry args={[0.066, 22, 16]} />
        <meshStandardMaterial color="#f5f2eb" roughness={0.42} metalness={0.06} envMapIntensity={0.6} />
      </mesh>
      {/* Toe cap */}
      <mesh position={[0, 0.06, 0.138]} scale={[0.9, 0.52, 0.72]} castShadow>
        <sphereGeometry args={[0.06, 18, 12]} />
        <meshStandardMaterial color="#ffffff" roughness={0.36} metalness={0.08} />
      </mesh>
      {/* Heel counter */}
      <mesh position={[0, 0.088, -0.122]} scale={[0.86, 0.92, 0.55]}>
        <sphereGeometry args={[0.064, 18, 12]} />
        <meshStandardMaterial color={navy} roughness={0.4} metalness={0.2} />
      </mesh>
      {/* Side stripes */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[s * 0.062, 0.086, 0.022]} rotation={[0.28, 0, 0]}>
            <boxGeometry args={[0.012, 0.022, 0.185]} />
            <meshStandardMaterial color={gold} roughness={0.32} metalness={0.65} />
          </mesh>
          <mesh position={[s * 0.063, 0.094, 0.022]} rotation={[0.28, 0, 0]}>
            <boxGeometry args={[0.012, 0.01, 0.165]} />
            <meshStandardMaterial color={navy} roughness={0.45} />
          </mesh>
        </group>
      ))}
      {/* Laces / tongue */}
      <mesh position={[0, 0.128, 0.005]} rotation={[0.42, 0, 0]}>
        <boxGeometry args={[0.062, 0.016, 0.155]} />
        <meshStandardMaterial color="#e5e0d4" roughness={0.55} />
      </mesh>
      {[-0.042, 0.0, 0.042].map((z) => (
        <mesh key={z} position={[0, 0.145 - z * 0.38, z + 0.005]} rotation={[0.42, 0, 0]}>
          <boxGeometry args={[0.072, 0.01, 0.012]} />
          <meshStandardMaterial color={navy} roughness={0.5} />
        </mesh>
      ))}
    </group>
  );
}

function Boots({ active }: { active: boolean }) {
  const tools = portfolioData.tools;
  const tagTex = useMemo(() => getBootTagTexture(tools), [tools]);
  const openTableObject = useExperienceStore((s) => s.openTableObject);
  const hint = "Match boots: tools & deployment kit";
  const binding = useMemo(() => hoverBinding("table-boots", hint), [hint]);
  const groupRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (groupRef.current) {
      groupRef.current.position.y = THREE.MathUtils.damp(
        groupRef.current.position.y,
        active ? 0.014 : 0,
        6,
        dt,
      );
    }
  });

  const pick = () => {
    audioEngine.play("click");
    openTableObject("boots");
  };

  return (
    <group ref={groupRef} position={[TABLE_OBJECT_LAYOUT.boots.x, TABLE.matTopY, TABLE_OBJECT_LAYOUT.boots.z]}>
      <group
        {...binding}
        onClick={(event) => {
          event.stopPropagation();
          pick();
        }}
      >
        <Boot side={-1} />
        <Boot side={1} />
      </group>
      {/* Kit-bag tag listing dev tools */}
      <group position={[0.3, 0.126, -0.08]} rotation={[-0.22, -0.34, 0]}>
        <mesh castShadow>
          <planeGeometry args={[0.36, 0.225]} />
          <meshStandardMaterial map={tagTex} roughness={0.78} metalness={0.02} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0, -0.006]}>
          <boxGeometry args={[0.36, 0.225, 0.008]} />
          <meshStandardMaterial color="#d8c9ac" roughness={0.85} />
        </mesh>
        {/* gold eyelet */}
        <mesh position={[-0.107, 0.052, 0.004]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.018, 0.005, 6, 16]} />
          <meshStandardMaterial color="#c8a45c" roughness={0.3} metalness={0.85} />
        </mesh>
      </group>
      {/* Tag string */}
      <mesh position={[0.155, 0.105, -0.04]} rotation={[0.3, 0, 0.75]}>
        <cylinderGeometry args={[0.004, 0.004, 0.19, 6]} />
        <meshStandardMaterial color="#e4d6b8" roughness={0.75} />
      </mesh>
      <HitBox
        args={[0.76, 0.25, 0.62]}
        position={[0.14, 0.125, 0]}
        id="table-boots-hit"
        hint={hint}
        onSelect={pick}
      />
    </group>
  );
}

/* ────────────────────────────────────────────────────────────────────────────
 *  OBJECT E — SHIN GUARDS & TAPE (engineering discipline)
 * ──────────────────────────────────────────────────────────────────────────── */
function Discipline({
  active,
  activeDisciplineId,
}: {
  active: boolean;
  activeDisciplineId: string | null;
}) {
  const openTableObject = useExperienceStore((s) => s.openTableObject);
  const setActiveDiscipline = useExperienceStore((s) => s.setActiveDiscipline);
  const hint = "Shin guards & tape: engineering discipline";
  const binding = useMemo(() => hoverBinding("table-discipline", hint), [hint]);
  const groupRef = useRef<THREE.Group>(null);
  const rollRef = useRef<THREE.Group>(null);
  const guardRefs = useRef<(THREE.Group | null)[]>([]);
  const disciplines = portfolioData.disciplines;

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    if (groupRef.current) {
      groupRef.current.position.y = THREE.MathUtils.damp(
        groupRef.current.position.y,
        active ? 0.01 : 0,
        6,
        dt,
      );
    }
    if (rollRef.current) {
      rollRef.current.rotation.y = Math.sin(t * 0.55) * 0.08 + (active ? t * 0.15 : 0);
    }
    guardRefs.current.forEach((guard, i) => {
      if (!guard) return;
      const base = i === 0 ? 0.12 : -0.1;
      const target = active && activeDisciplineId === disciplines[i]?.id ? 0.008 : 0;
      guard.position.y = THREE.MathUtils.damp(guard.position.y, 0.008 + target + Math.sin(t * 1.2 + i) * 0.0015, 6, dt);
      guard.rotation.z = THREE.MathUtils.damp(
        guard.rotation.z,
        active && activeDisciplineId === disciplines[i]?.id ? base + 0.09 : base,
        6,
        dt,
      );
    });
  });

  const pick = (disciplineId?: string) => {
    audioEngine.play("click");
    openTableObject("discipline");
    if (disciplineId) setActiveDiscipline(disciplineId);
  };

  return (
    <group ref={groupRef} position={[TABLE_OBJECT_LAYOUT.discipline.x, TABLE.matTopY, TABLE_OBJECT_LAYOUT.discipline.z]}>
      <group {...binding} onClick={(e) => { e.stopPropagation(); pick(); }}>
        {/* Two curved shin guards */}
        {[0, 1].map((i) => (
          <group
            key={i}
            ref={(node) => {
              guardRefs.current[i] = node;
            }}
            position={[i === 0 ? -0.082 : 0.078, 0.008, 0.075]}
            rotation={[0, i === 0 ? -0.12 : 0.1, i === 0 ? 0.12 : -0.1]}
            scale={[0.88, 1, 1]}
            onClick={(event) => {
              event.stopPropagation();
              pick(disciplines[i]?.id);
            }}
          >
            <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[0.08, 0.08, 0.27, 20, 1, true, Math.PI / 2, Math.PI]} />
              <meshStandardMaterial
                color="#f1eee6"
                roughness={0.36}
                metalness={0.06}
                side={THREE.DoubleSide}
                envMapIntensity={0.65}
              />
            </mesh>
            {/* Navy spine strip */}
            <mesh position={[0, 0.079, 0]}>
              <boxGeometry args={[0.024, 0.008, 0.22]} />
              <meshStandardMaterial color="#101d45" roughness={0.42} />
            </mesh>
            {/* Gold bands */}
            {[-0.085, 0.085].map((z) => (
              <mesh key={z} position={[0, 0.065, z]} rotation={[0, 0, 0]}>
                <boxGeometry args={[0.088, 0.011, 0.022]} />
                <meshStandardMaterial color="#c8a45c" roughness={0.3} metalness={0.72} />
              </mesh>
            ))}
            {/* soft shadow under shell */}
            <mesh position={[0, -0.004, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[0.17, 0.29]} />
              <meshBasicMaterial color="#000000" transparent opacity={0.22} depthWrite={false} />
            </mesh>
          </group>
        ))}

        {/* Rolled athletic tape */}
        <group ref={rollRef} position={[0.218, 0, -0.075]}>
          <mesh position={[0, 0.05, 0]} castShadow>
            <cylinderGeometry args={[0.088, 0.088, 0.1, 28]} />
            <meshStandardMaterial color="#ece4d2" roughness={0.68} />
          </mesh>
          {[0.068, 0.052, 0.036].map((radius, i) => (
            <mesh key={radius} position={[0, 0.101, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[radius, 0.006, 6, 28]} />
              <meshStandardMaterial color={i === 0 ? "#c8a45c" : "#b9ad95"} roughness={0.6} />
            </mesh>
          ))}
          <mesh position={[0, 0.102, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.022, 18]} />
            <meshStandardMaterial color="#1b2546" roughness={0.75} />
          </mesh>
          {/* Loose tape strip */}
          <mesh position={[0.155, 0.014, 0.03]} rotation={[0, -0.32, 0]}>
            <boxGeometry args={[0.25, 0.012, 0.064]} />
            <meshStandardMaterial color="#eee7d8" roughness={0.72} />
          </mesh>
        </group>
      </group>
      <HitBox
        args={[0.58, 0.16, 0.5]}
        position={[0.03, 0.08, 0.02]}
        id="table-discipline-hit"
        hint={hint}
        onSelect={() => pick()}
      />
    </group>
  );
}

/* ────────────────────────────────────────────────────────────────────────────
 *  OBJECT F — MATCH BALL (atmosphere switcher)
 * ──────────────────────────────────────────────────────────────────────────── */
function MatchBall({ active }: { active: boolean }) {
  const activeAtmosphere = useExperienceStore((s) => s.activeAtmosphere);
  const openTableObject = useExperienceStore((s) => s.openTableObject);
  const ballTex = useMemo(() => getBallTexture(), []);
  const glowTex = useMemo(() => getRadialTexture("glow", "#ffffff"), []);
  const hint = "Match ball: change the dressing-room atmosphere";
  const binding = useMemo(() => hoverBinding("table-ball", hint), [hint]);
  const spinRef = useRef<THREE.Mesh>(null);
  const bounceRef = useRef<THREE.Group>(null);
  const glowMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const glowColor = useMemo(() => new THREE.Color(), []);
  const radius = 0.155;

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const atm = getAtmosphere(activeAtmosphere);
    const accent = portfolioData.atmospheres.find((a) => a.id === activeAtmosphere)?.accent ?? "#8fa2ff";
    if (spinRef.current) {
      spinRef.current.rotation.y += dt * (active ? 0.65 : 0.18);
      spinRef.current.rotation.x = Math.sin(t * 0.35) * 0.08;
    }
    if (bounceRef.current) {
      bounceRef.current.position.y = THREE.MathUtils.damp(
        bounceRef.current.position.y,
        radius + (active ? 0.03 + Math.sin(t * 2.2) * 0.01 : 0),
        6,
        dt,
      );
    }
    if (glowMatRef.current) {
      glowColor.set(accent);
      glowMatRef.current.color.lerp(glowColor, 1 - Math.exp(-3 * dt));
      glowMatRef.current.opacity = THREE.MathUtils.damp(
        glowMatRef.current.opacity,
        0.34 + 0.36 * atm.envIntensity + (active ? 0.2 : 0),
        4,
        dt,
      );
    }
    if (ringRef.current) {
      ringRef.current.rotation.z = t * 0.2;
      const s = 1 + Math.sin(t * 1.6) * 0.035;
      ringRef.current.scale.setScalar(s);
    }
  });

  const pick = () => {
    audioEngine.play("click");
    openTableObject("ball");
  };

  return (
    <group position={[TABLE_OBJECT_LAYOUT.ball.x, TABLE.matTopY, TABLE_OBJECT_LAYOUT.ball.z]}>
      {/* Atmosphere glow */}
      <mesh position={[0, 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[0.62, 0.62, 1]}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial
          ref={glowMatRef}
          map={glowTex}
          color="#8fa2ff"
          transparent
          opacity={0.45}
          depthWrite={false}
          toneMapped={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      <mesh ref={ringRef} position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.215, 0.228, 48]} />
        <meshBasicMaterial color="#e3bd72" transparent opacity={0.55} toneMapped={false} />
      </mesh>
      <group
        ref={bounceRef}
        position={[0, radius, 0]}
        {...binding}
        onClick={(event) => {
          event.stopPropagation();
          pick();
        }}
      >
        <mesh ref={spinRef} castShadow>
          <sphereGeometry args={[radius, 40, 28]} />
          <meshStandardMaterial
            map={ballTex}
            roughness={0.36}
            metalness={0.04}
            envMapIntensity={0.95}
          />
        </mesh>
      </group>
      <HitBox
        args={[0.36, 0.36, 0.36]}
        position={[0, 0.19, 0]}
        id="table-ball-hit"
        hint={hint}
        onSelect={pick}
      />
    </group>
  );
}

/* ────────────────────────────────────────────────────────────────────────────
 *  THE TABLE
 * ──────────────────────────────────────────────────────────────────────────── */
export function MatchdayTable({ shadows = true }: { shadows?: boolean }) {
  const tableTop = useMemo(() => getWoodTexture("mahogany", "horizontal", [1.2, 1]), []);
  const darkWood = useMemo(() => getWoodTexture("dark-walnut", "vertical", [1, 1]), []);
  const shadowTex = useMemo(() => getRadialTexture("shadow"), []);

  const activeTableObject = useExperienceStore((s) => s.activeTableObject);
  const activeSkillId = useExperienceStore((s) => s.activeSkillId);
  const activeLanguageId = useExperienceStore((s) => s.activeLanguageId);
  const activeDisciplineId = useExperienceStore((s) => s.activeDisciplineId);
  const layout = useExperienceStore((s) => s.layout);

  const isActive = (id: TableObjectId) => activeTableObject === id;

  return (
    <group position={[TABLE.centerX, 0, TABLE.centerZ]}>
      {/* Floor contact shadow */}
      <mesh position={[0.1, 0.008, 0.1]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[6.3, 3.5]} />
        <meshBasicMaterial map={shadowTex} transparent opacity={0.55} depthWrite={false} color="#000000" />
      </mesh>

      {/* Table top */}
      <RoundedBox
        args={[TABLE.width, 0.11, TABLE.depth]}
        radius={0.04}
        smoothness={3}
        position={[0, TABLE.topY - 0.055, 0]}
        castShadow={shadows}
        receiveShadow
      >
        <meshStandardMaterial map={tableTop} color="#a1775c" roughness={0.4} metalness={0.12} envMapIntensity={0.65} />
      </RoundedBox>
      {/* Under-top apron */}
      <mesh position={[0, TABLE.topY - 0.15, 0]} castShadow={shadows}>
        <boxGeometry args={[4.22, 0.13, 1.82]} />
        <meshStandardMaterial map={darkWood} color="#9e7b60" roughness={0.5} metalness={0.08} />
      </mesh>
      {/* Gold edge banding */}
      {[-1, 1].map((dir) => (
        <mesh key={`edge-z-${dir}`} position={[0, TABLE.topY - 0.068, dir * (TABLE.depth / 2 - 0.012)]}>
          <boxGeometry args={[TABLE.width - 0.08, 0.026, 0.024]} />
          <meshStandardMaterial color="#d5b36b" roughness={0.28} metalness={0.85} />
        </mesh>
      ))}
      {[-1, 1].map((dir) => (
        <mesh key={`edge-x-${dir}`} position={[dir * (TABLE.width / 2 - 0.012), TABLE.topY - 0.068, 0]}>
          <boxGeometry args={[0.024, 0.026, TABLE.depth - 0.08]} />
          <meshStandardMaterial color="#d5b36b" roughness={0.28} metalness={0.85} />
        </mesh>
      ))}

      {/* Legs */}
      {[
        [-2.0, -0.86],
        [2.0, -0.86],
        [-2.0, 0.86],
        [2.0, 0.86],
      ].map(([x, z]) => (
        <group key={`${x}-${z}`} position={[x, 0, z]}>
          <RoundedBox
            args={[0.17, 0.84, 0.17]}
            radius={0.025}
            smoothness={2}
            position={[0, 0.44, 0]}
            castShadow={shadows}
          >
            <meshStandardMaterial map={darkWood} color="#947156" roughness={0.46} metalness={0.12} />
          </RoundedBox>
          <mesh position={[0, 0.035, 0]}>
            <boxGeometry args={[0.195, 0.07, 0.195]} />
            <meshStandardMaterial color="#c8a45c" roughness={0.3} metalness={0.82} />
          </mesh>
          <mesh position={[0, 0.86, 0]}>
            <boxGeometry args={[0.2, 0.045, 0.2]} />
            <meshStandardMaterial color="#c8a45c" roughness={0.3} metalness={0.82} />
          </mesh>
        </group>
      ))}
      {/* Stretcher */}
      <mesh position={[0, 0.22, 0]} castShadow={shadows}>
        <boxGeometry args={[3.85, 0.1, 0.13]} />
        <meshStandardMaterial map={darkWood} color="#8f6d53" roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.22, 0]} rotation={[0, 0, Math.PI / 2]}>
        <boxGeometry args={[0.17, 0.1, 0.17]} />
        <meshStandardMaterial color="#c8a45c" roughness={0.32} metalness={0.8} />
      </mesh>

      {/* Navy equipment mat */}
      <RoundedBox
        args={[4.24, 0.014, 1.86]}
        radius={0.025}
        smoothness={2}
        position={[0, TABLE.matTopY - 0.007, 0]}
        receiveShadow
      >
        <meshStandardMaterial color="#0c1736" roughness={0.82} metalness={0.08} envMapIntensity={0.35} />
      </RoundedBox>
      {/* Mat border stitching */}
      {[-1, 1].map((dir) => (
        <group key={`mat-${dir}`}>
          <mesh position={[0, TABLE.matTopY + 0.001, dir * 0.9]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[4.06, 0.018]} />
            <meshBasicMaterial color="#8f784e" transparent opacity={0.7} />
          </mesh>
          <mesh position={[dir * 2.02, TABLE.matTopY + 0.001, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.018, 1.72]} />
            <meshBasicMaterial color="#8f784e" transparent opacity={0.7} />
          </mesh>
        </group>
      ))}
      {/* Small centre crest on the mat near the front */}
      <mesh position={[0, TABLE.matTopY + 0.0015, 0.82]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.38, 0.045]} />
        <meshBasicMaterial color="#c8a45c" transparent opacity={0.6} />
      </mesh>

      {/* Equipment objects */}
      <TacticalBoard active={isActive("tactics")} activeSkillId={activeSkillId} />
      <FuelCrate activeLanguageId={layout === "mobile" || isActive("fuel") ? activeLanguageId : null} />
      <Clipboard />
      <Boots active={isActive("boots")} />
      <Discipline active={isActive("discipline")} activeDisciplineId={activeDisciplineId} />
      <MatchBall active={isActive("ball")} />
    </group>
  );
}
