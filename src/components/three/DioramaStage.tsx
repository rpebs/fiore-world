import { useEffect, useMemo, useRef } from 'react';
import { ThreeEvent, useFrame } from '@react-three/fiber';
import { Environment, Lightformer, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { AppMode, BurstEvent, TreatFlightEvent, TreatType } from '../../types';

interface DioramaStageProps {
  mode: AppMode;
  isNightMode: boolean;
  eggCracked: boolean;
  onTapEgg?: () => void;
  onTapIsland?: () => void;
}

function createGrassTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#86D674';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 180; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(167, 232, 132, 0.45)' : 'rgba(96, 179, 86, 0.35)';
      const x = (i * 47) % 256;
      const y = (i * 83) % 256;
      ctx.beginPath();
      ctx.arc(x, y, 4 + (i % 5) * 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function GradientSkyDome({ mode, isNightMode }: { mode: AppMode; isNightMode: boolean }) {
  const matRef = useRef<THREE.ShaderMaterial>(null);

  const uniforms = useMemo(
    () => ({
      uTopColor: { value: new THREE.Color('#47B5F4') },
      uBottomColor: { value: new THREE.Color('#DFF5FF') },
    }),
    []
  );

  const dayTop = useMemo(() => new THREE.Color('#47B5F4'), []);
  const dayBot = useMemo(() => new THREE.Color('#DCF4FF'), []);
  const dinoTop = useMemo(() => new THREE.Color('#40BFA5'), []);
  const dinoBot = useMemo(() => new THREE.Color('#E0FCEB'), []);
  const nightTop = useMemo(() => new THREE.Color('#13183A'), []);
  const nightBot = useMemo(() => new THREE.Color('#2E3A78'), []);

  useFrame((_, delta) => {
    if (!matRef.current) return;
    const tTop = isNightMode ? nightTop : mode === 'dinos' ? dinoTop : dayTop;
    const tBot = isNightMode ? nightBot : mode === 'dinos' ? dinoBot : dayBot;
    matRef.current.uniforms.uTopColor.value.lerp(tTop, Math.min(1, delta * 3));
    matRef.current.uniforms.uBottomColor.value.lerp(tBot, Math.min(1, delta * 3));
  });

  return (
    <mesh scale={[38, 38, 38]}>
      <sphereGeometry args={[1, 24, 24]} />
      <shaderMaterial
        ref={matRef}
        side={THREE.BackSide}
        depthWrite={false}
        uniforms={uniforms}
        vertexShader={`
          varying vec3 vWorldPos;
          void main() {
            vec4 wp = modelMatrix * vec4(position, 1.0);
            vWorldPos = wp.xyz;
            gl_Position = projectionMatrix * viewMatrix * wp;
          }
        `}
        fragmentShader={`
          uniform vec3 uTopColor;
          uniform vec3 uBottomColor;
          varying vec3 vWorldPos;
          void main() {
            float h = clamp((normalize(vWorldPos).y + 0.12) / 0.85, 0.0, 1.0);
            gl_FragColor = vec4(mix(uBottomColor, uTopColor, pow(h, 0.85)), 1.0);
          }
        `}
      />
    </mesh>
  );
}

export function SkyAndLights({ mode, isNightMode }: { mode: AppMode; isNightMode: boolean }) {
  const hemiRef = useRef<THREE.HemisphereLight>(null);
  const dirRef = useRef<THREE.DirectionalLight>(null);
  const sunRef = useRef<THREE.Group>(null);
  const moonRef = useRef<THREE.Group>(null);
  const starsRef = useRef<THREE.Group>(null);

  const starPositions = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => {
        const a = (i / 28) * Math.PI * 2;
        const r = 7.2 + (i % 4) * 1.4;
        return [Math.cos(a) * r, 3.4 + (i % 3) * 1.15, -7.0 - (i % 3) * 1.2] as [
          number,
          number,
          number,
        ];
      }),
    []
  );

  useFrame((state, delta) => {
    if (hemiRef.current) {
      hemiRef.current.intensity = THREE.MathUtils.lerp(
        hemiRef.current.intensity,
        isNightMode ? 0.55 : 0.95,
        delta * 3
      );
    }
    if (dirRef.current) {
      dirRef.current.intensity = THREE.MathUtils.lerp(
        dirRef.current.intensity,
        isNightMode ? 0.55 : 1.45,
        delta * 3
      );
    }

    const t = state.clock.elapsedTime;
    if (sunRef.current) {
      const targetY = isNightMode ? -4.5 : 4.25;
      sunRef.current.position.y = THREE.MathUtils.lerp(sunRef.current.position.y, targetY, delta * 3);
      sunRef.current.rotation.z = t * 0.14;
    }
    if (moonRef.current) {
      const targetY = isNightMode ? 4.15 : -4.5;
      moonRef.current.position.y = THREE.MathUtils.lerp(moonRef.current.position.y, targetY, delta * 3);
    }
    if (starsRef.current) {
      starsRef.current.visible = isNightMode;
      starsRef.current.rotation.z = Math.sin(t * 0.25) * 0.03;
    }
  });

  return (
    <>
      <GradientSkyDome mode={mode} isNightMode={isNightMode} />

      {/* Offline Studio IBL Environment for creamy Pixar/Nintendo toybox highlights */}
      <Environment resolution={128} frames={1}>
        <Lightformer
          form="rect"
          intensity={1.5}
          color="#FFF7E6"
          position={[0, 6, 2]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[12, 8, 1]}
        />
        <Lightformer
          form="circle"
          intensity={1.1}
          color="#9BE0FF"
          position={[-6, 2, -3]}
          rotation={[0, Math.PI / 3, 0]}
          scale={[6, 6, 1]}
        />
        <Lightformer
          form="circle"
          intensity={0.95}
          color="#FFD6E0"
          position={[6, 2, 3]}
          rotation={[0, -Math.PI / 3, 0]}
          scale={[6, 6, 1]}
        />
      </Environment>

      <hemisphereLight ref={hemiRef} args={['#FFFDF9', '#FFE8D6', 1.05]} />
      <directionalLight
        ref={dirRef}
        castShadow
        position={[4.5, 7.8, 5.2]}
        intensity={1.35}
        color="#FFF9F0"
        shadow-mapSize={[1024, 1024]}
        shadow-camera-near={1}
        shadow-camera-far={22}
        shadow-camera-left={-5.8}
        shadow-camera-right={5.8}
        shadow-camera-top={5.8}
        shadow-camera-bottom={-5.8}
        shadow-bias={-0.0005}
      />
      {/* Warm front fill so Fiore's skin & critter faces look bright and rosy */}
      <pointLight position={[0, 2.2, 4.4]} intensity={isNightMode ? 0.35 : 0.85} color="#FFF3E6" />

      {/* Smiling Sun */}
      <group ref={sunRef} position={[-3.9, 4.25, -7.2]}>
        <mesh>
          <sphereGeometry args={[0.74, 22, 22]} />
          <meshBasicMaterial color="#FFE066" />
        </mesh>
        {Array.from({ length: 10 }, (_, i) => {
          const a = (i / 10) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.cos(a) * 1.0, Math.sin(a) * 1.0, 0]} rotation={[0, 0, a]}>
              <capsuleGeometry args={[0.07, 0.18, 4, 8]} />
              <meshBasicMaterial color="#FFD13B" />
            </mesh>
          );
        })}
      </group>

      {/* Cozy Night Moon */}
      <group ref={moonRef} position={[3.5, -4.5, -7.2]}>
        <mesh>
          <sphereGeometry args={[0.64, 20, 20]} />
          <meshBasicMaterial color="#FFF3B0" />
        </mesh>
        <mesh position={[0.26, 0.14, 0.12]}>
          <sphereGeometry args={[0.54, 18, 18]} />
          <meshBasicMaterial color="#1B214D" />
        </mesh>
      </group>

      {/* Twinkling Night Stars */}
      <group ref={starsRef} visible={false}>
        {starPositions.map((pos, idx) => (
          <mesh key={idx} position={pos}>
            <octahedronGeometry args={[0.095 + (idx % 2) * 0.045, 0]} />
            <meshBasicMaterial color="#FFF7AE" />
          </mesh>
        ))}
      </group>
    </>
  );
}

