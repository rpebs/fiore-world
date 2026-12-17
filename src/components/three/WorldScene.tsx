import { Suspense, useRef } from 'react';
import { Canvas, ThreeEvent, useFrame, useThree } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import * as THREE from 'three';
import {
  AbcItem,
  AppMode,
  BackgroundPropId,
  BurstEvent,
  CareAccessoryId,
  CareAction,
  CareBuddyId,
  CareIdleTrick,
  CareNeedId,
  CareTouchZone,
  ColorShapeItem,
  CompareRound,
  CountQuizRound,
  CritterAction,
  CritterDef,
  CritterId,
  FioreMood,
  GardenItemDef,
  GardenItemId,
  PassengerId,
  StoryCameraShot,
  StoryPageDef,
  TrafficLightState,
  TreatFlightEvent,
  VehicleDef,
  WeatherMode,
} from '../../types';
import { FioreAvatar } from './FioreAvatar';
import { CritterModel } from './Critters';
import { DioramaStage, FlyingTreat, SkyAndLights, SparkleBurst } from './DioramaStage';
import { VehicleTrack } from './Vehicles';
import { ColorBalloons } from './ColorBalloons';
import { MusicStage } from './MusicStage';
import { CareStage } from './CareStage';
import { ShadowStage } from './ShadowStage';
import { AbcStage } from './AbcStage';
import { StoryStage } from './StoryStage';
import { GardenStage } from './GardenStage';
import { CompareStage } from './CompareStage';

interface WorldSceneProps {
  mode: AppMode;
  activeCritter: CritterDef;
  activeVehicle: VehicleDef;
  vehicleBoosting: boolean;
  trafficLight: TrafficLightState;
  vehicleWashing: boolean;
  passengerId: PassengerId;
  critterAction: CritterAction;
  fioreMood: FioreMood;
  careBuddyId: CareBuddyId;
  careAction: CareAction;
  careNeed: CareNeedId | null;
  careAccessory: CareAccessoryId;
  careDirtyLevel: number;
  careBrushProgress: number;
  careYarnBounceSeq: number;
  careSleepLampOn: boolean;
  careHappyReaction: boolean;
  careTailBoost: number;
  careEarTwitch: number;
  careCelebrating: boolean;
  careIdleTrick: CareIdleTrick;
  careWetShaking: boolean;
  findChoices: CritterDef[];
  highlightedCritterId: CritterId | null;
  shadowChoices: CritterDef[];
  shadowTarget: CritterDef;
  shadowMatched: boolean;
  abcItem: AbcItem;
  abcLetterBounce: boolean;
  storyPage: StoryPageDef;
  gardenPickedIds: Record<string, boolean>;
  gardenBasket: GardenItemId[];
  countRound: CountQuizRound;
  countedIndices: number[];
  countSolved: boolean;
  poppedBalloons: Record<string, boolean>;
  activeSongKey: number | null;
  musicDancing: boolean;
  isNightMode: boolean;
  weather: WeatherMode;
  eggCracked: boolean;
  compareRound: CompareRound;
  compareMatched: boolean;
  bursts: BurstEvent[];
  treats: TreatFlightEvent[];
  onTapFiore: () => void;
  onTapActiveCritter: () => void;
  onTapVehicle: () => void;
  onChangeTrafficLight: (state: TrafficLightState) => void;
  onTapCareBuddyZone: (zone: CareTouchZone, pos: [number, number, number]) => void;
  onStrokeCareBuddy: (pos: [number, number, number]) => void;
  onPopCareBathBubble: (pos: [number, number, number]) => void;
  onTapCareRubberDuck: (pos: [number, number, number]) => void;
  onScrubCareToothbrush: (pos: [number, number, number]) => void;
  onTapCareYarnBall: (pos: [number, number, number]) => void;
  onToggleCareSleepLamp: (pos: [number, number, number]) => void;
  onTapCareThoughtBubble: (need: CareNeedId) => void;
  onTapShadowChoice: (critter: CritterDef, slotIndex: number) => void;
  onTapCompareChoice: (side: 'left' | 'right') => void;
  onTapAbcLetter: () => void;
  onTapAbcAnimal: () => void;
  onTapStoryScene: (pos?: [number, number, number], critterId?: CritterId) => void;
  onTapGardenItem: (item: GardenItemDef) => void;
  onTapProp: (propId: BackgroundPropId, pos: [number, number, number]) => void;
  onTapBalloon: (item: ColorShapeItem, pos: [number, number, number]) => void;
  onTapXylophoneKey: (keyIndex: number, pos: [number, number, number], color: string) => void;
  onTapDrum: (isHigh: boolean, pos: [number, number, number]) => void;
  onTapFindChoice: (critter: CritterDef, slotIndex: number) => void;
  onTapEgg: () => void;
  onTapCountObject: (index: number, pos: [number, number, number]) => void;
  onTreatArrived: (id: number) => void;
  onSwipePrev: () => void;
  onSwipeNext: () => void;
}

