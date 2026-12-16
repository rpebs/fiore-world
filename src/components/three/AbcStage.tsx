import { useEffect, useMemo, useRef } from 'react';
import { ThreeEvent, useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { AbcExtraModelId, AbcItem, CritterAction, FioreMood } from '../../types';
import { FioreAvatar } from './FioreAvatar';
import { CritterModel } from './Critters';

interface AbcStageProps {
  item: AbcItem;
  letterBounce: boolean;
  critterAction: CritterAction;
  fioreMood: FioreMood;
  isNightMode: boolean;
  holdingUmbrella?: boolean;
  onTapFiore: () => void;
  onTapLetter: () => void;
  onTapAnimal: () => void;
}

function createLetterTexture(letter: string, accent: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#FFFDF8';
    ctx.fillRect(0, 0, 256, 256);

    // Soft pastel polka dots
    ctx.fillStyle = accent;
    ctx.globalAlpha = 0.16;
    [
      [42, 42],
      [214, 42],
      [42, 214],
      [214, 214],
      [128, 32],
      [128, 224],
    ].forEach(([px, py]) => {
      ctx.beginPath();
      ctx.arc(px, py, 18, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    // Inner rounded border
    ctx.strokeStyle = accent;
    ctx.lineWidth = 14;
    ctx.strokeRect(16, 16, 224, 224);

    // Bold Upper + Lowercase Letter
    ctx.fillStyle = accent;
    ctx.font = '900 112px "Fredoka", "Nunito", "Arial Rounded MT Bold", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${letter}${letter.toLowerCase()}`, 128, 134);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function LetterBlock3D({
  letter,
  color,
  bouncing,
  onTap,
}: {
  letter: string;
  color: string;
  bouncing: boolean;
  onTap: () => void;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const tex = useMemo(() => createLetterTexture(letter, color), [letter, color]);

  useEffect(() => () => tex.dispose(), [tex]);

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.elapsedTime;
    if (bouncing) {
      groupRef.current.position.y = 0.56 + Math.abs(Math.sin(t * 10)) * 0.24;
      groupRef.current.rotation.y = Math.sin(t * 10) * 0.28;
      groupRef.current.scale.setScalar(1.08);
    } else {
      groupRef.current.position.y = 0.56 + Math.sin(t * 2.4) * 0.06;
      groupRef.current.rotation.y = Math.sin(t * 1.4) * 0.1;
      groupRef.current.scale.setScalar(1);
    }
  });

  return (
    <group ref={groupRef} position={[-0.35, 0.56, 0.22]}>
      <mesh
        onClick={(e: ThreeEvent<MouseEvent>) => {
          e.stopPropagation();
          onTap();
        }}
      >
        <sphereGeometry args={[0.75, 10, 10]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      <RoundedBox castShadow args={[0.92, 0.92, 0.44]} radius={0.14} smoothness={4}>
        <meshPhysicalMaterial color={color} roughness={0.22} clearcoat={0.85} />
      </RoundedBox>
      <mesh position={[0, 0, 0.225]}>
        <planeGeometry args={[0.78, 0.78]} />
        <meshBasicMaterial map={tex} />
      </mesh>
      <mesh position={[0, 0, -0.225]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[0.78, 0.78]} />
        <meshBasicMaterial map={tex} />
      </mesh>
    </group>
  );
}

function ChibiEyes({
  x = 0.1,
  y = 0.04,
  z = 0.22,
  size = 0.042,
  sleepy = false,
}: {
  x?: number;
  y?: number;
  z?: number;
  size?: number;
  sleepy?: boolean;
}) {
  return (
    <group>
      {([-x, x] as const).map((ex, idx) => (
        <group key={idx} position={[ex, y, z]} scale={[1, sleepy ? 0.16 : 1, 1]}>
          <mesh>
            <sphereGeometry args={[size, 12, 12]} />
            <meshPhysicalMaterial color="#1F191C" roughness={0.14} clearcoat={0.95} />
          </mesh>
          <mesh position={[-size * 0.28, size * 0.3, size * 0.75]}>
            <sphereGeometry args={[size * 0.34, 8, 8]} />
            <meshBasicMaterial color="#FFFFFF" />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function RosyCheeks({ x = 0.16, y = -0.02, z = 0.2 }: { x?: number; y?: number; z?: number }) {
  return (
    <>
      {([-x, x] as const).map((cx, idx) => (
        <mesh key={idx} position={[cx, y, z]} scale={[1.2, 0.8, 0.4]}>
          <sphereGeometry args={[0.045, 10, 10]} />
          <meshStandardMaterial color="#FF92AA" transparent opacity={0.65} />
        </mesh>
      ))}
    </>
  );
}

function ExtraCritterBody({
  modelId,
  sleepy,
}: {
  modelId: AbcExtraModelId;
  sleepy: boolean;
}) {
  switch (modelId) {
    case 'gecko':
      return (
        <group>
          <mesh castShadow position={[0, 0.26, 0]} scale={[1.1, 0.85, 1.35]}>
            <sphereGeometry args={[0.3, 16, 14]} />
            <meshStandardMaterial color="#7BD389" roughness={0.48} />
          </mesh>
          <mesh castShadow position={[0, 0.52, 0.18]} scale={[1.15, 0.92, 1.05]}>
            <sphereGeometry args={[0.25, 16, 14]} />
            <meshStandardMaterial color="#8EE69B" roughness={0.45} />
          </mesh>
          <mesh castShadow position={[0, 0.22, -0.45]} rotation={[0.4, 0, 0]}>
            <coneGeometry args={[0.12, 0.5, 12]} />
            <meshStandardMaterial color="#58BA63" roughness={0.5} />
          </mesh>
          {([-0.24, 0.24] as const).map((lx, i) => (
            <mesh key={i} position={[lx, 0.08, 0.15]}>
              <sphereGeometry args={[0.09, 10, 10]} />
              <meshStandardMaterial color="#58BA63" />
            </mesh>
          ))}
          <ChibiEyes x={0.12} y={0.58} z={0.38} size={0.048} sleepy={sleepy} />
          <RosyCheeks x={0.17} y={0.49} z={0.35} />
        </group>
      );

    case 'eagle':
    case 'parrot': {
      const mainCol = modelId === 'eagle' ? '#8D5B4C' : '#FF5E78';
      const headCol = modelId === 'eagle' ? '#FFFDF8' : '#FF758F';
      const wingCol = modelId === 'eagle' ? '#6D4236' : '#4D96FF';
      return (
        <group>
          <mesh castShadow position={[0, 0.36, 0]} scale={[0.95, 1.15, 0.92]}>
            <sphereGeometry args={[0.3, 18, 16]} />
            <meshStandardMaterial color={mainCol} roughness={0.5} />
          </mesh>
          <mesh castShadow position={[0, 0.72, 0.04]}>
            <sphereGeometry args={[0.24, 16, 14]} />
            <meshStandardMaterial color={headCol} roughness={0.48} />
          </mesh>
          {([-0.3, 0.3] as const).map((wx, i) => (
            <mesh key={i} castShadow position={[wx, 0.4, 0]} rotation={[0, 0, wx < 0 ? 0.35 : -0.35]} scale={[0.4, 1, 0.7]}>
              <sphereGeometry args={[0.22, 12, 12]} />
              <meshStandardMaterial color={wingCol} roughness={0.5} />
            </mesh>
          ))}
          <mesh position={[0, 0.69, 0.28]} rotation={[Math.PI / 2, 0, 0]}>
            <coneGeometry args={[0.065, 0.14, 10]} />
            <meshStandardMaterial color="#FFD13B" />
          </mesh>
          <ChibiEyes x={0.1} y={0.76} z={0.23} sleepy={sleepy} />
          <RosyCheeks x={0.15} y={0.68} z={0.21} />
        </group>
      );
    }

    case 'flamingo':
      return (
        <group>
          <mesh castShadow position={[-0.08, 0.14, 0]}>
            <cylinderGeometry args={[0.025, 0.025, 0.34, 8]} />
            <meshStandardMaterial color="#FF924C" />
          </mesh>
          <mesh castShadow position={[0.08, 0.14, 0]}>
            <cylinderGeometry args={[0.025, 0.025, 0.34, 8]} />
            <meshStandardMaterial color="#FF924C" />
          </mesh>
          <mesh castShadow position={[0, 0.42, 0]} scale={[0.95, 0.88, 1.25]}>
            <sphereGeometry args={[0.27, 16, 14]} />
            <meshStandardMaterial color="#FF7EB6" roughness={0.48} />
          </mesh>
          <mesh castShadow position={[0, 0.72, 0.12]}>
            <cylinderGeometry args={[0.06, 0.08, 0.42, 12]} />
            <meshStandardMaterial color="#FF8EC0" roughness={0.48} />
          </mesh>
          <mesh castShadow position={[0, 0.94, 0.16]}>
            <sphereGeometry args={[0.17, 14, 14]} />
            <meshStandardMaterial color="#FF9CC8" roughness={0.45} />
          </mesh>
          <mesh position={[0, 0.9, 0.34]} rotation={[Math.PI * 0.65, 0, 0]}>
            <coneGeometry args={[0.055, 0.16, 10]} />
            <meshStandardMaterial color="#2D2838" />
          </mesh>
          <ChibiEyes x={0.075} y={0.96} z={0.3} size={0.035} sleepy={sleepy} />
        </group>
      );

    case 'tiger':
    case 'zebra': {
      const bodyCol = modelId === 'tiger' ? '#FF924C' : '#FFFDF8';
      const stripeCol = '#2D2838';
      return (
        <group>
          <mesh castShadow position={[0, 0.32, 0]} scale={[1, 0.95, 1.15]}>
            <sphereGeometry args={[0.32, 18, 16]} />
            <meshStandardMaterial color={bodyCol} roughness={0.5} />
          </mesh>
          {[-0.1, 0.05, 0.19].map((sz, i) => (
            <mesh key={i} position={[0, 0.34, sz]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.322 - i * 0.01, 0.026, 8, 24]} />
              <meshStandardMaterial color={stripeCol} />
            </mesh>
          ))}
          <mesh castShadow position={[0, 0.72, 0.12]}>
            <sphereGeometry args={[0.27, 18, 16]} />
            <meshStandardMaterial color={bodyCol} roughness={0.48} />
          </mesh>
          {modelId === 'zebra' && (
            <>
              <mesh position={[0, 0.96, 0.04]} scale={[0.22, 0.6, 0.8]}>
                <sphereGeometry args={[0.16, 10, 10]} />
                <meshStandardMaterial color={stripeCol} />
              </mesh>
              <mesh position={[0, 0.66, 0.36]} scale={[1.15, 0.82, 0.8]}>
                <sphereGeometry args={[0.11, 12, 12]} />
                <meshStandardMaterial color={stripeCol} />
              </mesh>
            </>
          )}
          {([-0.18, 0.18] as const).map((ex, i) => (
            <mesh key={i} position={[ex, 0.95, 0.1]}>
              <sphereGeometry args={[0.075, 10, 10]} />
              <meshStandardMaterial color={bodyCol} />
            </mesh>
          ))}
          <ChibiEyes x={0.1} y={0.77} z={0.36} sleepy={sleepy} />
          <RosyCheeks x={0.17} y={0.68} z={0.34} />
        </group>
      );
    }

    case 'fish':
      return (
        <group position={[0, 0.25, 0]}>
          <mesh castShadow position={[0, 0.25, 0]} scale={[0.9, 0.92, 1.35]}>
            <sphereGeometry args={[0.32, 18, 16]} />
            <meshPhysicalMaterial color="#4DD0E1" roughness={0.22} clearcoat={0.8} />
          </mesh>
          <mesh castShadow position={[0, 0.25, -0.45]} rotation={[Math.PI / 2, 0, 0]} scale={[0.3, 1, 1.2]}>
            <coneGeometry args={[0.24, 0.36, 10]} />
            <meshStandardMaterial color="#FFE066" roughness={0.4} />
          </mesh>
          <mesh position={[0, 0.56, 0]} scale={[0.3, 0.9, 1]}>
            <sphereGeometry args={[0.12, 10, 10]} />
            <meshStandardMaterial color="#FFE066" />
          </mesh>
          <ChibiEyes x={0.15} y={0.3} z={0.32} size={0.046} sleepy={sleepy} />
          <RosyCheeks x={0.2} y={0.2} z={0.28} />
        </group>
      );

    case 'giraffe':
      return (
        <group>
          <mesh castShadow position={[0, 0.28, 0]} scale={[0.92, 0.88, 1.2]}>
            <sphereGeometry args={[0.29, 16, 14]} />
            <meshStandardMaterial color="#FFD166" roughness={0.5} />
          </mesh>
          <mesh castShadow position={[0, 0.72, 0.1]} rotation={[0.12, 0, 0]}>
            <cylinderGeometry args={[0.09, 0.13, 0.68, 14]} />
            <meshStandardMaterial color="#FFD166" roughness={0.5} />
          </mesh>
          <mesh castShadow position={[0, 1.06, 0.16]}>
            <sphereGeometry args={[0.21, 16, 14]} />
            <meshStandardMaterial color="#FFE08A" roughness={0.48} />
          </mesh>
          {([-0.07, 0.07] as const).map((hx, i) => (
            <mesh key={i} position={[hx, 1.28, 0.14]}>
              <capsuleGeometry args={[0.022, 0.08, 4, 8]} />
              <meshStandardMaterial color="#A96E47" />
            </mesh>
          ))}
          <ChibiEyes x={0.09} y={1.08} z={0.34} sleepy={sleepy} />
          <RosyCheeks x={0.14} y={1.01} z={0.32} />
        </group>
      );

    case 'bee':
      return (
        <group position={[0, 0.28, 0]}>
          <mesh castShadow position={[0, 0.26, 0]} scale={[1, 0.95, 1.22]}>
            <sphereGeometry args={[0.31, 18, 16]} />
            <meshStandardMaterial color="#FFE066" roughness={0.42} />
          </mesh>
          {[-0.08, 0.08].map((sz, i) => (
            <mesh key={i} position={[0, 0.26, sz]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.29, 0.032, 8, 22]} />
              <meshStandardMaterial color="#2D2838" />
            </mesh>
          ))}
          {([-0.24, 0.24] as const).map((wx, i) => (
            <mesh key={i} position={[wx, 0.5, -0.02]} scale={[1.1, 0.25, 0.85]}>
              <sphereGeometry args={[0.18, 12, 10]} />
              <meshPhysicalMaterial color="#FFFFFF" transparent opacity={0.82} roughness={0.15} clearcoat={1} />
            </mesh>
          ))}
          <ChibiEyes x={0.11} y={0.3} z={0.34} sleepy={sleepy} />
          <RosyCheeks x={0.17} y={0.21} z={0.31} />
        </group>
      );

    case 'monkey':
    case 'orangutan': {
      const fur = modelId === 'monkey' ? '#A96E47' : '#D96B38';
      const faceCol = '#FFE0C6';
      return (
        <group>
          <mesh castShadow position={[0, 0.3, 0]}>
            <sphereGeometry args={[0.31, 18, 16]} />
            <meshStandardMaterial color={fur} roughness={0.55} />
          </mesh>
          <mesh castShadow position={[0, 0.72, 0.04]}>
            <sphereGeometry args={[0.27, 18, 16]} />
            <meshStandardMaterial color={fur} roughness={0.55} />
          </mesh>
          <mesh position={[0, 0.7, 0.2]} scale={[1.1, 0.95, 0.65]}>
            <sphereGeometry args={[0.2, 14, 14]} />
            <meshStandardMaterial color={faceCol} roughness={0.5} />
          </mesh>
          {([-0.27, 0.27] as const).map((ex, i) => (
            <mesh key={i} position={[ex, 0.73, 0.04]}>
              <sphereGeometry args={[0.09, 10, 10]} />
              <meshStandardMaterial color={faceCol} />
            </mesh>
          ))}
          <ChibiEyes x={0.095} y={0.75} z={0.31} sleepy={sleepy} />
          <RosyCheeks x={0.15} y={0.67} z={0.29} />
        </group>
      );
    }

    case 'deer':
    case 'yak': {
      const bodyCol = modelId === 'deer' ? '#D99B66' : '#6D4C41';
      return (
        <group>
          <mesh castShadow position={[0, 0.3, 0]} scale={[0.98, 0.92, 1.18]}>
            <sphereGeometry args={[0.31, 16, 14]} />
            <meshStandardMaterial color={bodyCol} roughness={0.55} />
          </mesh>
          <mesh castShadow position={[0, 0.7, 0.12]}>
            <sphereGeometry args={[0.25, 16, 14]} />
            <meshStandardMaterial color={bodyCol} roughness={0.52} />
          </mesh>
          {([-0.14, 0.14] as const).map((ax, i) => (
            <mesh key={i} position={[ax, 0.97, 0.1]} rotation={[0, 0, ax < 0 ? 0.4 : -0.4]}>
              <capsuleGeometry args={[0.032, 0.16, 6, 8]} />
              <meshStandardMaterial color="#FFF3D6" roughness={0.5} />
            </mesh>
          ))}
          <ChibiEyes x={0.1} y={0.74} z={0.34} sleepy={sleepy} />
          <RosyCheeks x={0.16} y={0.66} z={0.32} />
        </group>
      );
    }

    case 'caterpillar':
      return (
        <group>
          {[
            [0, 0.26, 0.24, '#8AC926'],
            [0, 0.24, -0.04, '#6BCB77'],
            [0, 0.22, -0.32, '#4DAE62'],
          ].map(([cx, cy, cz, col], i) => (
            <mesh key={i} castShadow position={[cx as number, cy as number, cz as number]}>
              <sphereGeometry args={[0.24 - i * 0.02, 14, 14]} />
              <meshStandardMaterial color={col as string} roughness={0.45} />
            </mesh>
          ))}
          <mesh castShadow position={[0, 0.46, 0.34]}>
            <sphereGeometry args={[0.24, 16, 14]} />
            <meshStandardMaterial color="#9EE03C" roughness={0.45} />
          </mesh>
          <ChibiEyes x={0.1} y={0.5} z={0.55} sleepy={sleepy} />
          <RosyCheeks x={0.15} y={0.42} z={0.53} />
        </group>
      );

    case 'raptor':
      return (
        <group>
          <mesh castShadow position={[0, 0.34, 0]} scale={[0.92, 1.05, 1.15]}>
            <sphereGeometry args={[0.31, 16, 14]} />
            <meshStandardMaterial color="#5AD1BE" roughness={0.48} />
          </mesh>
          <mesh castShadow position={[0, 0.72, 0.14]} scale={[0.92, 0.9, 1.25]}>
            <sphereGeometry args={[0.24, 16, 14]} />
            <meshStandardMaterial color="#70E3CF" roughness={0.45} />
          </mesh>
          <mesh castShadow position={[0, 0.26, -0.45]} rotation={[0.35, 0, 0]}>
            <coneGeometry args={[0.14, 0.5, 10]} />
            <meshStandardMaterial color="#44B8A5" />
          </mesh>
          <ChibiEyes x={0.1} y={0.77} z={0.34} sleepy={sleepy} />
          <RosyCheeks x={0.15} y={0.69} z={0.32} />
        </group>
      );

    case 'walrus':
      return (
        <group>
          <mesh castShadow position={[0, 0.3, 0]} scale={[1.15, 0.92, 1.12]}>
            <sphereGeometry args={[0.33, 18, 16]} />
            <meshStandardMaterial color="#90A4AE" roughness={0.52} />
          </mesh>
          <mesh castShadow position={[0, 0.66, 0.1]}>
            <sphereGeometry args={[0.25, 16, 14]} />
            <meshStandardMaterial color="#A4B7C0" roughness={0.5} />
          </mesh>
          {([-0.08, 0.08] as const).map((tx, i) => (
            <mesh key={i} position={[tx, 0.5, 0.34]} rotation={[Math.PI, 0, 0]}>
              <coneGeometry args={[0.032, 0.14, 10]} />
              <meshStandardMaterial color="#FFFDF8" />
            </mesh>
          ))}
          <ChibiEyes x={0.1} y={0.71} z={0.32} sleepy={sleepy} />
          <RosyCheeks x={0.16} y={0.63} z={0.3} />
        </group>
      );
  }
}

function AbcExtraCritter({
  modelId,
  action,
  onTap,
}: {
  modelId: AbcExtraModelId;
  action: CritterAction;
  onTap: () => void;
}) {
  const ref = useRef<THREE.Group>(null);
  const sleepy = action === 'sleepy';

  useFrame((state) => {
    const g = ref.current;
    if (!g) return;
    const t = state.clock.elapsedTime;
    if (action === 'react') {
      const jump = Math.abs(Math.sin(t * 11)) * 0.28;
      g.position.set(1.15, jump, 0.25);
      g.rotation.y = -0.28 + Math.sin(t * 14) * 0.18;
    } else {
      g.position.set(1.15, Math.sin(t * 2.5) * 0.02, 0.25);
      g.rotation.y = -0.28 + Math.sin(t * 1.1) * 0.06;
    }
  });

  return (
    <group ref={ref} position={[1.15, 0, 0.25]} rotation={[0, -0.28, 0]} scale={1.12}>
      <mesh
        position={[0, 0.55, 0]}
        onClick={(e: ThreeEvent<MouseEvent>) => {
          e.stopPropagation();
          onTap();
        }}
      >
        <sphereGeometry args={[0.85, 10, 10]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      <ExtraCritterBody modelId={modelId} sleepy={sleepy} />
    </group>
  );
}

export function AbcStage({
  item,
  letterBounce,
  critterAction,
  fioreMood,
  isNightMode,
  holdingUmbrella = false,
  onTapFiore,
  onTapLetter,
  onTapAnimal,
}: AbcStageProps) {
  return (
    <group>
      <FioreAvatar
        position={[-1.88, 0, 0.22]}
        rotationY={0.38}
        mood={isNightMode ? 'sleepy' : letterBounce ? 'celebrate' : fioreMood}
        holdingUmbrella={holdingUmbrella}
        onTap={onTapFiore}
      />

      <LetterBlock3D
        letter={item.letter}
        color={item.color}
        bouncing={letterBounce}
        onTap={onTapLetter}
      />

      {item.critterId ? (
        <CritterModel
          critterId={item.critterId}
          position={[1.15, 0, 0.25]}
          rotationY={-0.28}
          scale={1.06}
          action={isNightMode ? 'sleepy' : critterAction}
          onTap={onTapAnimal}
        />
      ) : (
        item.extraModelId && (
          <AbcExtraCritter
            modelId={item.extraModelId}
            action={isNightMode ? 'sleepy' : critterAction}
            onTap={onTapAnimal}
          />
        )
      )}
    </group>
  );
}
