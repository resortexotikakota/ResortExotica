"use client";

import React, { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, Stars, Float, Html, Sparkles } from "@react-three/drei";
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
  OVERVIEW: { pos: [22, 14, 24], target: [0, 1.2, -1] },
  ROOMS: { pos: [-13, 6.5, 13], target: [-6.5, 2.8, -4.5] },
  RESTAURANT: { pos: [12, 4.8, 12], target: [7, 1.2, 4.5] },
  GARDEN: { pos: [5.5, 7.5, 14], target: [5.5, 1, -6.5] },
  BANQUET: { pos: [-14, 5.5, -14], target: [-9.5, 1.6, -10.5] },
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
      maxDistance={40}
    />
  );
}

function PalmTree({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 1.8, 0]} castShadow>
        <cylinderGeometry args={[0.12, 0.22, 3.6, 8]} />
        <meshStandardMaterial color="#6e503b" roughness={0.9} />
      </mesh>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <mesh
          key={i}
          position={[Math.cos(i * 1.05) * 0.7, 3.55, Math.sin(i * 1.05) * 0.7]}
          rotation={[0.45 * Math.sin(i * 1.05), i * 1.05, 0.45 * Math.cos(i * 1.05)]}
          castShadow
        >
          <coneGeometry args={[0.4, 1.6, 6]} />
          <meshStandardMaterial color="#235c3f" roughness={0.7} />
        </mesh>
      ))}
    </group>
  );
}

function ChhatriDome({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {[
        [-0.4, -0.4],
        [0.4, -0.4],
        [-0.4, 0.4],
        [0.4, 0.4],
      ].map(([px, pz], i) => (
        <mesh key={i} position={[px, 0.55, pz]} castShadow>
          <cylinderGeometry args={[0.06, 0.07, 1.1, 8]} />
          <meshStandardMaterial color="#d8c3a5" />
        </mesh>
      ))}
      <mesh position={[0, 1.25, 0]} castShadow>
        <sphereGeometry args={[0.62, 12, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#b85d3b" roughness={0.4} />
      </mesh>
      <mesh position={[0, 1.95, 0]}>
        <coneGeometry args={[0.08, 0.3, 8]} />
        <meshStandardMaterial color="#d4a359" metalness={0.6} roughness={0.3} />
      </mesh>
    </group>
  );
}

function AnimatedFountain({ isNight }: { isNight: boolean }) {
  const jetRef = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (jetRef.current) {
      const s = 0.85 + Math.sin(clock.getElapsedTime() * 4) * 0.15;
      jetRef.current.scale.set(1, s, 1);
    }
  });

  return (
    <group position={[-1, 0.25, 6.5]}>
      <mesh castShadow receiveShadow>
        <cylinderGeometry args={[1.7, 1.9, 0.45, 24]} />
        <meshStandardMaterial color="#e6d7c3" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.2, 0]}>
        <cylinderGeometry args={[1.4, 1.4, 0.12, 24]} />
        <meshStandardMaterial color="#2f9ec2" roughness={0.1} metalness={0.35} />
      </mesh>
      <mesh ref={jetRef} position={[0, 0.75, 0]}>
        <coneGeometry args={[0.28, 1.1, 12]} />
        <meshStandardMaterial color="#a6e8ff" transparent opacity={0.7} roughness={0.1} />
      </mesh>
      {isNight && <pointLight position={[0, 0.9, 0]} intensity={5} distance={7} color="#7fe3ff" />}
    </group>
  );
}