function ResponsiveCameraRig({
  mode,
  storyCameraShot = 'center',
}: {
  mode: AppMode;
  storyCameraShot?: StoryCameraShot;
}) {
  const { camera, size } = useThree();
  const targetPos = useRef(new THREE.Vector3(0, 2.25, 6.4));
  const lookAtTarget = useRef(new THREE.Vector3(0, 0.72, 0));

  useFrame((state, delta) => {
    const aspect = size.width / Math.max(1, size.height);
    const isPortrait = aspect < 0.88;
    const isSquareish = aspect >= 0.88 && aspect < 1.25;

    let z = 6.35;
    let y = 2.25;
    let x = 0;
    let fov = 44;
    let lookX = 0;
    let lookY =
      mode === 'count'
        ? 0.34
        : mode === 'shadow'
        ? 0.38
        : mode === 'animals' ||
          mode === 'dinos' ||
          mode === 'vehicles' ||
          mode === 'care' ||
          mode === 'abc' ||
          mode === 'story' ||
          mode === 'garden' ||
          mode === 'compare'
        ? 0.44
        : 0.62;

    if (isPortrait) {
      z = mode === 'find' || mode === 'shadow' || mode === 'count' || mode === 'colors' || mode === 'compare' ? 11.4 : 9.8;
      y = 2.95;
      fov = 50;
    } else if (isSquareish) {
      z = mode === 'find' || mode === 'shadow' || mode === 'count' || mode === 'colors' || mode === 'compare' ? 7.8 : 7.0;
      y = 2.45;
      fov = 45;
    } else if (aspect > 1.85) {
      // Wide short phone landscape (e.g. 844x390)
      z =
        mode === 'find' ||
        mode === 'shadow' ||
        mode === 'count' ||
        mode === 'colors' ||
        mode === 'vehicles'
          ? 7.45
          : mode === 'garden'
          ? 7.2
          : mode === 'compare'
          ? 7.0
          : 6.45;
      y = mode === 'music' ? 2.55 : mode === 'count' ? 2.45 : 2.3;
      fov = 44;
    } else {
      // MSI Claw 7-inch 16:9 landscape & tablet landscape
      z =
        mode === 'find' ||
        mode === 'shadow' ||
        mode === 'count' ||
        mode === 'colors' ||
        mode === 'vehicles'
          ? 7.0
          : mode === 'garden'
          ? 6.6
          : mode === 'compare'
          ? 6.45
          : 6.15;
      y = mode === 'music' ? 2.45 : mode === 'count' ? 2.35 : 2.2;
      fov = 43;
    }

    if (mode === 'story') {
      lookY += 0.16;
      z += 0.25;
      const t = state.clock.elapsedTime;
      const drift = Math.sin(t * 0.35) * 0.1;
      if (storyCameraShot === 'wide') {
        z += 0.55;
        x += drift;
      } else if (storyCameraShot === 'closeup') {
        z -= 0.72;
        x += 0.22 + drift * 0.5;
        lookX = 0.2;
        lookY += 0.14;
      } else if (storyCameraShot === 'cozy') {
        z -= 0.62;
        y -= 0.15;
        x += drift * 0.4;
        lookY -= 0.04;
      } else {
        x += drift * 0.6;
      }
    }

    const camSpeed = mode === 'story' ? 2.4 : 5;
    targetPos.current.set(x, y, z);
    camera.position.lerp(targetPos.current, Math.min(1, delta * camSpeed));
    lookAtTarget.current.x = THREE.MathUtils.lerp(lookAtTarget.current.x, lookX, Math.min(1, delta * camSpeed));
    lookAtTarget.current.y = THREE.MathUtils.lerp(lookAtTarget.current.y, lookY, Math.min(1, delta * camSpeed));

    if (camera instanceof THREE.PerspectiveCamera && Math.abs(camera.fov - fov) > 0.1) {
      camera.fov = THREE.MathUtils.lerp(camera.fov, fov, Math.min(1, delta * camSpeed));
      camera.updateProjectionMatrix();
    }

    camera.lookAt(lookAtTarget.current);
  });

  return null;
}

