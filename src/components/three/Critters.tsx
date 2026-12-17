import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { ThreeEvent, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CareAccessoryId, CareIdleTrick, CritterAction, CritterId } from '../../types';

interface CritterModelProps {
  critterId: CritterId;
  position?: [number, number, number];
  rotationY?: number;
  scale?: number;
  action?: CritterAction;
  highlight?: boolean;
  silhouette?: boolean;
  happy?: boolean;
  tailBoost?: number;
  earTwitch?: number;
  accessory?: CareAccessoryId;
  dirtySpots?: number;
  idleTrick?: CareIdleTrick;
  wetShake?: boolean;
  disableDefaultHitbox?: boolean;
  onTap?: () => void;
}

function makePatternTexture(
  base: string,
  draw: (ctx: CanvasRenderingContext2D) => void
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, 256, 256);
    draw(ctx);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function CartoonEyes({
  xOffset = 0.135,
  y = 0.06,
  z = 0.31,
  sleepy = false,
  happy = false,
  eyeSize = 0.055,
  blushColor = '#FF99AD',
  showBlush = true,
}: {
  xOffset?: number;
  y?: number;
  z?: number;
  sleepy?: boolean;
  happy?: boolean;
  eyeSize?: number;
  blushColor?: string;
  showBlush?: boolean;
}) {
  const blinkRefL = useRef<THREE.Group>(null);
  const blinkRefR = useRef<THREE.Group>(null);
  const blinkOffset = useMemo(() => Math.abs(xOffset * 17) % 1.4, [xOffset]);

  useFrame((state, delta) => {
    if (happy) return;
    const dt = Math.min(delta, 0.05);
    const cycle = (state.clock.elapsedTime + blinkOffset) % 3.6;
    const targetY = sleepy ? 0.14 : cycle > 3.46 ? 0.14 : 1;
    const alpha = 1 - Math.exp(-20 * dt);
    if (blinkRefL.current) {
      blinkRefL.current.scale.y = THREE.MathUtils.lerp(blinkRefL.current.scale.y, targetY, alpha);
    }
    if (blinkRefR.current) {
      blinkRefR.current.scale.y = THREE.MathUtils.lerp(blinkRefR.current.scale.y, targetY, alpha);
    }
  });

  return (
    <>
      {([-xOffset, xOffset] as const).map((x, i) => (
        <group key={i}>
          {happy && !sleepy ? (
            <group position={[x, y - eyeSize * 0.18, z + 0.015]}>
              <mesh rotation={[0, 0, 0]}>
                <torusGeometry args={[eyeSize * 0.9, eyeSize * 0.24, 8, 14, Math.PI]} />
                <meshStandardMaterial color="#1F191C" roughness={0.3} />
              </mesh>
            </group>
          ) : (
            <group
              ref={i === 0 ? blinkRefL : blinkRefR}
              position={[x, y, z]}
              scale={[1, sleepy ? 0.14 : 1, 1]}
            >
              {/* White sclera */}
              <mesh position={[0, 0, -0.008]} scale={[1.18, 1.2, 0.5]}>
                <sphereGeometry args={[eyeSize, 14, 14]} />
                <meshStandardMaterial color="#FFFFFF" roughness={0.22} />
              </mesh>
              {/* Glossy dark iris */}
              <mesh scale={[0.96, 1.04, 0.72]}>
                <sphereGeometry args={[eyeSize * 0.88, 14, 14]} />
                <meshPhysicalMaterial color="#1F191C" roughness={0.12} clearcoat={1} />
              </mesh>
              {!sleepy && (
                <>
                  <mesh position={[-eyeSize * 0.25, eyeSize * 0.28, eyeSize * 0.65]}>
                    <sphereGeometry args={[eyeSize * 0.3, 8, 8]} />
                    <meshBasicMaterial color="#FFFFFF" />
                  </mesh>
                  <mesh position={[eyeSize * 0.22, -eyeSize * 0.22, eyeSize * 0.65]}>
                    <sphereGeometry args={[eyeSize * 0.16, 8, 8]} />
                    <meshBasicMaterial color="#FFFFFF" />
                  </mesh>
                </>
              )}
            </group>
          )}

          {showBlush && (
            <mesh
              position={[x * 1.38, y - eyeSize * 1.15, z - 0.03]}
              scale={[1.25, 0.75, 0.35]}
            >
              <sphereGeometry args={[eyeSize * 0.85, 10, 10]} />
              <meshStandardMaterial
                color={blushColor}
                transparent
                opacity={happy ? 0.8 : 0.62}
                roughness={0.8}
              />
            </mesh>
          )}
        </group>
      ))}
    </>
  );
}

function CatMesh({
  sleepy,
  happy = false,
  tex,
  tailBoost = 0,
  earTwitch = 0,
  idleTrick = 'none',
  wetShake = false,
}: {
  sleepy: boolean;
  happy?: boolean;
  tex: THREE.CanvasTexture;
  tailBoost?: number;
  earTwitch?: number;
  idleTrick?: CareIdleTrick;
  wetShake?: boolean;
}) {
  const tailRef = useRef<THREE.Mesh>(null);
  const headRef = useRef<THREE.Group>(null);
  const earLRef = useRef<THREE.Group>(null);
  const earRRef = useRef<THREE.Group>(null);
  const pawLRef = useRef<THREE.Mesh>(null);
  const pawRRef = useRef<THREE.Mesh>(null);
  const bellRef = useRef<THREE.Mesh>(null);
  const yawnMouthRef = useRef<THREE.Mesh>(null);
  const tailBoostUntil = useRef(0);
  const earTwitchUntil = useRef(0);
  const prevTrickRef = useRef<CareIdleTrick>('none');
  const trickStartRef = useRef(0);
  const prevShakeRef = useRef(false);
  const shakeStartRef = useRef(0);

  useEffect(() => {
    if (tailBoost > 0) tailBoostUntil.current = performance.now() + 1400;
  }, [tailBoost]);

  useEffect(() => {
    if (earTwitch > 0) earTwitchUntil.current = performance.now() + 550;
  }, [earTwitch]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const dt = Math.min(delta, 0.05);
    const now = performance.now();
    const boosted = happy || now < tailBoostUntil.current;
    const twitching = now < earTwitchUntil.current;

    if (prevTrickRef.current !== idleTrick) {
      prevTrickRef.current = idleTrick;
      trickStartRef.current = t;
    }
    if (prevShakeRef.current !== wetShake) {
      prevShakeRef.current = wetShake;
      shakeStartRef.current = t;
    }

    const damp = 1 - Math.exp(-12 * dt);
    const dampFast = 1 - Math.exp(-24 * dt);

    let headTargetX = 0;
    let headTargetY = 0;
    let headTargetZ = happy && !sleepy ? Math.sin(t * 4.5) * 0.09 : sleepy ? 0.08 : 0;
    let headTargetPosY = 0.89;
    let tailTargetRotX = 0.5;
    let tailTargetRotY = 0.3;
    let tailTargetRotZ = -0.5;
    let earTargetL = 0.32;
    let earTargetR = -0.32;
    let pawLTarget: [number, number, number] = [-0.18, 0.1, 0.22];
    let pawRTarget: [number, number, number] = [0.18, 0.1, 0.22];
    let yawnScale = 0;
    let bellX = boosted ? Math.sin(t * 24) * 0.025 : 0;

    if (wetShake) {
      const elapsed = Math.max(0, t - shakeStartRef.current);
      const p = Math.min(1, elapsed / 1.35);
      const env = Math.sin(p * Math.PI);
      headTargetY = Math.sin(elapsed * 42 - 0.55) * 0.46 * env;
      headTargetZ = Math.sin(elapsed * 38 - 0.5) * 0.26 * env;
      earTargetL = 0.32 + Math.sin(elapsed * 44 - 0.8) * 0.34 * env;
      earTargetR = -0.32 + Math.sin(elapsed * 44 - 0.8) * 0.34 * env;
      tailTargetRotZ = -0.5 + Math.sin(elapsed * 36 - 0.7) * 0.45 * env;
      bellX = Math.sin(elapsed * 36) * 0.04 * env;
    } else if (idleTrick === 'stretch') {
      const p = Math.min(1, Math.max(0, t - trickStartRef.current) / 2.4);
      const env = Math.sin(p * Math.PI);
      pawLTarget = [-0.18, 0.1 - 0.02 * env, 0.22 + 0.14 * env];
      pawRTarget = [0.18, 0.1 - 0.02 * env, 0.22 + 0.14 * env];
      headTargetPosY = 0.89 - 0.06 * env;
      headTargetX = 0.16 * env;
      tailTargetRotX = 0.5 - 0.34 * env;
      tailTargetRotZ = -0.5 + Math.sin(t * 4) * 0.24 * env;
    } else if (idleTrick === 'yawn') {
      const p = Math.min(1, Math.max(0, t - trickStartRef.current) / 2.4);
      const env = Math.sin(p * Math.PI);
      headTargetX = -0.22 * env;
      headTargetZ = 0.06 * env;
      yawnScale = env;
      tailTargetRotZ = -0.5 + Math.sin(t * 1.4) * 0.08;
    } else if (idleTrick === 'curious') {
      const p = Math.min(1, Math.max(0, t - trickStartRef.current) / 2.2);
      const tilt =
        p < 0.65
          ? Math.sin((p / 0.65) * Math.PI) * 0.35
          : -Math.sin(((p - 0.65) / 0.35) * Math.PI) * 0.16;
      headTargetZ = tilt;
      headTargetY = Math.sin(p * Math.PI) * 0.1;
      earTargetL = 0.32 - Math.abs(tilt) * 0.24;
      earTargetR = -0.32 + Math.abs(tilt) * 0.24;
      tailTargetRotZ = -0.5 + Math.sin(t * 5.2) * 0.24;
    } else if (idleTrick === 'groom') {
      const p = Math.min(1, Math.max(0, t - trickStartRef.current) / 2.3);
      const env = Math.sin(p * Math.PI);
      const wipe = Math.sin(p * Math.PI * 2);
      pawRTarget = [
        0.18 - 0.04 * env,
        0.1 + 0.5 * env + Math.abs(wipe) * 0.08 * env,
        0.22 + 0.18 * env,
      ];
      headTargetX = 0.18 * env;
      headTargetZ = -0.18 * env + wipe * 0.06 * env;
      tailTargetRotZ = -0.5 + Math.sin(t * 3.2) * 0.18;
    } else {
      const freq = sleepy ? 0.9 : boosted ? 9.5 : 2.6;
      const amp = sleepy ? 0.06 : boosted ? 0.38 : 0.16;
      tailTargetRotZ = -0.5 + Math.sin(t * freq) * amp;
      tailTargetRotY = 0.3 + Math.cos(t * freq * 0.5) * (amp * 0.4);
    }

    if (twitching && !wetShake) {
      const twitch = Math.sin(t * 38) * 0.22;
      earTargetL += twitch;
      earTargetR -= twitch * 0.85;
    }

    const headAlpha = wetShake ? dampFast : damp;
    if (tailRef.current) {
      tailRef.current.rotation.x = THREE.MathUtils.lerp(tailRef.current.rotation.x, tailTargetRotX, headAlpha);
      tailRef.current.rotation.y = THREE.MathUtils.lerp(tailRef.current.rotation.y, tailTargetRotY, headAlpha);
      tailRef.current.rotation.z = THREE.MathUtils.lerp(tailRef.current.rotation.z, tailTargetRotZ, headAlpha);
    }

    if (headRef.current) {
      headRef.current.position.y = THREE.MathUtils.lerp(headRef.current.position.y, headTargetPosY, headAlpha);
      headRef.current.rotation.x = THREE.MathUtils.lerp(headRef.current.rotation.x, headTargetX, headAlpha);
      headRef.current.rotation.y = THREE.MathUtils.lerp(headRef.current.rotation.y, headTargetY, headAlpha);
      headRef.current.rotation.z = THREE.MathUtils.lerp(headRef.current.rotation.z, headTargetZ, headAlpha);
    }

    if (earLRef.current && earRRef.current) {
      earLRef.current.rotation.z = THREE.MathUtils.lerp(earLRef.current.rotation.z, earTargetL, headAlpha);
      earRRef.current.rotation.z = THREE.MathUtils.lerp(earRRef.current.rotation.z, earTargetR, headAlpha);
    }

    if (pawLRef.current) {
      pawLRef.current.position.x = THREE.MathUtils.lerp(pawLRef.current.position.x, pawLTarget[0], damp);
      pawLRef.current.position.y = THREE.MathUtils.lerp(pawLRef.current.position.y, pawLTarget[1], damp);
      pawLRef.current.position.z = THREE.MathUtils.lerp(pawLRef.current.position.z, pawLTarget[2], damp);
    }

    if (pawRRef.current) {
      pawRRef.current.position.x = THREE.MathUtils.lerp(pawRRef.current.position.x, pawRTarget[0], damp);
      pawRRef.current.position.y = THREE.MathUtils.lerp(pawRRef.current.position.y, pawRTarget[1], damp);
      pawRRef.current.position.z = THREE.MathUtils.lerp(pawRRef.current.position.z, pawRTarget[2], damp);
    }

    if (yawnMouthRef.current) {
      const nextScale = THREE.MathUtils.lerp(yawnMouthRef.current.scale.x, yawnScale, damp);
      yawnMouthRef.current.visible = nextScale > 0.03;
      yawnMouthRef.current.scale.set(nextScale, nextScale * 1.25, nextScale * 0.6);
    }

    if (bellRef.current) {
      bellRef.current.position.x = THREE.MathUtils.lerp(bellRef.current.position.x, bellX, headAlpha);
    }
  });

  const catSleepy = sleepy || idleTrick === 'yawn';
  const catHappy = happy || idleTrick === 'stretch' || idleTrick === 'groom';

  return (
    <group>
      <mesh castShadow position={[0, 0.42, 0]} scale={[1, 0.94, 1.16]}>
        <sphereGeometry args={[0.38, 24, 20]} />
        <meshStandardMaterial map={tex} roughness={0.58} />
      </mesh>
      <mesh position={[0, 0.38, 0.25]} scale={[0.72, 0.74, 0.55]}>
        <sphereGeometry args={[0.32, 16, 14]} />
        <meshStandardMaterial color="#FFF5EB" roughness={0.65} />
      </mesh>
      {/* Red ribbon collar + gold bell */}
      <mesh position={[0, 0.66, 0.08]} rotation={[Math.PI / 2 - 0.15, 0, 0]}>
        <torusGeometry args={[0.25, 0.032, 10, 22]} />
        <meshStandardMaterial color="#FF5E78" roughness={0.45} />
      </mesh>
      <mesh ref={bellRef} position={[0, 0.6, 0.32]}>
        <sphereGeometry args={[0.048, 12, 12]} />
        <meshStandardMaterial color="#FFD93D" metalness={0.75} roughness={0.2} />
      </mesh>
      {/* Cute paws */}
      {([-0.18, 0.18] as const).map((px, i) => (
        <mesh
          key={i}
          ref={i === 0 ? pawLRef : pawRRef}
          castShadow
          position={[px, 0.1, 0.22]}
        >
          <sphereGeometry args={[0.105, 14, 12]} />
          <meshStandardMaterial color="#FFF5EB" roughness={0.6} />
        </mesh>
      ))}
      {/* Curled tail */}
      <mesh ref={tailRef} castShadow position={[0.26, 0.45, -0.35]} rotation={[0.5, 0.3, -0.5]}>
        <capsuleGeometry args={[0.068, 0.44, 8, 12]} />
        <meshStandardMaterial map={tex} roughness={0.58} />
      </mesh>
      {/* Head */}
      <group ref={headRef} position={[0, 0.89, 0.12]}>
        <mesh castShadow scale={[1.1, 0.96, 0.96]}>
          <sphereGeometry args={[0.34, 24, 20]} />
          <meshStandardMaterial map={tex} roughness={0.58} />
        </mesh>
        {([-0.22, 0.22] as const).map((ex, i) => (
          <group
            key={i}
            ref={i === 0 ? earLRef : earRRef}
            position={[ex, 0.28, 0]}
            rotation={[0, 0, ex < 0 ? 0.32 : -0.32]}
          >
            <mesh castShadow>
              <coneGeometry args={[0.115, 0.23, 14]} />
              <meshStandardMaterial color="#FFAA66" roughness={0.58} />
            </mesh>
            <mesh position={[0, -0.02, 0.04]} scale={[0.6, 0.65, 0.5]}>
              <coneGeometry args={[0.095, 0.17, 12]} />
              <meshStandardMaterial color="#FFA7BC" roughness={0.7} />
            </mesh>
          </group>
        ))}
        <CartoonEyes xOffset={0.135} y={0.04} z={0.31} sleepy={catSleepy} happy={catHappy} />
        <mesh position={[0, -0.04, 0.335]}>
          <sphereGeometry args={[0.042, 12, 12]} />
          <meshStandardMaterial color="#FF7F9E" roughness={0.42} />
        </mesh>
        <mesh position={[0, -0.088, 0.31]} rotation={[0.1, 0, Math.PI]}>
          <torusGeometry args={[0.045, 0.011, 8, 14, Math.PI]} />
          <meshStandardMaterial color="#8A4B3C" />
        </mesh>
        <mesh ref={yawnMouthRef} position={[0, -0.105, 0.325]} visible={false}>
          <sphereGeometry args={[0.042, 12, 12]} />
          <meshStandardMaterial color="#FF7597" roughness={0.45} />
        </mesh>
        {([-1, 1] as const).map((side) =>
          [-0.02, -0.06].map((wy, wi) => (
            <mesh
              key={`${side}-${wi}`}
              position={[side * 0.23, wy, 0.26]}
              rotation={[0, 0, side * (wi === 0 ? 0.12 : -0.12)]}
            >
              <boxGeometry args={[0.16, 0.012, 0.012]} />
              <meshStandardMaterial color="#8A5A3C" />
            </mesh>
          ))
        )}
      </group>
    </group>
  );
}