function PastelRainbow({ visible }: { visible: boolean }) {
  if (!visible) return null;
  const bands = ['#FF6B8B', '#FFA45B', '#FFE066', '#7BD389', '#6EC4F8', '#B89CF5'];
  return (
    <group position={[0, 0.45, -7.8]} rotation={[0, 0, 0]}>
      {bands.map((col, idx) => (
        <mesh key={col} position={[0, 0, -idx * 0.02]}>
          <torusGeometry args={[5.35 - idx * 0.18, 0.09, 10, 48, Math.PI]} />
          <meshBasicMaterial color={col} transparent opacity={0.78} />
        </mesh>
      ))}
    </group>
  );
}

function PuffyCloud({ basePos, speed }: { basePos: [number, number, number]; speed: number }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime;
    ref.current.position.x = basePos[0] + Math.sin(t * speed + basePos[2]) * 0.85;
    ref.current.position.y = basePos[1] + Math.cos(t * speed * 1.3) * 0.08;
  });
  return (
    <group ref={ref} position={basePos}>
      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[0.5, 14, 14]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.88} />
      </mesh>
      <mesh position={[-0.42, -0.08, 0]}>
        <sphereGeometry args={[0.36, 14, 14]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.88} />
      </mesh>
      <mesh position={[0.44, -0.06, 0]}>
        <sphereGeometry args={[0.38, 14, 14]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.88} />
      </mesh>
    </group>
  );
}