const COUNT_POSITIONS_LANDSCAPE: [number, number, number][] = [
  [-0.85, 0, 0.98],
  [0.18, 0, 1.08],
  [1.22, 0, 0.95],
  [2.18, 0, 0.62],
  [-0.5, 0, 0.08],
  [0.52, 0, 0.14],
  [1.56, 0, 0.04],
  [-0.08, 0, -0.78],
  [0.95, 0, -0.78],
  [1.92, 0, -0.48],
];

function CountBalloon({
  position,
  colorHex,
  highlighted,
  onTap,
}: {
  position: [number, number, number];
  colorHex: string;
  highlighted: boolean;
  onTap: () => void;
}) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const targetScale = highlighted ? 1.16 + Math.sin(state.clock.elapsedTime * 7) * 0.05 : 1.0;
    const next = THREE.MathUtils.lerp(groupRef.current.scale.x, targetScale, Math.min(1, delta * 9));
    groupRef.current.scale.setScalar(next);
  });

  const handleTap = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onTap();
  };

  return (
    <group position={position}>
      <Float speed={2.2} rotationIntensity={0.18} floatIntensity={0.35}>
        <group ref={groupRef}>
          <mesh onClick={handleTap}>
            <sphereGeometry args={[0.56, 12, 12]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} />
          </mesh>

          {highlighted && (
            <mesh position={[0, 0, -0.2]} rotation={[0, 0, 0]}>
              <ringGeometry args={[0.42, 0.52, 24]} />
              <meshBasicMaterial color="#FFFFFF" transparent opacity={0.85} />
            </mesh>
          )}

          {/* Glossy balloon body */}
          <mesh castShadow scale={[0.96, 1.12, 0.96]}>
            <sphereGeometry args={[0.34, 22, 18]} />
            <meshPhysicalMaterial color={colorHex} roughness={0.14} clearcoat={0.95} />
          </mesh>

          {/* Cute balloon knot */}
          <mesh position={[0, -0.4, 0]}>
            <coneGeometry args={[0.06, 0.08, 10]} />
            <meshStandardMaterial color={colorHex} roughness={0.25} />
          </mesh>

          {/* Kawaii face */}
          <group position={[0, 0.02, 0.32]}>
            {([-0.085, 0.085] as const).map((ex, i) => (
              <group key={i} position={[ex, 0.03, 0]}>
                <mesh>
                  <sphereGeometry args={[0.03, 8, 8]} />
                  <meshBasicMaterial color="#1F191C" />
                </mesh>
                <mesh position={[-0.008, 0.01, 0.024]}>
                  <sphereGeometry args={[0.01, 6, 6]} />
                  <meshBasicMaterial color="#FFFFFF" />
                </mesh>
              </group>
            ))}
            <mesh position={[0, -0.04, 0]} rotation={[0.1, 0, Math.PI]}>
              <torusGeometry args={[0.036, 0.009, 8, 12, Math.PI]} />
              <meshBasicMaterial color="#1F191C" />
            </mesh>
          </group>

          {/* Curly-style white string */}
          <mesh position={[0, -0.68, 0]}>
            <cylinderGeometry args={[0.01, 0.01, 0.52, 6]} />
            <meshStandardMaterial color="#FFFFFF" />
          </mesh>
        </group>
      </Float>
    </group>
  );
}

