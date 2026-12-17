import { useEffect, useMemo, useRef, useState } from 'react';
import { ThreeEvent, useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { CritterId, FioreMood, StoryLocation, StoryMood, StoryPageDef } from '../../types';
import { FioreAvatar } from './FioreAvatar';
import { CritterModel } from './Critters';

interface StoryStageProps {
  page: StoryPageDef;
  fioreMood: FioreMood;
  isNightMode: boolean;
  holdingUmbrella?: boolean;
  onTapScene: (pos?: [number, number, number], critterId?: CritterId) => void;
  onTapFiore: () => void;
}

function eventPos(
  e: ThreeEvent<MouseEvent>,
  fallback: [number, number, number]
): [number, number, number] {
  if (e.point) {
    return [e.point.x, Math.max(0.35, e.point.y), e.point.z];
  }
  return fallback;
}

function ChoreoGroup({
  pageKey,
  from = [-0.45, 0, 0.25],
  children,
}: {
  pageKey: string;
  from?: [number, number, number];
  children: React.ReactNode;
}) {
  const ref = useRef<THREE.Group>(null);
  const startRef = useRef<number | null>(null);

  useEffect(() => {
    startRef.current = null;
    if (ref.current) {
      ref.current.position.set(from[0], from[1], from[2]);
    }
  }, [pageKey, from]);

  useFrame((state) => {
    const g = ref.current;
    if (!g) return;
    if (startRef.current === null) startRef.current = state.clock.elapsedTime;
    const raw = Math.min(1, (state.clock.elapsedTime - startRef.current) / 0.85);
    const eased = 1 - Math.pow(1 - raw, 3);
    g.position.set(
      THREE.MathUtils.lerp(from[0], 0, eased),
      THREE.MathUtils.lerp(from[1], 0, eased),
      THREE.MathUtils.lerp(from[2], 0, eased)
    );
  });

  return <group ref={ref}>{children}</group>;
}

function StorySnowflakes() {
  const ref = useRef<THREE.Group>(null);
  const flakes = useMemo(
    () =>
      Array.from({ length: 24 }, (_, i) => ({
        x: ((i * 1.53) % 5.4) - 2.7,
        z: ((i * 1.37) % 3.0) - 1.3,
        speed: 0.42 + (i % 4) * 0.14,
        offset: (i * 0.19) % 1,
        size: 0.04 + (i % 3) * 0.015,
      })),
    []
  );

  useFrame((state) => {
    const g = ref.current;
    if (!g) return;
    const t = state.clock.elapsedTime;
    g.children.forEach((c, idx) => {
      const f = flakes[idx];
      if (!f) return;
      const cyc = (t * f.speed + f.offset) % 1;
      c.position.set(f.x + Math.sin(t * 1.4 + idx) * 0.18, 3.3 - cyc * 3.2, f.z);
    });
  });

  return (
    <group ref={ref}>
      {flakes.map((f, idx) => (
        <mesh key={idx}>
          <sphereGeometry args={[f.size, 8, 8]} />
          <meshBasicMaterial color="#FFFFFF" transparent opacity={0.88} />
        </mesh>
      ))}
    </group>
  );
}

function StoryFireflies({ onTap }: { onTap: (pos: [number, number, number]) => void }) {
  const ref = useRef<THREE.Group>(null);
  const flies = useMemo(
    () =>
      Array.from({ length: 16 }, (_, i) => ({
        x: ((i * 1.67) % 5.2) - 2.6,
        y: 0.45 + ((i * 0.71) % 1.6),
        z: ((i * 1.23) % 2.4) - 1.0,
        speed: 0.65 + (i % 4) * 0.2,
        phase: i * 0.7,
      })),
    []
  );

  useFrame((state) => {
    const g = ref.current;
    if (!g) return;
    const t = state.clock.elapsedTime;
    g.children.forEach((c, idx) => {
      const f = flies[idx];
      if (!f) return;
      c.position.set(
        f.x + Math.sin(t * f.speed + f.phase) * 0.3,
        f.y + Math.cos(t * f.speed * 1.2 + f.phase) * 0.2,
        f.z + Math.sin(t * f.speed * 0.8 + f.phase) * 0.22
      );
      c.scale.setScalar(0.7 + Math.sin(t * 3.5 + f.phase) * 0.35);
    });
  });

  return (
    <group
      ref={ref}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation();
        onTap(eventPos(e, [0.4, 1.2, 0.2]));
      }}
    >
      {flies.map((f, idx) => (
        <mesh key={idx} position={[f.x, f.y, f.z]}>
          <sphereGeometry args={[0.048, 8, 8]} />
          <meshBasicMaterial color="#FFF380" transparent opacity={0.9} />
        </mesh>
      ))}
    </group>
  );
}

function StoryShootingStar({ onTap }: { onTap: (pos: [number, number, number]) => void }) {
  const starRef = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (!starRef.current) return;
    const cycle = (state.clock.elapsedTime * 0.25) % 1;
    const active = cycle < 0.45;
    starRef.current.visible = active;
    if (active) {
      const p = cycle / 0.45;
      starRef.current.position.set(-2.5 + p * 5.0, 3.1 - p * 0.85, -2.2);
      starRef.current.rotation.z = p * 5;
    }
  });
  return (
    <mesh
      ref={starRef}
      position={[0, 2.8, -2.2]}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation();
        onTap(eventPos(e, [0, 2.6, -2.0]));
      }}
    >
      <octahedronGeometry args={[0.15, 0]} />
      <meshBasicMaterial color="#FFF3B0" />
    </mesh>
  );
}

function StoryZzz({ pos }: { pos: [number, number, number] }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime;
    ref.current.children.forEach((c, idx) => {
      const cyc = (t * 0.42 + idx * 0.3) % 1;
      c.position.set(idx * 0.18, cyc * 0.65, 0);
      c.scale.setScalar(0.58 + cyc * 0.48);
    });
  });
  return (
    <group ref={ref} position={pos}>
      {[0.068, 0.092, 0.115].map((r, i) => (
        <mesh key={i}>
          <sphereGeometry args={[r, 10, 10]} />
          <meshBasicMaterial color="#FFF6B3" transparent opacity={0.86} />
        </mesh>
      ))}
    </group>
  );
}