function FlutterButterfly({
  center,
  radius,
  speed,
  color,
}: {
  center: [number, number, number];
  radius: number;
  speed: number;
  color: string;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const wL = useRef<THREE.Mesh>(null);
  const wR = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime * speed;
    if (groupRef.current) {
      groupRef.current.position.set(
        center[0] + Math.cos(t) * radius,
        center[1] + Math.sin(t * 2.2) * 0.16,
        center[2] + Math.sin(t) * radius
      );
      groupRef.current.rotation.y = -t;
    }
    const flap = Math.sin(state.clock.elapsedTime * 14) * 0.75;
    if (wL.current) wL.current.rotation.y = flap;
    if (wR.current) wR.current.rotation.y = -flap;
  });

  return (
    <group ref={groupRef}>
      <mesh>
        <capsuleGeometry args={[0.018, 0.08, 4, 6]} />
        <meshStandardMaterial color="#2D2838" />
      </mesh>
      <mesh ref={wL} position={[-0.07, 0.01, 0]} scale={[1.1, 1.3, 0.2]}>
        <sphereGeometry args={[0.075, 8, 8]} />
        <meshStandardMaterial color={color} roughness={0.4} />
      </mesh>
      <mesh ref={wR} position={[0.07, 0.01, 0]} scale={[1.1, 1.3, 0.2]}>
        <sphereGeometry args={[0.075, 8, 8]} />
        <meshStandardMaterial color={color} roughness={0.4} />
      </mesh>
    </group>
  );
}

function StorybookTree({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      <mesh castShadow position={[0, 0.42, 0]}>
        <cylinderGeometry args={[0.12, 0.18, 0.85, 12]} />
        <meshStandardMaterial color="#A96E47" roughness={0.82} />
      </mesh>
      <mesh castShadow position={[0, 1.05, 0]}>
        <sphereGeometry args={[0.52, 16, 14]} />
        <meshStandardMaterial color="#58BA63" roughness={0.72} />
      </mesh>
      <mesh castShadow position={[-0.28, 0.88, 0.14]}>
        <sphereGeometry args={[0.34, 14, 12]} />
        <meshStandardMaterial color="#68C872" roughness={0.72} />
      </mesh>
      <mesh castShadow position={[0.28, 0.9, -0.1]}>
        <sphereGeometry args={[0.32, 14, 12]} />
        <meshStandardMaterial color="#4CAE58" roughness={0.72} />
      </mesh>
      {[
        [-0.22, 0.96, 0.42],
        [0.18, 1.12, 0.42],
        [0.02, 0.82, 0.46],
      ].map(([ax, ay, az], idx) => (
        <mesh key={idx} position={[ax, ay, az]}>
          <sphereGeometry args={[0.065, 10, 10]} />
          <meshStandardMaterial color="#FF595E" roughness={0.35} />
        </mesh>
      ))}
    </group>
  );
}