function DogMesh({ sleepy }: { sleepy: boolean }) {
  const earL = useRef<THREE.Mesh>(null);
  const earR = useRef<THREE.Mesh>(null);
  const tailRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (earL.current && earR.current) {
      earL.current.rotation.z = 0.32 + Math.sin(t * 4) * 0.08;
      earR.current.rotation.z = -0.32 - Math.sin(t * 4) * 0.08;
    }
    if (tailRef.current) {
      tailRef.current.rotation.z = -0.45 + Math.sin(t * 10) * 0.32;
    }
  });

  return (
    <group>
      <mesh castShadow position={[0, 0.42, 0]} scale={[1, 0.94, 1.18]}>
        <sphereGeometry args={[0.38, 24, 20]} />
        <meshStandardMaterial color="#F6C07C" roughness={0.58} />
      </mesh>
      <mesh position={[0, 0.38, 0.25]} scale={[0.7, 0.72, 0.52]}>
        <sphereGeometry args={[0.31, 16, 14]} />
        <meshStandardMaterial color="#FFF5E1" roughness={0.65} />
      </mesh>
      <mesh position={[0, 0.67, 0.08]} rotation={[Math.PI / 2 - 0.15, 0, 0]}>
        <torusGeometry args={[0.25, 0.032, 10, 22]} />
        <meshStandardMaterial color="#4D96FF" roughness={0.45} />
      </mesh>
      <mesh position={[0, 0.6, 0.32]}>
        <sphereGeometry args={[0.045, 12, 12]} />
        <meshStandardMaterial color="#FFD93D" metalness={0.75} roughness={0.2} />
      </mesh>
      {([-0.18, 0.18] as const).map((px, i) => (
        <mesh key={i} castShadow position={[px, 0.1, 0.22]}>
          <sphereGeometry args={[0.105, 14, 12]} />
          <meshStandardMaterial color="#FFF5E1" roughness={0.62} />
        </mesh>
      ))}
      <mesh ref={tailRef} castShadow position={[0.18, 0.45, -0.36]} rotation={[0.6, 0, -0.45]}>
        <capsuleGeometry args={[0.06, 0.34, 8, 12]} />
        <meshStandardMaterial color="#E5A254" roughness={0.58} />
      </mesh>
      <group position={[0, 0.89, 0.14]}>
        <mesh castShadow scale={[1.05, 0.96, 1]}>
          <sphereGeometry args={[0.34, 24, 20]} />
          <meshStandardMaterial color="#F6C07C" roughness={0.58} />
        </mesh>
        <mesh position={[0, -0.08, 0.26]} scale={[1.2, 0.85, 0.9]}>
          <sphereGeometry args={[0.15, 14, 12]} />
          <meshStandardMaterial color="#FFF5E1" roughness={0.62} />
        </mesh>
        <mesh position={[0, -0.02, 0.38]}>
          <sphereGeometry args={[0.055, 12, 12]} />
          <meshPhysicalMaterial color="#2D2322" roughness={0.2} clearcoat={0.8} />
        </mesh>
        <mesh position={[0.03, -0.16, 0.33]} rotation={[0.3, 0, -0.15]} scale={[0.8, 1.15, 0.5]}>
          <sphereGeometry args={[0.045, 10, 10]} />
          <meshStandardMaterial color="#FF7F9E" roughness={0.45} />
        </mesh>
        <mesh
          ref={earL}
          castShadow
          position={[-0.33, 0.03, 0.02]}
          rotation={[0, 0, 0.32]}
          scale={[0.52, 1.25, 0.72]}
        >
          <sphereGeometry args={[0.17, 14, 12]} />
          <meshStandardMaterial color="#C87E3C" roughness={0.6} />
        </mesh>
        <mesh
          ref={earR}
          castShadow
          position={[0.33, 0.03, 0.02]}
          rotation={[0, 0, -0.32]}
          scale={[0.52, 1.25, 0.72]}
        >
          <sphereGeometry args={[0.17, 14, 12]} />
          <meshStandardMaterial color="#C87E3C" roughness={0.6} />
        </mesh>
        <CartoonEyes xOffset={0.13} y={0.07} z={0.31} sleepy={sleepy} />
      </group>
    </group>
  );
}

function CowMesh({ sleepy, tex }: { sleepy: boolean; tex: THREE.CanvasTexture }) {
  return (
    <group>
      <mesh castShadow position={[0, 0.48, 0]} scale={[1.05, 0.92, 1.25]}>
        <sphereGeometry args={[0.42, 24, 20]} />
        <meshStandardMaterial map={tex} roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.72, 0.18]} rotation={[Math.PI / 2 + 0.25, 0, 0]}>
        <torusGeometry args={[0.28, 0.035, 10, 22]} />
        <meshStandardMaterial color="#FF5E78" roughness={0.48} />
      </mesh>
      <mesh position={[0, 0.54, 0.44]}>
        <cylinderGeometry args={[0.045, 0.065, 0.09, 12]} />
        <meshStandardMaterial color="#FFD93D" metalness={0.78} roughness={0.2} />
      </mesh>
      {[
        [-0.2, 0.14, 0.24],
        [0.2, 0.14, 0.24],
        [-0.2, 0.14, -0.24],
        [0.2, 0.14, -0.24],
      ].map(([lx, ly, lz], i) => (
        <mesh key={i} castShadow position={[lx, ly, lz]}>
          <capsuleGeometry args={[0.078, 0.16, 8, 12]} />
          <meshStandardMaterial color="#3B333B" roughness={0.62} />
        </mesh>
      ))}
      <group position={[0, 0.9, 0.28]}>
        <mesh castShadow scale={[1.05, 0.98, 0.95]}>
          <sphereGeometry args={[0.33, 24, 20]} />
          <meshStandardMaterial map={tex} roughness={0.6} />
        </mesh>
        <mesh castShadow position={[0, -0.1, 0.26]} scale={[1.25, 0.82, 0.75]}>
          <sphereGeometry args={[0.185, 18, 14]} />
          <meshStandardMaterial color="#FFB3C6" roughness={0.55} />
        </mesh>
        {([-0.06, 0.06] as const).map((nx, i) => (
          <mesh key={i} position={[nx, -0.08, 0.39]}>
            <sphereGeometry args={[0.022, 8, 8]} />
            <meshStandardMaterial color="#D9728C" />
          </mesh>
        ))}
        {([-0.17, 0.17] as const).map((hx, i) => (
          <mesh key={i} position={[hx, 0.29, -0.02]} rotation={[0, 0, hx < 0 ? 0.35 : -0.35]}>
            <coneGeometry args={[0.058, 0.15, 12]} />
            <meshStandardMaterial color="#FFE29A" roughness={0.48} />
          </mesh>
        ))}
        {([-0.32, 0.32] as const).map((ex, i) => (
          <mesh
            key={i}
            position={[ex, 0.08, -0.02]}
            rotation={[0, 0, ex < 0 ? 0.5 : -0.5]}
            scale={[1.2, 0.65, 0.6]}
          >
            <sphereGeometry args={[0.105, 12, 12]} />
            <meshStandardMaterial color="#3B333B" roughness={0.62} />
          </mesh>
        ))}
        <CartoonEyes xOffset={0.13} y={0.08} z={0.28} sleepy={sleepy} />
      </group>
    </group>
  );
}

function DuckMesh({ sleepy, happy = false }: { sleepy: boolean; happy?: boolean }) {
  const wingL = useRef<THREE.Mesh>(null);
  const wingR = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const flap = Math.sin(state.clock.elapsedTime * 5) * 0.18;
    if (wingL.current) wingL.current.rotation.z = 0.3 + flap;
    if (wingR.current) wingR.current.rotation.z = -0.3 - flap;
  });

  return (
    <group>
      <mesh castShadow position={[0, 0.42, 0]} scale={[1, 0.92, 1.2]}>
        <sphereGeometry args={[0.38, 24, 20]} />
        <meshStandardMaterial color="#FFE066" roughness={0.5} />
      </mesh>
      <mesh
        ref={wingL}
        castShadow
        position={[-0.36, 0.46, -0.02]}
        rotation={[0, 0, 0.3]}
        scale={[0.45, 0.85, 1.15]}
      >
        <sphereGeometry args={[0.2, 14, 12]} />
        <meshStandardMaterial color="#FFD13B" roughness={0.5} />
      </mesh>
      <mesh
        ref={wingR}
        castShadow
        position={[0.36, 0.46, -0.02]}
        rotation={[0, 0, -0.3]}
        scale={[0.45, 0.85, 1.15]}
      >
        <sphereGeometry args={[0.2, 14, 12]} />
        <meshStandardMaterial color="#FFD13B" roughness={0.5} />
      </mesh>
      {([-0.14, 0.14] as const).map((fx, i) => (
        <mesh key={i} castShadow position={[fx, 0.06, 0.1]} scale={[1.1, 0.42, 1.4]}>
          <sphereGeometry args={[0.098, 12, 10]} />
          <meshStandardMaterial color="#FF924C" roughness={0.5} />
        </mesh>
      ))}
      <group position={[0, 0.86, 0.14]}>
        <mesh castShadow>
          <sphereGeometry args={[0.295, 24, 20]} />
          <meshStandardMaterial color="#FFE066" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.3, -0.02]} rotation={[-0.3, 0, 0]}>
          <coneGeometry args={[0.065, 0.15, 10]} />
          <meshStandardMaterial color="#FFE066" roughness={0.5} />
        </mesh>
        <mesh castShadow position={[0, -0.05, 0.3]} scale={[1.38, 0.62, 1.2]}>
          <sphereGeometry args={[0.125, 14, 12]} />
          <meshStandardMaterial color="#FF924C" roughness={0.45} />
        </mesh>
        <CartoonEyes xOffset={0.12} y={0.07} z={0.25} sleepy={sleepy} happy={happy} eyeSize={0.05} />
      </group>
    </group>
  );
}