function StoryLocationSet({
  location,
  mood,
  onTap,
}: {
  location: StoryLocation;
  mood: StoryMood;
  onTap: (pos: [number, number, number]) => void;
}) {
  const waveRef = useRef<THREE.Mesh>(null);
  const cabinRef = useRef<THREE.Group>(null);
  const smokeRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (waveRef.current) {
      waveRef.current.position.z = 0.65 + Math.sin(t * 1.8) * 0.14;
    }
    if (cabinRef.current) {
      cabinRef.current.rotation.z = Math.sin(t * 1.6) * 0.015;
    }
    if (smokeRef.current) {
      smokeRef.current.children.forEach((c, idx) => {
        const cyc = (t * 0.55 + idx * 0.33) % 1;
        c.position.set(Math.sin(t + idx) * 0.08, 1.35 + cyc * 0.85, -1.65);
        c.scale.setScalar(0.55 + cyc * 0.75);
      });
    }
  });

  return (
    <group>
      {location === 'meadow' && (
        <group>
          <mesh receiveShadow position={[0, 0.015, 0.1]}>
            <cylinderGeometry args={[2.6, 2.6, 0.03, 40]} />
            <meshStandardMaterial color="#B7EFA0" roughness={0.85} />
          </mesh>
          {[
            [-2.05, 0.04, 0.95, '#FF85B3'],
            [-0.45, 0.04, 1.35, '#FFD93D'],
            [1.65, 0.04, 1.12, '#A0C4FF'],
            [2.0, 0.04, -0.3, '#FF9F43'],
          ].map(([fx, fy, fz, col], idx) => (
            <group key={idx} position={[fx as number, fy as number, fz as number]}>
              <mesh position={[0, 0.08, 0]} scale={[1, 0.45, 1]}>
                <sphereGeometry args={[0.14, 10, 10]} />
                <meshStandardMaterial color={col as string} roughness={0.55} />
              </mesh>
              <mesh position={[0, 0.12, 0]}>
                <sphereGeometry args={[0.055, 8, 8]} />
                <meshStandardMaterial color="#FFF3B0" />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {location === 'sky_clouds' && (
        <group>
          {/* Floating fluffy sky cloud islands */}
          {[
            [-1.35, 0.06, 0.28, 1.25],
            [0.65, 0.08, 0.28, 1.45],
            [-0.35, -0.04, -0.35, 1.15],
            [1.95, 0.4, -1.2, 0.95],
            [-2.1, 0.5, -1.25, 0.9],
          ].map(([cx, cy, cz, sc], idx) => (
            <group key={idx} position={[cx, cy, cz]} scale={sc}>
              <mesh scale={[1.4, 0.52, 1.1]}>
                <sphereGeometry args={[0.62, 16, 14]} />
                <meshStandardMaterial
                  color={mood === 'sunset' ? '#FFE4CC' : mood === 'twilight' ? '#DFD4FF' : '#FFFFFF'}
                  roughness={0.85}
                />
              </mesh>
              <mesh position={[-0.45, -0.04, 0.1]} scale={[1.0, 0.48, 0.95]}>
                <sphereGeometry args={[0.42, 12, 12]} />
                <meshStandardMaterial
                  color={mood === 'sunset' ? '#FFD8BE' : mood === 'twilight' ? '#D4C8FF' : '#F6FAFF'}
                  roughness={0.85}
                />
              </mesh>
              <mesh position={[0.45, -0.04, 0.1]} scale={[1.0, 0.48, 0.95]}>
                <sphereGeometry args={[0.42, 12, 12]} />
                <meshStandardMaterial
                  color={mood === 'sunset' ? '#FFD8BE' : mood === 'twilight' ? '#D4C8FF' : '#F6FAFF'}
                  roughness={0.85}
                />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {location === 'dino_valley' && (
        <group>
          <mesh receiveShadow position={[0, 0.015, 0.12]}>
            <cylinderGeometry args={[2.65, 2.65, 0.03, 40]} />
            <meshStandardMaterial color="#C8E696" roughness={0.86} />
          </mesh>
          {/* Mini puffing volcano */}
          <group position={[-2.05, 0, -1.65]}>
            <mesh position={[0, 0.62, 0]}>
              <coneGeometry args={[0.92, 1.25, 18]} />
              <meshStandardMaterial color="#9E7360" roughness={0.88} />
            </mesh>
            <mesh position={[0, 1.24, 0]}>
              <sphereGeometry args={[0.22, 12, 12]} />
              <meshStandardMaterial color="#FF924C" emissive="#FF6B4A" emissiveIntensity={0.6} />
            </mesh>
          </group>
          <group ref={smokeRef} position={[-2.05, 0, 0]}>
            {[0, 1, 2].map((i) => (
              <mesh key={i}>
                <sphereGeometry args={[0.16, 10, 10]} />
                <meshStandardMaterial color="#FFF3E0" transparent opacity={0.7} />
              </mesh>
            ))}
          </group>
          {/* Mossy prehistoric boulders */}
          {[
            [2.05, 0.2, -0.7, 0.35],
            [-0.45, 0.16, -1.1, 0.28],
          ].map(([rx, ry, rz, r], i) => (
            <mesh key={i} castShadow position={[rx, ry, rz]} scale={[1.25, 0.8, 1]}>
              <sphereGeometry args={[r, 12, 12]} />
              <meshStandardMaterial color="#8E9B8F" roughness={0.85} />
            </mesh>
          ))}
        </group>
      )}

      {location === 'crystal_cave' && (
        <group>
          <mesh receiveShadow position={[0, 0.015, 0.12]}>
            <cylinderGeometry args={[2.7, 2.7, 0.03, 40]} />
            <meshStandardMaterial color="#2D2859" roughness={0.78} />
          </mesh>
          <pointLight position={[0.4, 1.4, -0.4]} intensity={1.35} distance={6} color="#C79BFF" />
          {[
            [-2.0, 0.55, -1.1, '#B388FF', 0.26, 1.15, 0.18],
            [-1.55, 0.38, -0.8, '#80D8FF', 0.18, 0.8, -0.2],
            [2.1, 0.6, -1.0, '#FF80AB', 0.26, 1.2, -0.18],
            [1.65, 0.38, -0.65, '#B388FF', 0.17, 0.78, 0.22],
            [0.15, 0.45, -1.55, '#80D8FF', 0.22, 0.95, 0.08],
          ].map(([cx, cy, cz, col, rad, h, rot], idx) => (
            <mesh
              key={idx}
              position={[cx as number, cy as number, cz as number]}
              rotation={[0, 0, rot as number]}
              scale={[1, h as number, 1]}
              onClick={(e: ThreeEvent<MouseEvent>) => {
                e.stopPropagation();
                onTap(eventPos(e, [cx as number, cy as number, cz as number]));
              }}
            >
              <octahedronGeometry args={[rad as number, 0]} />
              <meshPhysicalMaterial
                color={col as string}
                emissive={col as string}
                emissiveIntensity={0.65}
                transparent
                opacity={0.86}
                roughness={0.12}
                clearcoat={1}
              />
            </mesh>
          ))}
        </group>
      )}

      {location === 'train_station' && (
        <group>
          <mesh receiveShadow position={[0, 0.015, 0.12]}>
            <cylinderGeometry args={[2.65, 2.65, 0.03, 40]} />
            <meshStandardMaterial color="#D8EEB6" roughness={0.85} />
          </mesh>
          {/* Parallel steel rails */}
          {[-0.22, 0.22].map((rz, i) => (
            <mesh key={i} position={[0.2, 0.045, 0.32 + rz]}>
              <boxGeometry args={[4.4, 0.035, 0.055]} />
              <meshStandardMaterial color="#8A99AD" metalness={0.5} roughness={0.4} />
            </mesh>
          ))}
          {/* Wooden sleepers */}
          {Array.from({ length: 11 }, (_, i) => (
            <mesh key={i} position={[-1.8 + i * 0.4, 0.032, 0.32]}>
              <boxGeometry args={[0.14, 0.025, 0.62]} />
              <meshStandardMaterial color="#8D5E3C" roughness={0.8} />
            </mesh>
          ))}
        </group>
      )}

      {location === 'jungle_stop' && (
        <group>
          <mesh receiveShadow position={[0, 0.015, 0.12]}>
            <cylinderGeometry args={[2.65, 2.65, 0.03, 40]} />
            <meshStandardMaterial color="#9BE38C" roughness={0.85} />
          </mesh>
          {/* Tropical jungle bushes & golden banana props */}
          {[
            [-2.1, 0, -0.8],
            [2.05, 0, -0.85],
          ].map(([jx, jy, jz], i) => (
            <group key={i} position={[jx, jy, jz]}>
              <mesh position={[0, 0.55, 0]}>
                <cylinderGeometry args={[0.11, 0.15, 1.1, 10]} />
                <meshStandardMaterial color="#8B5E3C" />
              </mesh>
              <mesh position={[0, 1.15, 0]} scale={[1.4, 0.55, 1.4]}>
                <sphereGeometry args={[0.45, 12, 12]} />
                <meshStandardMaterial color="#4BB85B" roughness={0.7} />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {location === 'beach_shore' && (
        <group>
          {/* Golden sand */}
          <mesh receiveShadow position={[-0.2, 0.015, 0.12]}>
            <cylinderGeometry args={[2.65, 2.65, 0.03, 40]} />
            <meshStandardMaterial color="#FFE29E" roughness={0.82} />
          </mesh>
          {/* Turquoise ocean strip in front */}
          <mesh ref={waveRef} position={[0.45, 0.035, 0.65]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[1.55, 28]} />
            <meshPhysicalMaterial color="#5AD2F4" roughness={0.14} clearcoat={0.9} />
          </mesh>
        </group>
      )}

      {location === 'snow_island' && (
        <group>
          <mesh receiveShadow position={[0, 0.015, 0.12]}>
            <cylinderGeometry args={[2.7, 2.7, 0.03, 40]} />
            <meshStandardMaterial color="#ECF7FF" roughness={0.62} />
          </mesh>
          {/* Cozy snow mounds */}
          <mesh position={[-1.95, 0.18, -0.95]} scale={[1.5, 0.7, 1.1]}>
            <sphereGeometry args={[0.6, 16, 12]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.65} />
          </mesh>
          <StorySnowflakes />
        </group>
      )}

      {location === 'train_sleeper' && (
        <group ref={cabinRef}>
          {/* Cozy sleeper car warm wooden floor */}
          <mesh receiveShadow position={[0, 0.015, 0.18]}>
            <cylinderGeometry args={[2.6, 2.6, 0.03, 40]} />
            <meshStandardMaterial color="#4B4075" roughness={0.82} />
          </mesh>
          {/* Starry train cabin window backdrop */}
          <group position={[0.15, 1.48, -1.35]}>
            <RoundedBox args={[2.6, 1.35, 0.12]} radius={0.08}>
              <meshStandardMaterial color="#6C5B9E" roughness={0.7} />
            </RoundedBox>
            <RoundedBox args={[2.28, 1.04, 0.14]} radius={0.06}>
              <meshBasicMaterial color="#181F4A" />
            </RoundedBox>
            {[
              [-0.75, 0.25],
              [-0.2, -0.15],
              [0.35, 0.28],
              [0.82, -0.05],
            ].map(([sx, sy], i) => (
              <mesh key={i} position={[sx, sy, 0.08]}>
                <sphereGeometry args={[0.045, 8, 8]} />
                <meshBasicMaterial color="#FFF6B3" />
              </mesh>
            ))}
          </group>
          <pointLight position={[0.3, 2.0, 0.3]} intensity={1.15} distance={5} color="#FFE5A3" />
        </group>
      )}

      {location === 'lantern_village' && (
        <group>
          <mesh receiveShadow position={[0, 0.015, 0.12]}>
            <cylinderGeometry args={[2.65, 2.65, 0.03, 40]} />
            <meshStandardMaterial color="#585485" roughness={0.86} />
          </mesh>
          {/* Mini village lantern posts */}
          {[-2.1, 2.05].map((lx, i) => (
            <group key={i} position={[lx, 0, -0.95]}>
              <mesh position={[0, 0.52, 0]}>
                <cylinderGeometry args={[0.05, 0.06, 1.04, 8]} />
                <meshStandardMaterial color="#4A3E52" />
              </mesh>
              <mesh position={[0, 1.12, 0]}>
                <sphereGeometry args={[0.16, 12, 12]} />
                <meshStandardMaterial
                  color="#FFE066"
                  emissive="#FFB74D"
                  emissiveIntensity={1.1}
                />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {location === 'lily_pond' && (
        <group>
          <mesh receiveShadow position={[0.2, 0.015, 0.15]}>
            <cylinderGeometry args={[2.7, 2.7, 0.03, 40]} />
            <meshPhysicalMaterial color="#3A5F9E" roughness={0.14} clearcoat={0.9} />
          </mesh>
          {/* Oversized lily pads & pink lotus */}
          {[
            [0.65, 0.04, 0.25, 0.72],
            [1.6, 0.04, 0.45, 0.48],
            [-1.35, 0.04, 0.35, 0.55],
          ].map(([lx, ly, lz, r], idx) => (
            <group key={idx} position={[lx, ly, lz]}>
              <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <circleGeometry args={[r, 20]} />
                <meshStandardMaterial color="#58BA63" roughness={0.6} />
              </mesh>
              {idx === 1 && (
                <mesh position={[0.1, 0.08, 0]}>
                  <sphereGeometry args={[0.11, 10, 10]} />
                  <meshStandardMaterial color="#FF9EBB" />
                </mesh>
              )}
            </group>
          ))}
          <StoryFireflies onTap={onTap} />
          <StoryShootingStar onTap={onTap} />
        </group>
      )}

      {location === 'cozy_bedroom' && (
        <group>
          <mesh receiveShadow position={[0, 0.015, 0.2]}>
            <cylinderGeometry args={[2.65, 2.65, 0.03, 40]} />
            <meshStandardMaterial color="#423D78" roughness={0.85} />
          </mesh>
          <group
            position={[2.05, 0.04, -0.35]}
            onClick={(e: ThreeEvent<MouseEvent>) => {
              e.stopPropagation();
              onTap(eventPos(e, [2.05, 0.5, -0.35]));
            }}
          >
            <mesh position={[0, 0.06, 0]}>
              <cylinderGeometry args={[0.18, 0.22, 0.08, 16]} />
              <meshStandardMaterial color="#9E92E8" roughness={0.5} />
            </mesh>
            <mesh position={[0, 0.26, 0]}>
              <cylinderGeometry args={[0.04, 0.04, 0.34, 10]} />
              <meshStandardMaterial color="#FFE3EC" />
            </mesh>
            <mesh position={[0, 0.48, 0]}>
              <sphereGeometry args={[0.2, 16, 14]} />
              <meshStandardMaterial
                color="#FFF3A3"
                emissive="#FFE066"
                emissiveIntensity={1.2}
                roughness={0.25}
              />
            </mesh>
            <pointLight position={[0, 0.55, 0.15]} intensity={1.35} distance={4.5} color="#FFE89C" />
          </group>
          <StoryShootingStar onTap={onTap} />
        </group>
      )}
    </group>
  );
}

/* ==================== BOOK 1: KUCING & LONCENG BINTANG ==================== */

function StoryStarBell({
  variant = 'wind',
  position = [0.55, 1.1, 0.2],
  scale = 1,
  onTap,
}: {
  variant?: 'wind' | 'beacon' | 'rest';
  position?: [number, number, number];
  scale?: number;
  onTap: (pos: [number, number, number]) => void;
}) {
  const bellRef = useRef<THREE.Group>(null);
  const auraRef = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (bellRef.current) {
      if (variant === 'wind') {
        const cyc = (t * 0.34) % 1;
        bellRef.current.position.set(
          0.55 + Math.sin(t * 2.3) * 0.48,
          0.52 + cyc * 1.85,
          0.2 + Math.cos(t * 1.8) * 0.22
        );
        bellRef.current.rotation.z = Math.sin(t * 3.4) * 0.32;
        bellRef.current.rotation.y = t * 1.4;
      } else if (variant === 'beacon') {
        bellRef.current.position.set(
          position[0] + Math.sin(t * 1.6) * 0.08,
          position[1] + Math.sin(t * 2.4) * 0.12,
          position[2]
        );
        bellRef.current.rotation.z = Math.sin(t * 2.8) * 0.18;
        bellRef.current.rotation.y = t * 0.9;
      } else {
        bellRef.current.position.set(
          position[0],
          position[1] + Math.sin(t * 1.8) * 0.05,
          position[2]
        );
        bellRef.current.rotation.z = Math.sin(t * 1.9) * 0.1;
        bellRef.current.rotation.y = Math.sin(t * 0.8) * 0.35;
      }
    }
    if (auraRef.current) {
      const pulse = 1 + Math.sin(t * 3.6) * 0.16;
      auraRef.current.scale.setScalar(pulse);
    }
  });
  return (
    <group
      ref={bellRef}
      position={position}
      scale={scale}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation();
        onTap(eventPos(e, position));
      }}
    >
      {/* Top golden star loop */}
      <mesh position={[0, 0.22, 0]}>
        <torusGeometry args={[0.07, 0.022, 8, 16]} />
        <meshStandardMaterial color="#FFF3A3" emissive="#FFD54F" emissiveIntensity={0.85} metalness={0.35} roughness={0.25} />
      </mesh>
      {/* Bell body */}
      <mesh position={[0, 0.05, 0]}>
        <sphereGeometry args={[0.17, 16, 14]} />
        <meshStandardMaterial color="#FFD54F" emissive="#FFB300" emissiveIntensity={0.65} metalness={0.3} roughness={0.22} />
      </mesh>
      {/* Flared bell brim */}
      <mesh position={[0, -0.06, 0]}>
        <cylinderGeometry args={[0.14, 0.22, 0.12, 16]} />
        <meshStandardMaterial color="#FFE066" emissive="#FFA726" emissiveIntensity={0.55} metalness={0.3} roughness={0.25} />
      </mesh>
      {/* Clapper bead */}
      <mesh position={[0, -0.14, 0]}>
        <sphereGeometry args={[0.055, 10, 10]} />
        <meshStandardMaterial color="#FFF6CC" emissive="#FFE066" emissiveIntensity={0.9} />
      </mesh>
      {/* Starry glow halo */}
      <mesh ref={auraRef}>
        <sphereGeometry args={[0.31, 14, 12]} />
        <meshBasicMaterial color="#FFE885" transparent opacity={0.24} depthWrite={false} />
      </mesh>
    </group>
  );
}

function StoryPeekabooBush({ onTap }: { onTap: (pos: [number, number, number]) => void }) {
  const kittyRef = useRef<THREE.Group>(null);
  const [manualPeekUntil, setManualPeekUntil] = useState(0);

  useFrame((state, delta) => {
    if (!kittyRef.current) return;
    const t = state.clock.elapsedTime;
    const forced = performance.now() < manualPeekUntil;
    const cycle = (t * 0.3) % 1;
    const popping = forced || cycle > 0.42;
    const alpha = 1 - Math.exp(-8 * Math.min(delta, 0.05));
    kittyRef.current.position.z = THREE.MathUtils.lerp(
      kittyRef.current.position.z,
      popping ? 0.42 : -0.38,
      alpha
    );
    kittyRef.current.position.y = THREE.MathUtils.lerp(
      kittyRef.current.position.y,
      popping ? 0.08 : -0.08,
      alpha
    );
  });

  const handlePeekTap = (pos: [number, number, number]) => {
    setManualPeekUntil(performance.now() + 2400);
    onTap(pos);
  };

  return (
    <group position={[0.75, 0, 0.25]}>
      <group
        position={[0, 0.35, -0.05]}
        onClick={(e: ThreeEvent<MouseEvent>) => {
          e.stopPropagation();
          handlePeekTap(eventPos(e, [0.75, 0.65, 0.2]));
        }}
      >
        {[
          [-0.4, 0, 0, 0.42],
          [0.42, 0, 0, 0.4],
          [0, 0.22, -0.05, 0.48],
        ].map(([bx, by, bz, r], i) => (
          <mesh key={i} castShadow position={[bx, by, bz]}>
            <sphereGeometry args={[r, 16, 14]} />
            <meshStandardMaterial color="#58C46D" roughness={0.7} />
          </mesh>
        ))}
      </group>
      <group ref={kittyRef} position={[0, 0, -0.35]}>
        <CritterModel
          critterId="cat"
          scale={0.98}
          rotationY={-0.18}
          action="react"
          happy
          onTap={() => handlePeekTap([0.75, 0.9, 0.55])}
        />
      </group>
    </group>
  );
}

function StoryHotAirBalloon({
  calm = false,
  onTap,
}: {
  calm?: boolean;
  onTap: (pos: [number, number, number], c?: CritterId) => void;
}) {
  const ref = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime;
    ref.current.position.y = (calm ? 0.52 : 0.42) + Math.sin(t * (calm ? 1.1 : 1.7)) * 0.16;
    ref.current.position.x = 0.65 + Math.sin(t * 0.55) * 0.35;
    ref.current.rotation.z = Math.sin(t * 0.8) * 0.05;
  });
  return (
    <group
      ref={ref}
      position={[0.65, 0.45, 0.28]}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation();
        onTap(eventPos(e, [0.65, 1.3, 0.28]), 'cat');
      }}
    >
      {/* Wicker basket */}
      <RoundedBox args={[0.72, 0.38, 0.72]} radius={0.06} position={[0, 0.18, 0]}>
        <meshStandardMaterial color="#D49B63" roughness={0.75} />
      </RoundedBox>
      {/* Ropes */}
      {[-0.26, 0.26].map((rx, i) => (
        <mesh key={i} position={[rx, 0.62, 0]}>
          <cylinderGeometry args={[0.015, 0.015, 0.62, 6]} />
          <meshStandardMaterial color="#FFF3E0" />
        </mesh>
      ))}
      {/* Striped colorful balloon envelope */}
      <mesh position={[0, 1.38, 0]} scale={[1, 1.16, 1]}>
        <sphereGeometry args={[0.58, 22, 18]} />
        <meshPhysicalMaterial color="#FF7EB6" roughness={0.28} clearcoat={0.5} />
      </mesh>
      <mesh position={[0, 1.38, 0]} rotation={[0, Math.PI / 2, 0]} scale={[1.01, 1.15, 0.55]}>
        <sphereGeometry args={[0.58, 18, 14]} />
        <meshPhysicalMaterial color="#FFE066" roughness={0.28} clearcoat={0.5} />
      </mesh>
      <CritterModel
        critterId="cat"
        position={[0, 0.22, 0.04]}
        scale={0.62}
        action={calm ? 'pet' : 'react'}
        happy
        onTap={() => onTap([0.65, 0.9, 0.28], 'cat')}
      />
    </group>
  );
}

function StoryCloudTrampoline({
  onTap,
}: {
  onTap: (pos: [number, number, number], c?: CritterId) => void;
}) {
  const kittyRef = useRef<THREE.Group>(null);
  const cloudRef = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const bounce = Math.abs(Math.sin(t * 3.8));
    if (kittyRef.current) {
      kittyRef.current.position.y = 0.22 + bounce * 0.72;
      kittyRef.current.rotation.z = Math.sin(t * 3.8) * 0.14;
    }
    if (cloudRef.current) {
      const squish = bounce < 0.22 ? 0.12 : 0;
      cloudRef.current.scale.set(1.45 + squish, 0.5 - squish * 0.6, 1.15 + squish);
    }
  });
  return (
    <group position={[0.72, 0, 0.28]}>
      <mesh ref={cloudRef} position={[0, 0.16, 0]} scale={[1.45, 0.5, 1.15]}>
        <sphereGeometry args={[0.62, 16, 14]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.8} />
      </mesh>
      <group ref={kittyRef} position={[0, 0.22, 0]}>
        <CritterModel
          critterId="cat"
          scale={0.94}
          rotationY={-0.2}
          action="dance"
          happy
          onTap={() => onTap([0.72, 1.1, 0.28], 'cat')}
        />
      </group>
    </group>
  );
}

function StoryCloudBed({
  yawning = false,
  onTap,
}: {
  yawning?: boolean;
  onTap: (pos: [number, number, number], c?: CritterId) => void;
}) {
  const bedRef = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!bedRef.current) return;
    bedRef.current.position.y = 0.14 + Math.sin(state.clock.elapsedTime * 1.4) * 0.05;
  });
  return (
    <group ref={bedRef} position={[0.72, 0.14, 0.25]}>
      <mesh position={[0, 0.12, 0]} scale={[1.6, 0.45, 1.15]}>
        <sphereGeometry args={[0.65, 18, 14]} />
        <meshStandardMaterial color="#F2EEFF" roughness={0.85} />
      </mesh>
      <RoundedBox args={[0.58, 0.14, 0.36]} radius={0.06} position={[0, 0.26, -0.22]}>
        <meshStandardMaterial color="#FF9EBB" roughness={0.78} />
      </RoundedBox>
      <StoryStarBell
        variant="rest"
        position={[0.52, 0.42, 0.22]}
        scale={0.66}
        onTap={(p) => onTap(p)}
      />
      <CritterModel
        critterId="cat"
        position={[0, 0.22, 0.05]}
        scale={0.98}
        rotationY={-0.18}
        action={yawning ? 'idle' : 'sleepy'}
        idleTrick={yawning ? 'yawn' : 'none'}
        onTap={() => onTap([0.72, 0.9, 0.25], 'cat')}
      />
      {!yawning && <StoryZzz pos={[0, 1.25, 0.2]} />}
    </group>
  );
}

/* ==================== BOOK 2: T-REX & GUA KRISTAL ==================== */

function StorySneezeBubbles() {
  const ref = useRef<THREE.Group>(null);
  const colors = ['#FF85B3', '#7FE7FF', '#FFE066', '#8AC926', '#B388FF', '#FF9F43'];
  useFrame((state) => {
    const g = ref.current;
    if (!g) return;
    const t = state.clock.elapsedTime;
    g.children.forEach((c, idx) => {
      const cyc = (t * 0.72 + idx * 0.14) % 1;
      const spread = (idx - 2.5) * 0.22;
      c.position.set(0.45 + spread * cyc * 1.5, 0.95 + cyc * 0.95, 0.65 + cyc * 0.45);
      c.scale.setScalar(0.4 + Math.sin(cyc * Math.PI) * 0.85);
    });
  });
  return (
    <group ref={ref}>
      {colors.map((col, idx) => (
        <mesh key={idx}>
          <sphereGeometry args={[0.1, 12, 12]} />
          <meshPhysicalMaterial color={col} transparent opacity={0.8} roughness={0.1} clearcoat={1} />
        </mesh>
      ))}
    </group>
  );
}

function StoryAnimatedEgg({
  hatched,
  onTap,
}: {
  hatched: boolean;
  onTap: (pos: [number, number, number], c?: CritterId) => void;
}) {
  const ref = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime;
    ref.current.rotation.z = hatched ? Math.sin(t * 9) * 0.1 : Math.sin(t * 3.4) * 0.14;
  });
  return (
    <group ref={ref} position={[0.72, 0, 0.28]}>
      <mesh
        position={[0, 0.45, 0]}
        onClick={(e: ThreeEvent<MouseEvent>) => {
          e.stopPropagation();
          onTap(eventPos(e, [0.72, 0.65, 0.28]), hatched ? 'trex' : undefined);
        }}
      >
        <sphereGeometry args={[0.75, 10, 10]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      <mesh castShadow position={[0, 0.42, 0]} scale={[0.98, 1.25, 0.98]}>
        <sphereGeometry args={[0.38, 18, 16]} />
        <meshPhysicalMaterial color="#FFF6DE" roughness={0.38} clearcoat={0.4} />
      </mesh>
      {[
        [0.16, 0.5, 0.27],
        [-0.2, 0.36, 0.24],
        [0.04, 0.68, 0.2],
      ].map(([sx, sy, sz], i) => (
        <mesh key={i} position={[sx, sy, sz]}>
          <sphereGeometry args={[0.07, 10, 10]} />
          <meshStandardMaterial color="#76D484" />
        </mesh>
      ))}
      {hatched && (
        <>
          <group position={[0, 0.88, 0]}>
            <CritterModel
              critterId="trex"
              scale={0.56}
              action="react"
              happy
              onTap={() => onTap([0.72, 1.15, 0.28], 'trex')}
            />
          </group>
          <StorySneezeBubbles />
        </>
      )}
    </group>
  );
}

function StoryBrachioLeaves({ onTap }: { onTap: (pos: [number, number, number], c?: CritterId) => void }) {
  const leafRef = useRef<THREE.Group>(null);
  useFrame((state) => {
    const g = leafRef.current;
    if (!g) return;
    const t = state.clock.elapsedTime;
    g.children.forEach((c, idx) => {
      const cyc = (t * 0.45 + idx * 0.33) % 1;
      c.position.set(1.1 - cyc * 0.6 + Math.sin(t * 3 + idx) * 0.14, 1.65 - cyc * 1.1, 0.32);
      c.rotation.z = t * 2 + idx;
    });
  });
  return (
    <group>
      <CritterModel
        critterId="trex"
        position={[0.25, 0, 0.28]}
        rotationY={0.22}
        scale={0.78}
        action="eat"
        happy
        onTap={() => onTap([0.25, 0.75, 0.28], 'trex')}
      />
      <CritterModel
        critterId="brachiosaurus"
        position={[1.45, 0, 0.18]}
        rotationY={-0.38}
        scale={0.86}
        action="pet"
        happy
        onTap={() => onTap([1.45, 1.25, 0.18], 'brachiosaurus')}
      />
      <group ref={leafRef}>
        {[0, 1, 2].map((i) => (
          <mesh key={i} scale={[1.4, 0.45, 0.8]}>
            <sphereGeometry args={[0.09, 8, 8]} />
            <meshStandardMaterial color="#67C975" />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function StoryPteroGlide({ onTap }: { onTap: (pos: [number, number, number], c?: CritterId) => void }) {
  const pteroRef = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!pteroRef.current) return;
    const t = state.clock.elapsedTime;
    pteroRef.current.position.set(
      0.55 + Math.sin(t * 1.15) * 1.15,
      1.68 + Math.sin(t * 2.2) * 0.18,
      0.15 + Math.cos(t * 1.15) * 0.45
    );
    pteroRef.current.rotation.y = Math.cos(t * 1.15) * 0.7;
  });
  return (
    <group>
      <CritterModel
        critterId="trex"
        position={[0.7, 0, 0.28]}
        rotationY={-0.2}
        scale={0.92}
        action="react"
        happy
        onTap={() => onTap([0.7, 0.9, 0.28], 'trex')}
      />
      <group ref={pteroRef} position={[0.55, 1.68, 0.15]}>
        <CritterModel
          critterId="pterodactyl"
          scale={0.72}
          action="dance"
          happy
          onTap={() => onTap([0.55, 1.7, 0.15], 'pterodactyl')}
        />
      </group>
    </group>
  );
}

function StoryLeafyNest({
  sleeping = false,
  onTap,
}: {
  sleeping?: boolean;
  onTap: (pos: [number, number, number], c?: CritterId) => void;
}) {
  return (
    <group position={[0.72, 0, 0.25]}>
      {/* Warm mossy dino nest */}
      <mesh position={[0, 0.14, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.76, 0.16, 12, 28]} />
        <meshStandardMaterial color="#67B868" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.08, 0]}>
        <cylinderGeometry args={[0.72, 0.72, 0.08, 24]} />
        <meshStandardMaterial color="#A5E28B" roughness={0.85} />
      </mesh>
      {sleeping ? (
        <>
          <CritterModel
            critterId="trex"
            position={[-0.32, 0.08, 0.04]}
            scale={0.82}
            rotationY={-0.12}
            action="sleepy"
            onTap={() => onTap([0.4, 0.85, 0.28], 'trex')}
          />
          <CritterModel
            critterId="triceratops"
            position={[0.45, 0.08, 0.08]}
            scale={0.74}
            rotationY={-0.28}
            action="sleepy"
            onTap={() => onTap([1.15, 0.8, 0.3], 'triceratops')}
          />
          <StoryZzz pos={[0, 1.2, 0.2]} />
        </>
      ) : (
        <CritterModel
          critterId="trex"
          position={[0, 0.08, 0.04]}
          scale={0.96}
          rotationY={-0.2}
          action="sleepy"
          onTap={() => onTap([0.72, 0.9, 0.28], 'trex')}
        />
      )}
    </group>
  );
}

/* ==================== BOOK 3: KERETA PULAU SALJU ==================== */

function StoryChooChooTrain({
  twilight = false,
  passenger = 'cat',
  onTap,
}: {
  twilight?: boolean;
  passenger?: CritterId;
  onTap: (pos: [number, number, number], c?: CritterId) => void;
}) {
  const trainRef = useRef<THREE.Group>(null);
  const steamRef = useRef<THREE.Group>(null);
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (trainRef.current) {
      trainRef.current.position.x = 0.65 + Math.sin(t * 0.85) * 0.55;
      trainRef.current.position.y = Math.abs(Math.sin(t * 8)) * 0.03;
    }
    if (steamRef.current) {
      steamRef.current.children.forEach((c, idx) => {
        const cyc = (t * 0.9 + idx * 0.33) % 1;
        c.position.set(-0.48 - cyc * 0.45, 0.92 + cyc * 0.65, 0);
        c.scale.setScalar(0.5 + cyc * 0.9);
      });
    }
  });
  return (
    <group ref={trainRef} position={[0.65, 0, 0.28]} rotation={[0, -0.18, 0]}>
      {/* Locomotive boiler & cab */}
      <RoundedBox castShadow args={[1.38, 0.44, 0.72]} radius={0.1} position={[0, 0.34, 0]}>
        <meshPhysicalMaterial color="#4ECDC4" roughness={0.22} clearcoat={0.8} />
      </RoundedBox>
      <RoundedBox castShadow args={[0.62, 0.42, 0.68]} radius={0.08} position={[0.35, 0.66, 0]}>
        <meshPhysicalMaterial color="#FF6B6B" roughness={0.25} clearcoat={0.75} />
      </RoundedBox>
      {/* Chimney */}
      <mesh position={[-0.45, 0.72, 0]}>
        <cylinderGeometry args={[0.1, 0.08, 0.34, 12]} />
        <meshStandardMaterial color="#FF9F43" />
      </mesh>
      {/* Warm headlight */}
      <mesh position={[-0.7, 0.42, 0]}>
        <sphereGeometry args={[0.09, 10, 10]} />
        <meshStandardMaterial
          color="#FFF3A3"
          emissive="#FFE066"
          emissiveIntensity={twilight ? 1.6 : 0.4}
        />
      </mesh>
      {/* Wheels */}
      {[-0.45, 0, 0.45].map((wx, i) =>
        [-0.36, 0.36].map((wz, j) => (
          <mesh key={`${i}-${j}`} position={[wx, 0.14, wz]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.14, 0.14, 0.08, 14]} />
            <meshStandardMaterial color="#2D2A3A" />
          </mesh>
        ))
      )}
      {/* Chugging steam puffs */}
      <group ref={steamRef}>
        {[0, 1, 2].map((i) => (
          <mesh key={i}>
            <sphereGeometry args={[0.11, 10, 10]} />
            <meshStandardMaterial color="#FFFFFF" transparent opacity={0.78} />
          </mesh>
        ))}
      </group>
      <CritterModel
        critterId={passenger}
        position={[0.35, 0.85, 0.04]}
        rotationY={-0.3}
        scale={0.54}
        action="react"
        happy
        onTap={() => onTap([0.95, 1.05, 0.3], passenger)}
      />
    </group>
  );
}

function StoryElephantFountain({
  onTap,
}: {
  onTap: (pos: [number, number, number], c?: CritterId) => void;
}) {
  const sprayRef = useRef<THREE.Group>(null);
  useFrame((state) => {
    const g = sprayRef.current;
    if (!g) return;
    const t = state.clock.elapsedTime;
    g.children.forEach((c, idx) => {
      const cyc = (t * 0.95 + idx * 0.12) % 1;
      const side = (idx % 2 === 0 ? 1 : -1) * (0.25 + (idx % 3) * 0.14);
      c.position.set(0.7 + side * cyc, 1.05 + Math.sin(cyc * Math.PI) * 0.95, 0.65);
      c.scale.setScalar(0.6 + Math.sin(cyc * Math.PI) * 0.6);
    });
  });
  return (
    <group>
      <CritterModel
        critterId="elephant"
        position={[0.75, 0, 0.28]}
        rotationY={-0.25}
        scale={0.94}
        action="react"
        happy
        onTap={() => onTap([0.75, 0.95, 0.28], 'elephant')}
      />
      <group ref={sprayRef}>
        {Array.from({ length: 10 }, (_, idx) => (
          <mesh key={idx}>
            <sphereGeometry args={[0.07, 8, 8]} />
            <meshPhysicalMaterial color="#8FE3FF" transparent opacity={0.85} roughness={0.1} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function StoryPenguinSlide({
  onTap,
}: {
  onTap: (pos: [number, number, number], c?: CritterId) => void;
}) {
  const pengRef = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!pengRef.current) return;
    const cyc = (state.clock.elapsedTime * 0.48) % 1;
    if (cyc < 0.65) {
      const p = cyc / 0.65;
      pengRef.current.position.set(0.2 + p * 1.15, 0.95 - p * 0.85, 0.35);
      pengRef.current.rotation.z = -0.35;
    } else {
      const p = (cyc - 0.65) / 0.35;
      pengRef.current.position.set(1.35 - p * 1.15, 0.1 + Math.sin(p * Math.PI) * 0.95, 0.35);
      pengRef.current.rotation.z = 0;
    }
  });
  return (
    <group>
      {/* Icy blue-white slide ramp */}
      <RoundedBox
        args={[1.55, 0.24, 0.82]}
        radius={0.1}
        position={[0.72, 0.45, 0.26]}
        rotation={[0, 0, -0.58]}
      >
        <meshPhysicalMaterial color="#BEEFFF" roughness={0.15} clearcoat={0.95} />
      </RoundedBox>
      <group ref={pengRef} position={[0.2, 0.95, 0.35]}>
        <CritterModel
          critterId="penguin"
          scale={0.78}
          rotationY={0.25}
          action="react"
          happy
          onTap={() => onTap([0.75, 0.65, 0.35], 'penguin')}
        />
      </group>
    </group>
  );
}

function StorySnowman({ onTap }: { onTap: (pos: [number, number, number]) => void }) {
  return (
    <group
      position={[0.75, 0, 0.22]}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation();
        onTap(eventPos(e, [0.75, 0.95, 0.22]));
      }}
    >
      <mesh position={[0, 0.32, 0]}>
        <sphereGeometry args={[0.36, 16, 14]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.78, 0]}>
        <sphereGeometry args={[0.26, 16, 14]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.6} />
      </mesh>
      <mesh position={[0, 1.14, 0]}>
        <sphereGeometry args={[0.2, 16, 14]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.6} />
      </mesh>
      {/* Carrot nose & red winter hat */}
      <mesh position={[0, 1.13, 0.24]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.04, 0.14, 8]} />
        <meshStandardMaterial color="#FF8533" />
      </mesh>
      <mesh position={[0, 1.38, 0]}>
        <coneGeometry args={[0.17, 0.28, 12]} />
        <meshStandardMaterial color="#FF5E78" />
      </mesh>
      <mesh position={[0, 1.54, 0]}>
        <sphereGeometry args={[0.06, 8, 8]} />
        <meshStandardMaterial color="#FFE066" />
      </mesh>
    </group>
  );
}

