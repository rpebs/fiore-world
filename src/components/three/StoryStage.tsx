import { useRef } from 'react';
import { ThreeEvent, useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { FioreMood, StoryPageDef } from '../../types';
import { FioreAvatar } from './FioreAvatar';
import { CritterModel } from './Critters';

interface StoryStageProps {
  page: StoryPageDef;
  fioreMood: FioreMood;
  isNightMode: boolean;
  holdingUmbrella?: boolean;
  onTapScene: () => void;
  onTapFiore: () => void;
}

function StoryEgg({ hatched, onTap }: { hatched: boolean; onTap: () => void }) {
  const ref = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime;
    ref.current.rotation.z = hatched ? Math.sin(t * 10) * 0.14 : Math.sin(t * 2.5) * 0.08;
  });

  return (
    <group ref={ref} position={[0.68, 0, 0.28]}>
      <mesh
        position={[0, 0.42, 0]}
        onClick={(e: ThreeEvent<MouseEvent>) => {
          e.stopPropagation();
          onTap();
        }}
      >
        <sphereGeometry args={[0.7, 10, 10]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      <mesh castShadow position={[0, 0.42, 0]} scale={[0.96, 1.25, 0.96]}>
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
        <group position={[0, 0.88, 0]}>
          <CritterModel critterId="trex" position={[0, 0, 0]} scale={0.52} action="react" onTap={onTap} />
        </group>
      )}
    </group>
  );
}

function StoryCarWithCat({ onTap }: { onTap: () => void }) {
  const carRef = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (carRef.current) {
      carRef.current.position.y = Math.abs(Math.sin(state.clock.elapsedTime * 7)) * 0.05;
    }
  });
  return (
    <group ref={carRef} position={[0.78, 0, 0.28]} rotation={[0, -0.35, 0]}>
      <RoundedBox castShadow args={[0.8, 0.36, 1.25]} radius={0.1} smoothness={4} position={[0, 0.28, 0]}>
        <meshPhysicalMaterial color="#FF6B6B" roughness={0.22} clearcoat={0.85} />
      </RoundedBox>
      <RoundedBox castShadow args={[0.62, 0.28, 0.65]} radius={0.09} smoothness={4} position={[0, 0.52, -0.04]}>
        <meshPhysicalMaterial color="#FFE66D" roughness={0.25} clearcoat={0.7} />
      </RoundedBox>
      <CritterModel critterId="cat" position={[0, 0.64, -0.04]} scale={0.5} action="react" onTap={onTap} />
    </group>
  );
}

function StoryZzz({ pos }: { pos: [number, number, number] }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime;
    ref.current.children.forEach((c, idx) => {
      const cyc = (t * 0.45 + idx * 0.3) % 1;
      c.position.set(idx * 0.18, cyc * 0.65, 0);
      c.scale.setScalar(0.6 + cyc * 0.5);
    });
  });
  return (
    <group ref={ref} position={pos}>
      {[0.07, 0.095, 0.12].map((r, i) => (
        <mesh key={i}>
          <sphereGeometry args={[r, 10, 10]} />
          <meshBasicMaterial color="#FFF6B3" transparent opacity={0.88} />
        </mesh>
      ))}
    </group>
  );
}