function ElephantMesh({ sleepy }: { sleepy: boolean }) {
  const earL = useRef<THREE.Group>(null);
  const earR = useRef<THREE.Group>(null);
  const trunkRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (earL.current && earR.current) {
      earL.current.rotation.y = 0.35 + Math.sin(t * 3.5) * 0.16;
      earR.current.rotation.y = -0.35 - Math.sin(t * 3.5) * 0.16;
    }
    if (trunkRef.current) {
      trunkRef.current.rotation.x = Math.sin(t * 2.6) * 0.12;
    }
  });

  return (
    <group>
      <mesh castShadow position={[0, 0.52, 0]} scale={[1.08, 0.96, 1.15]}>
        <sphereGeometry args={[0.45, 24, 20]} />
        <meshStandardMaterial color="#9CC6EA" roughness={0.55} />
      </mesh>
      {[
        [-0.22, 0.15, 0.22],
        [0.22, 0.15, 0.22],
        [-0.22, 0.15, -0.22],
        [0.22, 0.15, -0.22],
      ].map(([lx, ly, lz], i) => (
        <mesh key={i} castShadow position={[lx, ly, lz]}>
          <cylinderGeometry args={[0.105, 0.115, 0.26, 16]} />
          <meshStandardMaterial color="#8BB9E0" roughness={0.58} />
        </mesh>
      ))}
      <group position={[0, 0.96, 0.2]}>
        <mesh castShadow>
          <sphereGeometry args={[0.355, 24, 20]} />
          <meshStandardMaterial color="#9CC6EA" roughness={0.55} />
        </mesh>
        <group ref={earL} position={[-0.38, 0.04, -0.05]} rotation={[0, 0.35, 0]}>
          <mesh castShadow scale={[0.92, 1.18, 0.24]}>
            <sphereGeometry args={[0.25, 16, 14]} />
            <meshStandardMaterial color="#9CC6EA" roughness={0.55} />
          </mesh>
          <mesh position={[0, 0, 0.04]} scale={[0.68, 0.88, 0.2]}>
            <sphereGeometry args={[0.21, 14, 12]} />
            <meshStandardMaterial color="#F5B8C8" roughness={0.65} />
          </mesh>
        </group>
        <group ref={earR} position={[0.38, 0.04, -0.05]} rotation={[0, -0.35, 0]}>
          <mesh castShadow scale={[0.92, 1.18, 0.24]}>
            <sphereGeometry args={[0.25, 16, 14]} />
            <meshStandardMaterial color="#9CC6EA" roughness={0.55} />
          </mesh>
          <mesh position={[0, 0, 0.04]} scale={[0.68, 0.88, 0.2]}>
            <sphereGeometry args={[0.21, 14, 12]} />
            <meshStandardMaterial color="#F5B8C8" roughness={0.65} />
          </mesh>
        </group>
        <group ref={trunkRef} position={[0, -0.06, 0.32]}>
          <mesh position={[0, -0.04, 0.08]} rotation={[0.55, 0, 0]}>
            <capsuleGeometry args={[0.078, 0.28, 10, 14]} />
            <meshStandardMaterial color="#9CC6EA" roughness={0.55} />
          </mesh>
          <mesh position={[0, -0.14, 0.22]}>
            <sphereGeometry args={[0.082, 12, 12]} />
            <meshStandardMaterial color="#9CC6EA" roughness={0.55} />
          </mesh>
        </group>
        <CartoonEyes xOffset={0.14} y={0.08} z={0.31} sleepy={sleepy} />
      </group>
    </group>
  );
}

function LionMesh({ sleepy }: { sleepy: boolean }) {
  const maneScallops = useMemo(
    () =>
      Array.from({ length: 12 }, (_, idx) => {
        const a = (idx / 12) * Math.PI * 2;
        return [Math.cos(a) * 0.35, Math.sin(a) * 0.35] as const;
      }),
    []
  );

  return (
    <group>
      <mesh castShadow position={[0, 0.44, 0]} scale={[1, 0.92, 1.18]}>
        <sphereGeometry args={[0.38, 24, 20]} />
        <meshStandardMaterial color="#FFC857" roughness={0.56} />
      </mesh>
      {([-0.18, 0.18] as const).map((px, i) => (
        <mesh key={i} castShadow position={[px, 0.1, 0.24]}>
          <sphereGeometry args={[0.108, 14, 12]} />
          <meshStandardMaterial color="#FFE099" roughness={0.6} />
        </mesh>
      ))}
      <mesh castShadow position={[0.22, 0.4, -0.35]} rotation={[0.5, 0.3, -0.4]}>
        <capsuleGeometry args={[0.045, 0.36, 8, 10]} />
        <meshStandardMaterial color="#FFC857" roughness={0.56} />
      </mesh>
      <mesh position={[0.32, 0.58, -0.44]}>
        <sphereGeometry args={[0.09, 12, 12]} />
        <meshStandardMaterial color="#D97236" roughness={0.65} />
      </mesh>
      <group position={[0, 0.92, 0.15]}>
        <mesh castShadow position={[0, 0, -0.05]} scale={[1.12, 1.12, 0.7]}>
          <sphereGeometry args={[0.42, 20, 16]} />
          <meshStandardMaterial color="#D97236" roughness={0.68} />
        </mesh>
        {maneScallops.map(([mx, my], idx) => (
          <mesh key={idx} position={[mx, my, -0.04]}>
            <sphereGeometry args={[0.13, 12, 12]} />
            <meshStandardMaterial color="#D97236" roughness={0.68} />
          </mesh>
        ))}
        <mesh castShadow position={[0, 0, 0.05]}>
          <sphereGeometry args={[0.315, 24, 20]} />
          <meshStandardMaterial color="#FFC857" roughness={0.55} />
        </mesh>
        {([-0.24, 0.24] as const).map((ex, i) => (
          <mesh key={i} position={[ex, 0.25, 0.02]}>
            <sphereGeometry args={[0.088, 12, 12]} />
            <meshStandardMaterial color="#FFC857" roughness={0.55} />
          </mesh>
        ))}
        <CartoonEyes xOffset={0.12} y={0.05} z={0.31} sleepy={sleepy} />
        <mesh position={[0, -0.04, 0.345]}>
          <sphereGeometry args={[0.05, 12, 12]} />
          <meshStandardMaterial color="#8A4422" roughness={0.45} />
        </mesh>
      </group>
    </group>
  );
}

function RabbitMesh({ sleepy }: { sleepy: boolean }) {
  const earL = useRef<THREE.Group>(null);
  const earR = useRef<THREE.Group>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (earL.current && earR.current) {
      earL.current.rotation.z = 0.15 + Math.sin(t * 3.2) * 0.08;
      earR.current.rotation.z = -0.15 - Math.cos(t * 3.2) * 0.08;
    }
  });

  return (
    <group>
      <mesh castShadow position={[0, 0.42, 0]} scale={[0.98, 1.05, 1.08]}>
        <sphereGeometry args={[0.37, 24, 20]} />
        <meshStandardMaterial color="#FFF6F9" roughness={0.58} />
      </mesh>
      <mesh castShadow position={[0, 0.26, -0.36]}>
        <sphereGeometry args={[0.135, 14, 14]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.7} />
      </mesh>
      {([-0.16, 0.16] as const).map((fx, i) => (
        <mesh key={i} castShadow position={[fx, 0.08, 0.16]} scale={[0.95, 0.55, 1.45]}>
          <sphereGeometry args={[0.105, 12, 12]} />
          <meshStandardMaterial color="#FFE5EE" roughness={0.62} />
        </mesh>
      ))}
      <group position={[0, 0.88, 0.1]}>
        <mesh castShadow>
          <sphereGeometry args={[0.305, 24, 20]} />
          <meshStandardMaterial color="#FFF6F9" roughness={0.58} />
        </mesh>
        <group ref={earL} position={[-0.13, 0.39, -0.02]} rotation={[0.08, 0, 0.15]}>
          <mesh castShadow scale={[0.7, 1.88, 0.45]}>
            <sphereGeometry args={[0.125, 14, 14]} />
            <meshStandardMaterial color="#FFF6F9" roughness={0.58} />
          </mesh>
          <mesh position={[0, 0, 0.032]} scale={[0.44, 1.45, 0.3]}>
            <sphereGeometry args={[0.105, 12, 12]} />
            <meshStandardMaterial color="#FFB5C8" roughness={0.65} />
          </mesh>
        </group>
        <group ref={earR} position={[0.13, 0.39, -0.02]} rotation={[0.08, 0, -0.15]}>
          <mesh castShadow scale={[0.7, 1.88, 0.45]}>
            <sphereGeometry args={[0.125, 14, 14]} />
            <meshStandardMaterial color="#FFF6F9" roughness={0.58} />
          </mesh>
          <mesh position={[0, 0, 0.032]} scale={[0.44, 1.45, 0.3]}>
            <sphereGeometry args={[0.105, 12, 12]} />
            <meshStandardMaterial color="#FFB5C8" roughness={0.65} />
          </mesh>
        </group>
        <CartoonEyes xOffset={0.12} y={0.04} z={0.275} sleepy={sleepy} eyeSize={0.052} />
        <mesh position={[0, -0.04, 0.295]}>
          <sphereGeometry args={[0.044, 10, 10]} />
          <meshStandardMaterial color="#FF8FAD" roughness={0.45} />
        </mesh>
      </group>
    </group>
  );
}

function PandaMesh({ sleepy, happy = false }: { sleepy: boolean; happy?: boolean }) {
  return (
    <group>
      {/* White chubby belly */}
      <mesh castShadow position={[0, 0.44, 0]} scale={[1.05, 1.02, 1.08]}>
        <sphereGeometry args={[0.4, 24, 20]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.62} />
      </mesh>
      {/* Black shoulder band */}
      <mesh position={[0, 0.62, 0]} scale={[1.02, 0.55, 1.02]}>
        <sphereGeometry args={[0.35, 18, 14]} />
        <meshStandardMaterial color="#2B2830" roughness={0.65} />
      </mesh>
      {/* Black arms */}
      {([-0.34, 0.34] as const).map((ax, i) => (
        <mesh key={i} castShadow position={[ax, 0.52, 0.16]} rotation={[0.6, 0, ax < 0 ? 0.35 : -0.35]}>
          <capsuleGeometry args={[0.095, 0.22, 8, 12]} />
          <meshStandardMaterial color="#2B2830" roughness={0.65} />
        </mesh>
      ))}
      {/* Holding a bright green bamboo shoot! */}
      <mesh castShadow position={[0.25, 0.54, 0.35]} rotation={[0.15, 0, 0.35]}>
        <cylinderGeometry args={[0.042, 0.048, 0.55, 12]} />
        <meshStandardMaterial color="#67C975" roughness={0.5} />
      </mesh>
      {/* Black legs */}
      {([-0.2, 0.2] as const).map((lx, i) => (
        <mesh key={i} castShadow position={[lx, 0.14, 0.18]}>
          <sphereGeometry args={[0.135, 14, 12]} />
          <meshStandardMaterial color="#2B2830" roughness={0.65} />
        </mesh>
      ))}
      {/* Head */}
      <group position={[0, 0.94, 0.1]}>
        <mesh castShadow scale={[1.08, 0.96, 0.98]}>
          <sphereGeometry args={[0.34, 24, 20]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.6} />
        </mesh>
        {/* Black round panda ears */}
        {([-0.26, 0.26] as const).map((ex, i) => (
          <mesh key={i} castShadow position={[ex, 0.27, -0.02]}>
            <sphereGeometry args={[0.115, 14, 12]} />
            <meshStandardMaterial color="#2B2830" roughness={0.65} />
          </mesh>
        ))}
        {/* Iconic dark eye patches */}
        {([-0.14, 0.14] as const).map((px, i) => (
          <mesh
            key={i}
            position={[px, 0.04, 0.27]}
            rotation={[0, 0, px < 0 ? 0.25 : -0.25]}
            scale={[1, 1.25, 0.4]}
          >
            <sphereGeometry args={[0.088, 14, 12]} />
            <meshStandardMaterial color="#2B2830" roughness={0.65} />
          </mesh>
        ))}
        <CartoonEyes xOffset={0.135} y={0.05} z={0.315} sleepy={sleepy} happy={happy} eyeSize={0.048} />
        <mesh position={[0, -0.05, 0.335]}>
          <sphereGeometry args={[0.045, 12, 12]} />
          <meshStandardMaterial color="#2B2830" roughness={0.4} />
        </mesh>
      </group>
    </group>
  );
}