function FairyLights({ active }: { active: boolean }) {
  const bulbs = useMemo(() => {
    const pts: [number, number, number][] = [];
    for (let x = 0.5; x <= 10.5; x += 1.6) {
      for (let z = -11.5; z <= -1.5; z += 2) {
        pts.push([x, 3.85 - Math.sin((x / 11) * Math.PI) * 0.35, z]);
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
      <Sparkles count={45} scale={[11, 3.5, 10]} position={[5.5, 2.2, -6.5]} size={2.2} speed={0.35} color="#ffd27d" />
      <pointLight position={[5.5, 4.4, -6.5]} intensity={18} distance={19} color="#ffba66" />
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

  const skyColor = isNight ? "#09111e" : isSunset ? "#d97b48" : "#cbe7f5";
  const sunPosition: [number, number, number] = isNight
    ? [-14, 18, -12]
    : isSunset
      ? [-22, 6, 10]
      : [18, 24, 14];
  const sunColor = isNight ? "#6f8ec7" : isSunset ? "#ff9f59" : "#fff7e8";
  const sunIntensity = isNight ? 0.65 : isSunset ? 1.8 : 2.3;
  const ambientIntensity = isNight ? 0.38 : isSunset ? 0.65 : 0.85;
  const windowEmissive = isNight ? "#ffbe6b" : isSunset ? "#ff9d47" : "#2d3b38";
  const windowEmissiveIntensity = isNight ? 1.6 : isSunset ? 0.65 : 0.05;

  return (
    <>
      <color attach="background" args={[skyColor]} />
      <fog attach="fog" args={[skyColor, 28, 68]} />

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
        <planeGeometry args={[75, 75]} />
        <meshStandardMaterial color={isNight ? "#12261c" : "#3a6b48"} roughness={0.95} />
      </mesh>

      {/* Sandstone Arrival Driveway & Courtyard */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-1, 0.02, 7.5]} receiveShadow>
        <planeGeometry args={[24, 9.5]} />
        <meshStandardMaterial color="#d8c3a5" roughness={0.85} />
      </mesh>

      {/* Grand Rajasthani Welcome Gate */}
      <group position={[-1, 0, 12.2]}>
        <mesh position={[-3.2, 2.2, 0]} castShadow>
          <boxGeometry args={[0.9, 4.4, 0.9]} />
          <meshStandardMaterial color="#ebd8bc" />
        </mesh>
        <mesh position={[3.2, 2.2, 0]} castShadow>
          <boxGeometry args={[0.9, 4.4, 0.9]} />
          <meshStandardMaterial color="#ebd8bc" />
        </mesh>
        <mesh position={[0, 4.2, 0]} castShadow>
          <boxGeometry args={[7.4, 0.85, 1.0]} />
          <meshStandardMaterial color="#b85d3b" />
        </mesh>
        <Html position={[0, 4.25, 0.55]} center distanceFactor={24}>
          <div className="pointer-events-none rounded bg-[#0f2e24]/90 px-2.5 py-0.5 text-[10px] font-bold tracking-widest text-[#d4a359] border border-[#d4a359]/50">
            RESORT EXOTIKA
          </div>
        </Html>
      </group>

      <AnimatedFountain isNight={isNight} />

      {/* MAIN 3-FLOOR RESORT WING (45 ROOMS: 101-315) */}
      <group
        position={[-6.5, 0, -4.5]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectZone("ROOMS");
        }}
      >
        <mesh position={[0, 3.3, 0]} castShadow receiveShadow>
          <boxGeometry args={[11.2, 6.6, 5.2]} />
          <meshStandardMaterial color="#ebd8bc" roughness={0.75} />
        </mesh>
        {/* Heritage Terracotta Roof Trim & Chhatri Cupolas */}
        <mesh position={[0, 6.8, 0]} castShadow>
          <boxGeometry args={[11.6, 0.45, 5.6]} />
          <meshStandardMaterial color="#b85d3b" roughness={0.6} />
        </mesh>
        <ChhatriDome position={[-4.6, 7.0, 2.0]} />
        <ChhatriDome position={[4.6, 7.0, 2.0]} />

        {/* Vertical Sandstone Pilasters */}
        {[-5.1, -3, -1, 1, 3, 5.1].map((px, idx) => (
          <mesh key={idx} position={[px, 3.3, 2.65]} castShadow>
            <boxGeometry args={[0.24, 6.5, 0.22]} />
            <meshStandardMaterial color="#d4b996" />
          </mesh>
        ))}

        {/* 3 Floors x 5 Front Windows / Balconies */}
        {[1.1, 3.2, 5.3].map((y, floorIdx) =>
          [-4, -2, 0, 2, 4].map((x, winIdx) => (
            <group key={`${floorIdx}-${winIdx}`} position={[x, y, 2.65]}>
              <mesh>
                <boxGeometry args={[1.25, 1.25, 0.12]} />
                <meshStandardMaterial
                  color="#263532"
                  emissive={windowEmissive}
                  emissiveIntensity={windowEmissiveIntensity}
                />
              </mesh>
              {floorIdx >= 1 && (
                <mesh position={[0, -0.68, 0.34]} castShadow>
                  <boxGeometry args={[1.45, 0.14, 0.68]} />
                  <meshStandardMaterial color="#d4a359" roughness={0.5} />
                </mesh>
              )}
            </group>
          ))
        )}

        {/* Grand Entrance Canopy */}
        <mesh position={[0, 1.35, 3.3]} castShadow>
          <boxGeometry args={[3.4, 0.22, 1.8]} />
          <meshStandardMaterial color="#0f2e24" roughness={0.4} />
        </mesh>
        <Html position={[0, 8.2, 0]} center distanceFactor={22}>
          <button
            onClick={() => onSelectZone("ROOMS")}
            className="rounded-full bg-[#0f2e24]/90 px-3 py-1 text-xs font-semibold text-[#fbf8f3] shadow-lg backdrop-blur border border-[#d4a359]/50 whitespace-nowrap hover:bg-[#0f2e24]"
          >
            50-Room Wing (101–315)
          </button>
        </Html>
      </group>

      {/* ON-SITE RESTAURANT & PERGOLA TERRACE */}
      <group
        position={[7, 0, 4.5]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectZone("RESTAURANT");
        }}
      >
        <mesh position={[0, 1.4, 0]} castShadow receiveShadow>
          <boxGeometry args={[6.2, 2.8, 4.6]} />
          <meshStandardMaterial color="#f2e6d5" roughness={0.7} />
        </mesh>
        <mesh position={[0, 2.95, 0]} castShadow>
          <boxGeometry args={[6.6, 0.3, 5]} />
          <meshStandardMaterial color="#0f2e24" roughness={0.5} />
        </mesh>
        <mesh position={[0, 1.3, 2.35]}>
          <boxGeometry args={[5.2, 2.0, 0.1]} />
          <meshStandardMaterial
            color="#354f4b"
            emissive={isNight ? "#ffb85c" : "#111"}
            emissiveIntensity={isNight ? 0.95 : 0.1}
            roughness={0.2}
          />
        </mesh>
        {/* Terrace deck & Pergola beams */}
        <mesh position={[0, 0.08, 3.8]} receiveShadow>
          <boxGeometry args={[6.4, 0.16, 3.2]} />
          <meshStandardMaterial color="#c49a6c" roughness={0.8} />
        </mesh>
        {[-2.8, -1.4, 0, 1.4, 2.8].map((bx, i) => (
          <mesh key={i} position={[bx, 2.45, 3.8]} castShadow>
            <boxGeometry args={[0.12, 0.14, 3.0]} />
            <meshStandardMaterial color="#5c3d28" />
          </mesh>
        ))}
        {[-1.8, 0, 1.8].map((tx, idx) => (
          <group key={idx} position={[tx, 0.55, 3.8]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.45, 0.45, 0.08, 12]} />
              <meshStandardMaterial color="#fbf8f3" />
            </mesh>
            <mesh position={[0, -0.22, 0]}>
              <cylinderGeometry args={[0.06, 0.08, 0.44, 8]} />
              <meshStandardMaterial color="#2c2c2c" />
            </mesh>
            <mesh position={[0, 0.85, 0]}>
              <coneGeometry args={[0.65, 0.28, 8]} />
              <meshStandardMaterial color="#b85d3b" />
            </mesh>
          </group>
        ))}
        {isNight && <pointLight position={[0, 2.2, 3.5]} intensity={7} distance={10} color="#ffc978" />}
        <Html position={[0, 3.8, 0]} center distanceFactor={22}>
          <button
            onClick={() => onSelectZone("RESTAURANT")}
            className="rounded-full bg-[#0f2e24]/90 px-3 py-1 text-xs font-semibold text-[#fbf8f3] shadow-lg backdrop-blur border border-[#d4a359]/50 whitespace-nowrap"
          >
            Exotika Kitchen &amp; Terrace
          </button>
        </Html>
      </group>

      {/* MARRIAGE & EVENTS GARDEN */}
      <group
        position={[5.5, 0, -6.5]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectZone("GARDEN");
        }}
      >
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]} receiveShadow>
          <planeGeometry args={[12.5, 11.5]} />
          <meshStandardMaterial color={isNight ? "#1a402b" : "#2f7a49"} roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.08, 5.8]} receiveShadow>
          <boxGeometry args={[12.6, 0.16, 0.3]} />
          <meshStandardMaterial color="#d8c3a5" />
        </mesh>

        {/* MANDAP PRESET */}
        {gardenLayout === "MANDAP" && (
          <group position={[0, 0, -2.5]}>
            {/* Red Carpet Aisle */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 4.8]}>
              <planeGeometry args={[1.4, 5.8]} />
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
            {[-2.4, 2.4].map((sx, idx) => (
              <mesh key={idx} position={[sx, 0.3, 4.2]} castShadow>
                <boxGeometry args={[3.2, 0.45, 3.5]} />
                <meshStandardMaterial color="#e8d5bd" />
              </mesh>
            ))}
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
            {[
              [-3.2, 2.4],
              [0, 2.8],
              [3.2, 2.4],
              [-3.2, -0.4],
              [3.2, -0.4],
            ].map(([tx, tz], idx) => (
              <mesh key={idx} position={[tx, 0.45, tz]} castShadow>
                <cylinderGeometry args={[0.7, 0.7, 0.7, 14]} />
                <meshStandardMaterial color="#fbf8f3" />
              </mesh>
            ))}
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
            {[-1, 0.5, 2, 3.5].map((rz, idx) => (
              <mesh key={idx} position={[0, 0.3, rz]} castShadow>
                <boxGeometry args={[7.2, 0.45, 0.7]} />
                <meshStandardMaterial color="#e5e7eb" />
              </mesh>
            ))}
          </group>
        )}

        <FairyLights active={isNight || gardenLayout !== "EMPTY"} />

        <Html position={[0, 4.5, 0]} center distanceFactor={22}>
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
        position={[-9.5, 0, -10.5]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectZone("BANQUET");
        }}
      >
        <mesh position={[0, 1.7, 0]} castShadow receiveShadow>
          <boxGeometry args={[6.4, 3.4, 4.4]} />
          <meshStandardMaterial color="#f2e6d5" roughness={0.65} />
        </mesh>
        <mesh position={[0, 3.55, 0]} castShadow>
          <boxGeometry args={[6.8, 0.35, 4.8]} />
          <meshStandardMaterial color="#b85d3b" />
        </mesh>
        <ChhatriDome position={[0, 3.72, 0]} />
        {/* Grand Arched Glass Doors */}
        <mesh position={[0, 1.4, 2.24]}>
          <boxGeometry args={[3.8, 2.2, 0.1]} />
          <meshStandardMaterial
            color="#2c3e3a"
            emissive={isNight ? "#ffd27d" : "#222"}
            emissiveIntensity={isNight ? 1.1 : 0.08}
          />
        </mesh>
        {isNight && <pointLight position={[0, 2.4, 2.8]} intensity={6} distance={8} color="#ffd27d" />}
        <Html position={[0, 5.2, 0]} center distanceFactor={22}>
          <button
            onClick={() => onSelectZone("BANQUET")}
            className="rounded-full bg-[#0f2e24]/90 px-3 py-1 text-xs font-semibold text-[#fbf8f3] shadow-lg border border-[#d4a359]/50 whitespace-nowrap"
          >
            Exotika AC Banquet Hall
          </button>
        </Html>
      </group>

      {/* Landscaping Palm Trees */}
      <PalmTree position={[-13, 0, 4]} />
      <PalmTree position={[-13, 0, -2]} />
      <PalmTree position={[13, 0, -1]} />
      <PalmTree position={[13, 0, -10]} />
      <PalmTree position={[-1.5, 0, -11.5]} />

      <Float speed={1.5} floatIntensity={0.25}>
        <Html position={[-1, 3.5, 6.5]} center distanceFactor={24}>
          <div className="pointer-events-none rounded-full bg-black/50 px-2.5 py-0.5 text-[10px] uppercase tracking-widest text-[#d4a359] backdrop-blur">
            Resort Exotika · Kunadi, Kota
          </div>
        </Html>
      </Float>
    </>
  );
}