function SceneContent(
  props: Omit<WorldSceneProps, 'onSwipePrev' | 'onSwipeNext'>
) {
  const {
    mode,
    activeCritter,
    activeVehicle,
    vehicleBoosting,
    trafficLight,
    vehicleWashing,
    passengerId,
    critterAction,
    fioreMood,
    careBuddyId,
    careAction,
    careNeed,
    careAccessory,
    careDirtyLevel,
    careBrushProgress,
    careYarnBounceSeq,
    careSleepLampOn,
    careHappyReaction,
    careTailBoost,
    careEarTwitch,
    careCelebrating,
    careIdleTrick,
    careWetShaking,
    findChoices,
    highlightedCritterId,
    shadowChoices,
    shadowTarget,
    shadowMatched,
    abcItem,
    abcLetterBounce,
    storyPage,
    gardenPickedIds,
    gardenBasket,
    countRound,
    countedIndices,
    countSolved,
    poppedBalloons,
    activeSongKey,
    musicDancing,
    isNightMode,
    weather,
    eggCracked,
    compareRound,
    compareMatched,
    bursts,
    treats,
    onTapFiore,
    onTapActiveCritter,
    onTapVehicle,
    onChangeTrafficLight,
    onTapCareBuddyZone,
    onStrokeCareBuddy,
    onPopCareBathBubble,
    onTapCareRubberDuck,
    onScrubCareToothbrush,
    onTapCareYarnBall,
    onToggleCareSleepLamp,
    onTapCareThoughtBubble,
    onTapShadowChoice,
    onTapCompareChoice,
    onTapAbcLetter,
    onTapAbcAnimal,
    onTapStoryScene,
    onTapGardenItem,
    onTapProp,
    onTapBalloon,
    onTapXylophoneKey,
    onTapDrum,
    onTapFindChoice,
    onTapEgg,
    onTapCountObject,
    onTreatArrived,
  } = props;

  const findPositions: [number, number, number][] = [
    [-1.95, 0, 0.48],
    [0, 0, 0.9],
    [1.95, 0, 0.48],
  ];

  const effectiveNight = isNightMode || (mode === 'story' && storyPage.isNight);
  const holdingUmbrella = weather === 'rain' && !effectiveNight;

  return (
    <>
      <ResponsiveCameraRig
        mode={mode}
        storyCameraShot={mode === 'story' ? storyPage.cameraShot : undefined}
      />
      <SkyAndLights
        mode={mode}
        isNightMode={effectiveNight}
        weather={weather}
        storyMood={mode === 'story' ? storyPage.mood : null}
        onTapProp={onTapProp}
      />

      <DioramaStage
        mode={mode}
        isNightMode={effectiveNight}
        weather={weather}
        eggCracked={eggCracked}
        onTapEgg={onTapEgg}
        onTapProp={onTapProp}
      />

      {/* Animals / Dinos Showcase */}
      {(mode === 'animals' || mode === 'dinos') && (
        <group>
          <FioreAvatar
            position={[-1.4, 0, 0.25]}
            rotationY={0.32}
            mood={isNightMode ? 'sleepy' : fioreMood}
            holdingUmbrella={holdingUmbrella}
            onTap={onTapFiore}
          />
          <CritterModel
            critterId={activeCritter.id}
            position={[0.78, 0, 0.25]}
            rotationY={-0.24}
            scale={activeCritter.scale * 1.15}
            action={isNightMode ? 'sleepy' : critterAction}
            onTap={onTapActiveCritter}
          />
        </group>
      )}

      {/* Color & Shape Balloons */}
      {mode === 'colors' && (
        <group>
          <FioreAvatar
            position={[0, 0, -0.55]}
            rotationY={0}
            mood={isNightMode ? 'sleepy' : fioreMood}
            holdingUmbrella={holdingUmbrella}
            onTap={onTapFiore}
          />
          <ColorBalloons
            poppedIds={poppedBalloons}
            onTapBalloon={onTapBalloon}
          />
        </group>
      )}

      {/* Vehicles Circular Track */}
      {mode === 'vehicles' && (
        <group>
          <FioreAvatar
            position={[0, 0, 0]}
            rotationY={0.1}
            mood={
              isNightMode
                ? 'sleepy'
                : vehicleBoosting || vehicleWashing
                ? 'celebrate'
                : fioreMood
            }
            holdingUmbrella={holdingUmbrella}
            onTap={onTapFiore}
          />
          <VehicleTrack
            vehicleId={activeVehicle.id}
            boosting={vehicleBoosting}
            trafficLight={trafficLight}
            washing={vehicleWashing}
            passengerId={passengerId}
            isNightMode={isNightMode}
            onTapVehicle={onTapVehicle}
            onChangeTrafficLight={onChangeTrafficLight}
          />
        </group>
      )}

      {/* 1-Tap Shadow Match Game */}
      {mode === 'shadow' && (
        <ShadowStage
          choices={shadowChoices}
          target={shadowTarget}
          matched={shadowMatched}
          isNightMode={effectiveNight}
          fioreMood={fioreMood}
          holdingUmbrella={holdingUmbrella}
          onTapFiore={onTapFiore}
          onTapChoice={onTapShadowChoice}
        />
      )}

      {/* Big vs Small / Tall vs Short Comparison Game */}
      {mode === 'compare' && (
        <CompareStage
          round={compareRound}
          matched={compareMatched}
          isNightMode={effectiveNight}
          fioreMood={fioreMood}
          holdingUmbrella={holdingUmbrella}
          onTapFiore={onTapFiore}
          onTapChoice={onTapCompareChoice}
        />
      )}

      {/* Alphabet A-Z Learning Mode */}
      {mode === 'abc' && (
        <AbcStage
          item={abcItem}
          letterBounce={abcLetterBounce}
          critterAction={critterAction}
          fioreMood={fioreMood}
          isNightMode={effectiveNight}
          holdingUmbrella={holdingUmbrella}
          onTapFiore={onTapFiore}
          onTapLetter={onTapAbcLetter}
          onTapAnimal={onTapAbcAnimal}
        />
      )}

      {/* Interactive Story Mode */}
      {mode === 'story' && (
        <StoryStage
          page={storyPage}
          fioreMood={fioreMood}
          isNightMode={effectiveNight}
          holdingUmbrella={holdingUmbrella}
          onTapScene={onTapStoryScene}
          onTapFiore={onTapFiore}
        />
      )}

      {/* Daily Routine Care Mode */}
      {mode === 'care' && (
        <CareStage
          buddyId={careBuddyId}
          careAction={careAction}
          isNightMode={effectiveNight}
          fioreMood={fioreMood}
          holdingUmbrella={holdingUmbrella}
          careNeed={careNeed}
          careAccessory={careAccessory}
          careDirtyLevel={careDirtyLevel}
          brushProgress={careBrushProgress}
          yarnBounceSeq={careYarnBounceSeq}
          sleepLampOn={careSleepLampOn}
          happyReaction={careHappyReaction}
          tailBoost={careTailBoost}
          earTwitch={careEarTwitch}
          celebrating={careCelebrating}
          idleTrick={careIdleTrick}
          wetShaking={careWetShaking}
          onTapFiore={onTapFiore}
          onTapBuddyZone={onTapCareBuddyZone}
          onStrokeBuddy={onStrokeCareBuddy}
          onPopBathBubble={onPopCareBathBubble}
          onTapRubberDuck={onTapCareRubberDuck}
          onScrubToothbrush={onScrubCareToothbrush}
          onTapYarnBall={onTapCareYarnBall}
          onToggleSleepLamp={onToggleCareSleepLamp}
          onTapThoughtBubble={onTapCareThoughtBubble}
        />
      )}

      {/* Fruit & Veggie Harvest Garden */}
      {mode === 'garden' && (
        <GardenStage
          pickedIds={gardenPickedIds}
          basketItems={gardenBasket}
          fioreMood={fioreMood}
          isNightMode={effectiveNight}
          holdingUmbrella={holdingUmbrella}
          onTapFiore={onTapFiore}
          onTapGardenItem={onTapGardenItem}
        />
      )}

      {/* Rainbow Xylophone & Drum Music World */}
      {mode === 'music' && (
        <group>
          <FioreAvatar
            position={[-1.75, 0, -0.65]}
            rotationY={0.35}
            mood={isNightMode ? 'sleepy' : musicDancing ? 'dance' : fioreMood}
            holdingUmbrella={holdingUmbrella}
            onTap={onTapFiore}
          />
          <CritterModel
            critterId="trex"
            position={[-0.25, 0, -0.95]}
            rotationY={0.05}
            scale={0.78}
            action={isNightMode ? 'sleepy' : musicDancing ? 'dance' : 'idle'}
          />
          <CritterModel
            critterId="cat"
            position={[0.92, 0, -0.92]}
            rotationY={-0.12}
            scale={0.78}
            action={isNightMode ? 'sleepy' : musicDancing ? 'dance' : 'idle'}
          />
          <MusicStage
            activeSongKey={activeSongKey}
            onTapKey={onTapXylophoneKey}
            onTapDrum={onTapDrum}
          />
        </group>
      )}

      {/* "Cari Aku!" Zero-Failure Find-Me Game */}
      {mode === 'find' && (
        <group>
          <FioreAvatar
            position={[-1.05, 0, -1.35]}
            rotationY={0.25}
            mood={isNightMode ? 'sleepy' : fioreMood}
            holdingUmbrella={holdingUmbrella}
            onTap={onTapFiore}
          />
          {findChoices.map((critter, idx) => (
            <CritterModel
              key={`${critter.id}-${idx}`}
              critterId={critter.id}
              position={findPositions[idx]}
              rotationY={idx === 0 ? 0.22 : idx === 2 ? -0.22 : 0}
              scale={critter.scale * 0.92}
              action={
                isNightMode
                  ? 'sleepy'
                  : highlightedCritterId === critter.id
                  ? 'react'
                  : 'idle'
              }
              highlight={highlightedCritterId === critter.id}
              onTap={() => onTapFindChoice(critter, idx)}
            />
          ))}
        </group>
      )}

      {/* "Ada Berapa?" Interactive Counting Quiz */}
      {mode === 'count' && (
        <group>
          <FioreAvatar
            position={[-2.05, 0, -0.75]}
            rotationY={0.4}
            mood={isNightMode ? 'sleepy' : fioreMood}
            holdingUmbrella={holdingUmbrella}
            onTap={onTapFiore}
          />
          {Array.from({ length: countRound.targetCount }, (_, idx) => {
            const basePos = COUNT_POSITIONS_LANDSCAPE[idx];
            const isCounted = countSolved || countedIndices.includes(idx);

            if (countRound.subject.kind === 'balloon') {
              const balloonY = 1.0 + (idx % 2) * 0.28;
              const balloonPos: [number, number, number] = [basePos[0], balloonY, basePos[2]];
              return (
                <CountBalloon
                  key={`${countRound.subject.id}-${idx}`}
                  position={balloonPos}
                  colorHex={countRound.subject.balloonColorHex ?? '#FF5E78'}
                  highlighted={isCounted}
                  onTap={() => onTapCountObject(idx, balloonPos)}
                />
              );
            }

            const cId = countRound.subject.critterId ?? 'duck';
            return (
              <CritterModel
                key={`${cId}-${idx}`}
                critterId={cId}
                position={basePos}
                rotationY={-0.15}
                scale={cId === 'trex' ? 0.54 : cId === 'panda' ? 0.56 : 0.6}
                action={isNightMode ? 'sleepy' : isCounted ? 'react' : 'idle'}
                highlight={isCounted}
                onTap={() => onTapCountObject(idx, [basePos[0], 0.85, basePos[2]])}
              />
            );
          })}
        </group>
      )}

      {bursts.map((burst) => (
        <SparkleBurst key={burst.id} burst={burst} />
      ))}
      {treats.map((treat) => (
        <FlyingTreat key={treat.id} treat={treat} onArrive={onTreatArrived} />
      ))}
    </>
  );
}

export function WorldScene(props: WorldSceneProps) {
  const { mode, onSwipePrev, onSwipeNext } = props;
  const swipeStart = useRef<{ x: number; y: number } | null>(null);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    swipeStart.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!swipeStart.current) return;
    const dx = e.clientX - swipeStart.current.x;
    const dy = e.clientY - swipeStart.current.y;
    swipeStart.current = null;

    if (
      (mode === 'animals' ||
        mode === 'dinos' ||
        mode === 'vehicles' ||
        mode === 'abc' ||
        mode === 'story') &&
      Math.abs(dx) > 60 &&
      Math.abs(dx) > Math.abs(dy) * 1.4
    ) {
      if (dx > 0) onSwipePrev();
      else onSwipeNext();
    }
  };

  return (
    <div
      className="canvas-wrapper"
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
    >
      <Canvas
        dpr={[1, 2]}
        shadows
        camera={{ position: [0, 2.25, 6.35], fov: 44, near: 0.1, far: 60 }}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.08,
        }}
      >
        <Suspense fallback={null}>
          <SceneContent {...props} />
        </Suspense>
      </Canvas>
    </div>
  );
}