function TRexMesh({
  sleepy,
  happy = false,
  tex,
}: {
  sleepy: boolean;
  happy?: boolean;
  tex: THREE.CanvasTexture;
}) {
  const jawRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (jawRef.current) {
      jawRef.current.rotation.x = sleepy ? 0.02 : 0.08 + Math.abs(Math.sin(state.clock.elapsedTime * 3)) * 0.14;
    }
  });

  return (
    <group>
      <mesh castShadow position={[0, 0.52, -0.04]} rotation={[0.18, 0, 0]} scale={[0.96, 1.14, 1.18]}>
        <sphereGeometry args={[0.42, 24, 20]} />
        <meshStandardMaterial map={tex} roughness={0.55} />
      </mesh>
      <mesh position={[0, 0.48, 0.24]} scale={[0.72, 0.85, 0.55]}>
        <sphereGeometry args={[0.34, 16, 14]} />
        <meshStandardMaterial color="#FFF3B0" roughness={0.62} />
      </mesh>
      <mesh castShadow position={[0, 0.36, -0.48]} rotation={[1.0, 0, 0]}>
        <coneGeometry args={[0.21, 0.62, 16]} />
        <meshStandardMaterial map={tex} roughness={0.55} />
      </mesh>
      {([-0.21, 0.21] as const).map((lx, i) => (
        <group key={i} position={[lx, 0.14, 0.05]}>
          <mesh castShadow>
            <capsuleGeometry args={[0.115, 0.15, 8, 12]} />
            <meshStandardMaterial color="#5FB86D" roughness={0.58} />
          </mesh>
          {[-0.06, 0, 0.06].map((tx, ti) => (
            <mesh key={ti} position={[tx, -0.1, 0.12]}>
              <sphereGeometry args={[0.042, 8, 8]} />
              <meshStandardMaterial color="#FFF3B0" roughness={0.55} />
            </mesh>
          ))}
        </group>
      ))}
      {([-0.3, 0.3] as const).map((ax, i) => (
        <mesh key={i} castShadow position={[ax, 0.58, 0.28]} rotation={[0.85, 0, ax < 0 ? 0.32 : -0.32]}>
          <capsuleGeometry args={[0.055, 0.14, 8, 10]} />
          <meshStandardMaterial color="#76D484" roughness={0.55} />
        </mesh>
      ))}
      <group position={[0, 1.02, 0.18]}>
        <mesh castShadow scale={[0.96, 0.86, 1.28]}>
          <sphereGeometry args={[0.34, 24, 20]} />
          <meshStandardMaterial map={tex} roughness={0.55} />
        </mesh>
        {[0.18, 0.02, -0.14].map((cy, idx) => (
          <mesh key={idx} position={[0, 0.25 + cy * 0.2, -0.25 - idx * 0.08]}>
            <sphereGeometry args={[0.078, 12, 12]} />
            <meshStandardMaterial color="#FFE66D" roughness={0.5} />
          </mesh>
        ))}
        <group ref={jawRef} position={[0, -0.12, 0.1]}>
          <mesh castShadow position={[0, -0.02, 0.18]} scale={[0.85, 0.42, 1.05]}>
            <sphereGeometry args={[0.25, 16, 14]} />
            <meshStandardMaterial color="#9BE6A4" roughness={0.55} />
          </mesh>
          {[-0.1, 0, 0.1].map((tx, ti) => (
            <mesh key={ti} position={[tx, 0.06, 0.38]}>
              <coneGeometry args={[0.028, 0.06, 8]} />
              <meshStandardMaterial color="#FFFFFF" roughness={0.3} />
            </mesh>
          ))}
        </group>
        <CartoonEyes xOffset={0.14} y={0.09} z={0.34} sleepy={sleepy} happy={happy} />
      </group>
    </group>
  );
}

function TriceratopsMesh({ sleepy }: { sleepy: boolean }) {
  return (
    <group>
      <mesh castShadow position={[0, 0.45, -0.05]} scale={[1.08, 0.9, 1.32]}>
        <sphereGeometry args={[0.42, 24, 20]} />
        <meshStandardMaterial color="#76C7E8" roughness={0.56} />
      </mesh>
      <mesh castShadow position={[0, 0.36, -0.58]} rotation={[1.1, 0, 0]}>
        <coneGeometry args={[0.14, 0.42, 12]} />
        <meshStandardMaterial color="#76C7E8" roughness={0.56} />
      </mesh>
      {[
        [-0.22, 0.14, 0.24],
        [0.22, 0.14, 0.24],
        [-0.22, 0.14, -0.26],
        [0.22, 0.14, -0.26],
      ].map(([lx, ly, lz], i) => (
        <mesh key={i} castShadow position={[lx, ly, lz]}>
          <capsuleGeometry args={[0.088, 0.14, 8, 12]} />
          <meshStandardMaterial color="#5FB1D4" roughness={0.58} />
        </mesh>
      ))}
      <group position={[0, 0.72, 0.4]}>
        <mesh castShadow position={[0, 0.12, -0.15]} rotation={[-0.25, 0, 0]} scale={[1.28, 1.18, 0.28]}>
          <sphereGeometry args={[0.37, 20, 18]} />
          <meshStandardMaterial color="#5FB1D4" roughness={0.54} />
        </mesh>
        {[-0.26, -0.12, 0, 0.12, 0.26].map((dx, i) => (
          <mesh key={i} position={[dx, 0.4 - Math.abs(dx) * 0.25, -0.09]}>
            <sphereGeometry args={[0.055, 10, 10]} />
            <meshStandardMaterial color="#FFE194" roughness={0.5} />
          </mesh>
        ))}
        <mesh castShadow scale={[1, 0.9, 1.18]}>
          <sphereGeometry args={[0.295, 22, 18]} />
          <meshStandardMaterial color="#76C7E8" roughness={0.56} />
        </mesh>
        {([-0.14, 0.14] as const).map((hx, i) => (
          <mesh key={i} castShadow position={[hx, 0.18, 0.24]} rotation={[0.72, 0, hx < 0 ? 0.15 : -0.15]}>
            <coneGeometry args={[0.054, 0.23, 12]} />
            <meshStandardMaterial color="#FFF5D6" roughness={0.4} />
          </mesh>
        ))}
        <mesh castShadow position={[0, 0.04, 0.34]} rotation={[0.6, 0, 0]}>
          <coneGeometry args={[0.048, 0.15, 12]} />
          <meshStandardMaterial color="#FFF5D6" roughness={0.4} />
        </mesh>
        <CartoonEyes xOffset={0.14} y={0.07} z={0.26} sleepy={sleepy} />
      </group>
    </group>
  );
}

function BrachiosaurusMesh({ sleepy }: { sleepy: boolean }) {
  const neckGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.52, 0.14),
      new THREE.Vector3(0, 0.9, 0.22),
      new THREE.Vector3(0, 1.25, 0.32),
      new THREE.Vector3(0, 1.42, 0.36),
    ]);
    return new THREE.TubeGeometry(curve, 18, 0.13, 14, false);
  }, []);

  useEffect(() => () => neckGeo.dispose(), [neckGeo]);

  return (
    <group>
      <mesh castShadow position={[0, 0.42, -0.06]} scale={[1, 0.9, 1.25]}>
        <sphereGeometry args={[0.4, 24, 20]} />
        <meshStandardMaterial color="#B89CF5" roughness={0.56} />
      </mesh>
      <mesh position={[0.25, 0.48, -0.08]} scale={[0.6, 0.8, 0.8]}>
        <sphereGeometry args={[0.14, 12, 12]} />
        <meshStandardMaterial color="#FDE2FF" roughness={0.62} />
      </mesh>
      <mesh position={[-0.23, 0.44, -0.22]} scale={[0.6, 0.7, 0.7]}>
        <sphereGeometry args={[0.12, 12, 12]} />
        <meshStandardMaterial color="#FDE2FF" roughness={0.62} />
      </mesh>
      <mesh castShadow position={[0, 0.34, -0.58]} rotation={[1.05, 0, 0]}>
        <coneGeometry args={[0.14, 0.48, 12]} />
        <meshStandardMaterial color="#B89CF5" roughness={0.56} />
      </mesh>
      {[
        [-0.2, 0.14, 0.2],
        [0.2, 0.14, 0.2],
        [-0.2, 0.14, -0.24],
        [0.2, 0.14, -0.24],
      ].map(([lx, ly, lz], i) => (
        <mesh key={i} castShadow position={[lx, ly, lz]}>
          <capsuleGeometry args={[0.082, 0.16, 8, 12]} />
          <meshStandardMaterial color="#A384E6" roughness={0.58} />
        </mesh>
      ))}
      <mesh castShadow geometry={neckGeo}>
        <meshStandardMaterial color="#B89CF5" roughness={0.56} />
      </mesh>
      <group position={[0, 1.44, 0.38]}>
        <mesh castShadow scale={[1, 0.9, 1.25]}>
          <sphereGeometry args={[0.235, 22, 18]} />
          <meshStandardMaterial color="#B89CF5" roughness={0.56} />
        </mesh>
        <mesh position={[0, 0.18, -0.03]}>
          <sphereGeometry args={[0.095, 12, 12]} />
          <meshStandardMaterial color="#FDE2FF" roughness={0.55} />
        </mesh>
        <CartoonEyes xOffset={0.105} y={0.04} z={0.235} sleepy={sleepy} eyeSize={0.046} />
      </group>
    </group>
  );
}

function StegosaurusMesh({ sleepy }: { sleepy: boolean }) {
  const plates = [
    { y: 0.92, z: 0.1, s: 0.125 },
    { y: 0.99, z: -0.08, s: 0.155 },
    { y: 0.92, z: -0.26, s: 0.135 },
    { y: 0.78, z: -0.42, s: 0.105 },
  ];

  return (
    <group>
      <mesh castShadow position={[0, 0.45, -0.05]} scale={[1.05, 0.95, 1.35]}>
        <sphereGeometry args={[0.42, 24, 20]} />
        <meshStandardMaterial color="#FF9E7D" roughness={0.56} />
      </mesh>
      {plates.map((p, idx) => (
        <mesh key={idx} castShadow position={[0, p.y, p.z]} scale={[0.35, 1.18, 0.9]}>
          <octahedronGeometry args={[p.s, 0]} />
          <meshStandardMaterial color="#FFE66D" roughness={0.5} />
        </mesh>
      ))}
      <mesh castShadow position={[0, 0.36, -0.62]} rotation={[1.15, 0, 0]}>
        <coneGeometry args={[0.135, 0.46, 12]} />
        <meshStandardMaterial color="#FF9E7D" roughness={0.56} />
      </mesh>
      {[
        [-0.22, 0.14, 0.24],
        [0.22, 0.14, 0.24],
        [-0.22, 0.14, -0.26],
        [0.22, 0.14, -0.26],
      ].map(([lx, ly, lz], i) => (
        <mesh key={i} castShadow position={[lx, ly, lz]}>
          <capsuleGeometry args={[0.084, 0.14, 8, 12]} />
          <meshStandardMaterial color="#EE8866" roughness={0.58} />
        </mesh>
      ))}
      <group position={[0, 0.62, 0.5]}>
        <mesh castShadow scale={[0.92, 0.85, 1.25]}>
          <sphereGeometry args={[0.245, 20, 18]} />
          <meshStandardMaterial color="#FF9E7D" roughness={0.56} />
        </mesh>
        <CartoonEyes xOffset={0.105} y={0.05} z={0.24} sleepy={sleepy} eyeSize={0.048} />
      </group>
    </group>
  );
}

function PterodactylMesh({ sleepy }: { sleepy: boolean }) {
  const wingL = useRef<THREE.Mesh>(null);
  const wingR = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const flap = Math.sin(state.clock.elapsedTime * 5.8) * 0.34;
    if (wingL.current) wingL.current.rotation.z = 0.2 + flap;
    if (wingR.current) wingR.current.rotation.z = -0.2 - flap;
  });

  return (
    <group position={[0, 0.3, 0]}>
      <mesh castShadow position={[0, 0.35, 0]} scale={[0.88, 1.05, 1.1]}>
        <sphereGeometry args={[0.3, 22, 18]} />
        <meshStandardMaterial color="#F48FB1" roughness={0.54} />
      </mesh>
      <mesh
        ref={wingL}
        castShadow
        position={[-0.48, 0.42, -0.04]}
        rotation={[0.2, 0, 0.2]}
        scale={[1.6, 0.18, 0.72]}
      >
        <sphereGeometry args={[0.32, 16, 12]} />
        <meshStandardMaterial color="#F48FB1" roughness={0.54} />
      </mesh>
      <mesh
        ref={wingR}
        castShadow
        position={[0.48, 0.42, -0.04]}
        rotation={[0.2, 0, -0.2]}
        scale={[1.6, 0.18, 0.72]}
      >
        <sphereGeometry args={[0.32, 16, 12]} />
        <meshStandardMaterial color="#F48FB1" roughness={0.54} />
      </mesh>
      {([-0.1, 0.1] as const).map((fx, i) => (
        <mesh key={i} position={[fx, 0.05, -0.05]}>
          <sphereGeometry args={[0.06, 10, 10]} />
          <meshStandardMaterial color="#FFE082" roughness={0.5} />
        </mesh>
      ))}
      <group position={[0, 0.74, 0.18]}>
        <mesh castShadow>
          <sphereGeometry args={[0.26, 22, 18]} />
          <meshStandardMaterial color="#F48FB1" roughness={0.54} />
        </mesh>
        <mesh castShadow position={[0, 0.14, -0.24]} rotation={[-1.05, 0, 0]}>
          <coneGeometry args={[0.1, 0.35, 12]} />
          <meshStandardMaterial color="#EC6B96" roughness={0.54} />
        </mesh>
        <mesh castShadow position={[0, -0.03, 0.32]} rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.1, 0.35, 14]} />
          <meshStandardMaterial color="#FFE082" roughness={0.46} />
        </mesh>
        <CartoonEyes xOffset={0.11} y={0.06} z={0.22} sleepy={sleepy} eyeSize={0.048} />
      </group>
    </group>
  );
}

