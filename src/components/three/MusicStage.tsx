import { useRef, useState } from 'react';
import { ThreeEvent, useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { XYLOPHONE_KEYS } from '../../data/critters';

interface MusicStageProps {
  activeSongKey: number | null;
  onTapKey: (keyIndex: number, pos: [number, number, number], color: string) => void;
  onTapDrum: (isHigh: boolean, pos: [number, number, number]) => void;
}

function XylophoneBar({
  idx,
  isSongActive,
  onTap,
}: {
  idx: number;
  isSongActive: boolean;
  onTap: (pos: [number, number, number]) => void;
}) {
  const barRef = useRef<THREE.Group>(null);
  const [pressedAt, setPressedAt] = useState(0);
  const item = XYLOPHONE_KEYS[idx];

  const x = (idx - 3.5) * 0.42;
  const barLen = 1.05 - idx * 0.06;

  useFrame(() => {
    if (!barRef.current) return;
    const isHit = isSongActive || performance.now() - pressedAt < 220;
    const targetY = isHit ? -0.065 : 0;
    const targetScale = isHit ? 1.07 : 1;
    barRef.current.position.y = THREE.MathUtils.lerp(barRef.current.position.y, targetY, 0.45);
    barRef.current.scale.setScalar(
      THREE.MathUtils.lerp(barRef.current.scale.x, targetScale, 0.35)
    );
  });

  const handleTap = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    setPressedAt(performance.now());
    onTap([x, 0.55, 0.72]);
  };

  return (
    <group ref={barRef} position={[x, 0, 0]}>
      <mesh onClick={handleTap}>
        <boxGeometry args={[0.4, 0.42, barLen + 0.25]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      <RoundedBox castShadow args={[0.34, 0.1, barLen]} radius={0.04} smoothness={3}>
        <meshPhysicalMaterial
          color={item.color}
          emissive={item.color}
          emissiveIntensity={isSongActive ? 0.55 : 0.08}
          roughness={0.22}
          clearcoat={0.85}
        />
      </RoundedBox>
      {/* Cute metallic note pins */}
      {([-barLen * 0.34, barLen * 0.34] as const).map((pz, i) => (
        <mesh key={i} position={[0, 0.055, pz]}>
          <cylinderGeometry args={[0.028, 0.028, 0.02, 10]} />
          <meshStandardMaterial color="#FFFDF8" metalness={0.6} roughness={0.2} />
        </mesh>
      ))}
    </group>
  );
}

function ToyBongo({
  position,
  isHigh,
  color,
  onTap,
}: {
  position: [number, number, number];
  isHigh: boolean;
  color: string;
  onTap: (isHigh: boolean, pos: [number, number, number]) => void;
}) {
  const ref = useRef<THREE.Group>(null);
  const [hitAt, setHitAt] = useState(0);

  useFrame(() => {
    if (!ref.current) return;
    const active = performance.now() - hitAt < 180;
    const s = active ? 0.9 : 1;
    ref.current.scale.set(1 + (1 - s) * 0.6, s, 1 + (1 - s) * 0.6);
  });

  const handleTap = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    setHitAt(performance.now());
    onTap(isHigh, [position[0], position[1] + 0.55, position[2]]);
  };

  return (
    <group ref={ref} position={position}>
      <mesh position={[0, 0.28, 0]} onClick={handleTap}>
        <cylinderGeometry args={[0.45, 0.38, 0.65, 16]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      <mesh castShadow position={[0, 0.24, 0]}>
        <cylinderGeometry args={[0.36, 0.28, 0.46, 20]} />
        <meshPhysicalMaterial color={color} roughness={0.3} clearcoat={0.6} />
      </mesh>
      <mesh position={[0, 0.48, 0]}>
        <cylinderGeometry args={[0.37, 0.37, 0.05, 22]} />
        <meshStandardMaterial color="#FFF7E8" roughness={0.45} />
      </mesh>
      <mesh position={[0, 0.46, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.37, 0.025, 10, 24]} />
        <meshStandardMaterial color="#FFE066" metalness={0.5} roughness={0.25} />
      </mesh>
    </group>
  );
}

export function MusicStage({ activeSongKey, onTapKey, onTapDrum }: MusicStageProps) {
  return (
    <group>
      {/* Colorful Rainbow Xylophone angled slightly toward camera */}
      <group position={[0.25, 0.26, 0.68]} rotation={[0.26, 0, 0]}>
        <RoundedBox castShadow receiveShadow args={[3.55, 0.14, 1.32]} radius={0.05} smoothness={3} position={[0, -0.09, 0]}>
          <meshStandardMaterial color="#E0A168" roughness={0.65} />
        </RoundedBox>
        {XYLOPHONE_KEYS.map((_, idx) => (
          <XylophoneBar
            key={idx}
            idx={idx}
            isSongActive={activeSongKey === idx}
            onTap={(pos) => onTapKey(idx, [pos[0] + 0.25, pos[1], pos[2]], XYLOPHONE_KEYS[idx].color)}
          />
        ))}
      </group>

      {/* Cute Double Toy Bongo Drums on the right */}
      <ToyBongo position={[2.35, 0, -0.35]} isHigh={false} color="#FF7F51" onTap={onTapDrum} />
      <ToyBongo position={[1.72, 0, -0.68]} isHigh={true} color="#7EC8E3" onTap={onTapDrum} />
    </group>
  );
}
