import { useEffect, useMemo, useRef, useState } from 'react';
import { ThreeEvent, useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import {
  CareAccessoryId,
  CareAction,
  CareBuddyId,
  CareIdleTrick,
  CareNeedId,
  CareTouchZone,
  CritterAction,
  FioreMood,
} from '../../types';
import { FioreAvatar } from './FioreAvatar';
import { CritterModel } from './Critters';

interface CareStageProps {
  buddyId: CareBuddyId;
  careAction: CareAction;
  isNightMode: boolean;
  fioreMood: FioreMood;
  holdingUmbrella?: boolean;
  careNeed: CareNeedId | null;
  careAccessory: CareAccessoryId;
  careDirtyLevel: number;
  brushProgress: number;
  yarnBounceSeq: number;
  sleepLampOn: boolean;
  happyReaction: boolean;
  tailBoost: number;
  earTwitch: number;
  celebrating: boolean;
  idleTrick: CareIdleTrick;
  wetShaking: boolean;
  onTapFiore: () => void;
  onTapBuddyZone: (zone: CareTouchZone, pos: [number, number, number]) => void;
  onStrokeBuddy: (pos: [number, number, number]) => void;
  onPopBathBubble: (pos: [number, number, number]) => void;
  onTapRubberDuck: (pos: [number, number, number]) => void;
  onScrubToothbrush: (pos: [number, number, number]) => void;
  onTapYarnBall: (pos: [number, number, number]) => void;
  onToggleSleepLamp: (pos: [number, number, number]) => void;
  onTapThoughtBubble: (need: CareNeedId) => void;
}

function eventPos(e: ThreeEvent<MouseEvent | PointerEvent>, fallback: [number, number, number]): [number, number, number] {
  if (e.point) {
    return [e.point.x, Math.max(0.3, e.point.y), e.point.z];
  }
  return fallback;
}

function BathProps({
  onPopBubble,
  onTapDuck,
}: {
  onPopBubble: (pos: [number, number, number]) => void;
  onTapDuck: (pos: [number, number, number]) => void;
}) {
  const duckRef = useRef<THREE.Group>(null);
  const duckBounceUntil = useRef(0);
  const bubbleGroupRefs = useRef<(THREE.Group | null)[]>([]);
  const [poppedUntil, setPoppedUntil] = useState<Record<number, number>>({});

  const bubbles = useMemo(
    () =>
      Array.from({ length: 10 }, (_, i) => {
        const a = (i / 10) * Math.PI * 2;
        const r = 0.56 + (i % 3) * 0.22;
        return {
          angle: a,
          radius: r,
          offset: (i % 5) * 0.22,
          speed: 0.48 + (i % 3) * 0.16,
          size: 0.125 + (i % 3) * 0.025,
        };
      }),
    []
  );

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const now = performance.now();

    bubbles.forEach((b, idx) => {
      const bg = bubbleGroupRefs.current[idx];
      if (!bg) return;
      const hiddenUntil = poppedUntil[idx] ?? 0;
      const isHidden = now < hiddenUntil;
      bg.visible = !isHidden;
      if (isHidden) return;
      const cycle = (t * b.speed + b.offset) % 1;
      bg.position.set(
        Math.cos(b.angle + t * 0.48) * b.radius,
        0.3 + cycle * 1.4,
        Math.sin(b.angle + t * 0.48) * b.radius
      );
      bg.scale.setScalar(0.82 + Math.sin(cycle * Math.PI) * 0.42);
    });

    if (duckRef.current) {
      const bouncing = now < duckBounceUntil.current;
      const bounce = bouncing ? Math.abs(Math.sin(t * 22)) * 0.22 : Math.sin(t * 2.4) * 0.02;
      duckRef.current.position.y = 0.26 + bounce;
      duckRef.current.rotation.z = bouncing ? Math.sin(t * 26) * 0.22 : 0;
    }
  });

  const handlePopBubble = (idx: number, e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    setPoppedUntil((prev) => ({ ...prev, [idx]: performance.now() + 1500 }));
    onPopBubble(eventPos(e, [0.75, 1.0, 0.35]));
  };

  const handleDuckTap = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    duckBounceUntil.current = performance.now() + 700;
    onTapDuck(eventPos(e, [0.22, 0.42, 0.72]));
  };

  return (
    <group>
      {/* Pastel Sky-Blue Baby Tub Ring */}
      <mesh position={[0, 0.14, 0]} rotation={[Math.PI / 2, 0, 0]} receiveShadow>
        <torusGeometry args={[0.74, 0.14, 14, 32]} />
        <meshPhysicalMaterial color="#8FE3FF" roughness={0.22} clearcoat={0.85} />
      </mesh>
      <mesh position={[0, 0.08, 0]}>
        <cylinderGeometry args={[0.72, 0.72, 0.08, 28]} />
        <meshPhysicalMaterial color="#BEEFFF" roughness={0.14} clearcoat={0.95} />
      </mesh>

      {/* Fluffy White Foam Clouds around Rim */}
      {Array.from({ length: 10 }, (_, i) => {
        const a = (i / 10) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.cos(a) * 0.62, 0.24, Math.sin(a) * 0.62]}>
            <sphereGeometry args={[0.14 + (i % 2) * 0.03, 10, 10]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.55} />
          </mesh>
        );
      })}

      {/* Interactive Yellow Rubber Ducky beside the Tub */}
      <group ref={duckRef} position={[-0.64, 0.26, 0.52]} rotation={[0, 0.45, 0]}>
        <mesh position={[0, 0.05, 0]} onClick={handleDuckTap}>
          <sphereGeometry args={[0.28, 10, 10]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
        <mesh>
          <sphereGeometry args={[0.115, 12, 10]} />
          <meshPhysicalMaterial color="#FFE066" roughness={0.22} clearcoat={0.8} />
        </mesh>
        <mesh position={[0.035, 0.12, 0.045]}>
          <sphereGeometry args={[0.082, 12, 10]} />
          <meshPhysicalMaterial color="#FFE066" roughness={0.22} clearcoat={0.8} />
        </mesh>
        <mesh position={[0.06, 0.115, 0.115]} rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.03, 0.052, 8]} />
          <meshStandardMaterial color="#FF924C" />
        </mesh>
      </group>

      {/* Poppable Glossy Soap Bubbles */}
      {bubbles.map((b, idx) => (
        <group
          key={idx}
          ref={(el) => {
            bubbleGroupRefs.current[idx] = el;
          }}
        >
          <mesh onClick={(e) => handlePopBubble(idx, e)}>
            <sphereGeometry args={[0.25, 10, 10]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} />
          </mesh>
          <mesh>
            <sphereGeometry args={[b.size, 14, 14]} />
            <meshPhysicalMaterial
              color="#E6F8FF"
              transparent
              opacity={0.78}
              roughness={0.08}
              clearcoat={1}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function BrushProps({
  brushProgress,
  onScrub,
}: {
  brushProgress: number;
  onScrub: (pos: [number, number, number]) => void;
}) {
  const brushRef = useRef<THREE.Group>(null);
  const sparklesRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const speed = 10 + brushProgress * 4;
    if (brushRef.current) {
      brushRef.current.position.x = Math.sin(t * speed) * 0.18;
      brushRef.current.position.y = 0.82 + Math.cos(t * speed) * 0.04;
      brushRef.current.rotation.z = -0.2 + Math.sin(t * speed) * 0.14;
    }
    if (sparklesRef.current) {
      sparklesRef.current.children.forEach((child, idx) => {
        child.rotation.y = t * 3 + idx;
        child.scale.setScalar(0.85 + Math.sin(t * 6 + idx) * 0.25);
      });
    }
  });

  return (
    <group>
      <group
        ref={brushRef}
        position={[0, 0.82, 0.64]}
        rotation={[0, -0.25, -0.2]}
        onClick={(e: ThreeEvent<MouseEvent>) => {
          e.stopPropagation();
          onScrub(eventPos(e, [0.75, 0.9, 0.65]));
        }}
      >
        <mesh>
          <sphereGeometry args={[0.38, 10, 10]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
        {/* Chunky Mint-Teal Toothbrush Handle */}
        <RoundedBox args={[0.58, 0.085, 0.06]} radius={0.03} smoothness={3} position={[0.14, 0, 0]}>
          <meshPhysicalMaterial color="#4EE2C0" roughness={0.22} clearcoat={0.85} />
        </RoundedBox>
        {/* Bristles */}
        <RoundedBox args={[0.16, 0.095, 0.07]} radius={0.02} smoothness={2} position={[-0.12, 0.05, -0.02]}>
          <meshStandardMaterial color="#FFFFFF" roughness={0.5} />
        </RoundedBox>
        {/* Mint Toothpaste Drop */}
        <mesh position={[-0.12, 0.11, -0.02]} scale={[1.3, 0.75, 0.8]}>
          <sphereGeometry args={[0.055, 10, 10]} />
          <meshPhysicalMaterial color="#80D8FF" roughness={0.18} clearcoat={0.9} />
        </mesh>
      </group>

      {brushProgress > 0 && (
        <group ref={sparklesRef}>
          {[
            [-0.28, 1.08, 0.56],
            [0.28, 1.04, 0.56],
            [0, 1.24, 0.58],
          ]
            .slice(0, brushProgress)
            .map((sp, idx) => (
              <mesh key={idx} position={sp as [number, number, number]}>
                <octahedronGeometry args={[0.075, 0]} />
                <meshBasicMaterial color="#FFE66D" />
              </mesh>
            ))}
        </group>
      )}
    </group>
  );
}

function SleepProps({
  lampOn,
  onToggleLamp,
}: {
  lampOn: boolean;
  onToggleLamp: (pos: [number, number, number]) => void;
}) {
  const zzzRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!zzzRef.current) return;
    const t = state.clock.elapsedTime;
    zzzRef.current.children.forEach((child, idx) => {
      const cycle = (t * 0.48 + idx * 0.28) % 1;
      child.position.set(-0.2 + idx * 0.2, 1.15 + cycle * 0.7, 0.2);
      child.scale.setScalar(0.6 + cycle * 0.55);
    });
  });

  return (
    <group>
      {/* Cozy Lavender Blanket & Soft Pastel Pillow */}
      <RoundedBox args={[1.15, 0.06, 0.92]} radius={0.03} smoothness={3} position={[0, 0.03, 0.05]}>
        <meshStandardMaterial color="#DCD0FF" roughness={0.8} />
      </RoundedBox>
      <RoundedBox args={[0.62, 0.12, 0.38]} radius={0.05} smoothness={3} position={[0, 0.08, -0.25]}>
        <meshStandardMaterial color="#FFE3EC" roughness={0.78} />
      </RoundedBox>

      {/* Interactive Bedside Star Night-Lamp */}
      <group
        position={[0.88, 0.04, 0.32]}
        onClick={(e: ThreeEvent<MouseEvent>) => {
          e.stopPropagation();
          onToggleLamp(eventPos(e, [1.62, 0.42, 0.55]));
        }}
      >
        <mesh position={[0, 0.22, 0]}>
          <sphereGeometry args={[0.32, 10, 10]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
        <mesh position={[0, 0.04, 0]}>
          <cylinderGeometry args={[0.14, 0.17, 0.07, 16]} />
          <meshStandardMaterial color="#B5A4FF" roughness={0.45} />
        </mesh>
        <mesh position={[0, 0.18, 0]}>
          <cylinderGeometry args={[0.035, 0.035, 0.22, 10]} />
          <meshStandardMaterial color="#FFE3EC" roughness={0.45} />
        </mesh>
        <mesh position={[0, 0.34, 0]}>
          <sphereGeometry args={[0.16, 16, 14]} />
          <meshStandardMaterial
            color={lampOn ? '#FFF4A3' : '#C9C4F0'}
            emissive="#FFE066"
            emissiveIntensity={lampOn ? 1.15 : 0.22}
            roughness={0.3}
          />
        </mesh>
        {lampOn && <pointLight position={[0, 0.38, 0.08]} intensity={1.1} distance={3.4} color="#FFE9A3" />}
      </group>

      {!lampOn && (
        <group ref={zzzRef}>
          {[0.075, 0.1, 0.125].map((r, idx) => (
            <mesh key={idx}>
              <sphereGeometry args={[r, 12, 12]} />
              <meshBasicMaterial color="#FFF6B3" transparent opacity={0.86} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
}

function PlayYarnProps({
  bounceSeq,
  onTapYarn,
}: {
  bounceSeq: number;
  onTapYarn: (pos: [number, number, number]) => void;
}) {
  const yarnRef = useRef<THREE.Group>(null);
  const bounceStartRef = useRef(0);

  useEffect(() => {
    bounceStartRef.current = performance.now();
  }, [bounceSeq]);

  useFrame((state) => {
    const g = yarnRef.current;
    if (!g) return;
    const t = state.clock.elapsedTime;
    const elapsed = (performance.now() - bounceStartRef.current) / 1000;
    const activeBounce = elapsed < 0.72 ? Math.sin((elapsed / 0.72) * Math.PI) * 0.65 : 0;
    const idleBob = Math.abs(Math.sin(t * 3.8)) * 0.08;
    const sideShift = bounceSeq % 2 === 0 ? -0.46 : -0.18;
    g.position.set(sideShift, 0.22 + activeBounce + idleBob, 0.72);
    g.rotation.x = t * 2.8;
    g.rotation.z = t * 2.2;
  });

  return (
    <group
      ref={yarnRef}
      position={[-0.42, 0.22, 0.72]}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation();
        onTapYarn(eventPos(e, [0.35, 0.35, 0.95]));
      }}
    >
      <mesh>
        <sphereGeometry args={[0.38, 10, 10]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      <mesh castShadow>
        <sphereGeometry args={[0.21, 18, 16]} />
        <meshStandardMaterial color="#FF6B9E" roughness={0.62} />
      </mesh>
      <mesh rotation={[0.45, 0.2, 0]}>
        <torusGeometry args={[0.205, 0.025, 8, 22]} />
        <meshStandardMaterial color="#FF8EB8" roughness={0.55} />
      </mesh>
      <mesh rotation={[-0.5, 0.9, 0.3]}>
        <torusGeometry args={[0.205, 0.024, 8, 22]} />
        <meshStandardMaterial color="#FFD93D" roughness={0.5} />
      </mesh>
      <mesh rotation={[1.2, -0.4, 0.5]}>
        <torusGeometry args={[0.205, 0.024, 8, 22]} />
        <meshStandardMaterial color="#7FE7FF" roughness={0.5} />
      </mesh>
    </group>
  );
}

function CareThoughtBubble({
  need,
  buddyId,
  onTap,
}: {
  need: CareNeedId;
  buddyId: CareBuddyId;
  onTap: (need: CareNeedId) => void;
}) {
  const ref = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime;
    ref.current.position.y = 1.88 + Math.sin(t * 2.8) * 0.06;
    const pulse = 1 + Math.sin(t * 3.6) * 0.04;
    ref.current.scale.setScalar(pulse);
  });

  return (
    <group
      ref={ref}
      position={[0.56, 1.88, 0.14]}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation();
        onTap(need);
      }}
    >
      {/* Trailing thought dots */}
      <mesh position={[-0.28, -0.34, 0]}>
        <sphereGeometry args={[0.048, 10, 10]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.4} />
      </mesh>
      <mesh position={[-0.18, -0.22, 0]}>
        <sphereGeometry args={[0.072, 10, 10]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.4} />
      </mesh>

      {/* Cloud bubble */}
      <group>
        <mesh position={[0, 0, -0.04]} scale={[1.38, 1.05, 0.55]}>
          <sphereGeometry args={[0.24, 16, 14]} />
          <meshPhysicalMaterial color="#FFFFFF" roughness={0.28} clearcoat={0.5} />
        </mesh>
        <mesh position={[-0.16, 0.04, -0.04]} scale={[1, 0.92, 0.55]}>
          <sphereGeometry args={[0.16, 12, 12]} />
          <meshPhysicalMaterial color="#FFFFFF" roughness={0.28} clearcoat={0.5} />
        </mesh>
        <mesh position={[0.16, 0.04, -0.04]} scale={[1, 0.92, 0.55]}>
          <sphereGeometry args={[0.16, 12, 12]} />
          <meshPhysicalMaterial color="#FFFFFF" roughness={0.28} clearcoat={0.5} />
        </mesh>
      </group>

      {/* Need Icon inside bubble */}
      <group position={[0, 0.01, 0.11]}>
        {need === 'eat' && buddyId === 'cat' && (
          <group>
            <mesh scale={[1.3, 0.85, 0.6]}>
              <sphereGeometry args={[0.095, 12, 10]} />
              <meshStandardMaterial color="#4FC3F7" roughness={0.3} />
            </mesh>
            <mesh position={[-0.13, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
              <coneGeometry args={[0.065, 0.09, 8]} />
              <meshStandardMaterial color="#29B6F6" />
            </mesh>
          </group>
        )}
        {need === 'eat' && buddyId !== 'cat' && (
          <group>
            <mesh>
              <sphereGeometry args={[0.11, 12, 12]} />
              <meshStandardMaterial color="#FF595E" roughness={0.35} />
            </mesh>
            <mesh position={[0.03, 0.11, 0]} rotation={[0, 0, -0.4]}>
              <sphereGeometry args={[0.045, 8, 8]} />
              <meshStandardMaterial color="#6BCB77" />
            </mesh>
          </group>
        )}
        {need === 'bath' && (
          <group>
            <mesh position={[-0.07, -0.02, 0]}>
              <sphereGeometry args={[0.075, 12, 12]} />
              <meshPhysicalMaterial color="#7FE7FF" roughness={0.1} clearcoat={1} />
            </mesh>
            <mesh position={[0.07, 0.04, 0.02]}>
              <sphereGeometry args={[0.062, 12, 12]} />
              <meshPhysicalMaterial color="#A8F0FF" roughness={0.1} clearcoat={1} />
            </mesh>
            <mesh position={[0.02, -0.07, 0.03]}>
              <sphereGeometry args={[0.046, 10, 10]} />
              <meshPhysicalMaterial color="#CBEFFF" roughness={0.1} clearcoat={1} />
            </mesh>
          </group>
        )}
        {need === 'brush' && (
          <group rotation={[0, 0, 0.35]}>
            <RoundedBox args={[0.24, 0.048, 0.04]} radius={0.015}>
              <meshStandardMaterial color="#22B89B" />
            </RoundedBox>
            <RoundedBox args={[0.08, 0.055, 0.045]} radius={0.01} position={[-0.07, 0.032, 0]}>
              <meshStandardMaterial color="#80D8FF" />
            </RoundedBox>
          </group>
        )}
        {need === 'play' && (
          <group>
            <mesh>
              <sphereGeometry args={[0.11, 14, 12]} />
              <meshStandardMaterial color="#FF6B9E" roughness={0.5} />
            </mesh>
            <mesh rotation={[0.5, 0.5, 0]}>
              <torusGeometry args={[0.108, 0.018, 6, 16]} />
              <meshStandardMaterial color="#FFD93D" />
            </mesh>
          </group>
        )}
        {need === 'sleep' && (
          <group>
            <mesh rotation={[0, 0, 0.4]}>
              <torusGeometry args={[0.085, 0.032, 8, 16, Math.PI * 1.25]} />
              <meshStandardMaterial color="#FFD93D" emissive="#FFE066" emissiveIntensity={0.4} />
            </mesh>
          </group>
        )}
      </group>
    </group>
  );
}

function WetShakeDroplets() {
  const ref = useRef<THREE.Group>(null);
  const startRef = useRef<number | null>(null);

  const droplets = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => {
        const a = (i / 18) * Math.PI * 2;
        const speed = 1.45 + (i % 4) * 0.35;
        return {
          vx: Math.cos(a) * speed,
          vy: 1.55 + (i % 3) * 0.48,
          vz: Math.sin(a) * speed,
          y0: 0.52 + (i % 3) * 0.25,
          delay: (i % 5) * 0.08,
          size: 0.042 + (i % 3) * 0.015,
          color: i % 3 === 0 ? '#FFFFFF' : '#8FE3FF',
        };
      }),
    []
  );

  useFrame((state) => {
    const g = ref.current;
    if (!g) return;
    if (startRef.current === null) startRef.current = state.clock.elapsedTime;
    const elapsed = state.clock.elapsedTime - startRef.current;

    g.children.forEach((child, idx) => {
      const d = droplets[idx];
      if (!d) return;
      const localT = (elapsed - d.delay + 1.0) % 0.72;
      const x = d.vx * localT;
      const y = d.y0 + d.vy * localT - 2.9 * localT * localT;
      const z = d.vz * localT;
      child.position.set(x, Math.max(0.08, y), z);
      const fade = Math.max(0.05, Math.sin((localT / 0.72) * Math.PI));
      child.scale.set(fade * 0.85, fade * 1.25, fade * 0.85);
    });
  });

  return (
    <group ref={ref}>
      {droplets.map((d, idx) => (
        <mesh key={idx}>
          <sphereGeometry args={[d.size, 8, 8]} />
          <meshPhysicalMaterial
            color={d.color}
            transparent
            opacity={0.88}
            roughness={0.08}
            clearcoat={1}
          />
        </mesh>
      ))}
    </group>
  );
}

export function CareStage({
  buddyId,
  careAction,
  isNightMode,
  fioreMood,
  holdingUmbrella = false,
  careNeed,
  careAccessory,
  careDirtyLevel,
  brushProgress,
  yarnBounceSeq,
  sleepLampOn,
  happyReaction,
  tailBoost,
  earTwitch,
  celebrating,
  idleTrick,
  wetShaking,
  onTapFiore,
  onTapBuddyZone,
  onStrokeBuddy,
  onPopBathBubble,
  onTapRubberDuck,
  onScrubToothbrush,
  onTapYarnBall,
  onToggleSleepLamp,
  onTapThoughtBubble,
}: CareStageProps) {
  const pointerDownRef = useRef(false);
  const lastStrokePosRef = useRef<{ x: number; y: number } | null>(null);
  const didStrokeRef = useRef(false);
  const lastStrokeTimeRef = useRef(0);

  useEffect(() => {
    const clearPointer = () => {
      pointerDownRef.current = false;
      lastStrokePosRef.current = null;
    };
    window.addEventListener('pointerup', clearPointer);
    window.addEventListener('pointercancel', clearPointer);
    return () => {
      window.removeEventListener('pointerup', clearPointer);
      window.removeEventListener('pointercancel', clearPointer);
    };
  }, []);

  const critterAction: CritterAction = isNightMode
    ? 'sleepy'
    : celebrating
    ? 'dance'
    : careAction === 'bath'
    ? 'pet'
    : careAction === 'brush'
    ? 'react'
    : careAction === 'eat'
    ? 'eat'
    : careAction === 'play'
    ? 'react'
    : careAction === 'sleep'
    ? 'sleepy'
    : happyReaction
    ? 'pet'
    : 'idle';

  const resolvedFioreMood: FioreMood =
    isNightMode || careAction === 'sleep'
      ? 'sleepy'
      : celebrating
      ? 'celebrate'
      : careAction !== 'idle' || happyReaction
      ? 'happy'
      : fioreMood;

  const handleZonePointerDown = (e: ThreeEvent<PointerEvent>) => {
    pointerDownRef.current = true;
    didStrokeRef.current = false;
    lastStrokePosRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleZonePointerMove = (e: ThreeEvent<PointerEvent>) => {
    if (!pointerDownRef.current || isNightMode) return;
    const prev = lastStrokePosRef.current;
    if (!prev) {
      lastStrokePosRef.current = { x: e.clientX, y: e.clientY };
      return;
    }
    const dist = Math.hypot(e.clientX - prev.x, e.clientY - prev.y);
    if (dist > 14) {
      didStrokeRef.current = true;
      lastStrokePosRef.current = { x: e.clientX, y: e.clientY };
      const now = performance.now();
      if (now - lastStrokeTimeRef.current > 340) {
        lastStrokeTimeRef.current = now;
        onStrokeBuddy(eventPos(e, [0.75, 0.95, 0.35]));
      }
    }
  };

  const handleZoneClick = (zone: CareTouchZone, fallback: [number, number, number]) => (
    e: ThreeEvent<MouseEvent>
  ) => {
    e.stopPropagation();
    if (didStrokeRef.current) {
      didStrokeRef.current = false;
      return;
    }
    const p = eventPos(e, fallback);
    if (careAction === 'brush') {
      onScrubToothbrush(p);
      return;
    }
    onTapBuddyZone(zone, p);
  };

  return (
    <group>
      <FioreAvatar
        position={[-1.5, 0, 0.25]}
        rotationY={0.34}
        mood={resolvedFioreMood}
        holdingUmbrella={holdingUmbrella}
        onTap={onTapFiore}
      />

      <group position={[0.75, 0, 0.25]}>
        <CritterModel
          critterId={buddyId}
          position={[0, careAction === 'bath' ? 0.08 : 0, 0]}
          rotationY={-0.22}
          scale={1.16}
          action={critterAction}
          happy={happyReaction || celebrating || careAction === 'bath' || careAction === 'eat'}
          tailBoost={tailBoost}
          earTwitch={earTwitch}
          accessory={careAccessory}
          dirtySpots={careDirtyLevel}
          idleTrick={idleTrick}
          wetShake={wetShaking}
          disableDefaultHitbox
        />

        {wetShaking && <WetShakeDroplets />}

        {/* Dedicated body touch zones + drag-to-stroke petting */}
        <group onPointerDown={handleZonePointerDown} onPointerMove={handleZonePointerMove}>
          <mesh
            position={[0, 1.08, 0.14]}
            onClick={handleZoneClick('head', [0.75, 1.15, 0.4])}
          >
            <sphereGeometry args={[0.46, 12, 12]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} />
          </mesh>

          {buddyId === 'cat' && (
            <mesh
              position={[0, 0.7, 0.44]}
              onClick={handleZoneClick('bell', [0.75, 0.75, 0.65])}
            >
              <sphereGeometry args={[0.19, 10, 10]} />
              <meshBasicMaterial transparent opacity={0} depthWrite={false} />
            </mesh>
          )}

          <mesh
            position={[0, 0.44, 0.24]}
            onClick={handleZoneClick('belly', [0.75, 0.52, 0.48])}
          >
            <sphereGeometry args={[0.38, 12, 12]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} />
          </mesh>

          <mesh
            position={[0.36, 0.52, -0.35]}
            onClick={handleZoneClick('tail', [1.05, 0.55, -0.05])}
          >
            <sphereGeometry args={[0.34, 10, 10]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} />
          </mesh>
        </group>

        {careNeed && careAction === 'idle' && !isNightMode && !celebrating && (
          <CareThoughtBubble need={careNeed} buddyId={buddyId} onTap={onTapThoughtBubble} />
        )}

        {careAction === 'bath' && (
          <BathProps onPopBubble={onPopBathBubble} onTapDuck={onTapRubberDuck} />
        )}
        {careAction === 'brush' && (
          <BrushProps brushProgress={brushProgress} onScrub={onScrubToothbrush} />
        )}
        {careAction === 'sleep' && (
          <SleepProps lampOn={sleepLampOn} onToggleLamp={onToggleSleepLamp} />
        )}
        {careAction === 'play' && (
          <PlayYarnProps bounceSeq={yarnBounceSeq} onTapYarn={onTapYarnBall} />
        )}
      </group>
    </group>
  );
}