function AnkylosaurusMesh({ sleepy }: { sleepy: boolean }) {
  return (
    <group>
      {/* Plump armored teal body */}
      <mesh castShadow position={[0, 0.42, 0]} scale={[1.18, 0.85, 1.35]}>
        <sphereGeometry args={[0.42, 24, 20]} />
        <meshStandardMaterial color="#5AD1BE" roughness={0.55} />
      </mesh>
      {/* Golden shell studs */}
      {[
        [-0.2, 0.76, 0.1],
        [0.2, 0.76, 0.1],
        [-0.22, 0.74, -0.15],
        [0.22, 0.74, -0.15],
        [0, 0.78, 0.0],
        [0, 0.75, -0.24],
      ].map(([sx, sy, sz], idx) => (
        <mesh key={idx} castShadow position={[sx, sy, sz]}>
          <coneGeometry args={[0.075, 0.12, 10]} />
          <meshStandardMaterial color="#FFE066" roughness={0.48} />
        </mesh>
      ))}
      {/* Tail + round club */}
      <mesh castShadow position={[0, 0.35, -0.58]} rotation={[1.25, 0, 0]}>
        <capsuleGeometry args={[0.075, 0.45, 8, 12]} />
        <meshStandardMaterial color="#5AD1BE" roughness={0.55} />
      </mesh>
      <mesh castShadow position={[0, 0.42, -0.86]}>
        <sphereGeometry args={[0.15, 14, 14]} />
        <meshStandardMaterial color="#FFE066" roughness={0.48} />
      </mesh>
      {/* 4 Stubby legs */}
      {[
        [-0.25, 0.13, 0.24],
        [0.25, 0.13, 0.24],
        [-0.25, 0.13, -0.24],
        [0.25, 0.13, -0.24],
      ].map(([lx, ly, lz], i) => (
        <mesh key={i} castShadow position={[lx, ly, lz]}>
          <capsuleGeometry args={[0.09, 0.13, 8, 12]} />
          <meshStandardMaterial color="#45B7A5" roughness={0.58} />
        </mesh>
      ))}
      {/* Armored head */}
      <group position={[0, 0.56, 0.52]}>
        <mesh castShadow scale={[1.05, 0.88, 1.15]}>
          <sphereGeometry args={[0.26, 20, 18]} />
          <meshStandardMaterial color="#5AD1BE" roughness={0.55} />
        </mesh>
        {([-0.22, 0.22] as const).map((hx, i) => (
          <mesh key={i} position={[hx, 0.1, -0.1]} rotation={[-0.3, 0, hx < 0 ? 0.5 : -0.5]}>
            <coneGeometry args={[0.055, 0.14, 10]} />
            <meshStandardMaterial color="#FFE066" roughness={0.48} />
          </mesh>
        ))}
        <CartoonEyes xOffset={0.115} y={0.05} z={0.25} sleepy={sleepy} eyeSize={0.048} />
      </group>
    </group>
  );
}

function GiraffeMesh({ sleepy, tex }: { sleepy: boolean; tex: THREE.CanvasTexture }) {
  const neckSpots = [0.76, 0.88, 1.0, 1.12, 1.24];

  return (
    <group>
      {/* Spotted Torso */}
      <mesh castShadow position={[0, 0.56, 0]} scale={[0.88, 0.82, 1.24]}>
        <sphereGeometry args={[0.3, 22, 18]} />
        <meshStandardMaterial map={tex} roughness={0.56} />
      </mesh>
      {/* 4 Slender Legs + Dark Hooves */}
      {[
        [-0.14, 0.25, 0.19],
        [0.14, 0.25, 0.19],
        [-0.14, 0.25, -0.19],
        [0.14, 0.25, -0.19],
      ].map(([lx, ly, lz], i) => (
        <group key={i}>
          <mesh castShadow position={[lx, ly, lz]}>
            <cylinderGeometry args={[0.048, 0.042, 0.44, 12]} />
            <meshStandardMaterial map={tex} roughness={0.58} />
          </mesh>
          <mesh castShadow position={[lx, 0.04, lz]}>
            <cylinderGeometry args={[0.045, 0.052, 0.08, 12]} />
            <meshStandardMaterial color="#4E2F1B" roughness={0.5} />
          </mesh>
        </group>
      ))}
      {/* Tail + Dark Brown Tuft */}
      <mesh castShadow position={[0, 0.46, -0.37]} rotation={[0.45, 0, 0]}>
        <capsuleGeometry args={[0.025, 0.24, 6, 10]} />
        <meshStandardMaterial color="#F7C948" roughness={0.58} />
      </mesh>
      <mesh castShadow position={[0, 0.31, -0.45]}>
        <sphereGeometry args={[0.055, 10, 10]} />
        <meshStandardMaterial color="#6B3A1E" roughness={0.65} />
      </mesh>
      {/* Tall Spotted Neck */}
      <mesh castShadow position={[0, 0.98, 0.2]} rotation={[0.16, 0, 0]}>
        <cylinderGeometry args={[0.082, 0.125, 0.64, 16]} />
        <meshStandardMaterial map={tex} roughness={0.56} />
      </mesh>
      {/* Crest Mane along back of neck */}
      {neckSpots.map((ny, i) => (
        <mesh key={i} castShadow position={[0, ny, 0.07 + i * 0.018]}>
          <sphereGeometry args={[0.044, 10, 10]} />
          <meshStandardMaterial color="#7B421D" roughness={0.65} />
        </mesh>
      ))}
      {/* Head + Cream Snout + Ossicones */}
      <group position={[0, 1.35, 0.29]}>
        <mesh castShadow scale={[0.98, 0.95, 1.12]}>
          <sphereGeometry args={[0.21, 20, 18]} />
          <meshStandardMaterial map={tex} roughness={0.55} />
        </mesh>
        {/* Elongated Cream Snout */}
        <mesh castShadow position={[0, -0.05, 0.21]} scale={[1.02, 0.82, 1.15]}>
          <sphereGeometry args={[0.13, 16, 14]} />
          <meshStandardMaterial color="#FCE8BD" roughness={0.58} />
        </mesh>
        {/* Nostrils */}
        {([-0.045, 0.045] as const).map((nx, i) => (
          <mesh key={i} position={[nx, -0.02, 0.345]}>
            <sphereGeometry args={[0.022, 8, 8]} />
            <meshStandardMaterial color="#6B3A1E" roughness={0.45} />
          </mesh>
        ))}
        {/* Sideways Pointed Ears */}
        {([-0.22, 0.22] as const).map((ex, i) => (
          <mesh key={i} castShadow position={[ex, 0.05, -0.04]} rotation={[0, 0, ex < 0 ? 0.95 : -0.95]}>
            <capsuleGeometry args={[0.042, 0.11, 8, 10]} />
            <meshStandardMaterial color="#F7C948" roughness={0.55} />
          </mesh>
        ))}
        {/* Twin Giraffe Ossicones with Fuzzy Knobs */}
        {([-0.08, 0.08] as const).map((ox, i) => (
          <group key={i} position={[ox, 0.22, -0.02]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.024, 0.028, 0.16, 10]} />
              <meshStandardMaterial color="#F7C948" roughness={0.55} />
            </mesh>
            <mesh castShadow position={[0, 0.095, 0]}>
              <sphereGeometry args={[0.048, 12, 12]} />
              <meshStandardMaterial color="#6B3A1E" roughness={0.62} />
            </mesh>
          </group>
        ))}
        <CartoonEyes xOffset={0.115} y={0.05} z={0.175} sleepy={sleepy} eyeSize={0.048} />
      </group>
    </group>
  );
}

function MonkeyMesh({ sleepy }: { sleepy: boolean }) {
  const tailRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (tailRef.current) {
      tailRef.current.rotation.z = -0.18 + Math.sin(state.clock.elapsedTime * 3.4) * 0.14;
    }
  });

  return (
    <group>
      {/* Chubby Warm Brown Body */}
      <mesh castShadow position={[0, 0.42, 0]} scale={[0.94, 1.04, 0.94]}>
        <sphereGeometry args={[0.32, 22, 18]} />
        <meshStandardMaterial color="#A86838" roughness={0.56} />
      </mesh>
      {/* Soft Tan Oval Belly */}
      <mesh position={[0, 0.4, 0.19]} scale={[0.82, 0.95, 0.52]}>
        <sphereGeometry args={[0.24, 18, 14]} />
        <meshStandardMaterial color="#F6D4B2" roughness={0.62} />
      </mesh>
      {/* Feet + Playful Arms */}
      {([-0.16, 0.16] as const).map((fx, i) => (
        <mesh key={i} castShadow position={[fx, 0.08, 0.15]} scale={[0.92, 0.65, 1.35]}>
          <sphereGeometry args={[0.11, 14, 12]} />
          <meshStandardMaterial color="#F6D4B2" roughness={0.58} />
        </mesh>
      ))}
      {([-0.31, 0.31] as const).map((ax, i) => (
        <group key={i} position={[ax, 0.46, 0.1]} rotation={[0.45, 0, ax < 0 ? 0.42 : -0.42]}>
          <mesh castShadow>
            <capsuleGeometry args={[0.078, 0.22, 8, 12]} />
            <meshStandardMaterial color="#A86838" roughness={0.56} />
          </mesh>
          <mesh castShadow position={[0, -0.14, 0.02]}>
            <sphereGeometry args={[0.082, 12, 12]} />
            <meshStandardMaterial color="#F6D4B2" roughness={0.58} />
          </mesh>
        </group>
      ))}
      {/* Curled Animated Monkey Tail */}
      <group ref={tailRef} position={[0.18, 0.34, -0.24]}>
        <mesh castShadow position={[0.08, 0.18, -0.06]} rotation={[-0.3, 0, -0.45]}>
          <capsuleGeometry args={[0.036, 0.32, 8, 10]} />
          <meshStandardMaterial color="#A86838" roughness={0.58} />
        </mesh>
        <mesh castShadow position={[0.25, 0.38, -0.12]} rotation={[0, 0.25, -0.35]}>
          <torusGeometry args={[0.11, 0.035, 10, 18, Math.PI * 1.45]} />
          <meshStandardMaterial color="#A86838" roughness={0.58} />
        </mesh>
      </group>
      {/* Round Head + Big Ears + Heart-Shaped Tan Mask */}
      <group position={[0, 0.88, 0.08]}>
        <mesh castShadow scale={[1.04, 0.96, 0.98]}>
          <sphereGeometry args={[0.31, 22, 18]} />
          <meshStandardMaterial color="#A86838" roughness={0.56} />
        </mesh>
        {/* Top Head Hair Tuft */}
        <mesh castShadow position={[0, 0.31, 0.02]} rotation={[0.2, 0, 0]}>
          <coneGeometry args={[0.065, 0.14, 10]} />
          <meshStandardMaterial color="#7A4620" roughness={0.62} />
        </mesh>
        {/* Big Prominent Side Ears with Tan Inner Disks */}
        {([-0.33, 0.33] as const).map((ex, i) => (
          <group key={i} position={[ex, 0.04, -0.02]}>
            <mesh castShadow scale={[1, 1, 0.48]}>
              <sphereGeometry args={[0.135, 16, 14]} />
              <meshStandardMaterial color="#A86838" roughness={0.56} />
            </mesh>
            <mesh position={[0, 0, 0.038]} scale={[0.72, 0.72, 0.4]}>
              <sphereGeometry args={[0.12, 14, 12]} />
              <meshStandardMaterial color="#F6D4B2" roughness={0.62} />
            </mesh>
          </group>
        ))}
        {/* Upper Tan Face Arches */}
        {([-0.1, 0.1] as const).map((px, i) => (
          <mesh key={i} position={[px, 0.065, 0.25]} scale={[1.05, 1.15, 0.38]}>
            <sphereGeometry args={[0.115, 14, 12]} />
            <meshStandardMaterial color="#F6D4B2" roughness={0.6} />
          </mesh>
        ))}
        {/* Wide Protruding Tan Muzzle */}
        <mesh castShadow position={[0, -0.08, 0.24]} scale={[1.28, 0.88, 0.74]}>
          <sphereGeometry args={[0.18, 18, 14]} />
          <meshStandardMaterial color="#F6D4B2" roughness={0.6} />
        </mesh>
        {/* Nostrils */}
        {([-0.036, 0.036] as const).map((nx, i) => (
          <mesh key={i} position={[nx, -0.02, 0.37]}>
            <sphereGeometry args={[0.018, 8, 8]} />
            <meshStandardMaterial color="#5C361C" roughness={0.45} />
          </mesh>
        ))}
        {/* Happy Smile Line */}
        <mesh position={[0, -0.09, 0.35]} rotation={[0.15, 0, Math.PI * 1.15]}>
          <torusGeometry args={[0.08, 0.012, 8, 14, Math.PI * 0.7]} />
          <meshStandardMaterial color="#6D3D1E" roughness={0.5} />
        </mesh>
        <CartoonEyes xOffset={0.11} y={0.07} z={0.29} sleepy={sleepy} eyeSize={0.048} />
      </group>
    </group>
  );
}

