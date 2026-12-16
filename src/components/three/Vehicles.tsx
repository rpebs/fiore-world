import { useMemo, useRef } from 'react';
import { ThreeEvent, useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { PassengerId, TrafficLightState, VehicleId } from '../../types';
import { CritterModel } from './Critters';

interface VehicleTrackProps {
  vehicleId: VehicleId;
  boosting: boolean;
  trafficLight: TrafficLightState;
  washing: boolean;
  passengerId: PassengerId;
  isNightMode: boolean;
  onTapVehicle: () => void;
  onChangeTrafficLight: (state: TrafficLightState) => void;
}

const PASSENGER_SEAT: Record<VehicleId, [number, number, number]> = {
  car: [0, 0.62, -0.04],
  train: [0, 0.80, -0.26],
  plane: [0, 0.88, -0.02],
  firetruck: [0, 0.66, -0.15],
  boat: [0, 0.52, -0.08],
};

function ToyWheel({ position }: { position: [number, number, number] }) {
  return (
    <group position={position} rotation={[0, 0, Math.PI / 2]}>
      <mesh castShadow>
        <cylinderGeometry args={[0.16, 0.16, 0.1, 18]} />
        <meshStandardMaterial color="#2D2838" roughness={0.6} />
      </mesh>
      <mesh>
        <cylinderGeometry args={[0.08, 0.08, 0.11, 14]} />
        <meshStandardMaterial color="#FFF5E6" roughness={0.35} />
      </mesh>
    </group>
  );
}

function CarModel() {
  return (
    <group>
      <RoundedBox castShadow args={[0.72, 0.34, 1.15]} radius={0.1} smoothness={4} position={[0, 0.28, 0]}>
        <meshPhysicalMaterial color="#FF6B6B" roughness={0.22} clearcoat={0.85} />
      </RoundedBox>
      <RoundedBox castShadow args={[0.58, 0.28, 0.62]} radius={0.09} smoothness={4} position={[0, 0.52, -0.04]}>
        <meshPhysicalMaterial color="#FFE66D" roughness={0.25} clearcoat={0.7} />
      </RoundedBox>
      <RoundedBox args={[0.48, 0.16, 0.45]} radius={0.04} smoothness={3} position={[0, 0.53, 0.09]}>
        <meshPhysicalMaterial color="#AEE6FF" roughness={0.12} clearcoat={1} />
      </RoundedBox>
      {([-0.22, 0.22] as const).map((hx, i) => (
        <mesh key={i} position={[hx, 0.28, 0.58]}>
          <sphereGeometry args={[0.065, 10, 10]} />
          <meshStandardMaterial color="#FFF7AE" emissive="#FFE066" emissiveIntensity={0.6} />
        </mesh>
      ))}
      <ToyWheel position={[-0.38, 0.16, 0.34]} />
      <ToyWheel position={[0.38, 0.16, 0.34]} />
      <ToyWheel position={[-0.38, 0.16, -0.34]} />
      <ToyWheel position={[0.38, 0.16, -0.34]} />
    </group>
  );
}

function TrainModel() {
  const puffRef = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (puffRef.current) {
      const cycle = (state.clock.elapsedTime * 1.4) % 1;
      puffRef.current.position.y = 0.85 + cycle * 0.45;
      puffRef.current.scale.setScalar(0.7 + cycle * 0.7);
    }
  });

  return (
    <group>
      <RoundedBox castShadow args={[0.66, 0.36, 1.18]} radius={0.08} smoothness={4} position={[0, 0.28, 0]}>
        <meshPhysicalMaterial color="#4ECDC4" roughness={0.25} clearcoat={0.75} />
      </RoundedBox>
      {/* Cabin */}
      <RoundedBox castShadow args={[0.62, 0.44, 0.48]} radius={0.07} smoothness={4} position={[0, 0.6, -0.28]}>
        <meshPhysicalMaterial color="#FF9F43" roughness={0.28} clearcoat={0.6} />
      </RoundedBox>
      {/* Boiler */}
      <mesh castShadow position={[0, 0.48, 0.2]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.24, 0.24, 0.55, 18]} />
        <meshPhysicalMaterial color="#FF6B6B" roughness={0.25} clearcoat={0.75} />
      </mesh>
      {/* Chimney */}
      <mesh castShadow position={[0, 0.74, 0.34]}>
        <cylinderGeometry args={[0.1, 0.07, 0.24, 14]} />
        <meshStandardMaterial color="#2D2838" roughness={0.5} />
      </mesh>
      {/* Steam puff */}
      <mesh ref={puffRef} position={[0, 0.9, 0.34]}>
        <sphereGeometry args={[0.12, 10, 10]} />
        <meshStandardMaterial color="#FFFFFF" transparent opacity={0.8} />
      </mesh>
      <ToyWheel position={[-0.36, 0.16, 0.36]} />
      <ToyWheel position={[0.36, 0.16, 0.36]} />
      <ToyWheel position={[-0.36, 0.16, -0.34]} />
      <ToyWheel position={[0.36, 0.16, -0.34]} />
    </group>
  );
}

