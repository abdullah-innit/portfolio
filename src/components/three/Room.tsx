"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { portfolioData } from "@/data/portfolio";
import { ROOM } from "@/lib/world";
import { sceneRuntime } from "@/lib/sceneRuntime";
import { useExperienceStore } from "@/lib/store";
import type { DeviceProfile } from "@/hooks/useDeviceProfile";
import { getWoodTexture } from "@/lib/textures/common";
import {
  getBlueBandTexture,
  getBrandPlaqueTexture,
  getCeilingTexture,
  getDoorSignTexture,
  getFloorTexture,
  getPosterTexture,
} from "@/lib/textures/roomTextures";

function getAtmosphere(id: string) {
  return (portfolioData.atmospheres.find((a) => a.id === id) ?? portfolioData.atmospheres[0]).scene;
}

/** Curved royal-blue wall band with a tiled texture for any wall width. */
function BandMesh({
  width,
  height,
  position,
  rotation = [0, 0, 0],
}: {
  width: number;
  height: number;
  position: [number, number, number];
  rotation?: [number, number, number];
}) {
  const texture = useMemo(() => {
    const source = getBlueBandTexture();
    const clone = source.clone();
    clone.needsUpdate = true;
    clone.wrapS = THREE.RepeatWrapping;
    clone.repeat.set(Math.max(0.22, width / 6.4), 1);
    return clone;
  }, [width]);

  useEffect(() => () => texture.dispose(), [texture]);

  return (
    <mesh position={position} rotation={rotation}>
      <planeGeometry args={[width, height]} />
      <meshStandardMaterial
        map={texture}
        emissiveMap={texture}
        emissive="#ffffff"
        emissiveIntensity={0.34}
        roughness={0.38}
        metalness={0.12}
      />
    </mesh>
  );
}

function Doors() {
  const leftRef = useRef<THREE.Group>(null);
  const rightRef = useRef<THREE.Group>(null);
  const wood = useMemo(() => getWoodTexture("mahogany", "vertical", [1, 2.4]), []);
  const insetWood = useMemo(() => getWoodTexture("walnut", "vertical"), []);

  useFrame(() => {
    const angle = sceneRuntime.doors * 1.52;
    if (leftRef.current) leftRef.current.rotation.y = angle;
    if (rightRef.current) rightRef.current.rotation.y = -angle;
  });

  const leaf = (side: "left" | "right") => {
    const dir = side === "left" ? 1 : -1;
    const centerX = dir * 0.9925;
    const edgeX = dir * 1.84;
    const handleX = dir * 1.7;
    return (
      <>
        {/* Door slab */}
        <mesh position={[centerX, 2.2, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.985, 4.36, 0.09]} />
          <meshStandardMaterial map={wood} color="#d9b48f" roughness={0.42} metalness={0.12} />
        </mesh>
        {/* Raised inset panels on the exterior face */}
        {[3.28, 1.28].map((y) => (
          <mesh key={`outer-${y}`} position={[centerX, y, 0.056]}>
            <boxGeometry args={[1.48, 1.62, 0.028]} />
            <meshStandardMaterial map={insetWood} color="#e8c7a3" roughness={0.45} metalness={0.1} />
          </mesh>
        ))}
        {/* Interior face panels */}
        {[3.28, 1.28].map((y) => (
          <mesh key={`inner-${y}`} position={[centerX, y, -0.056]}>
            <boxGeometry args={[1.48, 1.62, 0.028]} />
            <meshStandardMaterial map={insetWood} color="#caa27d" roughness={0.48} metalness={0.1} />
          </mesh>
        ))}
        {/* Gold inlay strips */}
        {[0.06, -0.06].map((z) => (
          <mesh key={`inlay-${z}`} position={[edgeX, 2.2, z]}>
            <boxGeometry args={[0.036, 4.22, 0.018]} />
            <meshStandardMaterial color="#d5b36b" roughness={0.28} metalness={0.85} />
          </mesh>
        ))}
        <mesh position={[centerX, 4.24, 0.06]}>
          <boxGeometry args={[1.5, 0.035, 0.02]} />
          <meshStandardMaterial color="#d5b36b" roughness={0.28} metalness={0.85} />
        </mesh>
        {/* Door pull handles */}
        {[0.105, -0.105].map((z) => (
          <group key={`handle-${z}`} position={[handleX, 2.08, z]}>
            <mesh>
              <cylinderGeometry args={[0.024, 0.024, 0.58, 12]} />
              <meshStandardMaterial color="#e1c47f" roughness={0.22} metalness={0.92} />
            </mesh>
            {[-0.2, 0.2].map((dy) => (
              <mesh key={dy} position={[0, dy, -Math.sign(z) * 0.035]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.016, 0.016, 0.07, 10]} />
                <meshStandardMaterial color="#c9a760" roughness={0.25} metalness={0.9} />
              </mesh>
            ))}
          </group>
        ))}
      </>
    );
  };

  return (
    <>
      <group ref={leftRef} position={[-1.995, 0, ROOM.frontZ + 0.04]}>
        {leaf("left")}
      </group>
      <group ref={rightRef} position={[1.995, 0, ROOM.frontZ + 0.04]}>
        {leaf("right")}
      </group>
    </>
  );
}

