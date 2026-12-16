import { useMemo, useRef } from 'react';
import { ThreeEvent, useFrame } from '@react-three/fiber';
import { Float, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { COLOR_ITEMS } from '../../data/critters';
import { ColorShapeItem } from '../../types';

interface ColorBalloonsProps {
  poppedIds: Record<string, boolean>;
  onTapBalloon: (item: ColorShapeItem, pos: [number, number, number]) => void;
}

const BALLOON_SLOTS: [number, number, number][] = [
  [-1.95, 1.35, 0.25],
  [-0.7, 1.72, -0.35],
  [0.7, 1.72, -0.35],
  [1.95, 1.35, 0.25],
  [-1.15, 0.85, 0.95],
  [1.15, 0.85, 0.95],
];

function BalloonFace() {
  return (
    <group position={[0, 0.02, 0.38]}>
      {([-0.1, 0.1] as const).map((ex, i) => (
        <group key={i} position={[ex, 0.04, 0]}>
          <mesh>
            <sphereGeometry args={[0.036, 10, 10]} />
            <meshBasicMaterial color="#1F191C" />
          </mesh>
          <mesh position={[-0.01, 0.012, 0.028]}>
            <sphereGeometry args={[0.012, 6, 6]} />
            <meshBasicMaterial color="#FFFFFF" />
          </mesh>
        </group>
      ))}
      <mesh position={[0, -0.05, 0]} rotation={[0.1, 0, Math.PI]}>
        <torusGeometry args={[0.042, 0.011, 8, 14, Math.PI]} />
        <meshBasicMaterial color="#1F191C" />
      </mesh>
    </group>
  );
}

function ShapeBalloon({
  item,
  position,
  popped,
  onTap,
}: {
  item: ColorShapeItem;
  position: [number, number, number];
  popped: boolean;
  onTap: () => void;
}) {
  const scaleRef = useRef<THREE.Group>(null);

  const heartGeo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, 0.14);
    s.bezierCurveTo(0.22, 0.42, 0.56, 0.2, 0.34, -0.12);
    s.bezierCurveTo(0.18, -0.32, 0.05, -0.4, 0, -0.46);
    s.bezierCurveTo(-0.05, -0.4, -0.18, -0.32, -0.34, -0.12);
    s.bezierCurveTo(-0.56, 0.2, -0.22, 0.42, 0, 0.14);
    const geo = new THREE.ExtrudeGeometry(s, {
      depth: 0.2,
      bevelEnabled: true,
      bevelThickness: 0.12,
      bevelSize: 0.08,
      bevelSegments: 4,
    });
    geo.center();
    return geo;
  }, []);

  const starGeo = useMemo(() => {
    const s = new THREE.Shape();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const r = i % 2 === 0 ? 0.44 : 0.21;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) s.moveTo(x, y);
      else s.lineTo(x, y);
    }
    s.closePath();
    const geo = new THREE.ExtrudeGeometry(s, {
      depth: 0.18,
      bevelEnabled: true,
      bevelThickness: 0.1,
      bevelSize: 0.06,
      bevelSegments: 4,
    });
    geo.center();
    return geo;
  }, []);

  useFrame((_, delta) => {
    if (scaleRef.current) {
      const target = popped ? 0.01 : 1;
      const cur = scaleRef.current.scale.x;
      const next = THREE.MathUtils.lerp(cur, target, Math.min(1, delta * 11));
      scaleRef.current.scale.setScalar(next);
      scaleRef.current.visible = next > 0.05;
    }
  });

  const handleTap = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (!popped) onTap();
  };

  return (
    <group position={position}>
      <Float speed={2.2} rotationIntensity={0.22} floatIntensity={0.45}>
        <group ref={scaleRef}>
          {/* Big invisible touch hitbox */}
          <mesh onClick={handleTap}>
            <sphereGeometry args={[0.68, 12, 12]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} />
          </mesh>

          {item.shapeId === 'heart' && (
            <mesh castShadow geometry={heartGeo}>
              <meshPhysicalMaterial color={item.hex} roughness={0.14} clearcoat={0.95} />
            </mesh>
          )}
          {item.shapeId === 'star' && (
            <mesh castShadow geometry={starGeo}>
              <meshPhysicalMaterial color={item.hex} roughness={0.14} clearcoat={0.95} />
            </mesh>
          )}
          {item.shapeId === 'sphere' && (
            <mesh castShadow scale={[1, 1.12, 1]}>
              <sphereGeometry args={[0.4, 24, 20]} />
              <meshPhysicalMaterial color={item.hex} roughness={0.14} clearcoat={0.95} />
            </mesh>
          )}
          {item.shapeId === 'cube' && (
            <RoundedBox castShadow args={[0.7, 0.7, 0.7]} radius={0.14} smoothness={4}>
              <meshPhysicalMaterial color={item.hex} roughness={0.14} clearcoat={0.95} />
            </RoundedBox>
          )}
          {item.shapeId === 'diamond' && (
            <mesh castShadow scale={[0.92, 1.22, 0.92]}>
              <octahedronGeometry args={[0.42, 0]} />
              <meshPhysicalMaterial color={item.hex} roughness={0.14} clearcoat={0.95} />
            </mesh>
          )}
          {item.shapeId === 'cone' && (
            <mesh castShadow>
              <coneGeometry args={[0.4, 0.78, 20]} />
              <meshPhysicalMaterial color={item.hex} roughness={0.14} clearcoat={0.95} />
            </mesh>
          )}

          <BalloonFace />

          {/* Delicate white balloon string */}
          <mesh position={[0, -0.68, 0]}>
            <cylinderGeometry args={[0.012, 0.012, 0.62, 6]} />
            <meshStandardMaterial color="#FFFFFF" />
          </mesh>
        </group>
      </Float>
    </group>
  );
}

export function ColorBalloons({
  poppedIds,
  onTapBalloon,
}: ColorBalloonsProps) {
  return (
    <group>
      {COLOR_ITEMS.map((item, idx) => (
        <ShapeBalloon
          key={item.colorId}
          item={item}
          position={BALLOON_SLOTS[idx]}
          popped={Boolean(poppedIds[item.colorId])}
          onTap={() => onTapBalloon(item, BALLOON_SLOTS[idx])}
        />
      ))}
    </group>
  );
}