function StoryTrainSleeperBunk({
  yawning = false,
  onTap,
}: {
  yawning?: boolean;
  onTap: (pos: [number, number, number], c?: CritterId) => void;
}) {
  return (
    <group position={[0.72, 0, 0.25]}>
      {/* Cozy sleeper berth */}
      <RoundedBox args={[1.65, 0.16, 0.98]} radius={0.06} position={[0, 0.08, 0]}>
        <meshStandardMaterial color="#FFE3EC" roughness={0.82} />
      </RoundedBox>
      <RoundedBox args={[1.45, 0.08, 0.68]} radius={0.04} position={[0, 0.18, 0.1]}>
        <meshStandardMaterial color="#9B8AE8" roughness={0.8} />
      </RoundedBox>
      {yawning ? (
        <>
          {/* Warm milk cup */}
          <mesh position={[-0.65, 0.26, 0.3]}>
            <cylinderGeometry args={[0.09, 0.08, 0.16, 12]} />
            <meshPhysicalMaterial color="#FFFFFF" roughness={0.2} clearcoat={0.8} />
          </mesh>
          <CritterModel
            critterId="cat"
            position={[0.1, 0.14, 0.02]}
            scale={0.96}
            rotationY={-0.18}
            action="idle"
            idleTrick="yawn"
            onTap={() => onTap([0.82, 0.9, 0.28], 'cat')}
          />
        </>
      ) : (
        <>
          <CritterModel
            critterId="cat"
            position={[-0.36, 0.14, 0.02]}
            scale={0.84}
            rotationY={-0.12}
            action="sleepy"
            onTap={() => onTap([0.36, 0.85, 0.28], 'cat')}
          />
          <CritterModel
            critterId="penguin"
            position={[0.44, 0.14, 0.04]}
            scale={0.8}
            rotationY={-0.25}
            action="sleepy"
            onTap={() => onTap([1.15, 0.85, 0.28], 'penguin')}
          />
          <StoryZzz pos={[0, 1.22, 0.2]} />
        </>
      )}
    </group>
  );
}