function SheepMesh({ sleepy }: { sleepy: boolean }) {
  const woolPuffs: [number, number, number, number][] = [
    [0, 0.56, 0.24, 0.23],
    [-0.25, 0.5, 0.16, 0.22],
    [0.25, 0.5, 0.16, 0.22],
    [-0.27, 0.46, -0.14, 0.23],
    [0.27, 0.46, -0.14, 0.23],
    [0, 0.66, -0.05, 0.24],
    [0, 0.5, -0.28, 0.24],
    [-0.18, 0.62, 0.02, 0.22],
    [0.18, 0.62, 0.02, 0.22],
    [0, 0.36, 0.05, 0.24],
  ];

  return (
    <group>
      {/* 4 Dark Warm-Brown Legs + Hooves */}
      {[
        [-0.16, 0.14, 0.19],
        [0.16, 0.14, 0.19],
        [-0.16, 0.14, -0.19],
        [0.16, 0.14, -0.19],
      ].map(([lx, ly, lz], i) => (
        <group key={i}>
          <mesh castShadow position={[lx, ly, lz]}>
            <cylinderGeometry args={[0.052, 0.046, 0.24, 12]} />
            <meshStandardMaterial color="#5B4F55" roughness={0.62} />
          </mesh>
          <mesh castShadow position={[lx, 0.03, lz]}>
            <cylinderGeometry args={[0.048, 0.056, 0.06, 12]} />
            <meshStandardMaterial color="#342C30" roughness={0.45} />
          </mesh>
        </group>
      ))}
      {/* Core Wool Fleece + Cloud Puffs */}
      <mesh castShadow position={[0, 0.48, 0]} scale={[1.05, 0.96, 1.18]}>
        <sphereGeometry args={[0.36, 20, 16]} />
        <meshStandardMaterial color="#FFFDF7" roughness={0.85} />
      </mesh>
      {woolPuffs.map(([wx, wy, wz, wr], idx) => (
        <mesh key={idx} castShadow position={[wx, wy, wz]}>
          <sphereGeometry args={[wr, 14, 12]} />
          <meshStandardMaterial color="#FFFDF7" roughness={0.85} />
        </mesh>
      ))}
      {/* Fluffy Wool Tail */}
      <mesh castShadow position={[0, 0.5, -0.42]}>
        <sphereGeometry args={[0.13, 12, 12]} />
        <meshStandardMaterial color="#FFFDF7" roughness={0.85} />
      </mesh>
      {/* Contrasting Dark Warm-Brown Head + White Wool Crown */}
      <group position={[0, 0.78, 0.36]}>
        <mesh castShadow scale={[0.94, 1.02, 1.06]}>
          <sphereGeometry args={[0.265, 22, 18]} />
          <meshStandardMaterial color="#5B4F55" roughness={0.58} />
        </mesh>
        {/* White Wool Forehead Tuft */}
        {[
          [0, 0.23, 0.04, 0.13],
          [-0.1, 0.2, 0.04, 0.11],
          [0.1, 0.2, 0.04, 0.11],
        ].map(([px, py, pz, pr], idx) => (
          <mesh key={idx} castShadow position={[px, py, pz]}>
            <sphereGeometry args={[pr, 12, 12]} />
            <meshStandardMaterial color="#FFFDF7" roughness={0.85} />
          </mesh>
        ))}
        {/* Floppy Drooping Side Ears */}
        {([-0.26, 0.26] as const).map((ex, i) => (
          <group key={i} position={[ex, 0.03, -0.02]} rotation={[0.12, 0, ex < 0 ? 0.68 : -0.68]}>
            <mesh castShadow>
              <capsuleGeometry args={[0.055, 0.12, 8, 12]} />
              <meshStandardMaterial color="#5B4F55" roughness={0.58} />
            </mesh>
            <mesh position={[0, 0, 0.035]}>
              <capsuleGeometry args={[0.034, 0.08, 6, 8]} />
              <meshStandardMaterial color="#F7B2C4" roughness={0.65} />
            </mesh>
          </group>
        ))}
        {/* Soft Pink Nose */}
        <mesh position={[0, -0.06, 0.27]} scale={[1.15, 0.85, 0.8]}>
          <sphereGeometry args={[0.045, 12, 12]} />
          <meshStandardMaterial color="#F49CB5" roughness={0.45} />
        </mesh>
        <CartoonEyes xOffset={0.105} y={0.05} z={0.245} sleepy={sleepy} eyeSize={0.046} />
      </group>
    </group>
  );
}

function PenguinMesh({ sleepy }: { sleepy: boolean }) {
  const wingL = useRef<THREE.Mesh>(null);
  const wingR = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const flap = Math.sin(state.clock.elapsedTime * 4.5) * 0.12;
    if (wingL.current) wingL.current.rotation.z = 0.28 + flap;
    if (wingR.current) wingR.current.rotation.z = -0.28 - flap;
  });

  return (
    <group>
      {/* Plump Upright Navy-Charcoal Body */}
      <mesh castShadow position={[0, 0.48, 0]} scale={[0.96, 1.15, 0.88]}>
        <sphereGeometry args={[0.38, 24, 20]} />
        <meshStandardMaterial color="#28334A" roughness={0.5} />
      </mesh>
      {/* Snow-White Belly Oval */}
      <mesh position={[0, 0.44, 0.14]} scale={[0.78, 0.98, 0.66]}>
        <sphereGeometry args={[0.34, 22, 18]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.55} />
      </mesh>
      {/* Bright Orange Webbed Feet */}
      {([-0.15, 0.15] as const).map((fx, i) => (
        <mesh key={i} castShadow position={[fx, 0.04, 0.2]} scale={[1.05, 0.36, 1.48]}>
          <sphereGeometry args={[0.115, 14, 12]} />
          <meshStandardMaterial color="#FF8A2B" roughness={0.45} />
        </mesh>
      ))}
      {/* Flapping Flippers */}
      <mesh ref={wingL} castShadow position={[-0.37, 0.5, 0.02]} rotation={[0, 0, 0.28]} scale={[0.42, 1.1, 0.65]}>
        <sphereGeometry args={[0.24, 14, 14]} />
        <meshStandardMaterial color="#28334A" roughness={0.5} />
      </mesh>
      <mesh ref={wingR} castShadow position={[0.37, 0.5, 0.02]} rotation={[0, 0, -0.28]} scale={[0.42, 1.1, 0.65]}>
        <sphereGeometry args={[0.24, 14, 14]} />
        <meshStandardMaterial color="#28334A" roughness={0.5} />
      </mesh>
      {/* Round Navy Head + White Heart Cheek Mask + Orange Beak */}
      <group position={[0, 0.96, 0.04]}>
        <mesh castShadow>
          <sphereGeometry args={[0.31, 22, 18]} />
          <meshStandardMaterial color="#28334A" roughness={0.5} />
        </mesh>
        {([-0.1, 0.1] as const).map((px, i) => (
          <mesh key={i} position={[px, 0.01, 0.19]} scale={[1, 1.05, 0.65]}>
            <sphereGeometry args={[0.165, 16, 14]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.55} />
          </mesh>
        ))}
        {/* Bright Orange Pointed Beak */}
        <mesh castShadow position={[0, -0.04, 0.32]} rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.088, 0.2, 12]} />
          <meshStandardMaterial color="#FF8A2B" roughness={0.42} />
        </mesh>
        <CartoonEyes xOffset={0.12} y={0.055} z={0.285} sleepy={sleepy} eyeSize={0.048} />
      </group>
    </group>
  );
}

function FrogMesh({ sleepy }: { sleepy: boolean }) {
  return (
    <group>
      {/* Crouched Plump Leaf-Green Torso */}
      <mesh castShadow position={[0, 0.32, 0]} scale={[1.1, 0.82, 1.05]}>
        <sphereGeometry args={[0.36, 22, 18]} />
        <meshStandardMaterial color="#5ED35A" roughness={0.48} />
      </mesh>
      {/* Soft Lime-Yellow Belly */}
      <mesh position={[0, 0.28, 0.2]} scale={[0.92, 0.72, 0.68]}>
        <sphereGeometry args={[0.27, 18, 14]} />
        <meshStandardMaterial color="#DDF7B5" roughness={0.58} />
      </mesh>
      {/* Folded Muscular Hind Thighs + Splayed Feet */}
      {([-0.34, 0.34] as const).map((hx, i) => (
        <group key={i}>
          <mesh castShadow position={[hx, 0.22, -0.04]} scale={[0.74, 0.86, 1.24]}>
            <sphereGeometry args={[0.185, 16, 14]} />
            <meshStandardMaterial color="#4DC249" roughness={0.5} />
          </mesh>
          <mesh castShadow position={[hx * 1.06, 0.045, 0.16]} scale={[1.15, 0.36, 1.45]}>
            <sphereGeometry args={[0.115, 12, 10]} />
            <meshStandardMaterial color="#5ED35A" roughness={0.5} />
          </mesh>
        </group>
      ))}
      {/* Front Stubby Arms/Legs */}
      {([-0.19, 0.19] as const).map((fx, i) => (
        <group key={i}>
          <mesh castShadow position={[fx, 0.15, 0.28]} rotation={[0.25, 0, fx < 0 ? 0.18 : -0.18]}>
            <capsuleGeometry args={[0.055, 0.16, 8, 10]} />
            <meshStandardMaterial color="#5ED35A" roughness={0.5} />
          </mesh>
          <mesh castShadow position={[fx, 0.035, 0.34]} scale={[1.05, 0.38, 1.35]}>
            <sphereGeometry args={[0.072, 10, 10]} />
            <meshStandardMaterial color="#5ED35A" roughness={0.5} />
          </mesh>
        </group>
      ))}
      {/* Wide Frog Head with Iconic High Bulging Top Eyes */}
      <group position={[0, 0.65, 0.08]}>
        <mesh castShadow scale={[1.22, 0.78, 0.96]}>
          <sphereGeometry args={[0.3, 22, 18]} />
          <meshStandardMaterial color="#5ED35A" roughness={0.48} />
        </mesh>
        {/* Twin High Bulging Eye Domes */}
        {([-0.165, 0.165] as const).map((ex, i) => (
          <mesh key={i} castShadow position={[ex, 0.21, 0.08]}>
            <sphereGeometry args={[0.12, 16, 14]} />
            <meshStandardMaterial color="#5ED35A" roughness={0.48} />
          </mesh>
        ))}
        {/* Wide Cheerful Frog Smile */}
        <mesh position={[0, -0.02, 0.255]} rotation={[0.2, 0, Math.PI * 1.12]}>
          <torusGeometry args={[0.155, 0.013, 8, 18, Math.PI * 0.76]} />
          <meshStandardMaterial color="#255924" roughness={0.45} />
        </mesh>
        {/* Pink Cheek Blushes */}
        {([-0.24, 0.24] as const).map((bx, i) => (
          <mesh key={i} position={[bx, 0, 0.23]} scale={[1.25, 0.75, 0.35]}>
            <sphereGeometry args={[0.052, 10, 10]} />
            <meshStandardMaterial color="#FF99AD" transparent opacity={0.68} roughness={0.75} />
          </mesh>
        ))}
        <CartoonEyes xOffset={0.165} y={0.22} z={0.17} sleepy={sleepy} eyeSize={0.062} showBlush={false} />
      </group>
    </group>
  );
}

function ChickenMesh({ sleepy }: { sleepy: boolean }) {
  return (
    <group>
      {/* Plump Cream Hen Body */}
      <mesh castShadow position={[0, 0.44, 0]} scale={[0.96, 0.92, 1.14]}>
        <sphereGeometry args={[0.35, 22, 18]} />
        <meshStandardMaterial color="#FFF8E8" roughness={0.58} />
      </mesh>
      {/* Tucked Side Wings */}
      {([-0.33, 0.33] as const).map((wx, i) => (
        <mesh key={i} castShadow position={[wx, 0.46, 0.02]} rotation={[0.1, 0, wx < 0 ? 0.18 : -0.18]} scale={[0.42, 0.78, 1.12]}>
          <sphereGeometry args={[0.21, 16, 14]} />
          <meshStandardMaterial color="#F4E4C3" roughness={0.6} />
        </mesh>
      ))}
      {/* Upright 3-Feather Fanned Tail */}
      {[-0.28, 0, 0.28].map((tz, idx) => (
        <mesh
          key={idx}
          castShadow
          position={[tz * 0.32, 0.68, -0.35]}
          rotation={[-0.45, 0, tz]}
          scale={[0.65, 1.35, 0.32]}
        >
          <sphereGeometry args={[0.14, 12, 12]} />
          <meshStandardMaterial color={idx === 1 ? '#FFF8E8' : '#F2DEC0'} roughness={0.62} />
        </mesh>
      ))}
      {/* Thin Bright Orange Legs + 3-Toed Claws */}
      {([-0.13, 0.13] as const).map((lx, i) => (
        <group key={i}>
          <mesh castShadow position={[lx, 0.12, 0.04]}>
            <cylinderGeometry args={[0.026, 0.026, 0.22, 10]} />
            <meshStandardMaterial color="#FF9B26" roughness={0.45} />
          </mesh>
          <mesh castShadow position={[lx, 0.025, 0.09]} scale={[1.25, 0.32, 1.45]}>
            <sphereGeometry args={[0.072, 10, 10]} />
            <meshStandardMaterial color="#FF9B26" roughness={0.45} />
          </mesh>
        </group>
      ))}
      {/* Head + Red Comb (Jengger) + Orange Beak + Red Wattle (Gelambir) */}
      <group position={[0, 0.82, 0.16]}>
        <mesh castShadow>
          <sphereGeometry args={[0.265, 22, 18]} />
          <meshStandardMaterial color="#FFF8E8" roughness={0.56} />
        </mesh>
        {/* 3-Lobed Red Cockscomb */}
        {[
          [0, 0.28, 0.05, 0.068],
          [0, 0.3, -0.02, 0.078],
          [0, 0.26, -0.1, 0.062],
        ].map(([cx, cy, cz, cr], idx) => (
          <mesh key={idx} castShadow position={[cx, cy, cz]} scale={[0.72, 1.15, 0.95]}>
            <sphereGeometry args={[cr, 12, 12]} />
            <meshStandardMaterial color="#E83636" roughness={0.42} />
          </mesh>
        ))}
        {/* Pointed Orange Beak */}
        <mesh castShadow position={[0, -0.01, 0.28]} rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.072, 0.18, 10]} />
          <meshStandardMaterial color="#FFA024" roughness={0.4} />
        </mesh>
        {/* Double Red Wattle under Beak */}
        {([-0.032, 0.032] as const).map((wx, i) => (
          <mesh key={i} castShadow position={[wx, -0.11, 0.24]} scale={[0.82, 1.25, 0.82]}>
            <sphereGeometry args={[0.044, 10, 10]} />
            <meshStandardMaterial color="#E83636" roughness={0.42} />
          </mesh>
        ))}
        <CartoonEyes xOffset={0.12} y={0.05} z={0.23} sleepy={sleepy} eyeSize={0.048} />
      </group>
    </group>
  );
}