export function StoryStage({
  page,
  fioreMood,
  isNightMode,
  holdingUmbrella = false,
  onTapScene,
  onTapFiore,
}: StoryStageProps) {
  const sleepy = isNightMode || page.isNight;
  const fioreDisplayMood: FioreMood = sleepy
    ? 'sleepy'
    : page.sceneType === 'dance_dino' || page.sceneType === 'dance_friends'
    ? 'dance'
    : 'happy';

  return (
    <group>
      <FioreAvatar
        position={[-1.45, 0, 0.25]}
        rotationY={0.34}
        mood={fioreDisplayMood === 'happy' ? (fioreMood === 'idle' ? 'happy' : fioreMood) : fioreDisplayMood}
        holdingUmbrella={holdingUmbrella && !sleepy}
        onTap={onTapFiore}
      />

      {page.sceneType === 'egg_closed' && <StoryEgg hatched={false} onTap={onTapScene} />}
      {page.sceneType === 'egg_hatch' && <StoryEgg hatched onTap={onTapScene} />}

      {page.sceneType === 'feed_dino' && (
        <group position={[0.75, 0, 0.25]}>
          <CritterModel critterId="trex" scale={1.06} rotationY={-0.25} action="eat" onTap={onTapScene} />
          <mesh position={[-0.45, 0.42, 0.42]}>
            <sphereGeometry args={[0.15, 12, 12]} />
            <meshStandardMaterial color="#FF595E" roughness={0.35} />
          </mesh>
        </group>
      )}

      {page.sceneType === 'dance_dino' && (
        <CritterModel
          critterId="trex"
          position={[0.75, 0, 0.25]}
          rotationY={-0.22}
          scale={1.08}
          action="dance"
          onTap={onTapScene}
        />
      )}

      {page.sceneType === 'car_cat' && <StoryCarWithCat onTap={onTapScene} />}

      {(page.sceneType === 'cat_duck' || page.sceneType === 'dance_friends') && (
        <group>
          <CritterModel
            critterId="cat"
            position={[0.32, 0, 0.25]}
            rotationY={-0.15}
            scale={0.86}
            action={page.sceneType === 'dance_friends' ? 'dance' : 'react'}
            onTap={onTapScene}
          />
          <CritterModel
            critterId="duck"
            position={[1.55, 0, 0.3]}
            rotationY={-0.3}
            scale={0.84}
            action={page.sceneType === 'dance_friends' ? 'dance' : 'react'}
            onTap={onTapScene}
          />
        </group>
      )}

      {page.sceneType === 'sleep_friends' && (
        <group>
          <CritterModel critterId="cat" position={[0.35, 0, 0.25]} scale={0.84} action="sleepy" onTap={onTapScene} />
          <CritterModel critterId="duck" position={[1.5, 0, 0.3]} scale={0.82} action="sleepy" onTap={onTapScene} />
          <StoryZzz pos={[0.85, 1.15, 0.3]} />
        </group>
      )}

      {page.sceneType === 'brush_panda' && (
        <group position={[0.75, 0, 0.25]}>
          <CritterModel critterId="panda" scale={1.08} rotationY={-0.24} action="react" onTap={onTapScene} />
          <RoundedBox args={[0.56, 0.08, 0.06]} radius={0.03} position={[-0.08, 0.72, 0.56]} rotation={[0, -0.2, -0.15]}>
            <meshPhysicalMaterial color="#4EE2C0" roughness={0.22} clearcoat={0.85} />
          </RoundedBox>
        </group>
      )}

      {(page.sceneType === 'night_sky' || page.sceneType === 'sleep_panda') && (
        <group position={[0.75, 0, 0.25]}>
          <RoundedBox args={[0.92, 0.1, 0.65]} radius={0.04} position={[0, 0.05, 0]}>
            <meshStandardMaterial color="#DCD0FF" roughness={0.8} />
          </RoundedBox>
          <CritterModel
            critterId="panda"
            position={[0, 0.08, 0]}
            scale={1.04}
            rotationY={-0.2}
            action="sleepy"
            onTap={onTapScene}
          />
          <StoryZzz pos={[0, 1.2, 0.2]} />
        </group>
      )}

      {page.sceneType === 'goodnight_all' && (
        <group>
          <CritterModel critterId="panda" position={[0.3, 0, 0.22]} scale={0.84} action="sleepy" onTap={onTapScene} />
          <CritterModel critterId="trex" position={[1.52, 0, 0.26]} scale={0.82} action="sleepy" onTap={onTapScene} />
          <StoryZzz pos={[0.9, 1.2, 0.25]} />
        </group>
      )}
    </group>
  );
}
