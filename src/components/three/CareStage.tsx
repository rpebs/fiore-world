import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { CareAction, CareBuddyId, CritterAction, FioreMood } from '../../types';
import { FioreAvatar } from './FioreAvatar';
import { CritterModel } from './Critters';

interface CareStageProps {
  buddyId: CareBuddyId;
  careAction: CareAction;
  isNightMode: boolean;
  fioreMood: FioreMood;
  holdingUmbrella?: boolean;
  onTapFiore: () => void;
  onTapBuddy: () => void;
}

function BathProps() {
  const bubblesRef = useRef<THREE.Group>(null);
  const bubbles = useMemo(
    () =>
      Array.from({ length: 16 }, (_, i) => {
        const a = (i / 16) * Math.PI * 2;
        const r = 0.42 + (i % 3) * 0.22;
        return {
          angle: a,
          radius: r,
          offset: (i % 5) * 0.22,
          speed: 0.75 + (i % 3) * 0.28,
          size: 0.08 + (i % 3) * 0.035,
        };
      }),
    []
  );

  useFrame((state) => {
    const g = bubblesRef.current;
    if (!g) return;
    const t = state.clock.elapsedTime;
    g.children.forEach((child, idx) => {
      const b = bubbles[idx];
      if (!b) return;
      const cycle = (t * b.speed + b.offset) % 1;
      child.position.set(
        Math.cos(b.angle + t * 0.65) * b.radius,
        0.22 + cycle * 1.35,
        Math.sin(b.angle + t * 0.65) * b.radius
      );
      child.scale.setScalar(0.7 + Math.sin(cycle * Math.PI) * 0.55);
    });
  });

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

      {/* Mini Yellow Rubber Ducky beside the Tub */}
      <group position={[-0.58, 0.26, 0.48]} rotation={[0, 0.45, 0]}>
        <mesh>
          <sphereGeometry args={[0.095, 12, 10]} />
          <meshPhysicalMaterial color="#FFE066" roughness={0.22} clearcoat={0.8} />
        </mesh>
        <mesh position={[0.03, 0.1, 0.04]}>
          <sphereGeometry args={[0.068, 12, 10]} />
          <meshPhysicalMaterial color="#FFE066" roughness={0.22} clearcoat={0.8} />
        </mesh>
        <mesh position={[0.05, 0.095, 0.1]} rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.025, 0.045, 8]} />
          <meshStandardMaterial color="#FF924C" />
        </mesh>
      </group>

      {/* Floating Glossy Soap Bubbles */}
      <group ref={bubblesRef}>
        {bubbles.map((b, idx) => (
          <mesh key={idx}>
            <sphereGeometry args={[b.size, 12, 12]} />
            <meshPhysicalMaterial
              color="#E6F8FF"
              transparent
              opacity={0.74}
              roughness={0.08}
              clearcoat={1}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function BrushProps() {
  const brushRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!brushRef.current) return;
    const t = state.clock.elapsedTime;
    brushRef.current.position.x = Math.sin(t * 11) * 0.16;
    brushRef.current.position.y = 0.72 + Math.cos(t * 11) * 0.035;
    brushRef.current.rotation.z = -0.2 + Math.sin(t * 11) * 0.12;
  });

  return (
    <group ref={brushRef} position={[0, 0.72, 0.62]} rotation={[0, -0.25, -0.2]}>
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
  );
}

function SleepProps() {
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
      {/* Cozy Lavender Pillow & Soft Pastel Blanket */}
      <RoundedBox args={[1.15, 0.06, 0.92]} radius={0.03} smoothness={3} position={[0, 0.03, 0.05]}>
        <meshStandardMaterial color="#DCD0FF" roughness={0.8} />
      </RoundedBox>
      <RoundedBox args={[0.62, 0.12, 0.38]} radius={0.05} smoothness={3} position={[0, 0.08, -0.25]}>
        <meshStandardMaterial color="#FFE3EC" roughness={0.78} />
      </RoundedBox>
      <group ref={zzzRef}>
        {[0.075, 0.1, 0.125].map((r, idx) => (
          <mesh key={idx}>
            <sphereGeometry args={[r, 12, 12]} />
            <meshBasicMaterial color="#FFF6B3" transparent opacity={0.86} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

export function CareStage({
  buddyId,
  careAction,
  isNightMode,
  fioreMood,
  holdingUmbrella = false,
  onTapFiore,
  onTapBuddy,
}: CareStageProps) {
  const critterAction: CritterAction = isNightMode
    ? 'sleepy'
    : careAction === 'bath'
    ? 'pet'
    : careAction === 'brush'
    ? 'react'
    : careAction === 'eat'
    ? 'eat'
    : careAction === 'sleep'
    ? 'sleepy'
    : 'idle';

  const resolvedFioreMood: FioreMood =
    isNightMode || careAction === 'sleep'
      ? 'sleepy'
      : careAction !== 'idle'
      ? 'happy'
      : fioreMood;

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
          onTap={onTapBuddy}
        />

        {careAction === 'bath' && <BathProps />}
        {careAction === 'brush' && <BrushProps />}
        {careAction === 'sleep' && <SleepProps />}
      </group>
    </group>
  );
}
