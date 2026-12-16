import { useEffect, useMemo, useRef } from 'react';
import { ThreeEvent, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { FioreMood } from '../../types';

interface FioreAvatarProps {
  position?: [number, number, number];
  rotationY?: number;
  mood: FioreMood;
  holdingUmbrella?: boolean;
  onTap?: () => void;
}

const SKIN_COLOR = '#FFE0C6';
const SKIN_WARM_EMISSIVE = '#4A2515';
const HAIR_COLOR = '#241C1B';
const DRESS_COLOR = '#7F6FC4';
const BEAD_WHITE = '#FAF8FF';
const BLUSH_COLOR = '#FF99AD';

function createCorduroyTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = DRESS_COLOR;
    ctx.fillRect(0, 0, 256, 256);
    for (let x = 0; x < 256; x += 8) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.fillRect(x, 0, 3, 256);
      ctx.fillStyle = 'rgba(42, 29, 92, 0.16)';
      ctx.fillRect(x + 4, 0, 3, 256);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(7, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function FioreAvatar({
  position = [-1.45, 0, 0.25],
  rotationY = 0.3,
  mood,
  holdingUmbrella = false,
  onTap,
}: FioreAvatarProps) {
  const rootRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const leftEyeRef = useRef<THREE.Group>(null);
  const rightEyeRef = useRef<THREE.Group>(null);
  const bouncePhase = useRef(0);

  const corduroyTex = useMemo(() => createCorduroyTexture(), []);

  useEffect(() => {
    return () => {
      corduroyTex.dispose();
    };
  }, [corduroyTex]);

  const necklineBeads = useMemo(() => {
    const pts: [number, number, number][] = [];
    for (let i = 0; i <= 6; i++) {
      const t = i / 6;
      pts.push([-0.14 * t, 0.67 + 0.095 * t, 0.16 - 0.03 * t]);
      pts.push([0.14 * t, 0.67 + 0.095 * t, 0.16 - 0.03 * t]);
    }
    for (let i = 1; i <= 5; i++) {
      pts.push([0.025, 0.67 - i * 0.032, 0.17 + i * 0.005]);
    }
    return pts;
  }, []);

  const pocketBeads = useMemo(() => {
    const pts: [number, number, number][] = [];
    [-1, 1].forEach((side) => {
      for (let i = 0; i <= 7; i++) {
        const angle = (i / 7) * Math.PI;
        const px = side * 0.145 + Math.cos(angle) * 0.058;
        const py = 0.48 - Math.sin(angle) * 0.048;
        const pz = 0.222 + Math.sin(angle) * 0.015;
        pts.push([px, py, pz]);
      }
    });
    return pts;
  }, []);

  const pleatAngles = useMemo(
    () => Array.from({ length: 12 }, (_, i) => (i / 12) * Math.PI * 2),
    []
  );

  // Smooth curved blunt bangs made of overlapping rounded strands (no boxy edges)
  const bangsStrands = useMemo(() => {
    const strands: { x: number; z: number; rotY: number; len: number }[] = [];
    const count = 13;
    for (let i = 0; i < count; i++) {
      const t = (i / (count - 1)) * 2 - 1;
      const angle = t * 0.68;
      strands.push({
        x: Math.sin(angle) * 0.265,
        z: Math.cos(angle) * 0.27,
        rotY: angle,
        len: 0.105 - Math.abs(t) * 0.015,
      });
    }
    return strands;
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const root = rootRef.current;
    const head = headRef.current;
    const leftArm = leftArmRef.current;
    const rightArm = rightArmRef.current;

    if (!root || !head || !leftArm || !rightArm) return;

    if (mood === 'celebrate' || mood === 'happy') {
      bouncePhase.current += delta * (mood === 'celebrate' ? 10 : 7.5);
      const hop = Math.abs(Math.sin(bouncePhase.current)) * (mood === 'celebrate' ? 0.22 : 0.14);
      root.position.y = position[1] + hop;
      root.scale.set(1 + hop * 0.18, 1 - hop * 0.12, 1 + hop * 0.18);

      head.rotation.z = Math.sin(t * 7) * 0.08;
      head.rotation.x = -0.06;

      leftArm.rotation.z = 1.9 + Math.sin(t * 11) * 0.45;
      rightArm.rotation.z = -1.9 - Math.sin(t * 11) * 0.45;
      leftArm.rotation.x = -0.3;
      rightArm.rotation.x = -0.3;
    } else if (mood === 'dance') {
      const groove = Math.abs(Math.sin(t * 6.4)) * 0.1;
      root.position.y = position[1] + groove;
      root.scale.set(1 + groove * 0.15, 1 - groove * 0.1, 1 + groove * 0.15);
      root.rotation.y = rotationY + Math.sin(t * 3.2) * 0.18;

      head.rotation.z = Math.sin(t * 6.4) * 0.11;
      head.rotation.x = Math.cos(t * 6.4) * 0.05;

      leftArm.rotation.z = 1.1 + Math.sin(t * 6.4) * 0.55;
      rightArm.rotation.z = -1.1 + Math.sin(t * 6.4) * 0.55;
      leftArm.rotation.x = -0.25;
      rightArm.rotation.x = -0.25;
    } else if (mood === 'sleepy') {
      root.position.y = position[1] + Math.sin(t * 1.4) * 0.015;
      root.scale.set(1, 1 + Math.sin(t * 1.4) * 0.015, 1);

      head.rotation.x = 0.15 + Math.sin(t * 1.2) * 0.04;
      head.rotation.z = Math.sin(t * 0.9) * 0.05;

      leftArm.rotation.z = 0.25;
      rightArm.rotation.z = -0.25;
      leftArm.rotation.x = 0.05;
      rightArm.rotation.x = 0.05;
    } else {
      bouncePhase.current = 0;
      const breath = Math.sin(t * 2.4) * 0.02;
      root.position.y = position[1] + Math.max(0, breath * 0.5);
      root.scale.set(1, 1 + breath * 0.5, 1);
      root.rotation.y = rotationY;

      head.rotation.z = Math.sin(t * 1.5) * 0.05;
      head.rotation.x = Math.sin(t * 1.1) * 0.03;

      leftArm.rotation.z = 0.36 + Math.sin(t * 2.2) * 0.07;
      rightArm.rotation.z = holdingUmbrella ? -2.25 : -0.36 - Math.sin(t * 2.2) * 0.07;
      leftArm.rotation.x = 0;
      rightArm.rotation.x = holdingUmbrella ? -0.22 : 0;
    }

    if (holdingUmbrella && mood !== 'idle') {
      rightArm.rotation.z = -2.25;
      rightArm.rotation.x = -0.22;
    }

    const blinkCycle = t % 4.0;
    const isBlinking = blinkCycle > 3.84;
    const eyeScaleY = mood === 'sleepy' ? 0.12 : isBlinking ? 0.1 : 1;
    if (leftEyeRef.current && rightEyeRef.current) {
      leftEyeRef.current.scale.y = THREE.MathUtils.lerp(leftEyeRef.current.scale.y, eyeScaleY, 0.38);
      rightEyeRef.current.scale.y = THREE.MathUtils.lerp(rightEyeRef.current.scale.y, eyeScaleY, 0.38);
    }
  });

  const handleTap = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onTap?.();
  };

  const showTongue = mood === 'happy' || mood === 'celebrate' || mood === 'dance';

  return (
    <group ref={rootRef} position={position} rotation={[0, rotationY, 0]}>
      {/* Generous invisible touch hitbox */}
      <mesh position={[0, 0.72, 0]} onClick={handleTap}>
        <capsuleGeometry args={[0.5, 0.9, 6, 12]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      {/* Barefoot legs & rounded toddler feet */}
      {([-0.105, 0.105] as const).map((lx, idx) => (
        <group key={idx} position={[lx, 0.16, 0]}>
          <mesh castShadow position={[0, 0.06, 0]}>
            <capsuleGeometry args={[0.068, 0.16, 10, 14]} />
            <meshPhysicalMaterial
              color={SKIN_COLOR}
              emissive={SKIN_WARM_EMISSIVE}
              emissiveIntensity={0.08}
              roughness={0.5}
              sheen={0.25}
              sheenColor="#FFF0E5"
            />
          </mesh>
          <mesh castShadow position={[0, -0.1, 0.038]} scale={[0.98, 0.64, 1.38]}>
            <sphereGeometry args={[0.074, 14, 12]} />
            <meshPhysicalMaterial
              color={SKIN_COLOR}
              emissive={SKIN_WARM_EMISSIVE}
              emissiveIntensity={0.08}
              roughness={0.5}
              sheen={0.25}
              sheenColor="#FFF0E5"
            />
          </mesh>
        </group>
      ))}

      {/* Sleeveless A-line lavender-purple corduroy dress with pleated hem */}
      <group>
        <mesh castShadow receiveShadow position={[0, 0.46, 0]}>
          <cylinderGeometry args={[0.165, 0.32, 0.56, 28]} />
          <meshStandardMaterial
            map={corduroyTex}
            color="#FFFFFF"
            roughness={0.76}
            metalness={0.02}
          />
        </mesh>

        {/* Subtle skirt pleat ridges around lower hem */}
        {pleatAngles.map((a, idx) => (
          <mesh
            key={idx}
            position={[Math.cos(a) * 0.285, 0.25, Math.sin(a) * 0.285]}
            rotation={[0, -a, 0]}
            scale={[0.4, 1.2, 0.7]}
          >
            <capsuleGeometry args={[0.026, 0.13, 6, 8]} />
            <meshStandardMaterial map={corduroyTex} color="#FFFFFF" roughness={0.78} />
          </mesh>
        ))}

        {/* Shoulder straps */}
        {([-0.138, 0.138] as const).map((sx, idx) => (
          <mesh
            key={idx}
            castShadow
            position={[sx, 0.74, 0]}
            rotation={[0, 0, sx < 0 ? 0.16 : -0.16]}
          >
            <capsuleGeometry args={[0.042, 0.09, 6, 10]} />
            <meshStandardMaterial map={corduroyTex} color="#FFFFFF" roughness={0.76} />
          </mesh>
        ))}

        {/* Rounded pocket flaps on left & right */}
        {([-1, 1] as const).map((side, idx) => (
          <mesh
            key={idx}
            castShadow
            position={[side * 0.145, 0.48, 0.205]}
            rotation={[-0.22, side * 0.25, 0]}
            scale={[1, 0.8, 0.36]}
          >
            <sphereGeometry args={[0.07, 16, 14]} />
            <meshStandardMaterial map={corduroyTex} color="#FFFFFF" roughness={0.74} />
          </mesh>
        ))}

        {/* Two glossy white pearl buttons */}
        {[0.635, 0.568].map((by, idx) => (
          <mesh key={idx} position={[0, by, 0.175]} scale={[1, 1, 0.6]}>
            <sphereGeometry args={[0.022, 14, 12]} />
            <meshPhysicalMaterial color="#FFFFFF" roughness={0.15} clearcoat={0.9} />
          </mesh>
        ))}

        {/* White scalloped/beaded trim */}
        {necklineBeads.map((pt, idx) => (
          <mesh key={`nb-${idx}`} position={pt}>
            <sphereGeometry args={[0.0115, 8, 8]} />
            <meshStandardMaterial color={BEAD_WHITE} roughness={0.35} />
          </mesh>
        ))}
        {pocketBeads.map((pt, idx) => (
          <mesh key={`pb-${idx}`} position={pt}>
            <sphereGeometry args={[0.0105, 8, 8]} />
            <meshStandardMaterial color={BEAD_WHITE} roughness={0.35} />
          </mesh>
        ))}
      </group>

      {/* Left Arm */}
      <group ref={leftArmRef} position={[-0.215, 0.71, 0]}>
        <mesh castShadow position={[-0.04, -0.11, 0]} rotation={[0, 0, 0.12]}>
          <capsuleGeometry args={[0.054, 0.18, 10, 14]} />
          <meshPhysicalMaterial
            color={SKIN_COLOR}
            emissive={SKIN_WARM_EMISSIVE}
            emissiveIntensity={0.08}
            roughness={0.5}
            sheen={0.25}
            sheenColor="#FFF0E5"
          />
        </mesh>
        <mesh castShadow position={[-0.06, -0.23, 0.01]}>
          <sphereGeometry args={[0.056, 14, 12]} />
          <meshPhysicalMaterial
            color={SKIN_COLOR}
            emissive={SKIN_WARM_EMISSIVE}
            emissiveIntensity={0.08}
            roughness={0.5}
            sheen={0.25}
            sheenColor="#FFF0E5"
          />
        </mesh>
      </group>

      {/* Right Arm with silver bangle bracelet */}
      <group ref={rightArmRef} position={[0.215, 0.71, 0]}>
        <mesh castShadow position={[0.04, -0.11, 0]} rotation={[0, 0, -0.12]}>
          <capsuleGeometry args={[0.054, 0.18, 10, 14]} />
          <meshPhysicalMaterial
            color={SKIN_COLOR}
            emissive={SKIN_WARM_EMISSIVE}
            emissiveIntensity={0.08}
            roughness={0.5}
            sheen={0.25}
            sheenColor="#FFF0E5"
          />
        </mesh>
        <mesh position={[0.056, -0.185, 0.005]} rotation={[Math.PI / 2, 0, -0.12]}>
          <torusGeometry args={[0.057, 0.012, 12, 22]} />
          <meshStandardMaterial color="#EEF3F8" metalness={0.85} roughness={0.16} />
        </mesh>
        <mesh castShadow position={[0.06, -0.23, 0.01]}>
          <sphereGeometry args={[0.056, 14, 12]} />
          <meshPhysicalMaterial
            color={SKIN_COLOR}
            emissive={SKIN_WARM_EMISSIVE}
            emissiveIntensity={0.08}
            roughness={0.5}
            sheen={0.25}
            sheenColor="#FFF0E5"
          />
        </mesh>

        {/* Cute Lavender Umbrella when raining */}
        {holdingUmbrella && (
          <group position={[0.1, -0.24, 0.02]} rotation={[0.18, 0, 2.25]}>
            {/* Wooden/cream umbrella shaft */}
            <mesh position={[0, 0.44, 0]}>
              <cylinderGeometry args={[0.015, 0.015, 0.88, 10]} />
              <meshStandardMaterial color="#FFFDF8" roughness={0.4} />
            </mesh>
            {/* Rounded glossy purple umbrella canopy */}
            <mesh castShadow position={[0, 0.72, 0]} scale={[1.05, 0.56, 1.05]}>
              <sphereGeometry args={[0.46, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.52]} />
              <meshPhysicalMaterial
                color="#8E7BE0"
                roughness={0.22}
                clearcoat={0.85}
                side={THREE.DoubleSide}
              />
            </mesh>
            {/* Top pearl ferrule */}
            <mesh position={[0, 0.99, 0]}>
              <sphereGeometry args={[0.032, 10, 10]} />
              <meshPhysicalMaterial color="#FFE066" roughness={0.2} clearcoat={0.9} />
            </mesh>
          </group>
        )}
      </group>

      {/* Neck */}
      <mesh position={[0, 0.79, 0]}>
        <cylinderGeometry args={[0.075, 0.088, 0.1, 16]} />
        <meshPhysicalMaterial
          color={SKIN_COLOR}
          emissive={SKIN_WARM_EMISSIVE}
          emissiveIntensity={0.08}
          roughness={0.5}
        />
      </mesh>

      {/* Head Group */}
      <group ref={headRef} position={[0, 1.035, 0]}>
        <mesh castShadow scale={[1.07, 0.99, 0.97]}>
          <sphereGeometry args={[0.315, 32, 28]} />
          <meshPhysicalMaterial
            color={SKIN_COLOR}
            emissive={SKIN_WARM_EMISSIVE}
            emissiveIntensity={0.08}
            roughness={0.48}
            sheen={0.28}
            sheenColor="#FFF0E5"
          />
        </mesh>

        {/* Ears + pearl stud earrings */}
        {([-1, 1] as const).map((side, idx) => (
          <group key={idx} position={[side * 0.315, -0.02, -0.01]}>
            <mesh scale={[0.65, 1, 0.8]}>
              <sphereGeometry args={[0.058, 14, 12]} />
              <meshPhysicalMaterial
                color={SKIN_COLOR}
                emissive={SKIN_WARM_EMISSIVE}
                emissiveIntensity={0.08}
                roughness={0.5}
              />
            </mesh>
            <mesh position={[side * 0.012, -0.032, 0.024]}>
              <sphereGeometry args={[0.018, 12, 10]} />
              <meshPhysicalMaterial color="#FFFFFF" roughness={0.15} clearcoat={0.9} />
            </mesh>
          </group>
        ))}

        {/* Rosy toddler cheeks */}
        {([-0.18, 0.18] as const).map((cx, idx) => (
          <mesh key={idx} position={[cx, -0.048, 0.258]} scale={[1.3, 0.85, 0.35]}>
            <sphereGeometry args={[0.052, 14, 12]} />
            <meshStandardMaterial color={BLUSH_COLOR} roughness={0.75} transparent opacity={0.68} />
          </mesh>
        ))}

        {/* Delicate Eyebrows */}
        {([-0.105, 0.105] as const).map((ex, idx) => (
          <mesh
            key={idx}
            position={[ex, 0.075, 0.27]}
            rotation={[0, ex < 0 ? -0.2 : 0.2, ex < 0 ? 0.12 : -0.12]}
          >
            <capsuleGeometry args={[0.008, 0.048, 6, 8]} />
            <meshStandardMaterial color={HAIR_COLOR} roughness={0.6} />
          </mesh>
        ))}

        {/* Layered Kawaii Eyes with double catchlights */}
        <group ref={leftEyeRef} position={[-0.105, 0.015, 0.272]}>
          <mesh position={[0, 0, -0.006]} scale={[1.15, 1.2, 0.45]}>
            <sphereGeometry args={[0.043, 14, 14]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.25} />
          </mesh>
          <mesh scale={[1, 1.08, 0.65]}>
            <sphereGeometry args={[0.036, 16, 16]} />
            <meshPhysicalMaterial color="#241713" roughness={0.12} clearcoat={1} />
          </mesh>
          <mesh position={[-0.012, 0.014, 0.023]}>
            <sphereGeometry args={[0.0115, 10, 10]} />
            <meshBasicMaterial color="#FFFFFF" />
          </mesh>
          <mesh position={[0.012, -0.011, 0.023]}>
            <sphereGeometry args={[0.006, 8, 8]} />
            <meshBasicMaterial color="#FFFFFF" />
          </mesh>
        </group>

        <group ref={rightEyeRef} position={[0.105, 0.015, 0.272]}>
          <mesh position={[0, 0, -0.006]} scale={[1.15, 1.2, 0.45]}>
            <sphereGeometry args={[0.043, 14, 14]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.25} />
          </mesh>
          <mesh scale={[1, 1.08, 0.65]}>
            <sphereGeometry args={[0.036, 16, 16]} />
            <meshPhysicalMaterial color="#241713" roughness={0.12} clearcoat={1} />
          </mesh>
          <mesh position={[-0.012, 0.014, 0.023]}>
            <sphereGeometry args={[0.0115, 10, 10]} />
            <meshBasicMaterial color="#FFFFFF" />
          </mesh>
          <mesh position={[0.012, -0.011, 0.023]}>
            <sphereGeometry args={[0.006, 8, 8]} />
            <meshBasicMaterial color="#FFFFFF" />
          </mesh>
        </group>

        {/* Button nose */}
        <mesh position={[0, -0.028, 0.302]} scale={[1.12, 0.85, 0.9]}>
          <sphereGeometry args={[0.026, 14, 12]} />
          <meshPhysicalMaterial color="#E2AA85" roughness={0.55} />
        </mesh>

        {/* Cheerful toddler smile + playful pink tongue peek */}
        <group position={[0, -0.095, 0.276]}>
          <mesh
            rotation={[0.15, 0, Math.PI]}
            scale={[1.15, showTongue ? 1.45 : 0.98, 0.8]}
          >
            <torusGeometry args={[0.048, 0.013, 10, 18, Math.PI]} />
            <meshStandardMaterial color="#B5495B" roughness={0.42} />
          </mesh>
          {showTongue && (
            <mesh position={[0, -0.028, 0.012]} scale={[1.1, 0.85, 0.6]}>
              <sphereGeometry args={[0.024, 12, 10]} />
              <meshStandardMaterial color="#FF7F9E" roughness={0.45} />
            </mesh>
          )}
        </group>

        {/* Glossy hair crown & back cap */}
        <mesh castShadow position={[0, 0.06, -0.03]} scale={[1.1, 1.04, 1.06]}>
          <sphereGeometry args={[0.318, 28, 24, 0, Math.PI * 2, 0, Math.PI * 0.64]} />
          <meshPhysicalMaterial color={HAIR_COLOR} roughness={0.42} clearcoat={0.22} />
        </mesh>

        {/* Side hair framing cheeks */}
        {([-0.245, 0.245] as const).map((hx, idx) => (
          <mesh key={idx} position={[hx, 0.015, -0.035]} scale={[0.55, 0.95, 0.92]}>
            <sphereGeometry args={[0.125, 16, 14]} />
            <meshPhysicalMaterial color={HAIR_COLOR} roughness={0.42} clearcoat={0.2} />
          </mesh>
        ))}

        {/* Smooth curved blunt bangs (poni depan rata halus tanpa garis vertikal) */}
        <mesh
          castShadow
          position={[0, 0.145, 0.045]}
          rotation={[-0.1, 0, 0]}
          scale={[1.05, 0.42, 0.96]}
        >
          <cylinderGeometry args={[0.29, 0.295, 0.24, 28, 1, false, -0.78, 1.56]} />
          <meshPhysicalMaterial color={HAIR_COLOR} roughness={0.42} clearcoat={0.2} />
        </mesh>
        {bangsStrands.slice(0, 0).map((b, idx) => (
          <mesh key={idx} position={[b.x, 0.145, b.z]} />
        ))}

        {/* Cute back bun + plump lavender bow tie */}
        <group position={[0, 0.125, -0.325]}>
          <mesh position={[0, 0, 0.03]} rotation={[0.3, 0, 0]}>
            <torusGeometry args={[0.076, 0.024, 12, 20]} />
            <meshStandardMaterial color="#A996EA" roughness={0.5} />
          </mesh>
          {/* Left & Right bow loops */}
          {([-1, 1] as const).map((side, idx) => (
            <mesh
              key={idx}
              position={[side * 0.072, 0.045, 0.025]}
              rotation={[0.2, 0, side * 0.45]}
              scale={[1.25, 0.72, 0.55]}
            >
              <sphereGeometry args={[0.052, 12, 10]} />
              <meshStandardMaterial color="#B8A8F2" roughness={0.45} />
            </mesh>
          ))}
          <mesh castShadow position={[0, -0.02, -0.042]} scale={[1, 1.05, 0.92]}>
            <sphereGeometry args={[0.12, 18, 16]} />
            <meshPhysicalMaterial color={HAIR_COLOR} roughness={0.42} clearcoat={0.22} />
          </mesh>
        </group>
      </group>
    </group>
  );
}