function ZebraMesh({ sleepy, tex }: { sleepy: boolean; tex: THREE.CanvasTexture }) {
  const maneIndices = [0, 1, 2, 3, 4, 5];

  return (
    <group>
      {/* Striped Equine Torso */}
      <mesh castShadow position={[0, 0.48, 0]} scale={[0.92, 0.88, 1.26]}>
        <sphereGeometry args={[0.35, 22, 18]} />
        <meshStandardMaterial map={tex} roughness={0.56} />
      </mesh>
      {/* 4 Striped Legs + Glossy Black Hooves */}
      {[
        [-0.16, 0.18, 0.19],
        [0.16, 0.18, 0.19],
        [-0.16, 0.18, -0.19],
        [0.16, 0.18, -0.19],
      ].map(([lx, ly, lz], i) => (
        <group key={i}>
          <mesh castShadow position={[lx, ly, lz]}>
            <cylinderGeometry args={[0.056, 0.052, 0.32, 12]} />
            <meshStandardMaterial map={tex} roughness={0.58} />
          </mesh>
          <mesh castShadow position={[lx, 0.035, lz]}>
            <cylinderGeometry args={[0.052, 0.06, 0.07, 12]} />
            <meshStandardMaterial color="#23232A" roughness={0.35} />
          </mesh>
        </group>
      ))}
      {/* Tail + Black Tip Tuft */}
      <mesh castShadow position={[0, 0.42, -0.43]} rotation={[0.5, 0, 0]}>
        <capsuleGeometry args={[0.032, 0.24, 6, 10]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.58} />
      </mesh>
      <mesh castShadow position={[0, 0.27, -0.52]}>
        <sphereGeometry args={[0.062, 10, 10]} />
        <meshStandardMaterial color="#23232A" roughness={0.62} />
      </mesh>
      {/* Striped Arched Neck */}
      <mesh castShadow position={[0, 0.76, 0.24]} rotation={[0.3, 0, 0]}>
        <cylinderGeometry args={[0.13, 0.17, 0.38, 16]} />
        <meshStandardMaterial map={tex} roughness={0.56} />
      </mesh>
      {/* Alternating Black & White Upright Mohawk Mane */}
      {maneIndices.map((idx) => (
        <mesh
          key={idx}
          castShadow
          position={[0, 1.24 - idx * 0.085, 0.31 - idx * 0.045]}
          scale={[0.7, 1.05, 0.95]}
        >
          <sphereGeometry args={[0.058, 10, 10]} />
          <meshStandardMaterial color={idx % 2 === 0 ? '#23232A' : '#FFFFFF'} roughness={0.65} />
        </mesh>
      ))}
      {/* Elongated Striped Head + Charcoal Muzzle + Ears */}
      <group position={[0, 1.02, 0.35]}>
        <mesh castShadow scale={[0.96, 0.96, 1.12]}>
          <sphereGeometry args={[0.235, 22, 18]} />
          <meshStandardMaterial map={tex} roughness={0.56} />
        </mesh>
        {/* Smooth Charcoal Muzzle */}
        <mesh castShadow position={[0, -0.05, 0.22]} scale={[1.04, 0.84, 1.1]}>
          <sphereGeometry args={[0.14, 16, 14]} />
          <meshStandardMaterial color="#363640" roughness={0.48} />
        </mesh>
        {/* Nostrils */}
        {([-0.045, 0.045] as const).map((nx, i) => (
          <mesh key={i} position={[nx, -0.02, 0.36]}>
            <sphereGeometry args={[0.02, 8, 8]} />
            <meshStandardMaterial color="#18181D" roughness={0.4} />
          </mesh>
        ))}
        {/* Pointed Zebra Ears */}
        {([-0.145, 0.145] as const).map((ex, i) => (
          <group key={i} position={[ex, 0.22, -0.02]} rotation={[0, 0, ex < 0 ? 0.24 : -0.24]}>
            <mesh castShadow>
              <coneGeometry args={[0.058, 0.16, 10]} />
              <meshStandardMaterial color="#FFFFFF" roughness={0.58} />
            </mesh>
            <mesh position={[0, 0.04, 0]}>
              <coneGeometry args={[0.036, 0.09, 10]} />
              <meshStandardMaterial color="#23232A" roughness={0.58} />
            </mesh>
          </group>
        ))}
        <CartoonEyes xOffset={0.125} y={0.055} z={0.19} sleepy={sleepy} eyeSize={0.048} />
      </group>
    </group>
  );
}

