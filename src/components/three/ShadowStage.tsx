import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CritterDef, FioreMood } from '../../types';
import { FioreAvatar } from './FioreAvatar';
import { CritterModel } from './Critters';

interface ShadowStageProps {
  choices: CritterDef[];
  target: CritterDef;
  matched: boolean;
  isNightMode: boolean;
  fioreMood: FioreMood;
  holdingUmbrella?: boolean;
  onTapFiore: () => void;
  onTapChoice: (critter: CritterDef, slotIndex: number) => void;
}

const CHOICE_POSITIONS: [number, number, number][] = [
  [-1.9, 0, 1.05],
  [0, 0, 1.18],
  [1.9, 0, 1.05],
];

export function ShadowStage({
  choices,
  target,
  matched,
  isNightMode,
  fioreMood,
  holdingUmbrella = false,
  onTapFiore,
  onTapChoice,
}: ShadowStageProps) {
  const starRingRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (starRingRef.current) {
      const s = 1 + Math.sin(state.clock.elapsedTime * 3.5) * 0.06;
      starRingRef.current.scale.set(s, s, 1);
      starRingRef.current.rotation.z = state.clock.elapsedTime * 0.35;
    }
  });

  return (
    <group>
      <FioreAvatar
        position={[-2.42, 0, -0.55]}
        rotationY={0.48}
        mood={isNightMode ? 'sleepy' : matched ? 'celebrate' : fioreMood}
        holdingUmbrella={holdingUmbrella}
        onTap={onTapFiore}
      />

      {/* Elevated Glowing Pastel Pedestal & Target Silhouette above center choice */}
      <group position={[0, 0, -1.18]}>
        <mesh receiveShadow castShadow position={[0, 0.36, 0]}>
          <cylinderGeometry args={[0.72, 0.88, 0.72, 32]} />
          <meshPhysicalMaterial color="#B89CF5" roughness={0.28} clearcoat={0.65} />
        </mesh>
        <mesh receiveShadow castShadow position={[0, 0.76, 0]}>
          <cylinderGeometry args={[0.76, 0.78, 0.1, 32]} />
          <meshPhysicalMaterial color="#FFE066" roughness={0.24} clearcoat={0.75} />
        </mesh>
        <mesh ref={starRingRef} position={[0, 0.82, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.56, 0.68, 28]} />
          <meshBasicMaterial color={matched ? '#63D976' : '#FFF7AE'} transparent opacity={0.92} />
        </mesh>

        <CritterModel
          critterId={target.id}
          position={[0, 0.82, 0]}
          rotationY={0}
          scale={target.scale * 0.92}
          silhouette={!matched}
          action={isNightMode ? 'sleepy' : matched ? 'react' : 'idle'}
        />
      </group>

      {/* 3 Front Chibi 3D Choices */}
      {choices.map((critter, idx) => (
        <CritterModel
          key={`${critter.id}-${idx}`}
          critterId={critter.id}
          position={CHOICE_POSITIONS[idx] ?? [0, 0, 1.1]}
          rotationY={idx === 0 ? 0.25 : idx === 2 ? -0.25 : 0}
          scale={critter.scale * 0.88}
          action={
            isNightMode
              ? 'sleepy'
              : matched && critter.id === target.id
              ? 'react'
              : 'idle'
          }
          highlight={matched && critter.id === target.id}
          onTap={() => onTapChoice(critter, idx)}
        />
      ))}
    </group>
  );
}
