"use client";

import React, { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, Stars, Html, Sparkles } from "@react-three/drei";
import * as THREE from "three";

export type ZoneId = "OVERVIEW" | "ROOMS" | "RESTAURANT" | "GARDEN" | "BANQUET";
export type MoodId = "DAY" | "SUNSET" | "NIGHT";
export type GardenLayoutId = "EMPTY" | "MANDAP" | "RECEPTION" | "SEMINAR";

interface ResortSceneProps {
  activeZone: ZoneId;
  mood: MoodId;
  gardenLayout: GardenLayoutId;
  onSelectZone: (zone: ZoneId) => void;
}

const ZONE_CAMERAS: Record<ZoneId, { pos: [number, number, number]; target: [number, number, number] }> = {
  OVERVIEW: { pos: [20, 13, 24], target: [0, 1.8, -1] },
  ROOMS: { pos: [-12, 6, 15], target: [-3.5, 3.0, 2] },
  RESTAURANT: { pos: [-14, 4.5, 11], target: [-9.5, 1.4, 5.5] },
  GARDEN: { pos: [7, 7.5, -18], target: [2, 1.2, -7] },
  BANQUET: { pos: [-14, 5.5, -16], target: [-7.5, 1.8, -9.5] },
};

function CameraRig({ activeZone }: { activeZone: ZoneId }) {
  const { camera } = useThree();
  const controlsRef = useRef<React.ComponentRef<typeof OrbitControls>>(null);
  const desiredPos = useMemo(() => new THREE.Vector3(...ZONE_CAMERAS[activeZone].pos), [activeZone]);
  const desiredTarget = useMemo(() => new THREE.Vector3(...ZONE_CAMERAS[activeZone].target), [activeZone]);

  useFrame((_, delta) => {
    const step = Math.min(1, delta * 3.2);
    camera.position.lerp(desiredPos, step);
    if (controlsRef.current) {
      controlsRef.current.target.lerp(desiredTarget, step);
      controlsRef.current.update();
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enableDamping
      dampingFactor={0.07}
      maxPolarAngle={Math.PI / 2 - 0.04}
      minDistance={6}
      maxDistance={42}
    />
  );
}

function PalmTree({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 2.2, 0]} castShadow>
        <cylinderGeometry args={[0.13, 0.22, 4.4, 8]} />
        <meshStandardMaterial color="#6e503b" roughness={0.9} />
      </mesh>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <mesh
          key={i}
          position={[Math.cos(i * 1.05) * 0.75, 4.3, Math.sin(i * 1.05) * 0.75]}
          rotation={[0.45 * Math.sin(i * 1.05), i * 1.05, 0.45 * Math.cos(i * 1.05)]}
          castShadow
        >
          <coneGeometry args={[0.42, 1.7, 6]} />
          <meshStandardMaterial color="#235c3f" roughness={0.7} />
        </mesh>
      ))}
    </group>
  );
}

function FairyLights({ active }: { active: boolean }) {
  const bulbs = useMemo(() => {
    const pts: [number, number, number][] = [];
    for (let x = -3; x <= 7; x += 1.6) {
      for (let z = -12; z <= -3; z += 2) {
        pts.push([x, 3.85 - Math.sin(((x + 3) / 10) * Math.PI) * 0.35, z]);
      }
    }
    return pts;
  }, []);

  if (!active) return null;

  return (
    <group>
      {bulbs.map((pos, idx) => (
        <mesh key={idx} position={pos}>
          <sphereGeometry args={[0.075, 6, 6]} />
          <meshBasicMaterial color={idx % 2 === 0 ? "#ffd27d" : "#ff9b42"} />
        </mesh>
      ))}
      <Sparkles count={45} scale={[11, 3.5, 10]} position={[2, 2.2, -7.5]} size={2.2} speed={0.35} color="#ffd27d" />
      <pointLight position={[2, 4.4, -7.5]} intensity={18} distance={19} color="#ffba66" />
    </group>
  );
}