function PalmTree({ position, lean = 0.18 }: { position: [number, number, number]; lean?: number }) {
  return (
    <group position={position}>
      <mesh castShadow position={[lean * 0.4, 0.65, 0]} rotation={[0, 0, -lean]}>
        <cylinderGeometry args={[0.08, 0.14, 1.35, 12]} />
        <meshStandardMaterial color="#B57B4C" roughness={0.85} />
      </mesh>
      <group position={[lean * 0.85, 1.28, 0]}>
        {[0, 1.05, 2.1, 3.15, 4.2, 5.25].map((rot, idx) => (
          <mesh
            key={idx}
            castShadow
            position={[Math.cos(rot) * 0.34, -0.04, Math.sin(rot) * 0.34]}
            rotation={[0.48, -rot, 0]}
            scale={[0.36, 0.12, 1.15]}
          >
            <sphereGeometry args={[0.38, 12, 10]} />
            <meshStandardMaterial color="#4EBE65" roughness={0.65} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function DinoEgg({ cracked, onTap }: { cracked: boolean; onTap?: () => void }) {
  const eggRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!eggRef.current) return;
    const t = state.clock.elapsedTime;
    if (cracked) {
      eggRef.current.rotation.z = Math.sin(t * 14) * 0.18;
      eggRef.current.position.y = Math.abs(Math.sin(t * 9)) * 0.16;
    } else {
      eggRef.current.rotation.z = Math.sin(t * 2.2) * 0.06;
      eggRef.current.position.y = 0;
    }
  });

  const handleTap = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onTap?.();
  };

  return (
    <group ref={eggRef} position={[2.45, 0, -0.35]}>
      <mesh position={[0, 0.38, 0]} onClick={handleTap}>
        <sphereGeometry args={[0.6, 10, 10]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      <mesh castShadow position={[0, 0.36, 0]} scale={[0.94, 1.28, 0.94]}>
        <sphereGeometry args={[0.32, 20, 18]} />
        <meshPhysicalMaterial color="#FFF6DE" roughness={0.42} clearcoat={0.35} />
      </mesh>
      {[
        [0.14, 0.44, 0.23],
        [-0.17, 0.32, 0.21],
        [0.04, 0.58, 0.19],
      ].map(([sx, sy, sz], i) => (
        <mesh key={i} position={[sx, sy, sz]}>
          <sphereGeometry args={[0.058, 10, 10]} />
          <meshStandardMaterial color="#76D484" roughness={0.55} />
        </mesh>
      ))}
      {cracked && (
        <group position={[0, 0.76, 0]}>
          <mesh castShadow>
            <sphereGeometry args={[0.18, 14, 14]} />
            <meshStandardMaterial color="#76D484" roughness={0.5} />
          </mesh>
          <mesh position={[-0.06, 0.04, 0.15]}>
            <sphereGeometry args={[0.032, 8, 8]} />
            <meshStandardMaterial color="#1F1A1C" />
          </mesh>
          <mesh position={[0.06, 0.04, 0.15]}>
            <sphereGeometry args={[0.032, 8, 8]} />
            <meshStandardMaterial color="#1F1A1C" />
          </mesh>
        </group>
      )}
    </group>
  );
}

export function DioramaStage({
  mode,
  isNightMode,
  eggCracked,
  onTapEgg,
  onTapIsland,
}: DioramaStageProps) {
  const isDinoTheme = mode === 'dinos';
  const puffRef = useRef<THREE.Group>(null);
  const zzzRef = useRef<THREE.Group>(null);

  const grassTex = useMemo(() => createGrassTexture(), []);
  useEffect(() => () => grassTex.dispose(), [grassTex]);

  const flowers = useMemo(
    () => [
      { pos: [-2.6, 0.04, 1.3] as [number, number, number], color: '#FF9EAA' },
      { pos: [2.45, 0.04, 1.45] as [number, number, number], color: '#FFE066' },
      { pos: [-2.85, 0.04, -0.8] as [number, number, number], color: '#FFF5F8' },
      { pos: [2.7, 0.04, -1.2] as [number, number, number], color: '#B89CF5' },
      { pos: [-1.1, 0.04, 2.35] as [number, number, number], color: '#FFE066' },
      { pos: [1.3, 0.04, 2.25] as [number, number, number], color: '#FF9EAA' },
    ],
    []
  );

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (puffRef.current) {
      puffRef.current.position.y = 1.68 + ((t * 0.45) % 0.85);
      const s = 0.72 + ((t * 0.45) % 0.85) * 0.55;
      puffRef.current.scale.setScalar(s);
    }
    if (zzzRef.current) {
      zzzRef.current.visible = isNightMode;
      zzzRef.current.position.y = 1.65 + Math.sin(t * 1.4) * 0.15;
    }
  });

  const handleIslandTap = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onTapIsland?.();
  };

  return (
    <group>
      {/* Distant Rolling Pastel Hills around Horizon */}
      {[
        [-7.5, -0.7, -8.5, 4.4, '#8FDCA8'],
        [-1.8, -0.85, -9.8, 5.2, '#7CD497'],
        [5.4, -0.75, -8.8, 4.6, '#96E2B0'],
        [8.6, -0.8, -6.5, 3.8, '#8FDCA8'],
      ].map(([hx, hy, hz, r, col], idx) => (
        <mesh key={idx} position={[hx as number, hy as number, hz as number]} scale={[1.35, 0.65, 1]}>
          <sphereGeometry args={[r as number, 20, 14]} />
          <meshStandardMaterial color={col as string} roughness={0.92} />
        </mesh>
      ))}

      <PastelRainbow visible={!isNightMode} />

      {/* Magic subtle sparkles floating around the island */}
      {!isNightMode && (
        <Sparkles count={24} scale={[7, 3.2, 5]} size={2.2} speed={0.35} opacity={0.45} color="#FFF7AE" />
      )}

      {/* Fluttering Butterflies */}
      {!isNightMode && mode !== 'vehicles' && (
        <>
          <FlutterButterfly center={[-1.9, 1.35, 0.4]} radius={0.75} speed={0.85} color="#FF7EB6" />
          <FlutterButterfly center={[1.8, 1.55, -0.4]} radius={0.85} speed={-0.75} color="#FFE066" />
        </>
      )}

      {/* Floating Clouds */}
      <PuffyCloud basePos={[-4.5, 3.7, -5.8]} speed={0.22} />
      <PuffyCloud basePos={[4.1, 4.0, -6.2]} speed={0.18} />
      <PuffyCloud basePos={[0.2, 4.5, -7.2]} speed={0.15} />

      {/* Main Painted Grass Island */}
      <mesh receiveShadow position={[0, -0.18, 0]} onClick={handleIslandTap}>
        <cylinderGeometry args={[3.9, 3.7, 0.36, 54]} />
        <meshStandardMaterial
          map={grassTex}
          color={isDinoTheme ? '#86DC8E' : '#FFFFFF'}
          roughness={0.86}
        />
      </mesh>
      {/* Layered terracotta/wooden island rim */}
      <mesh receiveShadow position={[0, -0.54, 0]}>
        <cylinderGeometry args={[3.7, 2.85, 0.4, 54]} />
        <meshStandardMaterial color="#D99B66" roughness={0.86} />
      </mesh>

      {/* Vehicles Circular Toy Road Loop */}
      {mode === 'vehicles' && (
        <group>
          <mesh receiveShadow position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[1.38, 2.32, 48]} />
            <meshStandardMaterial color="#636E7B" roughness={0.85} />
          </mesh>
          {Array.from({ length: 18 }, (_, i) => {
            const a = (i / 18) * Math.PI * 2;
            return (
              <mesh
                key={i}
                position={[Math.cos(a) * 1.85, 0.022, Math.sin(a) * 1.85]}
                rotation={[-Math.PI / 2, 0, -a]}
              >
                <planeGeometry args={[0.1, 0.26]} />
                <meshBasicMaterial color="#FFFDF8" />
              </mesh>
            );
          })}
          <StorybookTree position={[-3.05, 0, -1.35]} scale={0.78} />
          <StorybookTree position={[3.05, 0, -1.4]} scale={0.78} />
        </group>
      )}

      {/* Music Mode Festive Stage Rug */}
      {mode === 'music' && (
        <mesh receiveShadow position={[0.25, 0.015, 0.45]}>
          <cylinderGeometry args={[2.35, 2.35, 0.03, 40]} />
          <meshStandardMaterial color="#FFE3EC" roughness={0.82} />
        </mesh>
      )}

      {/* Care Mode Pastel Rug */}
      {mode === 'care' && (
        <mesh receiveShadow position={[-0.25, 0.015, 0.25]}>
          <cylinderGeometry args={[2.3, 2.3, 0.03, 40]} />
          <meshStandardMaterial color="#D8F5EC" roughness={0.82} />
        </mesh>
      )}
      {(mode === 'shadow' || mode === 'abc' || mode === 'story') && (
        <mesh receiveShadow position={[0, 0.015, 0.1]}>
          <cylinderGeometry args={[2.35, 2.35, 0.03, 40]} />
          <meshStandardMaterial color="#F2ECFF" roughness={0.82} />
        </mesh>
      )}
      {mode === 'garden' && (
        <mesh receiveShadow position={[0, 0.015, 0.1]}>
          <cylinderGeometry args={[2.4, 2.4, 0.03, 40]} />
          <meshStandardMaterial color="#EAF9D6" roughness={0.82} />
        </mesh>
      )}

      {/* Meadow Scenery (Animals / Find / Count / Colors) */}
      {!isDinoTheme && mode !== 'vehicles' && (
        <group>
          <StorybookTree position={[-2.95, 0, -1.6]} scale={0.95} />
          <StorybookTree position={[2.95, 0, -1.65]} scale={0.88} />

          {/* Shimmering Blue Pond with Lily Pad */}
          <group position={[2.35, 0.015, 0.9]}>
            <mesh rotation={[-Math.PI / 2, 0, 0]} scale={[1.2, 0.9, 1]}>
              <circleGeometry args={[0.68, 28]} />
              <meshPhysicalMaterial color="#67C9F7" roughness={0.12} clearcoat={0.95} />
            </mesh>
            <mesh position={[0.14, 0.012, -0.06]} rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[0.18, 16]} />
              <meshStandardMaterial color="#58BA63" />
            </mesh>
          </group>

          {flowers.map((f, idx) => (
            <group key={idx} position={f.pos}>
              <mesh position={[0, 0.05, 0]}>
                <cylinderGeometry args={[0.02, 0.02, 0.1, 6]} />
                <meshStandardMaterial color="#58A855" />
              </mesh>
              <mesh position={[0, 0.12, 0]} scale={[1, 0.45, 1]}>
                <sphereGeometry args={[0.105, 10, 10]} />
                <meshStandardMaterial color={f.color} roughness={0.55} />
              </mesh>
              <mesh position={[0, 0.15, 0]}>
                <sphereGeometry args={[0.042, 8, 8]} />
                <meshStandardMaterial color="#FFD13B" />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {/* Prehistoric Dino Props */}
      {isDinoTheme && (
        <group>
          {/* Cute Mini Volcano */}
          <group position={[2.3, 0, -2.15]}>
            <mesh castShadow receiveShadow position={[0, 0.58, 0]}>
              <coneGeometry args={[0.9, 1.22, 20]} />
              <meshStandardMaterial color="#A97C66" roughness={0.86} />
            </mesh>
            <mesh position={[0, 1.18, 0]}>
              <cylinderGeometry args={[0.22, 0.27, 0.12, 14]} />
              <meshStandardMaterial color="#FF9E6D" emissive="#FF7847" emissiveIntensity={0.45} />
            </mesh>
            <group ref={puffRef} position={[0, 1.68, 0]}>
              <mesh>
                <sphereGeometry args={[0.17, 10, 10]} />
                <meshStandardMaterial color="#FFF6E8" transparent opacity={0.75} />
              </mesh>
              <mesh position={[0.15, 0.1, 0]}>
                <sphereGeometry args={[0.13, 10, 10]} />
                <meshStandardMaterial color="#FFF6E8" transparent opacity={0.65} />
              </mesh>
            </group>
          </group>

          <PalmTree position={[-2.9, 0, -1.65]} lean={0.18} />
          <PalmTree position={[3.0, 0, 1.25]} lean={-0.16} />

          {/* Fern Tufts */}
          {[
            [-2.6, 0, 1.1],
            [2.65, 0, 1.35],
          ].map(([fx, fy, fz], idx) => (
            <group key={idx} position={[fx, fy, fz]}>
              {[0, 1.2, 2.4, 3.6, 4.8].map((rot, li) => (
                <mesh
                  key={li}
                  castShadow
                  position={[Math.cos(rot) * 0.14, 0.18, Math.sin(rot) * 0.14]}
                  rotation={[0.55, rot, 0]}
                  scale={[0.4, 1.2, 0.2]}
                >
                  <sphereGeometry args={[0.22, 10, 10]} />
                  <meshStandardMaterial color="#4DAE62" roughness={0.68} />
                </mesh>
              ))}
            </group>
          ))}

          <DinoEgg cracked={eggCracked} onTap={onTapEgg} />
        </group>
      )}

      {/* Gentle Sleepy Floating Bubbles */}
      <group ref={zzzRef} visible={false}>
        {[
          [-1.3, 0, 0.2, 0.08],
          [-1.1, 0.28, 0.2, 0.11],
          [-0.88, 0.58, 0.2, 0.14],
        ].map(([bx, by, bz, r], i) => (
          <mesh key={i} position={[bx, by, bz]}>
            <sphereGeometry args={[r, 12, 12]} />
            <meshBasicMaterial color="#FFF6B3" transparent opacity={0.78} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

export function SparkleBurst({ burst }: { burst: BurstEvent }) {
  const groupRef = useRef<THREE.Group>(null);
  const startRef = useRef<number | null>(null);

  const particles = useMemo(() => {
    const palette = burst.tint
      ? [burst.tint, '#FFFFFF', '#FFE066']
      : burst.kind === 'hearts'
      ? ['#FF7AA2', '#FFB3C6', '#FF5C8A']
      : burst.kind === 'confetti'
      ? ['#FFE066', '#7BD389', '#7EC8E3', '#FF9E7D', '#B89CF5']
      : ['#FFE066', '#FFF3B0', '#7EC8E3'];

    return Array.from({ length: 16 }, (_, i) => {
      const a = (i / 16) * Math.PI * 2;
      const up = 1.5 + (i % 3) * 0.65;
      const spread = 1.05 + (i % 4) * 0.35;
      return {
        vx: Math.cos(a) * spread,
        vy: up,
        vz: Math.sin(a) * spread,
        color: palette[i % palette.length],
        size: 0.075 + (i % 3) * 0.025,
      };
    });
  }, [burst.kind, burst.tint]);

  useFrame((state) => {
    const g = groupRef.current;
    if (!g) return;
    if (startRef.current === null) startRef.current = state.clock.elapsedTime;
    const elapsed = state.clock.elapsedTime - startRef.current;

    g.children.forEach((child, idx) => {
      const p = particles[idx];
      if (!p) return;
      child.position.set(p.vx * elapsed, p.vy * elapsed - 1.6 * elapsed * elapsed, p.vz * elapsed);
      child.rotation.x = elapsed * 4;
      child.rotation.y = elapsed * 5;
      const fade = Math.max(0, 1 - elapsed / 0.95);
      child.scale.setScalar(fade);
    });
  });

  return (
    <group ref={groupRef} position={burst.position}>
      {particles.map((p, idx) => (
        <mesh key={idx}>
          <octahedronGeometry args={[p.size, 0]} />
          <meshBasicMaterial color={p.color} />
        </mesh>
      ))}
    </group>
  );
}

function TreatMesh({ treatType }: { treatType: TreatType }) {
  switch (treatType) {
    case 'apple':
      return (
        <group>
          <mesh>
            <sphereGeometry args={[0.16, 14, 14]} />
            <meshStandardMaterial color="#FF595E" roughness={0.38} />
          </mesh>
          <mesh position={[0.05, 0.16, 0]} rotation={[0, 0, -0.4]}>
            <sphereGeometry args={[0.06, 8, 8]} />
            <meshStandardMaterial color="#7BD389" />
          </mesh>
        </group>
      );
    case 'carrot':
      return (
        <group rotation={[0, 0, -0.5]}>
          <mesh>
            <coneGeometry args={[0.1, 0.34, 12]} />
            <meshStandardMaterial color="#FF924C" roughness={0.45} />
          </mesh>
          <mesh position={[0, -0.2, 0]}>
            <sphereGeometry args={[0.07, 8, 8]} />
            <meshStandardMaterial color="#7BD389" />
          </mesh>
        </group>
      );
    case 'fish':
      return (
        <group>
          <mesh scale={[1.3, 0.85, 0.6]}>
            <sphereGeometry args={[0.14, 12, 12]} />
            <meshStandardMaterial color="#7EC8E3" roughness={0.38} />
          </mesh>
          <mesh position={[-0.2, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
            <coneGeometry args={[0.09, 0.14, 8]} />
            <meshStandardMaterial color="#62B2CE" />
          </mesh>
        </group>
      );
    case 'fern':
    case 'grass':
      return (
        <group>
          <mesh scale={[1.4, 0.5, 0.8]}>
            <sphereGeometry args={[0.15, 12, 12]} />
            <meshStandardMaterial color="#67C975" roughness={0.5} />
          </mesh>
        </group>
      );
    case 'berry':
      return (
        <group>
          <mesh>
            <sphereGeometry args={[0.14, 12, 12]} />
            <meshStandardMaterial color="#B86BFF" roughness={0.38} />
          </mesh>
        </group>
      );
  }
}

export function FlyingTreat({
  treat,
  onArrive,
}: {
  treat: TreatFlightEvent;
  onArrive: (id: number) => void;
}) {
  const ref = useRef<THREE.Group>(null);
  const startRef = useRef<number | null>(null);
  const arrivedRef = useRef(false);

  useFrame((state) => {
    const g = ref.current;
    if (!g) return;
    if (startRef.current === null) startRef.current = state.clock.elapsedTime;
    const t = Math.min(1, (state.clock.elapsedTime - startRef.current) / 0.52);

    const x = THREE.MathUtils.lerp(treat.from[0], treat.to[0], t);
    const z = THREE.MathUtils.lerp(treat.from[2], treat.to[2], t);
    const arc = Math.sin(t * Math.PI) * 1.15;
    const y = THREE.MathUtils.lerp(treat.from[1], treat.to[1], t) + arc;

    g.position.set(x, y, z);
    g.rotation.y = t * Math.PI * 3;
    g.scale.setScalar(1 - t * 0.25);

    if (t >= 1 && !arrivedRef.current) {
      arrivedRef.current = true;
      onArrive(treat.id);
    }
  });

  return (
    <group ref={ref} position={treat.from}>
      <TreatMesh treatType={treat.treatType} />
    </group>
  );
}