function TurtleMesh({ sleepy, tex }: { sleepy: boolean; tex: THREE.CanvasTexture }) {
  return (
    <group>
      {/* Cream-Yellow Shell Rim */}
      <mesh castShadow position={[0, 0.19, -0.04]} scale={[1.08, 0.34, 1.22]}>
        <cylinderGeometry args={[0.53, 0.5, 0.24, 28]} />
        <meshStandardMaterial color="#F2E2A8" roughness={0.54} />
      </mesh>
      {/* Large Domed Hex-Patterned Turtle Shell */}
      <mesh castShadow position={[0, 0.22, -0.04]} scale={[1.05, 0.72, 1.18]}>
        <sphereGeometry args={[0.52, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
        <meshStandardMaterial map={tex} roughness={0.48} />
      </mesh>
      {/* 4 Stubby Emerald-Green Paddling Legs */}
      {[
        [-0.38, 0.08, 0.26],
        [0.38, 0.08, 0.26],
        [-0.36, 0.08, -0.32],
        [0.36, 0.08, -0.32],
      ].map(([lx, ly, lz], i) => (
        <mesh key={i} castShadow position={[lx, ly, lz]} rotation={[0, lx < 0 ? 0.35 : -0.35, 0]} scale={[0.85, 0.62, 1.32]}>
          <sphereGeometry args={[0.125, 14, 12]} />
          <meshStandardMaterial color="#5AB868" roughness={0.52} />
        </mesh>
      ))}
      {/* Little Green Tail */}
      <mesh castShadow position={[0, 0.13, -0.66]} rotation={[-Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.055, 0.16, 10]} />
        <meshStandardMaterial color="#5AB868" roughness={0.54} />
      </mesh>
      {/* Curved Green Neck + Friendly Round Head */}
      <mesh castShadow position={[0, 0.25, 0.5]} rotation={[0.62, 0, 0]}>
        <capsuleGeometry args={[0.1, 0.18, 8, 12]} />
        <meshStandardMaterial color="#5AB868" roughness={0.52} />
      </mesh>
      <group position={[0, 0.42, 0.65]}>
        <mesh castShadow scale={[1.02, 0.94, 1.08]}>
          <sphereGeometry args={[0.22, 22, 18]} />
          <meshStandardMaterial color="#67CA75" roughness={0.5} />
        </mesh>
        {/* Happy Smile Line */}
        <mesh position={[0, -0.05, 0.215]} rotation={[0.18, 0, Math.PI * 1.15]}>
          <torusGeometry args={[0.08, 0.011, 8, 14, Math.PI * 0.7]} />
          <meshStandardMaterial color="#275E33" roughness={0.45} />
        </mesh>
        <CartoonEyes xOffset={0.11} y={0.05} z={0.185} sleepy={sleepy} eyeSize={0.05} />
      </group>
    </group>
  );
}

const HEAD_ACCESSORY_ANCHORS: Partial<
  Record<
    CritterId,
    {
      top: [number, number, number];
      bow: [number, number, number];
      eyes: [number, number, number];
      eyeSpan: number;
    }
  >
> = {
  cat: {
    top: [0, 1.24, 0.12],
    bow: [-0.21, 1.16, 0.22],
    eyes: [0, 0.93, 0.45],
    eyeSpan: 0.135,
  },
  duck: {
    top: [0, 1.17, 0.14],
    bow: [-0.18, 1.1, 0.22],
    eyes: [0, 0.93, 0.41],
    eyeSpan: 0.12,
  },
  panda: {
    top: [0, 1.28, 0.1],
    bow: [-0.22, 1.2, 0.2],
    eyes: [0, 0.99, 0.46],
    eyeSpan: 0.135,
  },
  trex: {
    top: [0, 1.33, 0.18],
    bow: [-0.2, 1.26, 0.26],
    eyes: [0, 1.11, 0.54],
    eyeSpan: 0.14,
  },
};

function BuddyAccessoryMesh({
  critterId,
  accessory,
}: {
  critterId: CritterId;
  accessory: CareAccessoryId;
}) {
  if (accessory === 'none') return null;
  const anchor = HEAD_ACCESSORY_ANCHORS[critterId] ?? {
    top: [0, 1.24, 0.12] as [number, number, number],
    bow: [-0.21, 1.16, 0.22] as [number, number, number],
    eyes: [0, 0.93, 0.45] as [number, number, number],
    eyeSpan: 0.135,
  };

  if (accessory === 'bow') {
    return (
      <group position={anchor.bow} rotation={[0.1, 0.2, 0.35]}>
        <mesh position={[-0.08, 0, 0]} rotation={[0, 0, 0.25]} scale={[1.2, 0.8, 0.6]}>
          <sphereGeometry args={[0.075, 12, 10]} />
          <meshPhysicalMaterial color="#FF5E97" roughness={0.22} clearcoat={0.8} />
        </mesh>
        <mesh position={[0.08, 0, 0]} rotation={[0, 0, -0.25]} scale={[1.2, 0.8, 0.6]}>
          <sphereGeometry args={[0.075, 12, 10]} />
          <meshPhysicalMaterial color="#FF5E97" roughness={0.22} clearcoat={0.8} />
        </mesh>
        <mesh position={[0, 0, 0.02]}>
          <sphereGeometry args={[0.045, 10, 10]} />
          <meshPhysicalMaterial color="#FFD93D" roughness={0.2} clearcoat={0.9} />
        </mesh>
      </group>
    );
  }

  if (accessory === 'crown') {
    return (
      <group position={anchor.top}>
        <mesh position={[0, 0.03, 0]}>
          <cylinderGeometry args={[0.145, 0.12, 0.08, 16]} />
          <meshStandardMaterial color="#FFD93D" metalness={0.55} roughness={0.22} />
        </mesh>
        {[0, 1, 2, 3, 4].map((idx) => {
          const a = (idx / 5) * Math.PI * 2;
          return (
            <mesh key={idx} position={[Math.cos(a) * 0.11, 0.11, Math.sin(a) * 0.11]}>
              <coneGeometry args={[0.038, 0.11, 8]} />
              <meshStandardMaterial color="#FFD93D" metalness={0.55} roughness={0.22} />
            </mesh>
          );
        })}
        <mesh position={[0, 0.04, 0.13]}>
          <sphereGeometry args={[0.032, 10, 10]} />
          <meshPhysicalMaterial color="#FF5E8A" roughness={0.12} clearcoat={1} />
        </mesh>
      </group>
    );
  }

  if (accessory === 'party_hat') {
    return (
      <group position={[anchor.top[0] + 0.04, anchor.top[1] + 0.02, anchor.top[2]]} rotation={[0.05, 0, -0.18]}>
        <mesh position={[0, 0.14, 0]}>
          <coneGeometry args={[0.16, 0.34, 16]} />
          <meshPhysicalMaterial color="#9B72F2" roughness={0.28} clearcoat={0.6} />
        </mesh>
        <mesh position={[0, 0.01, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.15, 0.028, 8, 20]} />
          <meshStandardMaterial color="#FFD93D" roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.32, 0]}>
          <sphereGeometry args={[0.055, 12, 12]} />
          <meshStandardMaterial color="#FF7EB6" roughness={0.5} />
        </mesh>
      </group>
    );
  }

  return (
    <group position={anchor.eyes}>
      {([-anchor.eyeSpan, anchor.eyeSpan] as const).map((lx, i) => (
        <group key={i} position={[lx, 0, 0]}>
          <mesh>
            <torusGeometry args={[0.088, 0.02, 8, 16]} />
            <meshPhysicalMaterial color="#FF5E8A" roughness={0.2} clearcoat={0.85} />
          </mesh>
          <mesh position={[0, 0, -0.004]}>
            <circleGeometry args={[0.082, 16]} />
            <meshPhysicalMaterial color="#7FE7FF" transparent opacity={0.42} roughness={0.1} />
          </mesh>
          <mesh position={[lx < 0 ? -0.07 : 0.07, 0.07, 0.015]}>
            <octahedronGeometry args={[0.032, 0]} />
            <meshStandardMaterial color="#FFD93D" roughness={0.25} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 0.01, 0]}>
        <boxGeometry args={[anchor.eyeSpan * 0.9, 0.024, 0.02]} />
        <meshStandardMaterial color="#FF5E8A" roughness={0.3} />
      </mesh>
    </group>
  );
}

const MUD_SPOTS: { pos: [number, number, number]; scale: [number, number, number] }[] = [
  { pos: [-0.21, 0.84, 0.36], scale: [1.2, 0.9, 0.5] },
  { pos: [0.18, 0.44, 0.37], scale: [1.35, 1.0, 0.5] },
  { pos: [-0.15, 0.32, 0.34], scale: [1.1, 0.95, 0.5] },
];

function DirtyMudSpots({ count }: { count: number }) {
  if (count <= 0) return null;
  return (
    <group>
      {MUD_SPOTS.slice(0, count).map((spot, idx) => (
        <mesh key={idx} position={spot.pos} scale={spot.scale}>
          <sphereGeometry args={[0.078, 10, 10]} />
          <meshStandardMaterial color="#8D6E63" transparent opacity={0.68} roughness={0.9} />
        </mesh>
      ))}
    </group>
  );
}

export function CritterModel({
  critterId,
  position = [0, 0, 0],
  rotationY = 0,
  scale = 1,
  action = 'idle',
  highlight = false,
  silhouette = false,
  happy = false,
  tailBoost = 0,
  earTwitch = 0,
  accessory = 'none',
  dirtySpots = 0,
  idleTrick = 'none',
  wetShake = false,
  disableDefaultHitbox = false,
  onTap,
}: CritterModelProps) {
  const groupRef = useRef<THREE.Group>(null);
  const meshGroupRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const hasInitRef = useRef(false);
  const prevTrickRef = useRef<CareIdleTrick>('none');
  const trickStartRef = useRef(0);
  const prevShakeRef = useRef(false);
  const shakeStartRef = useRef(0);
  const sleepy = action === 'sleepy';

  const silhouetteMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#2B2446',
        emissive: '#413572',
        emissiveIntensity: 0.25,
        roughness: 0.88,
      }),
    []
  );

  useEffect(() => {
    return () => {
      silhouetteMat.dispose();
    };
  }, [silhouetteMat]);

  useLayoutEffect(() => {
    const mg = meshGroupRef.current;
    if (!mg) return;
    mg.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        if (silhouette) {
          if (!mesh.userData.__origMat) {
            mesh.userData.__origMat = mesh.material;
          }
          mesh.material = silhouetteMat;
        } else if (mesh.userData.__origMat) {
          mesh.material = mesh.userData.__origMat as THREE.Material | THREE.Material[];
        }
      }
    });
  }, [silhouette, critterId, silhouetteMat]);

  const textures = useMemo(() => {
    const cat = makePatternTexture('#FFAA66', (ctx) => {
      ctx.fillStyle = '#E67A35';
      for (let y = 30; y < 230; y += 44) {
        ctx.beginPath();
        ctx.ellipse(128, y, 64, 12, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    const cow = makePatternTexture('#FFFDF8', (ctx) => {
      ctx.fillStyle = '#3B333B';
      [
        [64, 80, 38, 28],
        [185, 110, 44, 34],
        [95, 188, 42, 30],
        [205, 200, 32, 26],
      ].forEach(([x, y, rx, ry]) => {
        ctx.beginPath();
        ctx.ellipse(x, y, rx, ry, 0.4, 0, Math.PI * 2);
        ctx.fill();
      });
    });
    const trex = makePatternTexture('#76D484', (ctx) => {
      ctx.fillStyle = '#5CB86B';
      for (let y = 24; y < 256; y += 36) {
        for (let x = 24; x < 256; x += 36) {
          ctx.beginPath();
          ctx.arc(x + ((y / 36) % 2) * 16, y, 10, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    });
    const giraffe = makePatternTexture('#F7C948', (ctx) => {
      ctx.fillStyle = '#9B5B28';
      [
        [44, 52, 26, 22, 0.2],
        [142, 46, 28, 20, -0.3],
        [222, 82, 24, 24, 0.4],
        [82, 134, 30, 22, -0.2],
        [182, 146, 28, 25, 0.3],
        [42, 212, 25, 21, 0.1],
        [136, 216, 29, 22, -0.25],
        [224, 206, 22, 24, 0.35],
      ].forEach(([x, y, rx, ry, rot]) => {
        ctx.beginPath();
        ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
        ctx.fill();
      });
    });
    const zebra = makePatternTexture('#FFFFFF', (ctx) => {
      ctx.fillStyle = '#222228';
      for (let y = 16; y < 256; y += 36) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.quadraticCurveTo(64, y + 12, 128, y);
        ctx.quadraticCurveTo(192, y - 12, 256, y);
        ctx.lineTo(256, y + 16);
        ctx.quadraticCurveTo(192, y + 4, 128, y + 16);
        ctx.quadraticCurveTo(64, y + 28, 0, y + 16);
        ctx.closePath();
        ctx.fill();
      }
    });
    const turtle = makePatternTexture('#4A9E5A', (ctx) => {
      ctx.strokeStyle = '#2D6B3C';
      ctx.lineWidth = 7;
      for (let row = 0; row < 5; row++) {
        for (let col = 0; col < 5; col++) {
          const cx = col * 64 + (row % 2) * 32;
          const cy = row * 56;
          ctx.fillStyle = (row + col) % 2 === 0 ? '#67C46D' : '#53AD5C';
          ctx.beginPath();
          for (let k = 0; k < 6; k++) {
            const a = (k * Math.PI) / 3 + Math.PI / 6;
            const px = cx + Math.cos(a) * 30;
            const py = cy + Math.sin(a) * 30;
            if (k === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
      }
    });
    return { cat, cow, trex, giraffe, zebra, turtle };
  }, []);

  useEffect(() => {
    return () => {
      textures.cat.dispose();
      textures.cow.dispose();
      textures.trex.dispose();
      textures.giraffe.dispose();
      textures.zebra.dispose();
      textures.turtle.dispose();
    };
  }, [textures]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const dt = Math.min(delta, 0.05);
    const g = groupRef.current;
    if (!g) return;

    if (prevTrickRef.current !== idleTrick) {
      prevTrickRef.current = idleTrick;
      trickStartRef.current = t;
    }
    if (prevShakeRef.current !== wetShake) {
      prevShakeRef.current = wetShake;
      shakeStartRef.current = t;
    }

    const hoverOffset = critterId === 'pterodactyl' && !sleepy ? Math.sin(t * 3.2) * 0.1 : 0;

    let tx = position[0];
    let ty = position[1] + hoverOffset;
    let tz = position[2];
    let rx = 0;
    let ry = rotationY;
    let rz = 0;
    let sx = scale;
    let sy = scale;
    let sz = scale;

    if (wetShake) {
      const elapsed = Math.max(0, t - shakeStartRef.current);
      const p = Math.min(1, elapsed / 1.35);
      const env = Math.sin(p * Math.PI);
      ty = position[1] + Math.abs(Math.sin(elapsed * 20)) * 0.05 * env;
      ry = rotationY + Math.sin(elapsed * 42) * 0.4 * env;
      rz = Math.sin(elapsed * 38) * 0.2 * env;
      sx = scale * (1 + 0.08 * env);
      sy = scale * (1 - 0.05 * env);
      sz = scale * (1 + 0.08 * env);
    } else if (action === 'react') {
      const jump = Math.abs(Math.sin(t * 11)) * 0.34;
      const wiggle = Math.sin(t * 15) * 0.16;
      ty = position[1] + jump + hoverOffset;
      ry = rotationY + wiggle;
      rz = Math.sin(t * 13) * 0.09;
      sx = scale * (1 + jump * 0.18);
      sy = scale * (1 - jump * 0.12);
      sz = scale * (1 + jump * 0.18);
    } else if (action === 'eat') {
      const munch = Math.abs(Math.sin(t * 14)) * 0.08;
      ty = position[1] + munch + hoverOffset;
      rx = Math.sin(t * 14) * 0.14;
      sx = scale * (1 + munch * 0.35);
      sy = scale * (1 - munch * 0.2);
      sz = scale * (1 + munch * 0.35);
    } else if (action === 'pet') {
      const purr = Math.sin(t * 16) * 0.05;
      ry = rotationY + Math.sin(t * 9) * 0.14;
      rz = purr;
      sx = scale * (1.06 + purr * 0.4);
      sy = scale * (0.95 - purr * 0.3);
      sz = scale * (1.06 + purr * 0.4);
    } else if (action === 'dance') {
      const hop = Math.abs(Math.sin(t * 6.4)) * 0.14;
      ty = position[1] + hop + hoverOffset;
      ry = rotationY + Math.sin(t * 3.2) * 0.22;
      rz = Math.sin(t * 6.4) * 0.08;
      sx = scale * (1 + hop * 0.15);
      sy = scale * (1 - hop * 0.1);
      sz = scale * (1 + hop * 0.15);
    } else if (action === 'sleepy') {
      const slowBreath = Math.sin(t * 1.3) * 0.02;
      ty = position[1];
      rx = 0.08;
      rz = Math.sin(t * 0.9) * 0.03;
      sx = scale * (1 + slowBreath);
      sy = scale * (0.94 - slowBreath);
      sz = scale * (1 + slowBreath);
    } else if (idleTrick === 'stretch') {
      const p = Math.min(1, Math.max(0, t - trickStartRef.current) / 2.4);
      const env = Math.sin(p * Math.PI);
      rx = 0.16 * env;
      sx = scale * (1 - 0.05 * env);
      sy = scale * (1 - 0.12 * env);
      sz = scale * (1 + 0.15 * env);
    } else if (idleTrick === 'yawn') {
      const p = Math.min(1, Math.max(0, t - trickStartRef.current) / 2.4);
      const env = Math.sin(p * Math.PI);
      rx = -0.09 * env;
      sx = scale * (1 + 0.05 * env);
      sy = scale * (1 + 0.07 * env);
      sz = scale * (1 + 0.05 * env);
    } else if (idleTrick === 'curious') {
      const p = Math.min(1, Math.max(0, t - trickStartRef.current) / 2.2);
      const env = Math.sin(p * Math.PI);
      rz = Math.sin(p * Math.PI * 2) * 0.07;
      ry = rotationY + 0.12 * env;
    } else if (idleTrick === 'groom') {
      const p = Math.min(1, Math.max(0, t - trickStartRef.current) / 2.3);
      const env = Math.sin(p * Math.PI);
      rx = 0.07 * env;
      sy = scale * (1 - 0.04 * env);
      sx = scale * (1 + 0.03 * env);
      sz = scale * (1 + 0.03 * env);
    } else {
      const breath = Math.sin(t * 2.5 + position[0]) * 0.025;
      ry = rotationY + Math.sin(t * 1.1 + position[0]) * 0.06;
      sx = scale * (1 - breath * 0.4);
      sy = scale * (1 + breath);
      sz = scale * (1 - breath * 0.4);
    }

    if (!hasInitRef.current) {
      hasInitRef.current = true;
      g.position.set(tx, ty, tz);
      g.rotation.set(rx, ry, rz);
      g.scale.set(sx, sy, sz);
    } else {
      const alpha = 1 - Math.exp(-(wetShake ? 26 : 11) * dt);
      g.position.x = THREE.MathUtils.lerp(g.position.x, tx, alpha);
      g.position.y = THREE.MathUtils.lerp(g.position.y, ty, alpha);
      g.position.z = THREE.MathUtils.lerp(g.position.z, tz, alpha);
      g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, rx, alpha);
      g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, ry, alpha);
      g.rotation.z = THREE.MathUtils.lerp(g.rotation.z, rz, alpha);
      g.scale.x = THREE.MathUtils.lerp(g.scale.x, sx, alpha);
      g.scale.y = THREE.MathUtils.lerp(g.scale.y, sy, alpha);
      g.scale.z = THREE.MathUtils.lerp(g.scale.z, sz, alpha);
    }

    if (ringRef.current) {
      const pulse = 1 + Math.sin(t * 4) * 0.06;
      ringRef.current.scale.set(pulse, pulse, 1);
    }
  });

  const handleTap = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onTap?.();
  };

  return (
    <group ref={groupRef} position={position} rotation={[0, rotationY, 0]} scale={scale}>
      {!disableDefaultHitbox && (
        <mesh position={[0, 0.65, 0.05]} onClick={handleTap}>
          <sphereGeometry args={[0.9, 12, 12]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      )}

      {highlight && (
        <mesh ref={ringRef} position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.58, 0.72, 32]} />
          <meshBasicMaterial color="#FFE66D" transparent opacity={0.9} />
        </mesh>
      )}

      <group ref={meshGroupRef}>
        {critterId === 'cat' && (
          <CatMesh
            sleepy={sleepy}
            happy={happy}
            tex={textures.cat}
            tailBoost={tailBoost}
            earTwitch={earTwitch}
            idleTrick={idleTrick}
            wetShake={wetShake}
          />
        )}
        {critterId === 'dog' && <DogMesh sleepy={sleepy} />}
        {critterId === 'cow' && <CowMesh sleepy={sleepy} tex={textures.cow} />}
        {critterId === 'duck' && <DuckMesh sleepy={sleepy} happy={happy} />}
        {critterId === 'elephant' && <ElephantMesh sleepy={sleepy} />}
        {critterId === 'lion' && <LionMesh sleepy={sleepy} />}
        {critterId === 'rabbit' && <RabbitMesh sleepy={sleepy} />}
        {critterId === 'panda' && <PandaMesh sleepy={sleepy} happy={happy} />}
        {critterId === 'giraffe' && <GiraffeMesh sleepy={sleepy} tex={textures.giraffe} />}
        {critterId === 'monkey' && <MonkeyMesh sleepy={sleepy} />}
        {critterId === 'sheep' && <SheepMesh sleepy={sleepy} />}
        {critterId === 'penguin' && <PenguinMesh sleepy={sleepy} />}
        {critterId === 'frog' && <FrogMesh sleepy={sleepy} />}
        {critterId === 'chicken' && <ChickenMesh sleepy={sleepy} />}
        {critterId === 'zebra' && <ZebraMesh sleepy={sleepy} tex={textures.zebra} />}
        {critterId === 'turtle' && <TurtleMesh sleepy={sleepy} tex={textures.turtle} />}
        {critterId === 'trex' && <TRexMesh sleepy={sleepy} happy={happy} tex={textures.trex} />}
        {critterId === 'triceratops' && <TriceratopsMesh sleepy={sleepy} />}
        {critterId === 'brachiosaurus' && <BrachiosaurusMesh sleepy={sleepy} />}
        {critterId === 'stegosaurus' && <StegosaurusMesh sleepy={sleepy} />}
        {critterId === 'pterodactyl' && <PterodactylMesh sleepy={sleepy} />}
        {critterId === 'ankylosaurus' && <AnkylosaurusMesh sleepy={sleepy} />}
      </group>

      {!silhouette && accessory !== 'none' && (
        <BuddyAccessoryMesh critterId={critterId} accessory={accessory} />
      )}
      {!silhouette && dirtySpots > 0 && <DirtyMudSpots count={dirtySpots} />}
    </group>
  );
}