/* ==================== BOOK 4: BULAN YANG MALU ==================== */

function StoryShyMoon({
  smiling = false,
  onTap,
}: {
  smiling?: boolean;
  onTap: (pos: [number, number, number]) => void;
}) {
  const moonRef = useRef<THREE.Group>(null);
  const cloudRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (moonRef.current) {
      const targetX = smiling ? 0.55 : 0.75;
      const targetY = smiling ? 2.15 + Math.sin(t * 1.4) * 0.06 : 1.95 + Math.sin(t * 2) * 0.08;
      moonRef.current.position.x = THREE.MathUtils.lerp(moonRef.current.position.x, targetX, 0.08);
      moonRef.current.position.y = THREE.MathUtils.lerp(moonRef.current.position.y, targetY, 0.08);
    }
    if (cloudRef.current) {
      const targetCx = smiling ? 1.85 : 0.55 + Math.sin(t * 1.5) * 0.18;
      cloudRef.current.position.x = THREE.MathUtils.lerp(cloudRef.current.position.x, targetCx, 0.06);
    }
  });

  return (
    <group>
      <group
        ref={moonRef}
        position={[0.65, 2.05, -0.55]}
        onClick={(e: ThreeEvent<MouseEvent>) => {
          e.stopPropagation();
          onTap(eventPos(e, [0.65, 2.05, -0.55]));
        }}
      >
        <mesh>
          <sphereGeometry args={[smiling ? 0.56 : 0.42, 20, 18]} />
          <meshStandardMaterial
            color="#FFE66D"
            emissive="#FFD13B"
            emissiveIntensity={smiling ? 0.95 : 0.5}
          />
        </mesh>
        {smiling && <pointLight position={[0, 0, 0.4]} intensity={1.3} distance={5.5} color="#FFF0A8" />}
      </group>
      <group ref={cloudRef} position={[0.55, 1.95, -0.15]}>
        <mesh scale={[1.4, 0.65, 0.8]}>
          <sphereGeometry args={[0.38, 14, 12]} />
          <meshStandardMaterial color="#EFEAF8" roughness={0.8} />
        </mesh>
        <mesh position={[0.32, -0.05, 0]} scale={[1, 0.6, 0.8]}>
          <sphereGeometry args={[0.28, 12, 12]} />
          <meshStandardMaterial color="#EFEAF8" roughness={0.8} />
        </mesh>
      </group>
    </group>
  );
}