function CeilingRibs() {
  const geometry = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(
      [
        [-8.72, 4.58],
        [-7.2, 5.12],
        [-4.2, 5.58],
        [0, 5.74],
        [4.2, 5.58],
        [7.2, 5.12],
        [8.72, 4.58],
      ].map(([x, y]) => new THREE.Vector3(x, y, 0)),
    );
    return new THREE.TubeGeometry(curve, 48, 0.075, 8, false);
  }, []);

  useEffect(() => () => geometry.dispose(), [geometry]);
  const zs = [-5.6, -2.8, 0, 2.8, 5.6];

  return (
    <>
      {zs.map((z, i) => (
        <mesh key={z} geometry={geometry} position={[0, 0, z]} castShadow={false}>
          <meshStandardMaterial
            color="#eee8dc"
            roughness={0.55}
            metalness={0.04}
            emissive="#fff5e4"
            emissiveIntensity={i === 2 ? 0.22 : 0.14}
          />
        </mesh>
      ))}
    </>
  );
}

export function Room({ profile }: { profile: DeviceProfile }) {
  const activeAtmosphere = useExperienceStore((s) => s.activeAtmosphere);

  const floorRes: 1024 | 1536 | 2048 =
    profile.quality === "low" ? 1024 : profile.quality === "medium" ? 1536 : 2048;
  const floorTexture = useMemo(() => getFloorTexture(floorRes), [floorRes]);
  const ceilingTexture = useMemo(() => getCeilingTexture(), []);
  const posterTexture = useMemo(() => getPosterTexture(), []);
  const plaqueTexture = useMemo(() => getBrandPlaqueTexture(), []);
  const doorSignTexture = useMemo(() => getDoorSignTexture(), []);
  const walnut = useMemo(() => getWoodTexture("walnut", "vertical", [2, 1]), []);
  const darkWalnut = useMemo(() => getWoodTexture("dark-walnut", "vertical", [1, 2]), []);

  const ceilingMat = useRef<THREE.MeshStandardMaterial>(null);
  const coveMat = useRef<THREE.MeshStandardMaterial>(null);
  const sconceMat = useRef<THREE.MeshStandardMaterial>(null);
  const signMat = useRef<THREE.MeshBasicMaterial>(null);
  const tempColor = useMemo(() => new THREE.Color(), []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const L = sceneRuntime.lights;
    const atm = getAtmosphere(activeAtmosphere);
    if (ceilingMat.current) {
      ceilingMat.current.emissiveIntensity = THREE.MathUtils.damp(
        ceilingMat.current.emissiveIntensity,
        0.04 + atm.ceilingIntensity * 0.66 * L.ceiling,
        3.2,
        dt,
      );
    }
    if (coveMat.current) {
      tempColor.set(atm.ceilingColor);
      coveMat.current.emissive.lerp(tempColor, 1 - Math.exp(-3 * dt));
      coveMat.current.emissiveIntensity = THREE.MathUtils.damp(
        coveMat.current.emissiveIntensity,
        0.05 + 2.6 * L.ceiling,
        3.2,
        dt,
      );
    }
    if (sconceMat.current) {
      sconceMat.current.emissiveIntensity = THREE.MathUtils.damp(
        sconceMat.current.emissiveIntensity,
        0.1 + 2.2 * L.foyer,
        2.6,
        dt,
      );
    }
    if (signMat.current) {
      signMat.current.opacity = THREE.MathUtils.damp(signMat.current.opacity, 0.38 + 0.62 * L.foyer, 2.6, dt);
    }
  });

  const wallColor = "#0b1430";
  const gold = "#d5b36b";

  return (
    <group>
      {/* ── Room floor ─────────────────────────────────────────────────────── */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[18, 14]} />
        <meshStandardMaterial
          map={floorTexture}
          roughness={0.5}
          metalness={0.06}
          envMapIntensity={0.55}
        />
      </mesh>

      {/* ── Luminous curved ceiling ────────────────────────────────────────── */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, ROOM.height - 0.04, 0]}>
        <planeGeometry args={[17.9, 13.9]} />
        <meshStandardMaterial
          ref={ceilingMat}
          map={ceilingTexture}
          emissiveMap={ceilingTexture}
          emissive="#ffffff"
          emissiveIntensity={0.1}
          roughness={0.86}
          metalness={0}
          side={THREE.DoubleSide}
        />
      </mesh>
      <CeilingRibs />

      {/* Ceiling edge cove strips */}
      {[-8.55, 8.55].map((x) => (
        <mesh key={`cove-x-${x}`} position={[x, 5.68, 0]}>
          <boxGeometry args={[0.09, 0.05, 13.2]} />
          <meshStandardMaterial
            ref={x === -8.55 ? coveMat : undefined}
            color="#dfe6ff"
            emissive="#dfe6ff"
            emissiveIntensity={0.8}
            roughness={0.4}
            toneMapped={false}
          />
        </mesh>
      ))}
      {[-6.68, 6.68].map((z) => (
        <mesh key={`cove-z-${z}`} position={[0, 5.68, z]}>
          <boxGeometry args={[16.6, 0.05, 0.09]} />
          <meshStandardMaterial
            color="#dfe6ff"
            emissive="#dfe6ff"
            emissiveIntensity={0.7}
            roughness={0.4}
            toneMapped={false}
          />
        </mesh>
      ))}

      {/* ── Side walls (behind lockers) ────────────────────────────────────── */}
      <mesh position={[-9.04, 2.9, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[14, 5.8]} />
        <meshStandardMaterial color={wallColor} roughness={0.72} />
      </mesh>
      <mesh position={[9.04, 2.9, 0]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[14, 5.8]} />
        <meshStandardMaterial color={wallColor} roughness={0.72} />
      </mesh>
      <BandMesh width={14} height={0.94} position={[-8.995, 5.14, 0]} rotation={[0, Math.PI / 2, 0]} />
      <BandMesh width={14} height={0.94} position={[8.995, 5.14, 0]} rotation={[0, -Math.PI / 2, 0]} />

      {/* ── Back wall: broadcast screen, poster, plaque, tunnel opening ────── */}
      {/* Main left section: x -9 → 4.95 */}
      <mesh position={[-2.025, 2.9, -7.08]} receiveShadow>
        <boxGeometry args={[13.95, 5.8, 0.18]} />
        <meshStandardMaterial color={wallColor} roughness={0.68} />
      </mesh>
      {/* Wood wainscot along the main back wall */}
      <mesh position={[-2.025, 0.64, -6.965]} receiveShadow>
        <boxGeometry args={[13.95, 1.28, 0.075]} />
        <meshStandardMaterial map={walnut} color="#ac8767" roughness={0.52} metalness={0.08} />
      </mesh>
      {/* Vertical wood slats on the back wall */}
      {Array.from({ length: 20 }).map((_, i) => {
        const x = -8.6 + i * 0.68;
        if (x > 4.85) return null;
        return (
          <mesh key={`slat-${i}`} position={[x, 1.45, -6.93]}>
            <boxGeometry args={[0.055, 0.34, 0.04]} />
            <meshStandardMaterial map={darkWalnut} color="#c7a07e" roughness={0.5} />
          </mesh>
        );
      })}
      <mesh position={[-2.025, 1.31, -6.92]}>
        <boxGeometry args={[13.95, 0.055, 0.07]} />
        <meshStandardMaterial color={gold} roughness={0.3} metalness={0.8} />
      </mesh>
      <mesh position={[-2.025, 0.075, -6.92]}>
        <boxGeometry args={[13.95, 0.15, 0.075]} />
        <meshStandardMaterial color="#070d20" roughness={0.5} metalness={0.25} />
      </mesh>
      <BandMesh width={13.95} height={0.94} position={[-2.025, 5.14, -6.985]} />

      {/* Tunnel header wall above the opening */}
      <mesh position={[6.3, 5.0, -7.09]}>
        <boxGeometry args={[2.7, 1.6, 0.18]} />
        <meshStandardMaterial color={wallColor} roughness={0.68} />
      </mesh>
      <BandMesh width={2.7} height={0.86} position={[6.3, 5.28, -6.995]} />
      {/* Right pillar x 7.65 → 9 */}
      <mesh position={[8.325, 2.9, -7.08]}>
        <boxGeometry args={[1.35, 5.8, 0.18]} />
        <meshStandardMaterial color={wallColor} roughness={0.68} />
      </mesh>
      <BandMesh width={1.35} height={0.94} position={[8.325, 5.14, -6.985]} />
      {/* Tunnel opening trim */}
      {[-1, 1].map((dir) => (
        <mesh key={`tunnel-jamb-${dir}`} position={[6.3 + dir * 1.39, 2.1, -6.94]}>
          <boxGeometry args={[0.11, 4.24, 0.16]} />
          <meshStandardMaterial color={gold} roughness={0.32} metalness={0.72} />
        </mesh>
      ))}
      <mesh position={[6.3, 4.23, -6.94]}>
        <boxGeometry args={[2.9, 0.11, 0.16]} />
        <meshStandardMaterial color={gold} roughness={0.32} metalness={0.72} />
      </mesh>

      {/* Poster left of the broadcast screen */}
      <group position={[-7.38, 2.82, -6.94]}>
        <mesh>
          <boxGeometry args={[1.38, 2.34, 0.055]} />
          <meshStandardMaterial color="#070d20" roughness={0.4} metalness={0.45} />
        </mesh>
        <mesh position={[0, 0, 0.032]}>
          <planeGeometry args={[1.26, 2.24]} />
          <meshStandardMaterial
            map={posterTexture}
            roughness={0.46}
            metalness={0.08}
            emissiveMap={posterTexture}
            emissive="#ffffff"
            emissiveIntensity={0.12}
          />
        </mesh>
        <mesh position={[0, 1.22, 0.05]}>
          <boxGeometry args={[1.32, 0.035, 0.03]} />
          <meshStandardMaterial color={gold} roughness={0.3} metalness={0.8} />
        </mesh>
      </group>

      {/* Number 29 enamel plaque right of the screen */}
      <group position={[3.15, 2.95, -6.94]}>
        <mesh>
          <boxGeometry args={[1.3, 1.6, 0.055]} />
          <meshStandardMaterial color="#081026" roughness={0.32} metalness={0.6} />
        </mesh>
        <mesh position={[0, 0, 0.032]}>
          <planeGeometry args={[1.2, 1.5]} />
          <meshStandardMaterial
            map={plaqueTexture}
            roughness={0.32}
            metalness={0.3}
            emissiveMap={plaqueTexture}
            emissive="#ffffff"
            emissiveIntensity={0.18}
          />
        </mesh>
      </group>
      {/* Glowing battens between screen and tunnel */}
      {[1.85, 4.55].map((x) => (
        <mesh key={`batten-${x}`} position={[x, 2.55, -6.94]}>
          <boxGeometry args={[0.05, 2.25, 0.06]} />
          <meshStandardMaterial
            color="#8d9cff"
            emissive="#5b6dff"
            emissiveIntensity={1.3}
            toneMapped={false}
            roughness={0.35}
          />
        </mesh>
      ))}
      <mesh position={[3.15, 1.82, -6.94]}>
        <boxGeometry args={[3.05, 0.035, 0.05]} />
        <meshStandardMaterial color={gold} roughness={0.32} metalness={0.75} />
      </mesh>

      {/* ── Front wall + entrance frame + foyer ────────────────────────────── */}
      {/* Left / right wall towers flanking the doorway */}
      {[-1, 1].map((dir) => (
        <mesh key={`front-tower-${dir}`} position={[dir * 5.5, 2.9, ROOM.frontZ + 0.1]} castShadow>
          <boxGeometry args={[7.0, 5.8, 0.3]} />
          <meshStandardMaterial color="#0a1330" roughness={0.62} metalness={0.12} />
        </mesh>
      ))}
      {/* Top lintel above the doorway */}
      <mesh position={[0, 5.1, ROOM.frontZ + 0.1]} castShadow>
        <boxGeometry args={[4.0, 1.4, 0.3]} />
        <meshStandardMaterial color="#0a1330" roughness={0.62} metalness={0.12} />
      </mesh>
      {/* Interior band above the entrance */}
      <BandMesh width={17.8} height={0.72} position={[0, 5.32, ROOM.frontZ - 0.075]} rotation={[0, Math.PI, 0]} />

      {/* Exterior wall detailing: wood pilasters + gold reveals */}
      {[-3.0, 3.0, -6.4, 6.4].map((x) => (
        <mesh key={`ext-pilaster-${x}`} position={[x, 2.75, ROOM.frontZ + 0.265]}>
          <boxGeometry args={[0.34, 5.5, 0.06]} />
          <meshStandardMaterial map={darkWalnut} color="#b38c6c" roughness={0.5} metalness={0.15} />
        </mesh>
      ))}
      {[-2.3, 2.3].map((x) => (
        <mesh key={`ext-gold-${x}`} position={[x, 2.3, ROOM.frontZ + 0.27]}>
          <boxGeometry args={[0.045, 4.8, 0.05]} />
          <meshStandardMaterial color={gold} roughness={0.28} metalness={0.85} />
        </mesh>
      ))}
      {/* Foyer facade horizontal trim */}
      <mesh position={[0, 1.15, ROOM.frontZ + 0.27]}>
        <boxGeometry args={[17.5, 0.06, 0.06]} />
        <meshStandardMaterial color="#1c2a58" roughness={0.45} metalness={0.45} />
      </mesh>

      {/* Door frame */}
      {[-1, 1].map((dir) => (
        <group key={`door-frame-${dir}`}>
          <mesh position={[dir * 2.14, 2.26, ROOM.frontZ + 0.04]} castShadow>
            <boxGeometry args={[0.3, 4.55, 0.42]} />
            <meshStandardMaterial map={darkWalnut} color="#d8b38e" roughness={0.42} metalness={0.18} />
          </mesh>
          <mesh position={[dir * 2.02, 2.3, ROOM.frontZ + 0.23]}>
            <boxGeometry args={[0.045, 4.46, 0.04]} />
            <meshStandardMaterial color={gold} roughness={0.26} metalness={0.88} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 4.58, ROOM.frontZ + 0.04]} castShadow>
        <boxGeometry args={[4.6, 0.42, 0.44]} />
        <meshStandardMaterial map={darkWalnut} color="#d8b38e" roughness={0.42} metalness={0.18} />
      </mesh>
      <mesh position={[0, 4.38, ROOM.frontZ + 0.24]}>
        <boxGeometry args={[4.5, 0.045, 0.04]} />
        <meshStandardMaterial color={gold} roughness={0.26} metalness={0.88} />
      </mesh>

      {/* Exterior entrance sign */}
      <mesh position={[0, 5.22, ROOM.frontZ + 0.275]}>
        <planeGeometry args={[5.6, 1.17]} />
        <meshBasicMaterial
          ref={signMat}
          map={doorSignTexture}
          transparent
          opacity={0.7}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>

      <Doors />

      {/* Foyer corridor outside the doors */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 12]} receiveShadow>
        <planeGeometry args={[6.8, 10.2]} />
        <meshStandardMaterial color="#0a1022" roughness={0.28} metalness={0.55} envMapIntensity={0.9} />
      </mesh>
      <mesh position={[0, 0, 12]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.0, 10]} />
        <meshStandardMaterial color="#111b3c" roughness={0.32} metalness={0.5} />
      </mesh>
      {/* Foyer runner gold edges */}
      {[-1.05, 1.05].map((x) => (
        <mesh key={`runner-${x}`} position={[x, 0.012, 12]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.05, 9.6]} />
          <meshStandardMaterial color="#b89655" roughness={0.35} metalness={0.75} />
        </mesh>
      ))}
      {[-3.34, 3.34].map((x) => (
        <mesh key={`foyer-wall-${x}`} position={[x, 2.9, 12]} rotation={[0, x < 0 ? Math.PI / 2 : -Math.PI / 2, 0]}>
          <planeGeometry args={[10.4, 5.8]} />
          <meshStandardMaterial color="#080e22" roughness={0.55} metalness={0.2} />
        </mesh>
      ))}
      <mesh position={[0, 5.79, 12]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[6.8, 10.4]} />
        <meshStandardMaterial color="#060a18" roughness={0.7} />
      </mesh>
      {/* Foyer portal ribs + sconces */}
      {[8.6, 10.9, 13.2].map((z) => (
        <group key={`foyer-rib-${z}`}>
          <mesh position={[0, 5.68, z]}>
            <boxGeometry args={[6.7, 0.16, 0.22]} />
            <meshStandardMaterial color="#101a3a" roughness={0.5} metalness={0.3} />
          </mesh>
          {[-3.2, 3.2].map((x) => (
            <mesh key={x} position={[x, 2.8, z]}>
              <boxGeometry args={[0.08, 3.4, 0.2]} />
              <meshStandardMaterial
                ref={x === -3.2 && z === 10.9 ? sconceMat : undefined}
                color="#9fb2ff"
                emissive="#9fb2ff"
                emissiveIntensity={0.6}
                toneMapped={false}
                roughness={0.4}
              />
            </mesh>
          ))}
        </group>
      ))}
      {/* Soft gold glow strips just outside the door */}
      <mesh position={[0, 0.07, 9.8]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[3.6, 0.035]} />
        <meshBasicMaterial color="#e3bd72" transparent opacity={0.5} toneMapped={false} />
      </mesh>
    </group>
  );
}