function PlaneModel() {
  const propRef = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (propRef.current) propRef.current.rotation.z += delta * 18;
  });

  return (
    <group position={[0, 0.65, 0]}>
      <mesh castShadow rotation={[Math.PI / 2, 0, 0]} scale={[1, 1.55, 0.95]}>
        <sphereGeometry args={[0.32, 20, 18]} />
        <meshPhysicalMaterial color="#74B9FF" roughness={0.22} clearcoat={0.85} />
      </mesh>
      {/* Wings */}
      <RoundedBox castShadow args={[1.55, 0.08, 0.38]} radius={0.04} smoothness={3} position={[0, 0.02, 0.06]}>
        <meshPhysicalMaterial color="#FFE66D" roughness={0.24} clearcoat={0.75} />
      </RoundedBox>
      {/* Tail fin */}
      <RoundedBox castShadow args={[0.08, 0.32, 0.24]} radius={0.03} smoothness={3} position={[0, 0.24, -0.38]}>
        <meshPhysicalMaterial color="#FF6B6B" roughness={0.25} clearcoat={0.75} />
      </RoundedBox>
      {/* Windshield */}
      <mesh position={[0, 0.16, 0.2]}>
        <sphereGeometry args={[0.18, 14, 12]} />
        <meshPhysicalMaterial color="#FFFFFF" roughness={0.1} clearcoat={1} />
      </mesh>
      {/* Spinning propeller */}
      <group ref={propRef} position={[0, 0, 0.52]}>
        <mesh>
          <sphereGeometry args={[0.07, 10, 10]} />
          <meshStandardMaterial color="#FF6B6B" />
        </mesh>
        <RoundedBox args={[0.56, 0.07, 0.03]} radius={0.02} smoothness={2}>
          <meshStandardMaterial color="#FFFFFF" />
        </RoundedBox>
      </group>
    </group>
  );
}

function FiretruckModel() {
  const sirenRef = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (sirenRef.current) {
      const mat = sirenRef.current.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = 0.5 + Math.abs(Math.sin(state.clock.elapsedTime * 8)) * 1.3;
    }
  });

  return (
    <group>
      <RoundedBox castShadow args={[0.74, 0.44, 1.24]} radius={0.09} smoothness={4} position={[0, 0.34, 0]}>
        <meshPhysicalMaterial color="#FF5252" roughness={0.22} clearcoat={0.85} />
      </RoundedBox>
      <RoundedBox args={[0.56, 0.2, 0.35]} radius={0.04} smoothness={3} position={[0, 0.44, 0.44]}>
        <meshPhysicalMaterial color="#AEE6FF" roughness={0.12} clearcoat={1} />
      </RoundedBox>
      {/* White ladder on roof */}
      <RoundedBox castShadow args={[0.3, 0.07, 0.78]} radius={0.02} smoothness={2} position={[0, 0.62, -0.15]}>
        <meshStandardMaterial color="#FFFDF8" roughness={0.35} />
      </RoundedBox>
      {/* Flashing siren light */}
      <mesh ref={sirenRef} position={[0, 0.64, 0.38]}>
        <cylinderGeometry args={[0.07, 0.08, 0.1, 12]} />
        <meshStandardMaterial color="#4D96FF" emissive="#38B6FF" emissiveIntensity={1} />
      </mesh>
      <ToyWheel position={[-0.38, 0.16, 0.38]} />
      <ToyWheel position={[0.38, 0.16, 0.38]} />
      <ToyWheel position={[-0.38, 0.16, -0.38]} />
      <ToyWheel position={[0.38, 0.16, -0.38]} />
    </group>
  );
}