export default function ResortScene({
  activeZone,
  mood,
  gardenLayout,
  onSelectZone,
}: ResortSceneProps) {
  const isNight = mood === "NIGHT";
  const isSunset = mood === "SUNSET";

  const skyColor = isNight ? "#091224" : isSunset ? "#d97b48" : "#cbe7f5";
  const sunPosition: [number, number, number] = isNight
    ? [-14, 18, -12]
    : isSunset
      ? [-22, 6, 10]
      : [18, 24, 14];
  const sunColor = isNight ? "#6f8ec7" : isSunset ? "#ff9f59" : "#fff7e8";
  const sunIntensity = isNight ? 0.7 : isSunset ? 1.8 : 2.3;
  const ambientIntensity = isNight ? 0.42 : isSunset ? 0.65 : 0.85;
  const windowEmissive = isNight ? "#ffbe6b" : isSunset ? "#ff9d47" : "#223338";
  const windowEmissiveIntensity = isNight ? 1.5 : isSunset ? 0.65 : 0.08;

  return (
    <>
      <color attach="background" args={[skyColor]} />
      <fog attach="fog" args={[skyColor, 28, 70]} />

      <ambientLight intensity={ambientIntensity} />
      <directionalLight
        position={sunPosition}
        intensity={sunIntensity}
        color={sunColor}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />

      {isNight && <Stars radius={55} depth={30} count={1400} factor={3} fade />}

      <CameraRig activeZone={activeZone} />

      {/* Ground Plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[80, 80]} />
        <meshStandardMaterial color={isNight ? "#16241d" : "#446e4b"} roughness={0.95} />
      </mesh>

      {/* Bundi Road Front Street & Sidewalk */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 10.5]} receiveShadow>
        <planeGeometry args={[36, 6.5]} />
        <meshStandardMaterial color="#3b4046" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.45, 7.3]} castShadow receiveShadow>
        <boxGeometry args={[28, 0.9, 0.35]} />
        <meshStandardMaterial color="#d8d6d0" />
      </mesh>

      {/* MAIN 3-STORY HOTEL EXOTIKA BUILDING (Matching real cream / slate / terracotta facade) */}
      <group
        position={[-1.5, 0, 2.2]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectZone("ROOMS");
        }}
      >
        {/* Main cream & light-grey 3-story structure */}
        <mesh position={[0, 3.4, 0]} castShadow receiveShadow>
          <boxGeometry args={[14.5, 6.8, 5.8]} />
          <meshStandardMaterial color="#e7e3db" roughness={0.7} />
        </mesh>

        {/* Horizontal slate-grey & warm-tan architectural bands (street facade) */}
        {[2.1, 4.4, 6.5].map((y, idx) => (
          <mesh key={idx} position={[0, y, 2.94]} castShadow>
            <boxGeometry args={[14.7, 0.36, 0.16]} />
            <meshStandardMaterial color={idx === 1 ? "#b68b67" : "#474c52"} roughness={0.5} />
          </mesh>
        ))}

        {/* Modern Dark Decorative Jali Feature Box on Street Facade */}
        <mesh position={[2.6, 2.9, 3.1]} castShadow>
          <boxGeometry args={[2.2, 2.5, 0.45]} />
          <meshStandardMaterial color="#2f343a" roughness={0.6} />
        </mesh>

        {/* Curved Teal/Glass Entrance Canopy (Matching hotel-exotika.jpeg) */}
        <mesh position={[-3.2, 1.5, 3.8]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[1.1, 1.1, 6.4, 16, 1, false, 0, Math.PI]} />
          <meshStandardMaterial color="#1e6f73" transparent opacity={0.8} roughness={0.2} />
        </mesh>
        {/* Central Black Porch Canopy */}
        <mesh position={[-2.2, 2.7, 3.9]} castShadow>
          <boxGeometry args={[2.8, 0.22, 2.1]} />
          <meshStandardMaterial color="#1d2024" />
        </mesh>

        {/* Street-Facing Windows across 3 floors */}
        {[1.3, 3.3, 5.5].map((y, fIdx) =>
          [-5.5, -3.5, -1.5, 0.5, 4.8].map((x, wIdx) => (
            <mesh key={`${fIdx}-${wIdx}`} position={[x, y, 2.93]}>
              <boxGeometry args={[1.35, 1.15, 0.1]} />
              <meshStandardMaterial
                color="#263c47"
                emissive={windowEmissive}
                emissiveIntensity={windowEmissiveIntensity}
                roughness={0.2}
              />
            </mesh>
          ))
        )}

        {/* Rooftop Glowing Red "HOTEL" Sign */}
        <group position={[2.2, 7.6, 1.2]}>
          <mesh>
            <boxGeometry args={[4.4, 1.1, 0.2]} />
            <meshStandardMaterial
              color="#7f1d1d"
              emissive="#ef4444"
              emissiveIntensity={isNight ? 1.8 : 0.5}
            />
          </mesh>
          <Html position={[0, 0, 0.2]} center distanceFactor={22} zIndexRange={[10, 0]}>
            <div className="pointer-events-none font-black tracking-[0.25em] text-red-400 text-sm drop-shadow-[0_0_8px_rgba(239,68,68,0.9)]">
              HOTEL
            </div>
          </Html>
        </group>

        {/* Corner "RESORT EXOTIKA" Illuminated Billboard */}
        <group position={[6.8, 1.8, 4.2]}>
          <mesh castShadow>
            <boxGeometry args={[2.6, 2.2, 0.25]} />
            <meshStandardMaterial color="#fbf8f3" emissive="#fef3c7" emissiveIntensity={isNight ? 0.5 : 0.1} />
          </mesh>
          <Html position={[0, 0, 0.2]} center distanceFactor={24} zIndexRange={[10, 0]}>
            <div className="pointer-events-none rounded bg-white/95 px-2 py-1 text-center shadow border border-[#b85d3b]">
              <div className="text-[10px] font-black text-[#b85d3b] leading-tight">RESORT EXOTIKA</div>
              <div className="text-[7px] font-bold text-[#0f2e24]">50 ROOMS · BANQUET · GARDEN</div>
            </div>
          </Html>
        </group>

        {/* GARDEN-FACING SIGNATURE CYLINDRICAL BALCONY TOWER (Matching resort-03.jpeg) */}
        <group position={[2.2, 3.6, -3.2]}>
          <mesh castShadow>
            <cylinderGeometry args={[1.45, 1.45, 5.2, 20]} />
            <meshStandardMaterial color="#6e4736" roughness={0.7} />
          </mesh>
          <mesh position={[0, 1.3, 0]}>
            <cylinderGeometry args={[1.52, 1.52, 1.2, 20]} />
            <meshStandardMaterial color="#3b261d" roughness={0.6} />
          </mesh>
        </group>

        {/* Garden-side Cream & Brown Striped Ground Wall (Matching resort-03.jpeg) */}
        {[-5, -3.4, -1.8, -0.2, 1.4].map((wx, i) => (
          <mesh key={i} position={[wx, 1.1, -3.05]} castShadow>
            <boxGeometry args={[1.55, 2.1, 0.2]} />
            <meshStandardMaterial color={i % 2 === 0 ? "#e8e2d5" : "#6e4736"} />
          </mesh>
        ))}

        <Html position={[-1, 8.8, 0]} center distanceFactor={22} zIndexRange={[10, 0]}>
          <button
            onClick={() => onSelectZone("ROOMS")}
            className="rounded-full bg-[#0f2e24]/90 px-3 py-1 text-xs font-semibold text-[#fbf8f3] shadow-lg backdrop-blur border border-[#d4a359]/50 whitespace-nowrap"
          >
            50-Room Hotel Wing (101–315)
          </button>
        </Html>
      </group>

      {/* food O'clock GARDEN & DINING RESTAURANT (Front-left, matching resort-08.jpeg) */}
      <group
        position={[-10.5, 0, 5.2]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectZone("RESTAURANT");
        }}
      >
        <mesh position={[0, 1.35, 0]} castShadow receiveShadow>
          <boxGeometry args={[4.4, 2.7, 3.6]} />
          <meshStandardMaterial color="#1f2924" roughness={0.65} />
        </mesh>
        <mesh position={[0, 2.8, 0]}>
          <boxGeometry args={[4.7, 0.22, 3.9]} />
          <meshStandardMaterial color="#b85d3b" />
        </mesh>
        <mesh position={[0, 1.2, 1.84]}>
          <boxGeometry args={[3.4, 1.8, 0.08]} />
          <meshStandardMaterial
            color="#2c3e3a"
            emissive={isNight ? "#ffb85c" : "#111"}
            emissiveIntensity={isNight ? 0.9 : 0.1}
          />
        </mesh>
        <Html position={[0, 3.5, 0]} center distanceFactor={22} zIndexRange={[10, 0]}>
          <button
            onClick={() => onSelectZone("RESTAURANT")}
            className="rounded-full bg-[#0f2e24]/90 px-3 py-1 text-xs font-semibold text-[#fbf8f3] shadow-lg border border-[#d4a359]/50 whitespace-nowrap"
          >
            food O&apos;clock · Dining &amp; Terrace
          </button>
        </Html>
      </group>

      {/* MARRIAGE & EVENTS GARDEN LAWN (Directly behind hotel wing, matching resort-03.jpeg) */}
      <group
        position={[2.0, 0, -7.5]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectZone("GARDEN");
        }}
      >
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]} receiveShadow>
          <planeGeometry args={[14.5, 11.5]} />
          <meshStandardMaterial color={isNight ? "#1a402b" : "#3b8048"} roughness={0.9} />
        </mesh>

        {/* MANDAP PRESET */}
        {gardenLayout === "MANDAP" && (
          <group position={[0, 0, -2.5]}>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 4.6]}>
              <planeGeometry args={[1.4, 5.5]} />
              <meshStandardMaterial color="#9e2a2b" />
            </mesh>
            <mesh position={[0, 0.25, 0]} castShadow receiveShadow>
              <boxGeometry args={[4.4, 0.5, 4.4]} />
              <meshStandardMaterial color="#f5e6d3" />
            </mesh>
            {[
              [-1.8, -1.8],
              [1.8, -1.8],
              [-1.8, 1.8],
              [1.8, 1.8],
            ].map(([px, pz], idx) => (
              <group key={idx} position={[px, 1.8, pz]}>
                <mesh castShadow>
                  <cylinderGeometry args={[0.14, 0.14, 2.8, 10]} />
                  <meshStandardMaterial color="#d4a359" />
                </mesh>
                <mesh position={[0, 0.9, 0]}>
                  <torusGeometry args={[0.24, 0.08, 8, 16]} />
                  <meshStandardMaterial color="#f59e0b" />
                </mesh>
              </group>
            ))}
            <mesh position={[0, 3.25, 0]} castShadow>
              <boxGeometry args={[4.2, 0.25, 4.2]} />
              <meshStandardMaterial color="#b85d3b" />
            </mesh>
            <mesh position={[0, 3.55, 0]}>
              <coneGeometry args={[2.5, 0.85, 4]} />
              <meshStandardMaterial color="#d4a359" />
            </mesh>
          </group>
        )}

        {/* RECEPTION PRESET */}
        {gardenLayout === "RECEPTION" && (
          <group>
            <mesh position={[0, 0.4, -3.8]} castShadow>
              <boxGeometry args={[6.4, 0.8, 2.6]} />
              <meshStandardMaterial color="#2a1924" />
            </mesh>
            <mesh position={[0, 2.0, -4.8]}>
              <boxGeometry args={[5.8, 2.6, 0.2]} />
              <meshStandardMaterial
                color="#d4a359"
                emissive="#ffaa44"
                emissiveIntensity={isNight ? 0.85 : 0.25}
              />
            </mesh>
            <mesh position={[0, 0.06, -0.5]} receiveShadow>
              <boxGeometry args={[3.6, 0.06, 2.8]} />
              <meshStandardMaterial color="#f8f2e8" roughness={0.2} metalness={0.2} />
            </mesh>
          </group>
        )}

        {/* SEMINAR PRESET */}
        {gardenLayout === "SEMINAR" && (
          <group>
            <mesh position={[0, 0.3, -4]} castShadow>
              <boxGeometry args={[5.5, 0.6, 2.2]} />
              <meshStandardMaterial color="#1f2937" />
            </mesh>
            <mesh position={[0, 2.0, -4.8]}>
              <boxGeometry args={[4.4, 2.2, 0.15]} />
              <meshStandardMaterial color="#0ea5e9" emissive="#38bdf8" emissiveIntensity={0.6} />
            </mesh>
          </group>
        )}

        <FairyLights active={isNight || gardenLayout !== "EMPTY"} />

        <Html position={[0, 4.4, 0]} center distanceFactor={22} zIndexRange={[10, 0]}>
          <button
            onClick={() => onSelectZone("GARDEN")}
            className="rounded-full bg-[#b85d3b]/95 px-3 py-1 text-xs font-semibold text-[#fbf8f3] shadow-lg backdrop-blur border border-[#d4a359]/60 whitespace-nowrap"
          >
            Marriage &amp; Events Garden
          </button>
        </Html>
      </group>

      {/* EXOTIKA AC BANQUET HALL */}
      <group
        position={[-8.5, 0, -8.5]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectZone("BANQUET");
        }}
      >
        <mesh position={[0, 1.7, 0]} castShadow receiveShadow>
          <boxGeometry args={[5.6, 3.4, 5.2]} />
          <meshStandardMaterial color="#e7e3db" roughness={0.65} />
        </mesh>
        <mesh position={[0, 3.55, 0]} castShadow>
          <boxGeometry args={[6.0, 0.3, 5.6]} />
          <meshStandardMaterial color="#6e4736" />
        </mesh>
        <mesh position={[2.84, 1.4, 0]}>
          <boxGeometry args={[0.1, 2.2, 3.2]} />
          <meshStandardMaterial
            color="#2c3e3a"
            emissive={isNight ? "#ffd27d" : "#222"}
            emissiveIntensity={isNight ? 1.1 : 0.08}
          />
        </mesh>
        <Html position={[0, 4.4, 0]} center distanceFactor={22} zIndexRange={[10, 0]}>
          <button
            onClick={() => onSelectZone("BANQUET")}
            className="rounded-full bg-[#0f2e24]/90 px-3 py-1 text-xs font-semibold text-[#fbf8f3] shadow-lg border border-[#d4a359]/50 whitespace-nowrap"
          >
            Exotika AC Banquet Hall
          </button>
        </Html>
      </group>

      {/* Landscaping Palm Trees */}
      <PalmTree position={[7.2, 0, 5.2]} />
      <PalmTree position={[-9.5, 0, -1.5]} />
      <PalmTree position={[9.2, 0, -4.5]} />
      <PalmTree position={[9.2, 0, -11.5]} />
      <PalmTree position={[-5.2, 0, -13]} />
    </>
  );
}