function StoryFloatingLanterns({ onTap }: { onTap: (pos: [number, number, number]) => void }) {
  const ref = useRef<THREE.Group>(null);
  const lanterns = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => ({
        x: ((i * 1.43) % 4.6) - 2.3,
        z: ((i * 1.11) % 2.4) - 1.2,
        speed: 0.24 + (i % 4) * 0.08,
        offset: (i * 0.21) % 1,
      })),
    []
  );

  useFrame((state) => {
    const g = ref.current;
    if (!g) return;
    const t = state.clock.elapsedTime;
    g.children.forEach((c, idx) => {
      const l = lanterns[idx];
      if (!l) return;
      const cyc = (t * l.speed + l.offset) % 1;
      c.position.set(l.x + Math.sin(t + idx) * 0.14, 0.45 + cyc * 2.8, l.z);
    });
  });

  return (
    <group
      ref={ref}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation();
        onTap(eventPos(e, [0.4, 1.5, 0.1]));
      }}
    >
      {lanterns.map((_, idx) => (
        <mesh key={idx}>
          <cylinderGeometry args={[0.09, 0.07, 0.18, 10]} />
          <meshStandardMaterial color="#FFD166" emissive="#FF9F43" emissiveIntensity={1.25} />
        </mesh>
      ))}
    </group>
  );
}