function BoatModel() {
  return (
    <group position={[0, 0.14, 0]}>
      <RoundedBox castShadow args={[0.76, 0.3, 1.2]} radius={0.1} smoothness={4} position={[0, 0.12, 0]}>
        <meshPhysicalMaterial color="#A29BFE" roughness={0.24} clearcoat={0.8} />
      </RoundedBox>
      <RoundedBox castShadow args={[0.48, 0.26, 0.5]} radius={0.06} smoothness={3} position={[0, 0.36, -0.08]}>
        <meshStandardMaterial color="#FFFDF8" roughness={0.35} />
      </RoundedBox>
      <mesh castShadow position={[0, 0.68, 0.1]}>
        <cylinderGeometry args={[0.03, 0.03, 0.78, 10]} />
        <meshStandardMaterial color="#D99B66" />
      </mesh>
      <mesh castShadow position={[0.02, 0.76, 0.22]} rotation={[0, Math.PI / 2, 0]}>
        <coneGeometry args={[0.24, 0.56, 3]} />
        <meshStandardMaterial color="#FFE066" roughness={0.45} />
      </mesh>
    </group>
  );
}

function TrafficLight3D({
  trafficLight,
  onChangeTrafficLight,
}: {
  trafficLight: TrafficLightState;
  onChangeTrafficLight: (state: TrafficLightState) => void;
}) {
  const lights: { state: TrafficLightState; y: number; color: string }[] = [
    { state: 'red', y: 1.56, color: '#FF4D5E' },
    { state: 'yellow', y: 1.32, color: '#FFD93D' },
    { state: 'green', y: 1.08, color: '#4ADE80' },
  ];

  return (
    <group position={[2.55, 0, 0.55]} rotation={[0, -0.45, 0]}>
      {/* Base & Pole */}
      <mesh castShadow receiveShadow position={[0, 0.08, 0]}>
        <cylinderGeometry args={[0.2, 0.24, 0.16, 16]} />
        <meshStandardMaterial color="#7C8594" roughness={0.6} />
      </mesh>
      <mesh castShadow position={[0, 0.55, 0]}>
        <cylinderGeometry args={[0.065, 0.075, 0.95, 12]} />
        <meshStandardMaterial color="#9AA3B2" roughness={0.5} />
      </mesh>

      {/* Rounded Slate Signal Box */}
      <RoundedBox castShadow args={[0.36, 0.88, 0.26]} radius={0.09} smoothness={4} position={[0, 1.32, 0]}>
        <meshStandardMaterial color="#35394A" roughness={0.48} />
      </RoundedBox>

      {/* Glowing Light Lenses with Generous Hitboxes */}
      {lights.map((l) => {
        const active = trafficLight === l.state;
        return (
          <group key={l.state} position={[0, l.y, 0.13]}>
            {/* Top visor cap */}
            <mesh position={[0, 0.055, 0.03]} rotation={[0.25, 0, 0]}>
              <cylinderGeometry args={[0.095, 0.095, 0.06, 12, 1, false, 0, Math.PI]} />
              <meshStandardMaterial color="#252836" roughness={0.55} />
            </mesh>
            <mesh>
              <sphereGeometry args={[0.082, 14, 14]} />
              <meshStandardMaterial
                color={l.color}
                emissive={l.color}
                emissiveIntensity={active ? 1.4 : 0.08}
                roughness={0.22}
              />
            </mesh>
            {/* Generous invisible click sphere */}
            <mesh
              position={[0, 0, 0.04]}
              onClick={(e) => {
                e.stopPropagation();
                onChangeTrafficLight(l.state);
              }}
            >
              <sphereGeometry args={[0.24, 10, 10]} />
              <meshBasicMaterial transparent opacity={0} depthWrite={false} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

function BubbleWashCloud() {
  const groupRef = useRef<THREE.Group>(null);
  const bubbles = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => {
        const a = (i / 14) * Math.PI * 2;
        const r = 0.48 + (i % 3) * 0.18;
        return {
          angle: a,
          radius: r,
          yOffset: (i % 4) * 0.28,
          speed: 0.9 + (i % 3) * 0.35,
          size: 0.09 + (i % 3) * 0.035,
        };
      }),
    []
  );

  useFrame((state) => {
    const g = groupRef.current;
    if (!g) return;
    const t = state.clock.elapsedTime;
    g.children.forEach((child, idx) => {
      const b = bubbles[idx];
      if (!b) return;
      const cycle = (t * b.speed + b.yOffset) % 1;
      const a = b.angle + t * 0.8;
      child.position.set(
        Math.cos(a) * b.radius,
        0.22 + cycle * 1.15,
        Math.sin(a) * b.radius
      );
      const s = 0.75 + Math.sin(cycle * Math.PI) * 0.55;
      child.scale.setScalar(s);
    });
  });

  return (
    <group ref={groupRef}>
      {bubbles.map((b, idx) => (
        <mesh key={idx}>
          <sphereGeometry args={[b.size, 12, 12]} />
          <meshPhysicalMaterial
            color="#E3F7FF"
            transparent
            opacity={0.72}
            roughness={0.08}
            clearcoat={1}
          />
        </mesh>
      ))}
    </group>
  );
}

export function VehicleTrack({
  vehicleId,
  boosting,
  trafficLight,
  washing,
  passengerId,
  isNightMode,
  onTapVehicle,
  onChangeTrafficLight,
}: VehicleTrackProps) {
  const orbitRef = useRef<THREE.Group>(null);
  const angleRef = useRef(0);
  const currentSpeedRef = useRef(0.82);

  useFrame((state, delta) => {
    if (!orbitRef.current) return;
    const targetSpeed = isNightMode
      ? 0.16
      : trafficLight === 'red'
      ? 0
      : trafficLight === 'yellow'
      ? 0.34
      : boosting
      ? 2.15
      : 0.82;

    currentSpeedRef.current = THREE.MathUtils.lerp(
      currentSpeedRef.current,
      targetSpeed,
      Math.min(1, delta * 5)
    );
    angleRef.current += delta * currentSpeedRef.current;

    const r = 1.85;
    const x = Math.cos(angleRef.current) * r;
    const z = Math.sin(angleRef.current) * r;
    const t = state.clock.elapsedTime;

    const bob =
      trafficLight === 'red' && !isNightMode
        ? Math.sin(t * 14) * 0.008
        : vehicleId === 'plane'
        ? Math.sin(t * 3.5) * 0.12
        : boosting
        ? Math.abs(Math.sin(t * 12)) * 0.16
        : Math.abs(Math.sin(t * 6)) * 0.03;

    orbitRef.current.position.set(x, bob, z);
    orbitRef.current.rotation.y = -angleRef.current;
  });

  const handleTap = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onTapVehicle();
  };

  return (
    <>
      <TrafficLight3D
        trafficLight={trafficLight}
        onChangeTrafficLight={onChangeTrafficLight}
      />
      <group ref={orbitRef}>
        {/* Generous invisible collider hitbox */}
        <mesh position={[0, 0.5, 0]} onClick={handleTap}>
          <sphereGeometry args={[0.95, 12, 12]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
        {vehicleId === 'car' && <CarModel />}
        {vehicleId === 'train' && <TrainModel />}
        {vehicleId === 'plane' && <PlaneModel />}
        {vehicleId === 'firetruck' && <FiretruckModel />}
        {vehicleId === 'boat' && <BoatModel />}

        {passengerId !== 'none' && (
          <CritterModel
            critterId={passengerId}
            position={PASSENGER_SEAT[vehicleId]}
            rotationY={0}
            scale={0.42}
            action={isNightMode ? 'sleepy' : boosting || washing ? 'react' : 'idle'}
            onTap={onTapVehicle}
          />
        )}

        {washing && <BubbleWashCloud />}
      </group>
    </>
  );
}
