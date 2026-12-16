import { useRef } from 'react';
import { ThreeEvent, useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { GARDEN_ITEMS } from '../../data/critters';
import { FioreMood, GardenItemDef, GardenItemId } from '../../types';
import { FioreAvatar } from './FioreAvatar';

interface GardenStageProps {
  pickedIds: Record<string, boolean>;
  basketItems: GardenItemId[];
  fioreMood: FioreMood;
  isNightMode: boolean;
  holdingUmbrella?: boolean;
  onTapFiore: () => void;
  onTapGardenItem: (item: GardenItemDef) => void;
}

function FruitMesh({ id }: { id: GardenItemId }) {
  switch (id) {
    case 'apple':
      return (
        <group>
          <mesh castShadow>
            <sphereGeometry args={[0.24, 18, 16]} />
            <meshPhysicalMaterial color="#FF595E" roughness={0.22} clearcoat={0.85} />
          </mesh>
          <mesh position={[0, 0.25, 0]}>
            <cylinderGeometry args={[0.025, 0.025, 0.1, 8]} />
            <meshStandardMaterial color="#8D5B4C" />
          </mesh>
          <mesh position={[0.08, 0.26, 0]} rotation={[0, 0, -0.5]} scale={[1.3, 0.5, 0.7]}>
            <sphereGeometry args={[0.08, 10, 10]} />
            <meshStandardMaterial color="#6BCB77" />
          </mesh>
        </group>
      );
    case 'banana':
      return (
        <group rotation={[0.1, 0.2, 0.45]}>
          <mesh castShadow rotation={[0, 0, -0.3]}>
            <torusGeometry args={[0.24, 0.075, 12, 20, Math.PI * 0.85]} />
            <meshPhysicalMaterial color="#FFE066" roughness={0.32} clearcoat={0.6} />
          </mesh>
          <mesh position={[0.22, 0.08, 0]}>
            <sphereGeometry args={[0.04, 8, 8]} />
            <meshStandardMaterial color="#7C5C3E" />
          </mesh>
        </group>
      );
    case 'orange':
      return (
        <group>
          <mesh castShadow>
            <sphereGeometry args={[0.23, 18, 16]} />
            <meshPhysicalMaterial color="#FF924C" roughness={0.28} clearcoat={0.7} />
          </mesh>
          <mesh position={[0.06, 0.23, 0]} rotation={[0, 0, -0.35]} scale={[1.2, 0.45, 0.7]}>
            <sphereGeometry args={[0.075, 10, 10]} />
            <meshStandardMaterial color="#58BA63" />
          </mesh>
        </group>
      );
    case 'strawberry':
      return (
        <group>
          <mesh castShadow scale={[1, 1.2, 1]}>
            <sphereGeometry args={[0.2, 16, 14]} />
            <meshPhysicalMaterial color="#FF4D6D" roughness={0.26} clearcoat={0.75} />
          </mesh>
          {[
            [-0.08, 0.06, 0.17],
            [0.08, 0.04, 0.17],
            [0, -0.08, 0.16],
          ].map(([sx, sy, sz], i) => (
            <mesh key={i} position={[sx, sy, sz]}>
              <sphereGeometry args={[0.02, 6, 6]} />
              <meshBasicMaterial color="#FFE66D" />
            </mesh>
          ))}
          <mesh position={[0, 0.23, 0]} scale={[1.4, 0.35, 1.4]}>
            <sphereGeometry args={[0.12, 10, 10]} />
            <meshStandardMaterial color="#58BA63" />
          </mesh>
        </group>
      );
    case 'carrot':
      return (
        <group rotation={[0, 0, 0.12]}>
          <mesh castShadow rotation={[Math.PI, 0, 0]}>
            <coneGeometry args={[0.14, 0.44, 14]} />
            <meshStandardMaterial color="#FF8533" roughness={0.42} />
          </mesh>
          {[
            [-0.05, 0.28, 0, 0.3],
            [0.05, 0.28, 0, -0.3],
            [0, 0.3, 0, 0],
          ].map(([lx, ly, lz, rz], i) => (
            <mesh key={i} position={[lx, ly, lz]} rotation={[0, 0, rz]} scale={[0.5, 1.3, 0.5]}>
              <sphereGeometry args={[0.08, 8, 8]} />
              <meshStandardMaterial color="#58BA63" />
            </mesh>
          ))}
        </group>
      );
    case 'watermelon':
      return (
        <group>
          <mesh castShadow scale={[1.15, 0.96, 0.96]}>
            <sphereGeometry args={[0.26, 18, 16]} />
            <meshPhysicalMaterial color="#4CAF50" roughness={0.24} clearcoat={0.8} />
          </mesh>
          {[-0.1, 0, 0.1].map((rx, i) => (
            <mesh key={i} position={[rx, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
              <torusGeometry args={[0.245, 0.02, 8, 22]} />
              <meshStandardMaterial color="#256D2B" />
            </mesh>
          ))}
        </group>
      );
  }
}

function InteractiveGardenItem({
  item,
  picked,
  onTap,
}: {
  item: GardenItemDef;
  picked: boolean;
  onTap: () => void;
}) {
  const ref = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    const g = ref.current;
    if (!g) return;
    const t = state.clock.elapsedTime;
    const targetScale = picked ? 0.01 : 1;
    const next = THREE.MathUtils.lerp(g.scale.x, targetScale, Math.min(1, delta * 9));
    g.scale.setScalar(next);
    g.position.y = item.position[1] + Math.sin(t * 2.5 + item.position[0]) * 0.045;
    g.rotation.y = Math.sin(t * 1.4 + item.position[2]) * 0.2;
  });

  return (
    <group ref={ref} position={item.position}>
      <mesh
        onClick={(e: ThreeEvent<MouseEvent>) => {
          e.stopPropagation();
          if (!picked) onTap();
        }}
      >
        <sphereGeometry args={[0.45, 10, 10]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      <FruitMesh id={item.id} />
    </group>
  );
}

const BASKET_COLOR_MAP: Record<GardenItemId, string> = {
  apple: '#FF595E',
  banana: '#FFE066',
  orange: '#FF924C',
  strawberry: '#FF4D6D',
  carrot: '#FF8533',
  watermelon: '#4CAF50',
};

export function GardenStage({
  pickedIds,
  basketItems,
  fioreMood,
  isNightMode,
  holdingUmbrella = false,
  onTapFiore,
  onTapGardenItem,
}: GardenStageProps) {
  const visibleBasket = basketItems.slice(-12);

  return (
    <group>
      <FioreAvatar
        position={[-1.95, 0, 0.3]}
        rotationY={0.4}
        mood={isNightMode ? 'sleepy' : fioreMood}
        holdingUmbrella={holdingUmbrella}
        onTap={onTapFiore}
      />

      {/* Woven Harvest Basket */}
      <group position={[-1.02, 0, 0.72]}>
        <mesh castShadow receiveShadow position={[0, 0.16, 0]}>
          <cylinderGeometry args={[0.38, 0.28, 0.32, 20]} />
          <meshStandardMaterial color="#D99B66" roughness={0.78} />
        </mesh>
        <mesh position={[0, 0.32, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.37, 0.045, 10, 24]} />
          <meshStandardMaterial color="#BA7D48" roughness={0.72} />
        </mesh>
        <mesh position={[0, 0.36, 0]}>
          <torusGeometry args={[0.35, 0.032, 10, 22, Math.PI]} />
          <meshStandardMaterial color="#BA7D48" roughness={0.72} />
        </mesh>

        {/* Picked fruits piled visibly inside the basket */}
        {visibleBasket.map((fid, idx) => {
          const angle = (idx / Math.max(1, visibleBasket.length)) * Math.PI * 2;
          const r = idx < 4 ? 0.08 : 0.18;
          const rowY = idx >= 6 ? 0.38 : 0.29;
          return (
            <mesh
              key={`${fid}-${idx}`}
              position={[Math.cos(angle) * r, rowY, Math.sin(angle) * r]}
            >
              <sphereGeometry args={[0.09, 10, 10]} />
              <meshPhysicalMaterial color={BASKET_COLOR_MAP[fid]} roughness={0.25} clearcoat={0.7} />
            </mesh>
          );
        })}
      </group>

      {/* Lush Orchard Fruit Tree Canopy */}
      <group position={[1.15, 0, -1.08]}>
        <mesh castShadow position={[0, 0.72, 0]}>
          <cylinderGeometry args={[0.18, 0.25, 1.48, 14]} />
          <meshStandardMaterial color="#A96E47" roughness={0.85} />
        </mesh>
        <mesh castShadow position={[0, 1.54, 0]} scale={[1.48, 0.88, 0.85]}>
          <sphereGeometry args={[0.92, 18, 16]} />
          <meshStandardMaterial color="#58BA63" roughness={0.72} />
        </mesh>
        <mesh castShadow position={[-0.78, 1.38, 0.08]} scale={[1, 0.88, 0.82]}>
          <sphereGeometry args={[0.62, 14, 14]} />
          <meshStandardMaterial color="#68C872" roughness={0.72} />
        </mesh>
        <mesh castShadow position={[0.78, 1.38, 0.08]} scale={[1, 0.88, 0.82]}>
          <sphereGeometry args={[0.6, 14, 14]} />
          <meshStandardMaterial color="#4CAE58" roughness={0.72} />
        </mesh>
      </group>

      {/* Raised Wooden Veggie & Melon Garden Bed */}
      <group position={[1.05, 0.08, 0.78]}>
        <RoundedBox receiveShadow castShadow args={[2.35, 0.22, 0.82]} radius={0.07} smoothness={3}>
          <meshStandardMaterial color="#C88A55" roughness={0.82} />
        </RoundedBox>
        <RoundedBox receiveShadow args={[2.16, 0.18, 0.64]} radius={0.03} smoothness={2} position={[0, 0.05, 0]}>
          <meshStandardMaterial color="#7B5038" roughness={0.92} />
        </RoundedBox>
      </group>

      {/* 6 Interactive Chibi Fruits & Veggies */}
      {GARDEN_ITEMS.map((item) => (
        <InteractiveGardenItem
          key={item.id}
          item={item}
          picked={Boolean(pickedIds[item.id])}
          onTap={() => onTapGardenItem(item)}
        />
      ))}
    </group>
  );
}