function StoryMoonPillowBed({
  allFriends = false,
  onTap,
}: {
  allFriends?: boolean;
  onTap: (pos: [number, number, number], c?: CritterId) => void;
}) {
  return (
    <group position={[0.72, 0, 0.25]}>
      {/* Golden crescent-moon cushion */}
      <mesh position={[0, 0.1, 0]} rotation={[Math.PI / 2, 0, 0.35]}>
        <torusGeometry args={[0.68, 0.2, 12, 28, Math.PI * 1.45]} />
        <meshStandardMaterial color="#FFE082" roughness={0.78} />
      </mesh>
      <RoundedBox args={[1.45, 0.08, 0.78]} radius={0.04} position={[0, 0.12, 0.08]}>
        <meshStandardMaterial color="#C8B8FF" roughness={0.82} />
      </RoundedBox>
      {allFriends ? (
        <>
          <CritterModel
            critterId="panda"
            position={[-0.48, 0.1, 0.02]}
            scale={0.76}
            rotationY={-0.1}
            action="sleepy"
            onTap={() => onTap([0.24, 0.8, 0.25], 'panda')}
          />
          <CritterModel
            critterId="cat"
            position={[0.1, 0.1, 0.08]}
            scale={0.76}
            rotationY={-0.18}
            action="sleepy"
            onTap={() => onTap([0.82, 0.8, 0.3], 'cat')}
          />
          <CritterModel
            critterId="frog"
            position={[0.62, 0.1, 0.12]}
            scale={0.68}
            rotationY={-0.25}
            action="sleepy"
            onTap={() => onTap([1.32, 0.75, 0.35], 'frog')}
          />
          <StoryZzz pos={[0.05, 1.2, 0.2]} />
        </>
      ) : (
        <>
          <CritterModel
            critterId="panda"
            position={[0, 0.1, 0.05]}
            scale={0.98}
            rotationY={-0.18}
            action="sleepy"
            onTap={() => onTap([0.72, 0.9, 0.28], 'panda')}
          />
          <StoryZzz pos={[0, 1.2, 0.2]} />
        </>
      )}
    </group>
  );
}

/* ==================== MAIN STORY STAGE ==================== */

export function StoryStage({
  page,
  fioreMood,
  isNightMode,
  holdingUmbrella = false,
  onTapScene,
  onTapFiore,
}: StoryStageProps) {
  const sleepy = isNightMode || page.isNight;
  const st = page.sceneType;

  const fioreDisplayMood: FioreMood = sleepy
    ? 'sleepy'
    : st === 'train_snowman_dance' || st === 'kitty_cloud_bounce'
    ? 'dance'
    : 'happy';

  return (
    <group>
      <StoryLocationSet
        location={page.location}
        mood={page.mood}
        onTap={(pos) => onTapScene(pos)}
      />

      <FioreAvatar
        position={[-1.42, 0, 0.25]}
        rotationY={0.34}
        mood={
          fioreDisplayMood === 'happy'
            ? fioreMood === 'idle'
              ? 'happy'
              : fioreMood
            : fioreDisplayMood
        }
        holdingUmbrella={
          holdingUmbrella &&
          !sleepy &&
          page.location !== 'cozy_bedroom' &&
          page.location !== 'crystal_cave' &&
          page.location !== 'train_sleeper'
        }
        onTap={onTapFiore}
      />

      <ChoreoGroup pageKey={page.key}>
        {/* BOOK 1: Kucing & Lonceng Bintang */}
        {st === 'kitty_pillow_wind' && (
          <group>
            <CritterModel
              critterId="cat"
              position={[0.72, 0, 0.28]}
              rotationY={-0.2}
              scale={1.04}
              action="react"
              idleTrick="curious"
              onTap={() => onTapScene([0.72, 0.9, 0.28], 'cat')}
            />
            <StoryStarBell variant="wind" onTap={(p) => onTapScene(p)} />
          </group>
        )}

        {st === 'kitty_peekaboo' && (
          <group>
            <StoryPeekabooBush onTap={(p) => onTapScene(p, 'cat')} />
            <StoryStarBell
              variant="beacon"
              position={[0.92, 1.78, -0.05]}
              scale={0.78}
              onTap={(p) => onTapScene(p)}
            />
          </group>
        )}

        {(st === 'kitty_balloon_launch' || st === 'kitty_balloon_drift') && (
          <group>
            <StoryHotAirBalloon
              calm={st === 'kitty_balloon_drift'}
              onTap={(p, c) => onTapScene(p, c)}
            />
            {st === 'kitty_balloon_launch' ? (
              <StoryStarBell
                variant="beacon"
                position={[1.74, 1.86, -0.08]}
                scale={0.82}
                onTap={(p) => onTapScene(p)}
              />
            ) : (
              <StoryStarBell
                variant="rest"
                position={[0.42, 1.24, 0.52]}
                scale={0.62}
                onTap={(p) => onTapScene(p)}
              />
            )}
          </group>
        )}

        {st === 'kitty_cloud_bounce' && (
          <StoryCloudTrampoline onTap={(p, c) => onTapScene(p, c)} />
        )}

        {st === 'kitty_cloud_rabbit' && (
          <group>
            <CritterModel
              critterId="cat"
              position={[0.3, 0.14, 0.24]}
              rotationY={-0.16}
              scale={0.88}
              action="pet"
              happy
              onTap={() => onTapScene([0.3, 0.9, 0.24], 'cat')}
            />
            <CritterModel
              critterId="rabbit"
              position={[1.45, 0.14, 0.26]}
              rotationY={-0.3}
              scale={0.88}
              action="react"
              happy
              onTap={() => onTapScene([1.45, 0.9, 0.26], 'rabbit')}
            />
            <StoryStarBell
              variant="rest"
              position={[0.9, 0.68, 0.36]}
              scale={0.92}
              onTap={(p) => onTapScene(p)}
            />
          </group>
        )}

        {(st === 'kitty_cloud_yawn' || st === 'kitty_cloud_sleep') && (
          <StoryCloudBed
            yawning={st === 'kitty_cloud_yawn'}
            onTap={(p, c) => onTapScene(p, c)}
          />
        )}

        {/* BOOK 2: T-Rex & Gua Kristal */}
        {st === 'dino_egg_wobble' && (
          <StoryAnimatedEgg hatched={false} onTap={(p, c) => onTapScene(p, c)} />
        )}
        {st === 'dino_hatch_sneeze' && (
          <StoryAnimatedEgg hatched onTap={(p, c) => onTapScene(p, c)} />
        )}
        {st === 'dino_tall_brachio' && (
          <StoryBrachioLeaves onTap={(p, c) => onTapScene(p, c)} />
        )}
        {st === 'dino_tricera_hide' && (
          <group>
            <CritterModel
              critterId="trex"
              position={[0.3, 0, 0.25]}
              rotationY={-0.16}
              scale={0.86}
              action="react"
              happy
              onTap={() => onTapScene([0.3, 0.85, 0.25], 'trex')}
            />
            <CritterModel
              critterId="triceratops"
              position={[1.48, 0, 0.3]}
              rotationY={-0.32}
              scale={0.84}
              action="dance"
              happy
              onTap={() => onTapScene([1.48, 0.85, 0.3], 'triceratops')}
            />
          </group>
        )}
        {st === 'dino_ptero_fly' && (
          <StoryPteroGlide onTap={(p, c) => onTapScene(p, c)} />
        )}
        {st === 'dino_crystal_glow' && (
          <group>
            <CritterModel
              critterId="trex"
              position={[0.72, 0, 0.25]}
              rotationY={-0.2}
              scale={1.0}
              action="react"
              happy
              onTap={() => onTapScene([0.72, 0.9, 0.25], 'trex')}
            />
            <StorySneezeBubbles />
          </group>
        )}
        {(st === 'dino_nest_curl' || st === 'dino_cave_sleep') && (
          <StoryLeafyNest
            sleeping={st === 'dino_cave_sleep'}
            onTap={(p, c) => onTapScene(p, c)}
          />
        )}

        {/* BOOK 3: Kereta Pulau Salju */}
        {(st === 'train_depart_cat' || st === 'train_twilight_cruise') && (
          <StoryChooChooTrain
            twilight={st === 'train_twilight_cruise'}
            passenger="cat"
            onTap={(p, c) => onTapScene(p, c)}
          />
        )}
        {st === 'train_monkey_banana' && (
          <group>
            <CritterModel
              critterId="cat"
              position={[0.28, 0, 0.24]}
              rotationY={-0.16}
              scale={0.86}
              action="pet"
              happy
              onTap={() => onTapScene([0.28, 0.85, 0.24], 'cat')}
            />
            <CritterModel
              critterId="monkey"
              position={[1.42, 0, 0.28]}
              rotationY={-0.28}
              scale={0.88}
              action="react"
              happy
              onTap={() => onTapScene([1.42, 0.85, 0.28], 'monkey')}
            />
          </group>
        )}
        {st === 'train_elephant_spray' && (
          <StoryElephantFountain onTap={(p, c) => onTapScene(p, c)} />
        )}
        {st === 'train_penguin_slide' && (
          <StoryPenguinSlide onTap={(p, c) => onTapScene(p, c)} />
        )}
        {st === 'train_snowman_dance' && (
          <group>
            <StorySnowman onTap={(p) => onTapScene(p)} />
            <CritterModel
              critterId="cat"
              position={[-0.22, 0, 0.35]}
              rotationY={0.18}
              scale={0.82}
              action="dance"
              happy
              onTap={() => onTapScene([-0.22, 0.8, 0.35], 'cat')}
            />
            <CritterModel
              critterId="penguin"
              position={[1.62, 0, 0.32]}
              rotationY={-0.32}
              scale={0.8}
              action="dance"
              happy
              onTap={() => onTapScene([1.62, 0.8, 0.32], 'penguin')}
            />
          </group>
        )}
        {(st === 'train_cocoa_yawn' || st === 'train_sleeper_sleep') && (
          <StoryTrainSleeperBunk
            yawning={st === 'train_cocoa_yawn'}
            onTap={(p, c) => onTapScene(p, c)}
          />
        )}

        {/* BOOK 4: Bulan yang Malu */}
        {st === 'moon_hide_cloud' && (
          <group>
            <StoryShyMoon smiling={false} onTap={(p) => onTapScene(p)} />
            <CritterModel
              critterId="panda"
              position={[0.72, 0, 0.25]}
              rotationY={-0.2}
              scale={0.98}
              action="idle"
              idleTrick="curious"
              onTap={() => onTapScene([0.72, 0.9, 0.25], 'panda')}
            />
          </group>
        )}
        {st === 'panda_lantern_walk' && (
          <group>
            <CritterModel
              critterId="panda"
              position={[0.68, 0, 0.25]}
              rotationY={-0.2}
              scale={1.0}
              action="pet"
              happy
              onTap={() => onTapScene([0.68, 0.9, 0.25], 'panda')}
            />
            <mesh position={[0.05, 0.85, 0.55]}>
              <cylinderGeometry args={[0.11, 0.09, 0.22, 10]} />
              <meshStandardMaterial color="#FFD166" emissive="#FF9F43" emissiveIntensity={1.25} />
            </mesh>
          </group>
        )}
        {st === 'frog_pond_song' && (
          <group>
            <CritterModel
              critterId="frog"
              position={[0.68, 0.04, 0.28]}
              rotationY={-0.22}
              scale={0.95}
              action="react"
              happy
              onTap={() => onTapScene([0.68, 0.75, 0.28], 'frog')}
            />
            <CritterModel
              critterId="panda"
              position={[1.58, 0.04, 0.38]}
              rotationY={-0.35}
              scale={0.78}
              action="pet"
              happy
              onTap={() => onTapScene([1.58, 0.8, 0.38], 'panda')}
            />
          </group>
        )}
        {st === 'turtle_star_wish' && (
          <group>
            <CritterModel
              critterId="turtle"
              position={[0.68, 0.04, 0.26]}
              rotationY={-0.2}
              scale={0.98}
              action="pet"
              happy
              onTap={() => onTapScene([0.68, 0.75, 0.26], 'turtle')}
            />
            <CritterModel
              critterId="panda"
              position={[1.58, 0.04, 0.36]}
              rotationY={-0.34}
              scale={0.8}
              action="idle"
              idleTrick="curious"
              onTap={() => onTapScene([1.58, 0.8, 0.36], 'panda')}
            />
          </group>
        )}
        {st === 'lanterns_float_up' && (
          <group>
            <StoryFloatingLanterns onTap={(p) => onTapScene(p)} />
            <CritterModel
              critterId="panda"
              position={[0.72, 0, 0.25]}
              rotationY={-0.2}
              scale={0.98}
              action="dance"
              happy
              onTap={() => onTapScene([0.72, 0.9, 0.25], 'panda')}
            />
          </group>
        )}
        {st === 'moon_smiles_back' && (
          <group>
            <StoryShyMoon smiling onTap={(p) => onTapScene(p)} />
            <StoryFloatingLanterns onTap={(p) => onTapScene(p)} />
            <CritterModel
              critterId="panda"
              position={[0.72, 0, 0.25]}
              rotationY={-0.2}
              scale={1.0}
              action="pet"
              happy
              onTap={() => onTapScene([0.72, 0.9, 0.25], 'panda')}
            />
          </group>
        )}
        {(st === 'panda_hug_pillow' || st === 'village_goodnight_all') && (
          <StoryMoonPillowBed
            allFriends={st === 'village_goodnight_all'}
            onTap={(p, c) => onTapScene(p, c)}
          />
        )}
      </ChoreoGroup>
    </group>
  );
}
