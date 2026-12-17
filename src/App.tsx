import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ABC_ITEMS,
  ALL_CRITTERS,
  ANIMALS,
  CARE_BUDDIES,
  COLOR_ITEMS,
  COMPARE_HEIGHT_PAIRS,
  COMPARE_SIZE_CRITTERS,
  COUNT_QUIZ_SUBJECTS,
  DINOS,
  GARDEN_ITEMS,
  KID_SONGS,
  PASSENGER_OPTIONS,
  STORY_BOOKS,
  VEHICLES,
  XYLOPHONE_KEYS,
} from './data/critters';
import { soundEngine } from './audio/soundEngine';
import {
  AbcItem,
  AppMode,
  BackgroundPropId,
  BgmTheme,
  BurstEvent,
  CareAccessoryId,
  CareAction,
  CareBuddyId,
  CareIdleTrick,
  CareNeedId,
  CareTouchZone,
  ColorId,
  ColorShapeItem,
  CompareAttribute,
  CompareFilter,
  CompareRound,
  CountQuizRound,
  CritterAction,
  CritterDef,
  CritterId,
  FindFilter,
  FioreMood,
  GardenItemDef,
  GardenItemId,
  LanguageMode,
  PaintTool,
  PassengerId,
  SongId,
  StampId,
  StoryId,
  StoryMood,
  StoryPageDef,
  TrafficLightState,
  TreatFlightEvent,
  VehicleDef,
  WeatherMode,
} from './types';
import { WorldScene } from './components/three/WorldScene';
import { HUD } from './components/ui/HUD';
import { PaintCanvas } from './components/ui/PaintCanvas';
import { useGamepadAndKeys } from './hooks/useGamepadAndKeys';

const MODES: AppMode[] = [
  'animals',
  'dinos',
  'colors',
  'vehicles',
  'music',
  'count',
  'find',
  'shadow',
  'compare',
  'abc',
  'garden',
  'paint',
  'care',
  'story',
];

const CARE_ACCESSORY_ORDER: CareAccessoryId[] = [
  'none',
  'bow',
  'crown',
  'party_hat',
  'star_glasses',
];
const CARE_NEED_OPTIONS: CareNeedId[] = ['eat', 'bath', 'brush', 'play', 'sleep'];
const CARE_IDLE_TRICKS: Exclude<CareIdleTrick, 'none'>[] = [
  'stretch',
  'yawn',
  'curious',
  'groom',
];
const CARE_ACCESSORY_KEY = 'fiore_care_accessory';
const MAX_CARE_HEARTS = 4;

function loadCareAccessory(): CareAccessoryId {
  try {
    const raw = window.localStorage.getItem(CARE_ACCESSORY_KEY);
    if (raw && CARE_ACCESSORY_ORDER.includes(raw as CareAccessoryId)) {
      return raw as CareAccessoryId;
    }
  } catch {
    // ignore storage failures
  }
  return 'none';
}

function pickNextCareNeed(prev: CareNeedId | null): CareNeedId {
  const pool = CARE_NEED_OPTIONS.filter((n) => n !== prev);
  return pool[Math.floor(Math.random() * pool.length)];
}

const COUNT_WORDS_ID = [
  '',
  'Satu!',
  'Dua!',
  'Tiga!',
  'Empat!',
  'Lima!',
  'Enam!',
  'Tujuh!',
  'Delapan!',
  'Sembilan!',
  'Sepuluh! Hore Fiore hebat!',
];
const COUNT_WORDS_EN = [
  '',
  'One!',
  'Two!',
  'Three!',
  'Four!',
  'Five!',
  'Six!',
  'Seven!',
  'Eight!',
  'Nine!',
  'Ten! Yay Fiore!',
];

function pickRandomGardenItem(prev?: GardenItemId | null): GardenItemId {
  const pool = GARDEN_ITEMS.filter((g) => g.id !== prev);
  return pool[Math.floor(Math.random() * pool.length)].id;
}

function getBgmForMode(
  mode: AppMode,
  isNightMode: boolean,
  careAction: CareAction,
  storyIsNight: boolean,
  storyMood: StoryMood
): BgmTheme | null {
  if (isNightMode) return 'lullaby';
  if (mode === 'music') return null;
  if (mode === 'care') return careAction === 'sleep' ? 'lullaby' : 'meadow';
  if (mode === 'story') return storyIsNight || storyMood === 'twilight' ? 'lullaby' : 'meadow';
  if (mode === 'vehicles') return 'parade';
  if (mode === 'dinos' || mode === 'count') return 'jungle';
  return 'meadow';
}

function pickFindRound(
  filter: FindFilter,
  prevTargetId?: CritterId
): { choices: CritterDef[]; target: CritterDef } {
  const pool = filter === 'animal' ? ANIMALS : filter === 'dino' ? DINOS : ALL_CRITTERS;
  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  const choices = shuffled.slice(0, 3);
  const candidates = choices.filter((c) => c.id !== prevTargetId);
  const target = (candidates.length > 0 ? candidates : choices)[
    Math.floor(Math.random() * (candidates.length > 0 ? candidates.length : choices.length))
  ];
  return { choices, target };
}

function pickRandomColor(prev?: ColorId): ColorId {
  const pool = COLOR_ITEMS.filter((c) => c.colorId !== prev);
  return pool[Math.floor(Math.random() * pool.length)].colorId;
}

function pickCountRound(max: 5 | 10, prevSubjectId?: string): CountQuizRound {
  const pool = COUNT_QUIZ_SUBJECTS.filter((s) => s.id !== prevSubjectId);
  const subject = pool[Math.floor(Math.random() * pool.length)];
  const targetCount = Math.floor(Math.random() * max) + 1;

  const choiceSet = new Set<number>([targetCount]);
  while (choiceSet.size < 3) {
    const offset = Math.floor(Math.random() * 5) - 2;
    const candidate = Math.max(1, Math.min(max, targetCount + offset));
    choiceSet.add(candidate);
    if (choiceSet.size < 3) {
      choiceSet.add(Math.floor(Math.random() * max) + 1);
    }
  }
  const choices = Array.from(choiceSet).sort((a, b) => a - b);
  return { subject, targetCount, choices };
}

function pickCompareRound(filter: CompareFilter, prevAttr?: CompareAttribute): CompareRound {
  const useHeight =
    filter === 'height' ? true : filter === 'size' ? false : Math.random() < 0.45;

  if (useHeight) {
    const pair = COMPARE_HEIGHT_PAIRS[Math.floor(Math.random() * COMPARE_HEIGHT_PAIRS.length)];
    const attribute: CompareAttribute =
      prevAttr === 'tall'
        ? 'short'
        : prevAttr === 'short'
        ? 'tall'
        : Math.random() < 0.5
        ? 'tall'
        : 'short';
    const tallOnLeft = Math.random() < 0.5;
    const tallScale =
      pair.tall === 'giraffe' ? 0.96 : pair.tall === 'brachiosaurus' ? 1.05 : 1.02;
    const shortScale = 0.72;
    const left = tallOnLeft
      ? { critterId: pair.tall, scale: tallScale }
      : { critterId: pair.short, scale: shortScale };
    const right = tallOnLeft
      ? { critterId: pair.short, scale: shortScale }
      : { critterId: pair.tall, scale: tallScale };
    const correctSide =
      attribute === 'tall' ? (tallOnLeft ? 'left' : 'right') : tallOnLeft ? 'right' : 'left';
    return { attribute, left, right, correctSide };
  }

  const critterId =
    COMPARE_SIZE_CRITTERS[Math.floor(Math.random() * COMPARE_SIZE_CRITTERS.length)];
  const attribute: CompareAttribute =
    prevAttr === 'big'
      ? 'small'
      : prevAttr === 'small'
      ? 'big'
      : Math.random() < 0.5
      ? 'big'
      : 'small';
  const bigOnLeft = Math.random() < 0.5;
  const bigScale = 1.28;
  const smallScale = 0.52;
  const left = { critterId, scale: bigOnLeft ? bigScale : smallScale };
  const right = { critterId, scale: bigOnLeft ? smallScale : bigScale };
  const correctSide =
    attribute === 'big' ? (bigOnLeft ? 'left' : 'right') : bigOnLeft ? 'right' : 'left';
  return { attribute, left, right, correctSide };
}

function requestAppFullscreen(): void {
  const el = document.documentElement as HTMLElement & {
    webkitRequestFullscreen?: () => Promise<void> | void;
  };
  const lockLandscape = () => {
    const orientation = screen.orientation as ScreenOrientation & {
      lock?: (orientation: string) => Promise<void>;
    };
    orientation?.lock?.('landscape')?.catch(() => {});
  };

  if (!document.fullscreenElement) {
    try {
      const req = el.requestFullscreen?.() ?? el.webkitRequestFullscreen?.();
      if (req && typeof (req as Promise<void>).then === 'function') {
        void (req as Promise<void>)
          .then(lockLandscape)
          .catch(lockLandscape);
        return;
      }
    } catch {
      // Browser may block fullscreen before user gesture
    }
  }
  lockLandscape();
}

export function App() {
  const [started, setStarted] = useState(false);
  const [showHomeMap, setShowHomeMap] = useState(true);
  const [mode, setMode] = useState<AppMode>('animals');
  const [weather, setWeather] = useState<WeatherMode>('sunny');
  const [language, setLanguage] = useState<LanguageMode>('id');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [bgmEnabled, setBgmEnabled] = useState(true);

  const [animalIndex, setAnimalIndex] = useState(0);
  const [dinoIndex, setDinoIndex] = useState(0);
  const [vehicleIndex, setVehicleIndex] = useState(0);

  const [critterAction, setCritterAction] = useState<CritterAction>('idle');
  const [fioreMood, setFioreMood] = useState<FioreMood>('idle');
  const [eggCracked, setEggCracked] = useState(false);
  const [vehicleBoosting, setVehicleBoosting] = useState(false);
  const [trafficLight, setTrafficLight] = useState<TrafficLightState>('green');
  const [vehicleWashing, setVehicleWashing] = useState(false);
  const [passengerId, setPassengerId] = useState<PassengerId>('cat');

  // Shadow Match state
  const [shadowFilter, setShadowFilter] = useState<FindFilter>('all');
  const [shadowRound, setShadowRound] = useState(() => pickFindRound('all'));
  const [shadowMatched, setShadowMatched] = useState(false);
  const [shadowStars, setShadowStars] = useState(0);
  const [shadowSuccessText, setShadowSuccessText] = useState<string | null>(null);

  // Compare (Besar/Kecil & Tinggi/Pendek) state
  const [compareFilter, setCompareFilter] = useState<CompareFilter>('all');
  const [compareRound, setCompareRound] = useState<CompareRound>(() => pickCompareRound('all'));
  const [compareMatched, setCompareMatched] = useState(false);
  const [compareStars, setCompareStars] = useState(0);
  const [compareSuccessText, setCompareSuccessText] = useState<string | null>(null);

  // Alphabet A-Z state
  const [abcIndex, setAbcIndex] = useState(0);
  const [abcLetterBounce, setAbcLetterBounce] = useState(false);
  const [abcPickerOpen, setAbcPickerOpen] = useState(false);

  // Interactive Story state
  const [storyId, setStoryId] = useState<StoryId>('sleepy_kitty');
  const [storyPageIndex, setStoryPageIndex] = useState(0);
  const [storyAutoPlay, setStoryAutoPlay] = useState(true);

  // Daily Routine Care state
  const [careBuddyId, setCareBuddyId] = useState<CareBuddyId>('cat');
  const [careAction, setCareAction] = useState<CareAction>('idle');
  const [careAccessory, setCareAccessory] = useState<CareAccessoryId>(() => loadCareAccessory());
  const [careNeed, setCareNeed] = useState<CareNeedId | null>('eat');
  const [careHearts, setCareHearts] = useState(0);
  const [careStars, setCareStars] = useState(0);
  const [careDirtyLevel, setCareDirtyLevel] = useState(0);
  const [careBrushProgress, setCareBrushProgress] = useState(0);
  const [careYarnBounceSeq, setCareYarnBounceSeq] = useState(0);
  const [careSleepLampOn, setCareSleepLampOn] = useState(false);
  const [careHappyReaction, setCareHappyReaction] = useState(false);
  const [careTailBoost, setCareTailBoost] = useState(0);
  const [careEarTwitch, setCareEarTwitch] = useState(0);
  const [careCelebrating, setCareCelebrating] = useState(false);
  const [careIdleTrick, setCareIdleTrick] = useState<CareIdleTrick>('none');
  const [careWetShaking, setCareWetShaking] = useState(false);

  // Orchard Fruit & Veggie Garden state
  const [gardenPickedIds, setGardenPickedIds] = useState<Record<string, boolean>>({});
  const [gardenBasket, setGardenBasket] = useState<GardenItemId[]>([]);
  const [gardenChallenge, setGardenChallenge] = useState(false);
  const [targetGardenId, setTargetGardenId] = useState<GardenItemId | null>(null);
  const [gardenStars, setGardenStars] = useState(0);
  const [lastGardenLabel, setLastGardenLabel] = useState<string | null>(null);
  const [gardenSuccessText, setGardenSuccessText] = useState<string | null>(null);

  // Finger Paint & Stamp state
  const [paintTool, setPaintTool] = useState<PaintTool>('brush');
  const [paintColor, setPaintColor] = useState('#FF5E78');
  const [paintStamp, setPaintStamp] = useState<StampId>('star');
  const [paintClearNonce, setPaintClearNonce] = useState(0);
  const [paintSaveNonce, setPaintSaveNonce] = useState(0);

  // Colors & Shapes state
  const [poppedBalloons, setPoppedBalloons] = useState<Record<string, boolean>>({});
  const [colorChallenge, setColorChallenge] = useState(false);
  const [targetColorId, setTargetColorId] = useState<ColorId | null>(null);
  const [lastPoppedLabel, setLastPoppedLabel] = useState<string | null>(null);

  // Music Xylophone state
  const [playingSong, setPlayingSong] = useState<SongId | null>(null);
  const [activeSongKey, setActiveSongKey] = useState<number | null>(null);
  const [musicDancing, setMusicDancing] = useState(false);

  // "Cari Aku!" state
  const [findFilter, setFindFilter] = useState<FindFilter>('all');
  const [findRound, setFindRound] = useState(() => pickFindRound('all'));
  const [highlightedCritterId, setHighlightedCritterId] = useState<CritterId | null>(null);
  const [findStars, setFindStars] = useState(0);
  const [findSuccessText, setFindSuccessText] = useState<string | null>(null);

  // "Ada Berapa?" Counting Quiz state
  const [countMax, setCountMax] = useState<5 | 10>(5);
  const [countRound, setCountRound] = useState<CountQuizRound>(() => pickCountRound(5));
  const [countedIndices, setCountedIndices] = useState<number[]>([]);
  const [countSolved, setCountSolved] = useState(false);
  const [countStars, setCountStars] = useState(0);
  const [countSuccessText, setCountSuccessText] = useState<string | null>(null);

  // Sleep Timer / Night Mode
  const [sleepMinutes, setSleepMinutes] = useState(0);
  const [sleepRemainingSec, setSleepRemainingSec] = useState<number | null>(null);
  const [isNightMode, setIsNightMode] = useState(false);

  // Bursts & Flying Treats
  const [bursts, setBursts] = useState<BurstEvent[]>([]);
  const [treats, setTreats] = useState<TreatFlightEvent[]>([]);

  const nextEffectId = useRef(1);
  const critterTimerRef = useRef<number | null>(null);
  const fioreTimerRef = useRef<number | null>(null);
  const roundTimerRef = useRef<number | null>(null);
  const songTimerRef = useRef<number | null>(null);
  const boostTimerRef = useRef<number | null>(null);
  const washTimerRef = useRef<number | null>(null);
  const abcTimerRef = useRef<number | null>(null);
  const careTimerRef = useRef<number | null>(null);
  const careNeedTimerRef = useRef<number | null>(null);
  const careHappyTimerRef = useRef<number | null>(null);
  const careCelebrateTimerRef = useRef<number | null>(null);
  const careHeartResetTimerRef = useRef<number | null>(null);
  const careBathCleanTimerRef = useRef<number | null>(null);
  const careIdleTrickTimerRef = useRef<number | null>(null);
  const careWetShakeTimerRef = useRef<number | null>(null);
  const lastIdleTrickRef = useRef<Exclude<CareIdleTrick, 'none'> | null>(null);
  const careDirtyRef = useRef(0);
  const careHeartsRef = useRef(0);
  const storyAutoTimerRef = useRef<number | null>(null);
  const storyAutoPlayRef = useRef(true);
  const storyModeActiveRef = useRef(false);
  const speakStoryPageRef = useRef<
    ((page: StoryPageDef, pageIdx: number, bookPages: StoryPageDef[]) => void) | null
  >(null);
  const careStrokeCountRef = useRef(0);
  const careYarnTapsRef = useRef(0);
  const careCatSnackToggleRef = useRef(false);
  const careThoughtTappedRef = useRef<CareNeedId | null>(null);
  const danceTimerRef = useRef<number | null>(null);

  const activeList = mode === 'dinos' ? DINOS : ANIMALS;
  const activeIndex = mode === 'dinos' ? dinoIndex : animalIndex;
  const activeCritter = useMemo(
    () => activeList[activeIndex % activeList.length],
    [activeList, activeIndex]
  );
  const activeVehicle: VehicleDef = useMemo(
    () => VEHICLES[vehicleIndex % VEHICLES.length],
    [vehicleIndex]
  );
  const targetColorItem = useMemo(
    () => COLOR_ITEMS.find((c) => c.colorId === targetColorId) ?? null,
    [targetColorId]
  );
  const activeAbcItem: AbcItem = useMemo(
    () => ABC_ITEMS[abcIndex % ABC_ITEMS.length],
    [abcIndex]
  );
  const activeStoryBook = useMemo(
    () => STORY_BOOKS.find((b) => b.id === storyId) ?? STORY_BOOKS[0],
    [storyId]
  );
  const activeStoryPage = useMemo(
    () => activeStoryBook.pages[storyPageIndex % activeStoryBook.pages.length],
    [activeStoryBook, storyPageIndex]
  );

  const spawnBurst = useCallback(
    (position: [number, number, number], kind: BurstEvent['kind'], tint?: string) => {
      const id = nextEffectId.current++;
      setBursts((prev) => [...prev.slice(-8), { id, position, kind, tint }]);
      window.setTimeout(() => {
        setBursts((prev) => prev.filter((b) => b.id !== id));
      }, 1000);
    },
    []
  );

  const triggerFioreMood = useCallback((mood: FioreMood, durationMs = 1100) => {
    if (fioreTimerRef.current) window.clearTimeout(fioreTimerRef.current);
    setFioreMood(mood);
    fioreTimerRef.current = window.setTimeout(() => {
      setFioreMood('idle');
    }, durationMs);
  }, []);

  const triggerCritterAction = useCallback((action: CritterAction, durationMs = 950) => {
    if (critterTimerRef.current) window.clearTimeout(critterTimerRef.current);
    setCritterAction(action);
    critterTimerRef.current = window.setTimeout(() => {
      setCritterAction('idle');
    }, durationMs);
  }, []);

  const stopSongPlayback = useCallback(() => {
    if (songTimerRef.current) {
      window.clearTimeout(songTimerRef.current);
      songTimerRef.current = null;
    }
    setPlayingSong(null);
    setActiveSongKey(null);
    setMusicDancing(false);
  }, []);

  useEffect(() => {
    requestAppFullscreen();
    return () => {
      if (critterTimerRef.current) window.clearTimeout(critterTimerRef.current);
      if (fioreTimerRef.current) window.clearTimeout(fioreTimerRef.current);
      if (roundTimerRef.current) window.clearTimeout(roundTimerRef.current);
      if (songTimerRef.current) window.clearTimeout(songTimerRef.current);
      if (boostTimerRef.current) window.clearTimeout(boostTimerRef.current);
      if (washTimerRef.current) window.clearTimeout(washTimerRef.current);
      if (abcTimerRef.current) window.clearTimeout(abcTimerRef.current);
      if (careTimerRef.current) window.clearTimeout(careTimerRef.current);
      if (careNeedTimerRef.current) window.clearTimeout(careNeedTimerRef.current);
      if (careHappyTimerRef.current) window.clearTimeout(careHappyTimerRef.current);
      if (careCelebrateTimerRef.current) window.clearTimeout(careCelebrateTimerRef.current);
      if (careHeartResetTimerRef.current) window.clearTimeout(careHeartResetTimerRef.current);
      if (careBathCleanTimerRef.current) window.clearInterval(careBathCleanTimerRef.current);
      if (careIdleTrickTimerRef.current) window.clearTimeout(careIdleTrickTimerRef.current);
      if (careWetShakeTimerRef.current) window.clearTimeout(careWetShakeTimerRef.current);
      if (storyAutoTimerRef.current) window.clearTimeout(storyAutoTimerRef.current);
      if (danceTimerRef.current) window.clearTimeout(danceTimerRef.current);
      soundEngine.stopBgm();
    };
  }, []);

  // Sync Story mode & Auto-Play refs
  useEffect(() => {
    storyAutoPlayRef.current = storyAutoPlay;
  }, [storyAutoPlay]);

  useEffect(() => {
    storyModeActiveRef.current = started && !showHomeMap && !isNightMode && mode === 'story';
  }, [started, showHomeMap, isNightMode, mode]);

  // Sync BGM theme automatically
  useEffect(() => {
    if (!started) return;
    const theme = getBgmForMode(
      mode,
      isNightMode,
      careAction,
      activeStoryPage.isNight,
      activeStoryPage.mood
    );
    if (theme) soundEngine.startBgm(theme);
    else soundEngine.stopBgm();
  }, [started, mode, isNightMode, careAction, activeStoryPage.isNight, activeStoryPage.mood]);

  // Cute idle personality tricks in Care mode
  useEffect(() => {
    if (
      !started ||
      showHomeMap ||
      isNightMode ||
      mode !== 'care' ||
      careAction !== 'idle' ||
      careHappyReaction ||
      careCelebrating ||
      careWetShaking ||
      careIdleTrick !== 'none'
    ) {
      return;
    }

    const startTimer = window.setTimeout(() => {
      const pool = CARE_IDLE_TRICKS.filter((tr) => tr !== lastIdleTrickRef.current);
      const nextTrick = pool[Math.floor(Math.random() * pool.length)];
      lastIdleTrickRef.current = nextTrick;
      setCareIdleTrick(nextTrick);

      if (nextTrick === 'stretch') soundEngine.playSoftStretch();
      else if (nextTrick === 'yawn') soundEngine.playSoftYawn();
      else if (nextTrick === 'groom') soundEngine.playPetPurr();
      else soundEngine.playCritterSound(careBuddyId);

      if (careIdleTrickTimerRef.current) window.clearTimeout(careIdleTrickTimerRef.current);
      careIdleTrickTimerRef.current = window.setTimeout(() => {
        setCareIdleTrick('none');
      }, 2500);
    }, 6000);

    return () => window.clearTimeout(startTimer);
  }, [
    started,
    showHomeMap,
    isNightMode,
    mode,
    careBuddyId,
    careAction,
    careHappyReaction,
    careCelebrating,
    careWetShaking,
    careIdleTrick,
  ]);

  // Sleep Timer countdown
  useEffect(() => {
    if (!started || sleepMinutes === 0 || isNightMode) return;
    const id = window.setInterval(() => {
      setSleepRemainingSec((prev) => {
        if (prev === null) return null;
        if (prev <= 1) {
          setIsNightMode(true);
          stopSongPlayback();
          soundEngine.playLullaby();
          soundEngine.playVoiceClip(
            'night',
            'Waktunya istirahat, Fiore! Dadah semuanya!',
            'Time to rest, Fiore! Goodnight!',
            language
          );
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [started, sleepMinutes, isNightMode, language, stopSongPlayback]);

  const speakCritter = useCallback(
    (c: CritterDef) => {
      soundEngine.playCritterSound(c.id);
      window.setTimeout(() => {
        soundEngine.playVoiceClip(
          `critter_${c.id}`,
          `${c.nameId}! ${c.soundTextId}`,
          `${c.nameEn}! ${c.soundTextEn}`,
          language
        );
      }, 360);
    },
    [language]
  );

  const speakVehicle = useCallback(
    (v: VehicleDef) => {
      soundEngine.playVehicleSound(v.id);
      window.setTimeout(() => {
        soundEngine.playVoiceClip(
          `vehicle_${v.id}`,
          `${v.nameId}! ${v.soundTextId}`,
          `${v.nameEn}! ${v.soundTextEn}`,
          language
        );
      }, 360);
    },
    [language]
  );

  const handleStartApp = useCallback(() => {
    soundEngine.unlock();
    requestAppFullscreen();
    setStarted(true);
    setShowHomeMap(true);
    soundEngine.startBgm('meadow');
    soundEngine.playCelebration();
    triggerFioreMood('celebrate', 1400);
    spawnBurst([-1.4, 1.3, 0.25], 'confetti');
    window.setTimeout(() => {
      soundEngine.playVoiceClip(
        'home_welcome',
        'Pilih pulau bermain yang Fiore suka ya!',
        'Pick a play island you like, Fiore!',
        language
      );
    }, 280);
  }, [language, spawnBurst, triggerFioreMood]);

  const handleCycleWeather = useCallback(() => {
    setWeather((prev) => {
      const next: WeatherMode = prev === 'sunny' ? 'rain' : prev === 'rain' ? 'snow' : 'sunny';
      soundEngine.playWeatherSound(next);
      soundEngine.playVoiceClip(
        `weather_${next}`,
        next === 'rain'
          ? 'Tik tik tik! Hujan turun, Fiore buka payung ungu!'
          : next === 'snow'
          ? 'Brrr! Salju putih lembut turun di pulau Fiore!'
          : 'Hari cerah berpelangi bersama matahari tersenyum!',
        next === 'rain'
          ? 'Pitter patter! Rain is falling, Fiore opened her umbrella!'
          : next === 'snow'
          ? 'Brrr! Soft white snowflakes are falling on Fiore island!'
          : 'Sunny rainbow day with a smiling sun!',
        language
      );
      return next;
    });
  }, [language]);

  const handleTapProp = useCallback(
    (propId: BackgroundPropId, pos: [number, number, number]) => {
      if (isNightMode) return;
      soundEngine.playPropPop();
      triggerFioreMood('happy', 850);
      spawnBurst(pos, 'stars', propId === 'sun' ? '#FFD93D' : '#FF85B3');
      const phraseMap: Record<BackgroundPropId, { id: string; en: string }> = {
        sun: { id: 'Hai matahari tersenyum cerah!', en: 'Hi bright smiling sun!' },
        cloud: {
          id: 'Awan empuk seperti kapas di langit!',
          en: 'Fluffy cloud floating in the sky!',
        },
        tree: {
          id: 'Pohon rindang bergoyang tertiup angin!',
          en: 'The leafy tree sways in the breeze!',
        },
        butterfly: {
          id: 'Kupu-kupu cantik terbang menari!',
          en: 'Pretty butterfly fluttering by!',
        },
      };
      const text = phraseMap[propId];
      soundEngine.playVoiceClip(`prop_${propId}`, text.id, text.en, language);
    },
    [isNightMode, language, spawnBurst, triggerFioreMood]
  );

  const handleTapFiore = useCallback(() => {
    if (isNightMode) return;
    soundEngine.playFioreGiggle();
    triggerFioreMood('happy', 1100);
    spawnBurst([0, 1.35, 0], 'hearts');
    soundEngine.playVoiceClip('fiore_hi', 'Hai! Aku Fiore!', 'Hi! I am Fiore!', language);
  }, [isNightMode, language, spawnBurst, triggerFioreMood]);

  const handleTapActiveCritter = useCallback(() => {
    if (isNightMode) return;
    triggerCritterAction('react', 950);
    triggerFioreMood('happy', 900);
    spawnBurst([0.78, 1.0, 0.25], 'stars');
    speakCritter(activeCritter);
  }, [activeCritter, isNightMode, spawnBurst, speakCritter, triggerCritterAction, triggerFioreMood]);

  const handlePetCritter = useCallback(() => {
    if (isNightMode) return;
    soundEngine.playPetPurr();
    triggerCritterAction('pet', 1000);
    triggerFioreMood('happy', 900);
    spawnBurst([0.78, 1.05, 0.3], 'hearts');
    soundEngine.playVoiceClip(
      `pet_${activeCritter.id}`,
      `Sayang ${activeCritter.nameId}!`,
      `Gentle ${activeCritter.nameEn}!`,
      language
    );
  }, [activeCritter, isNightMode, language, spawnBurst, triggerCritterAction, triggerFioreMood]);

  const handleHonkVehicle = useCallback(() => {
    if (isNightMode) return;
    setTrafficLight((prev) => (prev === 'red' ? 'green' : prev));
    if (boostTimerRef.current) window.clearTimeout(boostTimerRef.current);
    setVehicleBoosting(true);
    boostTimerRef.current = window.setTimeout(() => setVehicleBoosting(false), 1400);
    triggerFioreMood('celebrate', 1100);
    spawnBurst([0, 1.1, 0], 'confetti');
    speakVehicle(activeVehicle);
  }, [activeVehicle, isNightMode, spawnBurst, speakVehicle, triggerFioreMood]);

  const handleChangeTrafficLight = useCallback(
    (next: TrafficLightState) => {
      if (isNightMode) return;
      setTrafficLight(next);
      soundEngine.playTrafficChime(next);

      if (next === 'green') {
        if (boostTimerRef.current) window.clearTimeout(boostTimerRef.current);
        setVehicleBoosting(true);
        boostTimerRef.current = window.setTimeout(() => setVehicleBoosting(false), 1200);
        triggerFioreMood('celebrate', 1000);
        spawnBurst([2.55, 1.45, 0.55], 'confetti', '#4ADE80');
      } else if (next === 'yellow') {
        setVehicleBoosting(false);
        spawnBurst([2.55, 1.45, 0.55], 'stars', '#FFD93D');
      } else {
        setVehicleBoosting(false);
        spawnBurst([2.55, 1.45, 0.55], 'stars', '#FF4D5E');
      }

      const mapText = {
        red: ['Lampu merah! Berhenti dulu ya!', 'Red light! Stop right here!'],
        yellow: ['Lampu kuning! Jalan pelan-pelan!', 'Yellow light! Go slow and steady!'],
        green: ['Lampu hijau! Ayo jalan kencang!', 'Green light! Let us go fast!'],
      } as const;

      soundEngine.playVoiceClip(
        `traffic_${next}`,
        mapText[next][0],
        mapText[next][1],
        language
      );
    },
    [isNightMode, language, spawnBurst, triggerFioreMood]
  );

  const handleWashVehicle = useCallback(() => {
    if (isNightMode) return;
    if (washTimerRef.current) window.clearTimeout(washTimerRef.current);
    setVehicleWashing(true);
    washTimerRef.current = window.setTimeout(() => setVehicleWashing(false), 2600);
    soundEngine.playBubbleWash();
    triggerFioreMood('celebrate', 1200);
    spawnBurst([1.5, 0.9, 0.8], 'confetti', '#8FE3FF');
    soundEngine.playVoiceClip(
      'vehicle_wash',
      'Asyik! Cuci busa sampai bersih berkilau!',
      'Yay! Bubble wash until sparkling clean!',
      language
    );
  }, [isNightMode, language, spawnBurst, triggerFioreMood]);

  const handleCyclePassenger = useCallback(() => {
    if (isNightMode) return;
    soundEngine.playUiPop();
    const order = PASSENGER_OPTIONS.map((p) => p.id);
    const idx = order.indexOf(passengerId);
    const next = order[(idx + 1) % order.length];
    setPassengerId(next);
    triggerFioreMood('happy', 900);
    spawnBurst([0.8, 1.0, 0.5], 'hearts');

    const voiceMap: Record<PassengerId, [string, string]> = {
      cat: ['Meong! Kucing lucu naik ikut jalan-jalan!', 'Meow! Cute Kitty hopped on for a ride!'],
      duck: ['Kwek kwek! Bebek lucu ikut naik ya!', 'Quack quack! Cute Duck is riding along!'],
      trex: ['Roaar! Dino T-Rex ikut jalan-jalan!', 'Roar! T-Rex dino is riding along!'],
      none: ['Penumpang turun dulu ya!', 'Passenger hopped off for a rest!'],
    };
    soundEngine.playVoiceClip(`passenger_${next}`, voiceMap[next][0], voiceMap[next][1], language);
  }, [isNightMode, language, passengerId, spawnBurst, triggerFioreMood]);

  const speakAbcItem = useCallback(
    (item: AbcItem) => {
      soundEngine.playAbcChime();
      if (abcTimerRef.current) window.clearTimeout(abcTimerRef.current);
      setAbcLetterBounce(true);
      abcTimerRef.current = window.setTimeout(() => setAbcLetterBounce(false), 1100);
      triggerCritterAction('react', 950);
      triggerFioreMood('happy', 900);
      soundEngine.playVoiceClip(
        `abc_${item.letter}`,
        `${item.letter}! ${item.letter} untuk ${item.wordId}! ${item.soundId}`,
        `${item.letter}! ${item.wordId}, ${item.wordEn}! ${item.soundEn}`,
        language
      );
    },
    [language, triggerCritterAction, triggerFioreMood]
  );

  const clearStoryAutoTimer = useCallback(() => {
    if (storyAutoTimerRef.current) {
      window.clearTimeout(storyAutoTimerRef.current);
      storyAutoTimerRef.current = null;
    }
  }, []);

  const speakStoryPage = useCallback(
    (page: StoryPageDef, pageIdx: number, bookPages: StoryPageDef[]) => {
      clearStoryAutoTimer();
      if (page.isNight || page.mood === 'twilight') {
        soundEngine.playTwinkleChime();
      } else {
        soundEngine.playPageTurn();
      }

      const scheduleNext = (delayMs: number) => {
        if (!storyAutoPlayRef.current || !storyModeActiveRef.current) return;
        if (pageIdx >= bookPages.length - 1) return;
        clearStoryAutoTimer();
        storyAutoTimerRef.current = window.setTimeout(() => {
          if (!storyAutoPlayRef.current || !storyModeActiveRef.current) return;
          const nextIdx = pageIdx + 1;
          if (nextIdx < bookPages.length) {
            setStoryPageIndex(nextIdx);
            speakStoryPageRef.current?.(bookPages[nextIdx], nextIdx, bookPages);
          }
        }, delayMs);
      };

      if (!soundEnabled) {
        scheduleNext(7500);
        return;
      }

      soundEngine.playVoiceClip(page.key, page.textId, page.textEn, language, () => {
        scheduleNext(2600);
      });
    },
    [clearStoryAutoTimer, language, soundEnabled]
  );

  useEffect(() => {
    speakStoryPageRef.current = speakStoryPage;
  }, [speakStoryPage]);

  const handlePrevItem = useCallback(() => {
    if (isNightMode) return;
    soundEngine.playUiPop();
    if (mode === 'vehicles') {
      const nextIdx = (vehicleIndex - 1 + VEHICLES.length) % VEHICLES.length;
      setVehicleIndex(nextIdx);
      speakVehicle(VEHICLES[nextIdx]);
      return;
    }
    if (mode === 'abc') {
      const nextIdx = (abcIndex - 1 + ABC_ITEMS.length) % ABC_ITEMS.length;
      setAbcIndex(nextIdx);
      setAbcPickerOpen(false);
      speakAbcItem(ABC_ITEMS[nextIdx]);
      return;
    }
    if (mode === 'story') {
      const nextIdx =
        (storyPageIndex - 1 + activeStoryBook.pages.length) % activeStoryBook.pages.length;
      setStoryPageIndex(nextIdx);
      speakStoryPage(activeStoryBook.pages[nextIdx], nextIdx, activeStoryBook.pages);
      return;
    }
    const list = mode === 'dinos' ? DINOS : ANIMALS;
    const setter = mode === 'dinos' ? setDinoIndex : setAnimalIndex;
    const nextIdx = (activeIndex - 1 + list.length) % list.length;
    setter(nextIdx);
    triggerCritterAction('react', 750);
    speakCritter(list[nextIdx]);
  }, [
    abcIndex,
    activeIndex,
    activeStoryBook,
    isNightMode,
    mode,
    speakAbcItem,
    speakCritter,
    speakStoryPage,
    speakVehicle,
    storyPageIndex,
    triggerCritterAction,
    vehicleIndex,
  ]);

  const handleNextItem = useCallback(() => {
    if (isNightMode) return;
    soundEngine.playUiPop();
    if (mode === 'vehicles') {
      const nextIdx = (vehicleIndex + 1) % VEHICLES.length;
      setVehicleIndex(nextIdx);
      speakVehicle(VEHICLES[nextIdx]);
      return;
    }
    if (mode === 'abc') {
      const nextIdx = (abcIndex + 1) % ABC_ITEMS.length;
      setAbcIndex(nextIdx);
      setAbcPickerOpen(false);
      speakAbcItem(ABC_ITEMS[nextIdx]);
      return;
    }
    if (mode === 'story') {
      const nextIdx = (storyPageIndex + 1) % activeStoryBook.pages.length;
      setStoryPageIndex(nextIdx);
      speakStoryPage(activeStoryBook.pages[nextIdx], nextIdx, activeStoryBook.pages);
      return;
    }
    const list = mode === 'dinos' ? DINOS : ANIMALS;
    const setter = mode === 'dinos' ? setDinoIndex : setAnimalIndex;
    const nextIdx = (activeIndex + 1) % list.length;
    setter(nextIdx);
    triggerCritterAction('react', 750);
    speakCritter(list[nextIdx]);
  }, [
    abcIndex,
    activeIndex,
    activeStoryBook,
    isNightMode,
    mode,
    speakAbcItem,
    speakCritter,
    speakStoryPage,
    speakVehicle,
    storyPageIndex,
    triggerCritterAction,
    vehicleIndex,
  ]);

  const handleFeedCritter = useCallback(() => {
    if (isNightMode || (mode !== 'animals' && mode !== 'dinos')) return;
    soundEngine.playUiPop();
    const id = nextEffectId.current++;
    setTreats((prev) => [
      ...prev.slice(-3),
      {
        id,
        from: [-1.15, 0.85, 0.45],
        to: [0.78, 0.82, 0.35],
        treatType: activeCritter.treatType,
      },
    ]);
  }, [activeCritter.treatType, isNightMode, mode]);

  const handleTreatArrived = useCallback(
    (id: number) => {
      setTreats((prev) => prev.filter((t) => t.id !== id));
      soundEngine.playMunch();
      if (mode === 'care') {
        triggerFioreMood('happy', 1000);
        spawnBurst([0.75, 0.95, 0.35], 'hearts');
        return;
      }
      triggerCritterAction('eat', 1100);
      triggerFioreMood('happy', 1000);
      spawnBurst([0.78, 0.95, 0.35], 'hearts');
      soundEngine.playVoiceClip(
        `feed_${activeCritter.id}`,
        `Nyam nyam! ${activeCritter.nameId} suka ${activeCritter.treatLabelId}!`,
        `Yum yum! ${activeCritter.nameEn} loves ${activeCritter.treatLabelEn}!`,
        language
      );
    },
    [activeCritter, language, mode, spawnBurst, triggerCritterAction, triggerFioreMood]
  );

  const handleTapEgg = useCallback(() => {
    if (isNightMode) return;
    soundEngine.playEggCrack();
    setEggCracked((prev) => !prev);
    spawnBurst([2.45, 0.75, -0.35], 'confetti');
    triggerFioreMood('celebrate', 1000);
    soundEngine.playVoiceClip(
      'egg',
      'Wah! Ada bayi dino di dalam telur!',
      'Whoa! A baby dino inside the egg!',
      language
    );
  }, [isNightMode, language, spawnBurst, triggerFioreMood]);

  // Colors & Shapes handlers
  const handleTapBalloon = useCallback(
    (item: ColorShapeItem, pos: [number, number, number]) => {
      if (isNightMode) return;
      soundEngine.playBalloonPop();
      setPoppedBalloons((prev) => ({ ...prev, [item.colorId]: true }));
      spawnBurst(pos, 'confetti', item.hex);

      const labelId = `${item.shapeNameId} ${item.colorNameId}!`;
      const labelEn = `${item.colorNameEn} ${item.shapeNameEn}!`;
      setLastPoppedLabel(language === 'en' ? labelEn : labelId);

      window.setTimeout(() => {
        setPoppedBalloons((prev) => ({ ...prev, [item.colorId]: false }));
      }, 1150);

      if (colorChallenge && targetColorId) {
        if (item.colorId === targetColorId) {
          soundEngine.playCelebration();
          triggerFioreMood('celebrate', 1300);
          soundEngine.playCustomPraiseOrFallback(
            `Pintar Fiore! Itu ${item.colorNameId}!`,
            `Great job Fiore! That is ${item.colorNameEn}!`,
            language,
            `praise_color_${item.colorId}`
          );
          const nextColor = pickRandomColor(item.colorId);
          window.setTimeout(() => {
            setTargetColorId(nextColor);
            const nextObj = COLOR_ITEMS.find((c) => c.colorId === nextColor);
            if (nextObj) {
              soundEngine.playVoiceClip(
                `find_color_${nextObj.colorId}`,
                `Cari warna ${nextObj.colorNameId}!`,
                `Find ${nextObj.colorNameEn}!`,
                language
              );
            }
          }, 1500);
        } else {
          soundEngine.playSoftTryAgain();
          const targetObj = COLOR_ITEMS.find((c) => c.colorId === targetColorId);
          soundEngine.playVoiceClip(
            targetObj
              ? [`wrong_color_${item.colorId}`, `find_color_${targetObj.colorId}`]
              : `wrong_color_${item.colorId}`,
            `Itu ${item.colorNameId}! Yuk cari ${targetObj?.colorNameId ?? ''}!`,
            `That is ${item.colorNameEn}! Let us find ${targetObj?.colorNameEn ?? ''}!`,
            language
          );
        }
      } else {
        triggerFioreMood('happy', 850);
        soundEngine.playVoiceClip(`color_${item.colorId}`, labelId, labelEn, language);
      }
    },
    [colorChallenge, isNightMode, language, spawnBurst, targetColorId, triggerFioreMood]
  );

  const handleToggleColorChallenge = useCallback(() => {
    soundEngine.playUiPop();
    setColorChallenge((prev) => {
      const next = !prev;
      if (next) {
        const picked = pickRandomColor();
        setTargetColorId(picked);
        const obj = COLOR_ITEMS.find((c) => c.colorId === picked);
        if (obj) {
          soundEngine.playVoiceClip(
            `find_color_${obj.colorId}`,
            `Fiore, pecahkan warna ${obj.colorNameId}!`,
            `Fiore, pop ${obj.colorNameEn}!`,
            language
          );
        }
      } else {
        setTargetColorId(null);
        soundEngine.playVoiceClip(
          'colors_free',
          'Bebas pecahkan balon!',
          'Pop any balloon!',
          language
        );
      }
      return next;
    });
  }, [language]);

  // Music Xylophone handlers
  const triggerMusicDance = useCallback(() => {
    setMusicDancing(true);
    if (danceTimerRef.current) window.clearTimeout(danceTimerRef.current);
    danceTimerRef.current = window.setTimeout(() => {
      setMusicDancing(false);
    }, 900);
  }, []);

  const handleTapXylophoneKey = useCallback(
    (keyIndex: number, pos: [number, number, number], color: string) => {
      if (isNightMode) return;
      soundEngine.playXylophoneNote(keyIndex);
      spawnBurst(pos, 'stars', color);
      triggerMusicDance();
    },
    [isNightMode, spawnBurst, triggerMusicDance]
  );

  const handleTapDrum = useCallback(
    (isHigh: boolean, pos: [number, number, number]) => {
      if (isNightMode) return;
      soundEngine.playDrumHit(isHigh);
      spawnBurst(pos, 'stars', isHigh ? '#7EC8E3' : '#FF7F51');
      triggerMusicDance();
    },
    [isNightMode, spawnBurst, triggerMusicDance]
  );

  const handlePlaySong = useCallback(
    (songId: SongId) => {
      if (isNightMode) return;
      if (playingSong === songId) {
        stopSongPlayback();
        return;
      }
      stopSongPlayback();
      setPlayingSong(songId);
      const song = KID_SONGS[songId];
      let step = 0;

      const playNext = () => {
        if (step >= song.notes.length) {
          stopSongPlayback();
          soundEngine.playCelebration();
          triggerFioreMood('celebrate', 1200);
          return;
        }
        const n = song.notes[step];
        soundEngine.playXylophoneNote(n.keyIndex);
        setActiveSongKey(n.keyIndex);
        setMusicDancing(true);
        const keyInfo = XYLOPHONE_KEYS[n.keyIndex];
        spawnBurst([(n.keyIndex - 3.5) * 0.42 + 0.25, 0.55, 0.72], 'stars', keyInfo.color);
        step += 1;
        songTimerRef.current = window.setTimeout(playNext, n.beats * 360);
      };

      playNext();
    },
    [isNightMode, playingSong, spawnBurst, stopSongPlayback, triggerFioreMood]
  );

  // "Cari Aku!" handlers
  const speakFindPrompt = useCallback(
    (target: CritterDef) => {
      soundEngine.playVoiceClip(
        `find_${target.id}`,
        `Fiore, coba cari ${target.nameId}!`,
        `Fiore, try to find ${target.nameEn}!`,
        language
      );
    },
    [language]
  );

  const handleChangeFindFilter = useCallback(
    (filter: FindFilter) => {
      soundEngine.playUiPop();
      setFindFilter(filter);
      const next = pickFindRound(filter);
      setFindRound(next);
      setHighlightedCritterId(null);
      setFindSuccessText(null);
      speakFindPrompt(next.target);
    },
    [speakFindPrompt]
  );

  const handleTapFindChoice = useCallback(
    (critter: CritterDef, slotIndex: number) => {
      if (isNightMode || findSuccessText) return;
      const slotX = slotIndex === 0 ? -1.95 : slotIndex === 2 ? 1.95 : 0;
      const slotZ = slotIndex === 1 ? 0.9 : 0.48;

      if (critter.id === findRound.target.id) {
        soundEngine.playCelebration();
        setHighlightedCritterId(critter.id);
        setFindStars((s) => s + 1);
        setFindSuccessText(
          language === 'en' ? `Yay! ${critter.nameEn}!` : `Pintar! Itu ${critter.nameId}!`
        );
        triggerFioreMood('celebrate', 1500);
        spawnBurst([slotX, 1.0, slotZ], 'confetti');
        soundEngine.playCustomPraiseOrFallback(
          `Yey, pintar sekali Fiore! Itu ${critter.nameId}!`,
          `Yay, great job Fiore! That is ${critter.nameEn}!`,
          language,
          `praise_${critter.id}`
        );

        if (roundTimerRef.current) window.clearTimeout(roundTimerRef.current);
        roundTimerRef.current = window.setTimeout(() => {
          const next = pickFindRound(findFilter, findRound.target.id);
          setFindRound(next);
          setHighlightedCritterId(null);
          setFindSuccessText(null);
          speakFindPrompt(next.target);
        }, 1850);
      } else {
        soundEngine.playSoftTryAgain();
        spawnBurst([slotX, 0.9, slotZ], 'stars');
        soundEngine.playVoiceClip(
          [`wrong_${critter.id}`, `find_${findRound.target.id}`],
          `Hehe, itu ${critter.nameId}, ${critter.soundTextId} Coba cari ${findRound.target.nameId} ya!`,
          `Hehe, that is ${critter.nameEn}, ${critter.soundTextEn} Try to find ${findRound.target.nameEn}!`,
          language
        );
      }
    },
    [
      findFilter,
      findRound.target.id,
      findRound.target.nameEn,
      findRound.target.nameId,
      findSuccessText,
      isNightMode,
      language,
      spawnBurst,
      speakFindPrompt,
      triggerFioreMood,
    ]
  );

  // "Ada Berapa?" Counting Quiz handlers
  const speakCountQuestion = useCallback(
    (round: CountQuizRound) => {
      soundEngine.playVoiceClip(
        `count_q_${round.subject.id}`,
        `Fiore, ${round.subject.questionId}`,
        `Fiore, ${round.subject.questionEn}`,
        language
      );
    },
    [language]
  );

  const handleTapCountObject = useCallback(
    (index: number, pos: [number, number, number]) => {
      if (isNightMode || countSolved) return;
      setCountedIndices((prev) => {
        const already = prev.includes(index);
        const nextList = already ? prev : [...prev, index];
        const spokenNum = Math.min(10, already ? prev.indexOf(index) + 1 : nextList.length);
        soundEngine.playCountNote(spokenNum);
        spawnBurst(pos, 'stars', countRound.subject.balloonColorHex);
        triggerFioreMood('happy', 650);
        soundEngine.playVoiceClip(
          `num_${spokenNum}`,
          COUNT_WORDS_ID[spokenNum] || `${spokenNum}!`,
          COUNT_WORDS_EN[spokenNum] || `${spokenNum}!`,
          language
        );
        return nextList;
      });
    },
    [countRound.subject.balloonColorHex, countSolved, isNightMode, language, spawnBurst, triggerFioreMood]
  );

  const handleNextCountRound = useCallback(() => {
    if (roundTimerRef.current) window.clearTimeout(roundTimerRef.current);
    soundEngine.playUiPop();
    const next = pickCountRound(countMax, countRound.subject.id);
    setCountRound(next);
    setCountedIndices([]);
    setCountSolved(false);
    setCountSuccessText(null);
    speakCountQuestion(next);
  }, [countMax, countRound.subject.id, speakCountQuestion]);

  const handleSelectCountAnswer = useCallback(
    (choice: number) => {
      if (isNightMode || countSolved) return;

      if (choice === countRound.targetCount) {
        soundEngine.playCelebration();
        setCountSolved(true);
        setCountStars((s) => s + 1);
        setCountSuccessText(
          language === 'en'
            ? `Yay! ${choice} ${countRound.subject.answerNounEn}!`
            : `Pintar! Ada ${choice} ${countRound.subject.answerNounId}!`
        );
        triggerFioreMood('celebrate', 1500);
        spawnBurst([0.3, 1.15, 0.3], 'confetti', countRound.subject.balloonColorHex);
        soundEngine.playCustomPraiseOrFallback(
          `Yey, pintar sekali Fiore! ${countRound.subject.answerNounId}nya ada ${choice}!`,
          `Yay, great job Fiore! There are ${choice} ${countRound.subject.answerNounEn}!`,
          language,
          ['praise_generic', `num_${choice}`]
        );

        if (roundTimerRef.current) window.clearTimeout(roundTimerRef.current);
        roundTimerRef.current = window.setTimeout(() => {
          const next = pickCountRound(countMax, countRound.subject.id);
          setCountRound(next);
          setCountedIndices([]);
          setCountSolved(false);
          setCountSuccessText(null);
          speakCountQuestion(next);
        }, 1950);
      } else {
        soundEngine.playSoftTryAgain();
        soundEngine.playVoiceClip(
          ['count_again', `count_q_${countRound.subject.id}`],
          `Yuk kita hitung bareng lagi ya Fiore! ${countRound.subject.questionId}`,
          `Let us count again together Fiore! ${countRound.subject.questionEn}`,
          language
        );
      }
    },
    [
      countMax,
      countRound,
      countSolved,
      isNightMode,
      language,
      spawnBurst,
      speakCountQuestion,
      triggerFioreMood,
    ]
  );

  const handleToggleCountMax = useCallback(() => {
    soundEngine.playUiPop();
    setCountMax((prev) => {
      const next: 5 | 10 = prev === 5 ? 10 : 5;
      const nextRound = pickCountRound(next, countRound.subject.id);
      setCountRound(nextRound);
      setCountedIndices([]);
      setCountSolved(false);
      setCountSuccessText(null);
      soundEngine.playVoiceClip(
        [next === 5 ? 'count_range_5' : 'count_range_10', `count_q_${nextRound.subject.id}`],
        `Tebak angka satu sampai ${next}! ${nextRound.subject.questionId}`,
        `Count one to ${next}! ${nextRound.subject.questionEn}`,
        language
      );
      return next;
    });
  }, [countRound.subject.id, language]);

  // Shadow Match handlers
  const handleChangeShadowFilter = useCallback(
    (filter: FindFilter) => {
      soundEngine.playUiPop();
      setShadowFilter(filter);
      const next = pickFindRound(filter);
      setShadowRound(next);
      setShadowMatched(false);
      setShadowSuccessText(null);
      soundEngine.playVoiceClip(
        'shadow_intro',
        'Yuk cocokkan bayangan hewan dan dino ya, Fiore!',
        'Let us match the animal and dino shadows, Fiore!',
        language
      );
    },
    [language]
  );

  const handleNextShadowRound = useCallback(() => {
    if (roundTimerRef.current) window.clearTimeout(roundTimerRef.current);
    soundEngine.playUiPop();
    const next = pickFindRound(shadowFilter, shadowRound.target.id);
    setShadowRound(next);
    setShadowMatched(false);
    setShadowSuccessText(null);
    soundEngine.playVoiceClip(
      'shadow_intro',
      'Yuk cocokkan bayangan hewan dan dino ya, Fiore!',
      'Let us match the animal and dino shadows, Fiore!',
      language
    );
  }, [language, shadowFilter, shadowRound.target.id]);

  const handleTapShadowChoice = useCallback(
    (critter: CritterDef, slotIndex: number) => {
      if (isNightMode || shadowMatched) return;
      const slotX = slotIndex === 0 ? -1.85 : slotIndex === 2 ? 1.85 : 0;
      const slotZ = slotIndex === 1 ? 1.12 : 0.92;

      if (critter.id === shadowRound.target.id) {
        soundEngine.playCelebration();
        setShadowMatched(true);
        setShadowStars((s) => s + 1);
        setShadowSuccessText(
          language === 'en' ? `Match! ${critter.nameEn}!` : `Cocok! Itu ${critter.nameId}!`
        );
        triggerFioreMood('celebrate', 1500);
        spawnBurst([0, 1.0, -1.05], 'confetti');
        soundEngine.playCustomPraiseOrFallback(
          `Yey! Cocok sekali Fiore! Itu bayangan ${critter.nameId}!`,
          `Yay! Great match Fiore! That is the ${critter.nameEn} shadow!`,
          language,
          `shadow_win_${critter.id}`
        );

        if (roundTimerRef.current) window.clearTimeout(roundTimerRef.current);
        roundTimerRef.current = window.setTimeout(() => {
          const next = pickFindRound(shadowFilter, shadowRound.target.id);
          setShadowRound(next);
          setShadowMatched(false);
          setShadowSuccessText(null);
        }, 1900);
      } else {
        soundEngine.playSoftTryAgain();
        spawnBurst([slotX, 0.9, slotZ], 'stars');
        soundEngine.playVoiceClip(
          'shadow_wrong',
          'Hehe, belum sama bentuknya! Coba lihat bayangannya lagi ya!',
          'Hehe, not quite the same shape! Look at the shadow again!',
          language
        );
      }
    },
    [
      isNightMode,
      language,
      shadowFilter,
      shadowMatched,
      shadowRound.target.id,
      spawnBurst,
      triggerFioreMood,
    ]
  );

  // Compare (Besar/Kecil & Tinggi/Pendek) handlers
  const speakComparePrompt = useCallback(
    (attr: CompareAttribute) => {
      const labelId =
        attr === 'big'
          ? 'besar'
          : attr === 'small'
          ? 'kecil'
          : attr === 'tall'
          ? 'tinggi'
          : 'pendek';
      const labelEn =
        attr === 'big'
          ? 'bigger'
          : attr === 'small'
          ? 'smaller'
          : attr === 'tall'
          ? 'taller'
          : 'shorter';
      soundEngine.playVoiceClip(
        `compare_ask_${attr}`,
        `Fiore, coba cari yang lebih ${labelId}!`,
        `Fiore, find the ${labelEn} one!`,
        language
      );
    },
    [language]
  );

  const handleChangeCompareFilter = useCallback(
    (filter: CompareFilter) => {
      soundEngine.playUiPop();
      setCompareFilter(filter);
      const next = pickCompareRound(filter);
      setCompareRound(next);
      setCompareMatched(false);
      setCompareSuccessText(null);
      speakComparePrompt(next.attribute);
    },
    [speakComparePrompt]
  );

  const handleNextCompareRound = useCallback(() => {
    if (roundTimerRef.current) window.clearTimeout(roundTimerRef.current);
    soundEngine.playUiPop();
    const next = pickCompareRound(compareFilter, compareRound.attribute);
    setCompareRound(next);
    setCompareMatched(false);
    setCompareSuccessText(null);
    speakComparePrompt(next.attribute);
  }, [compareFilter, compareRound.attribute, speakComparePrompt]);

  const handleTapCompareChoice = useCallback(
    (side: 'left' | 'right') => {
      if (isNightMode || compareMatched) return;
      const x = side === 'left' ? -1.35 : 1.35;
      const attr = compareRound.attribute;
      const labelId =
        attr === 'big'
          ? 'besar'
          : attr === 'small'
          ? 'kecil'
          : attr === 'tall'
          ? 'tinggi'
          : 'pendek';
      const labelEn =
        attr === 'big'
          ? 'bigger'
          : attr === 'small'
          ? 'smaller'
          : attr === 'tall'
          ? 'taller'
          : 'shorter';

      if (side === compareRound.correctSide) {
        soundEngine.playCelebration();
        setCompareMatched(true);
        setCompareStars((s) => s + 1);
        setCompareSuccessText(
          language === 'en'
            ? `Yay! The ${labelEn} one!`
            : `Pintar! Itu yang lebih ${labelId}!`
        );
        triggerFioreMood('celebrate', 1500);
        spawnBurst([x, 1.05, 0.55], 'confetti', '#EC4899');
        soundEngine.playVoiceClip(
          `compare_win_${attr}`,
          `Yey! Pintar sekali Fiore! Itu yang lebih ${labelId}!`,
          `Yay! Great job Fiore! That is the ${labelEn} one!`,
          language
        );

        if (roundTimerRef.current) window.clearTimeout(roundTimerRef.current);
        roundTimerRef.current = window.setTimeout(() => {
          const next = pickCompareRound(compareFilter, compareRound.attribute);
          setCompareRound(next);
          setCompareMatched(false);
          setCompareSuccessText(null);
          speakComparePrompt(next.attribute);
        }, 1900);
      } else {
        soundEngine.playSoftTryAgain();
        spawnBurst([x, 0.85, 0.55], 'stars', '#F472B6');
        soundEngine.playVoiceClip(
          `compare_wrong_${attr}`,
          `Hehe, yuk lihat lagi mana yang lebih ${labelId}!`,
          `Hehe, look again for the ${labelEn} one!`,
          language
        );
      }
    },
    [
      compareFilter,
      compareMatched,
      compareRound.attribute,
      compareRound.correctSide,
      isNightMode,
      language,
      spawnBurst,
      speakComparePrompt,
      triggerFioreMood,
    ]
  );

  // ABC Handlers
  const handleTapAbcLetter = useCallback(() => {
    if (isNightMode) return;
    spawnBurst([-0.35, 0.85, 0.22], 'confetti', activeAbcItem.color);
    speakAbcItem(activeAbcItem);
  }, [activeAbcItem, isNightMode, spawnBurst, speakAbcItem]);

  const handleTapAbcAnimal = useCallback(() => {
    if (isNightMode) return;
    spawnBurst([1.15, 0.95, 0.25], 'stars', activeAbcItem.color);
    if (activeAbcItem.critterId) soundEngine.playCritterSound(activeAbcItem.critterId);
    speakAbcItem(activeAbcItem);
  }, [activeAbcItem, isNightMode, spawnBurst, speakAbcItem]);

  const handleSelectAbcIndex = useCallback(
    (idx: number) => {
      if (isNightMode) return;
      setAbcIndex(idx);
      setAbcPickerOpen(false);
      speakAbcItem(ABC_ITEMS[idx % ABC_ITEMS.length]);
    },
    [isNightMode, speakAbcItem]
  );

  const handleRandomAbc = useCallback(() => {
    if (isNightMode) return;
    let next = Math.floor(Math.random() * ABC_ITEMS.length);
    if (next === abcIndex) next = (abcIndex + 1) % ABC_ITEMS.length;
    setAbcIndex(next);
    setAbcPickerOpen(false);
    speakAbcItem(ABC_ITEMS[next]);
  }, [abcIndex, isNightMode, speakAbcItem]);

  // Story Handlers
  const handleSelectStory = useCallback(
    (nextStoryId: StoryId) => {
      if (isNightMode) return;
      clearStoryAutoTimer();
      setStoryId(nextStoryId);
      setStoryPageIndex(0);
      const book = STORY_BOOKS.find((b) => b.id === nextStoryId) ?? STORY_BOOKS[0];
      speakStoryPage(book.pages[0], 0, book.pages);
    },
    [clearStoryAutoTimer, isNightMode, speakStoryPage]
  );

  const handleToggleStoryAutoPlay = useCallback(() => {
    if (isNightMode) return;
    soundEngine.playUiPop();
    const next = !storyAutoPlay;
    setStoryAutoPlay(next);
    storyAutoPlayRef.current = next;
    if (!next) {
      clearStoryAutoTimer();
      return;
    }
    if (storyPageIndex >= activeStoryBook.pages.length - 1) {
      setStoryPageIndex(0);
      speakStoryPage(activeStoryBook.pages[0], 0, activeStoryBook.pages);
    } else {
      speakStoryPage(activeStoryPage, storyPageIndex, activeStoryBook.pages);
    }
  }, [
    activeStoryBook,
    activeStoryPage,
    clearStoryAutoTimer,
    isNightMode,
    speakStoryPage,
    storyAutoPlay,
    storyPageIndex,
  ]);

  const handleTapStoryScene = useCallback(
    (pos?: [number, number, number], critterId?: CritterId) => {
      if (isNightMode) return;
      if (critterId) {
        soundEngine.playCritterSound(critterId);
      } else {
        soundEngine.playTwinkleChime();
      }
      triggerFioreMood('happy', 900);
      spawnBurst(pos ?? [0.75, 1.0, 0.3], critterId ? 'hearts' : 'stars');
    },
    [isNightMode, spawnBurst, triggerFioreMood]
  );

  // Daily Care handlers
  const triggerCareHappy = useCallback((durationMs = 1800) => {
    if (careHappyTimerRef.current) window.clearTimeout(careHappyTimerRef.current);
    setCareHappyReaction(true);
    careHappyTimerRef.current = window.setTimeout(() => setCareHappyReaction(false), durationMs);
  }, []);

  const clearBathCleanTimer = useCallback(() => {
    if (careBathCleanTimerRef.current) {
      window.clearInterval(careBathCleanTimerRef.current);
      careBathCleanTimerRef.current = null;
    }
  }, []);

  const clearCareIdleTrick = useCallback(() => {
    if (careIdleTrickTimerRef.current) {
      window.clearTimeout(careIdleTrickTimerRef.current);
      careIdleTrickTimerRef.current = null;
    }
    setCareIdleTrick('none');
  }, []);

  const clearCareWetShake = useCallback(() => {
    if (careWetShakeTimerRef.current) {
      window.clearTimeout(careWetShakeTimerRef.current);
      careWetShakeTimerRef.current = null;
    }
    setCareWetShaking(false);
  }, []);

  const scheduleNextCareNeed = useCallback((prevNeed: CareNeedId | null) => {
    if (careNeedTimerRef.current) window.clearTimeout(careNeedTimerRef.current);
    careNeedTimerRef.current = window.setTimeout(() => {
      const next = pickNextCareNeed(prevNeed);
      setCareNeed(next);
      if (next === 'bath') {
        careDirtyRef.current = Math.max(careDirtyRef.current, 3);
        setCareDirtyLevel(careDirtyRef.current);
      }
    }, 3600);
  }, []);

  const awardCareHeart = useCallback(
    (fulfilledNeed?: CareNeedId) => {
      const matchedNeed = Boolean(fulfilledNeed && careNeed === fulfilledNeed);
      if (matchedNeed && fulfilledNeed) {
        careThoughtTappedRef.current = null;
        setCareNeed(null);
        scheduleNextCareNeed(fulfilledNeed);
      } else if (!careNeed) {
        scheduleNextCareNeed(null);
      }

      const next = Math.min(MAX_CARE_HEARTS, careHeartsRef.current + 1);
      careHeartsRef.current = next;
      setCareHearts(next);

      if (next >= MAX_CARE_HEARTS) {
        if (careCelebrateTimerRef.current) window.clearTimeout(careCelebrateTimerRef.current);
        if (careHeartResetTimerRef.current) window.clearTimeout(careHeartResetTimerRef.current);
        setCareCelebrating(true);
        triggerFioreMood('celebrate', 2400);
        soundEngine.playCelebration();
        setCareStars((s) => s + 1);
        spawnBurst([0.75, 1.15, 0.35], 'hearts');
        spawnBurst([0.45, 1.25, 0.4], 'confetti');
        soundEngine.playCustomPraiseOrFallback(
          'Yey! Kucing dan teman-teman sayang sekali sama Fiore!',
          'Yay! Everyone loves sweet Fiore so much!',
          language,
          'care_love_full'
        );
        careCelebrateTimerRef.current = window.setTimeout(() => setCareCelebrating(false), 3200);
        careHeartResetTimerRef.current = window.setTimeout(() => {
          careHeartsRef.current = 0;
          setCareHearts(0);
        }, 1500);
      }
    },
    [careNeed, language, scheduleNextCareNeed, spawnBurst, triggerFioreMood]
  );

  const washOneMudSpot = useCallback(
    (pos?: [number, number, number]) => {
      if (careDirtyRef.current <= 0) return;
      const next = Math.max(0, careDirtyRef.current - 1);
      careDirtyRef.current = next;
      setCareDirtyLevel(next);
      spawnBurst(pos ?? [0.75, 0.95, 0.38], 'confetti', '#8FE3FF');

      if (next === 0) {
        clearBathCleanTimer();
        clearCareWetShake();
        setCareWetShaking(true);
        soundEngine.playWetShake();
        careWetShakeTimerRef.current = window.setTimeout(() => {
          setCareWetShaking(false);
          soundEngine.playSparkleShine();
          spawnBurst([0.75, 1.15, 0.35], 'stars', '#FFE66D');
          soundEngine.playVoiceClip(
            'care_clean_done',
            'Wah! Sudah bersih wangi berkilau!',
            'Whoa! Sparkling clean and fresh!',
            language
          );
          awardCareHeart('bath');
          if (careTimerRef.current) window.clearTimeout(careTimerRef.current);
          careTimerRef.current = window.setTimeout(() => setCareAction('idle'), 1400);
        }, 1350);
      }
    },
    [awardCareHeart, clearBathCleanTimer, clearCareWetShake, language, spawnBurst]
  );

  const handleCareAction = useCallback(
    (action: Exclude<CareAction, 'idle'>) => {
      if (isNightMode) return;
      if (careTimerRef.current) window.clearTimeout(careTimerRef.current);
      clearBathCleanTimer();
      clearCareIdleTrick();
      clearCareWetShake();
      setCareAction(action);

      if (action === 'eat') {
        careTimerRef.current = window.setTimeout(() => setCareAction('idle'), 3200);
        soundEngine.playUiPop();

        let snack: 'fish' | 'milk' | 'apple' = 'apple';
        if (careBuddyId === 'cat') {
          snack = careCatSnackToggleRef.current ? 'milk' : 'fish';
          careCatSnackToggleRef.current = !careCatSnackToggleRef.current;
        }

        const id = nextEffectId.current++;
        setTreats((prev) => [
          ...prev.slice(-3),
          {
            id,
            from: [-1.25, 0.85, 0.45],
            to: [0.75, 0.82, 0.35],
            treatType: snack,
          },
        ]);

        triggerCareHappy(2600);
        setCareTailBoost((n) => n + 1);
        if (careBuddyId === 'cat') {
          spawnBurst([0.75, 1.15, 0.35], 'hearts');
        }

        if (snack === 'fish') {
          soundEngine.playVoiceClip(
            'care_eat_fish',
            'Nyam nyam! Ikan segar kesukaan Kucing!',
            'Yum yum! Fresh fish snack!',
            language
          );
        } else if (snack === 'milk') {
          soundEngine.playVoiceClip(
            'care_eat_milk',
            'Slurp! Susu hangat manis bikin sehat!',
            'Slurp! Warm yummy milk!',
            language
          );
        } else {
          soundEngine.playVoiceClip(
            'care_eat_apple',
            'Nyam nyam! Apel merah renyah dan sehat!',
            'Yum yum! Crunchy sweet red apple!',
            language
          );
        }

        if (careNeed === 'eat') {
          awardCareHeart('eat');
        }
      } else if (action === 'bath') {
        careDirtyRef.current = Math.max(careDirtyRef.current, 3);
        setCareDirtyLevel(careDirtyRef.current);
        careTimerRef.current = window.setTimeout(() => {
          clearBathCleanTimer();
          setCareAction('idle');
        }, 11000);
        careBathCleanTimerRef.current = window.setInterval(() => washOneMudSpot(), 1000);
        soundEngine.playBubbleWash();
        spawnBurst([0.75, 1.05, 0.3], 'confetti', '#8FE3FF');
        soundEngine.playVoiceClip(
          'care_bath',
          'Splash splash! Mandi busa wangi biar segar!',
          'Splash splash! Bubble bath time so clean!',
          language
        );
      } else if (action === 'brush') {
        setCareBrushProgress(0);
        careTimerRef.current = window.setTimeout(() => setCareAction('idle'), 10000);
        soundEngine.playToothbrushScrub();
        spawnBurst([0.75, 1.0, 0.55], 'stars', '#4EE2C0');
        soundEngine.playVoiceClip(
          'care_brush',
          'Sikat sikat giginya biar bersih berkilau!',
          'Brush brush teeth until shiny bright!',
          language
        );
      } else if (action === 'play') {
        careYarnTapsRef.current = 0;
        setCareYarnBounceSeq((n) => n + 1);
        setCareTailBoost((n) => n + 1);
        triggerCareHappy(2200);
        careTimerRef.current = window.setTimeout(() => setCareAction('idle'), 10000);
        soundEngine.playYarnBounce();
        spawnBurst([0.38, 0.45, 0.88], 'confetti', '#FF6B9E');
        soundEngine.playVoiceClip(
          'care_play',
          'Asyik! Ayo main bola benang bareng!',
          'Yay! Let us play with the yarn ball!',
          language
        );
      } else if (action === 'sleep') {
        setCareSleepLampOn(false);
        soundEngine.playLullaby();
        spawnBurst([0.75, 1.25, 0.3], 'stars', '#DCD0FF');
        soundEngine.playVoiceClip(
          'care_sleep',
          'Sttt... waktunya bobok nyenyak! Mimpi indah!',
          'Shhh... sleepy time! Sweet dreams!',
          language
        );
        if (careNeed === 'sleep') {
          awardCareHeart('sleep');
        }
      }
    },
    [
      awardCareHeart,
      careBuddyId,
      careNeed,
      clearBathCleanTimer,
      clearCareIdleTrick,
      clearCareWetShake,
      isNightMode,
      language,
      spawnBurst,
      triggerCareHappy,
      washOneMudSpot,
    ]
  );

  const handleCycleCareAccessory = useCallback(() => {
    if (isNightMode) return;
    clearCareIdleTrick();
    const idx = CARE_ACCESSORY_ORDER.indexOf(careAccessory);
    const next = CARE_ACCESSORY_ORDER[(idx + 1) % CARE_ACCESSORY_ORDER.length];
    setCareAccessory(next);
    try {
      window.localStorage.setItem(CARE_ACCESSORY_KEY, next);
    } catch {
      // ignore
    }
    soundEngine.playSparkleShine();
    spawnBurst([0.75, 1.38, 0.35], 'stars', '#FFD93D');
    triggerCareHappy(1800);
    setCareEarTwitch((n) => n + 1);

    const clipMap: Record<CareAccessoryId, [string, string, string]> = {
      none: ['care_dress_none', 'Aksesorinya dilepas dulu ya!', 'Taking off the accessory!'],
      bow: ['care_dress_bow', 'Wah! Pita pink manis sekali!', 'Whoa! Sweet pink bow!'],
      crown: ['care_dress_crown', 'Keren! Pakai mahkota emas!', 'Cool! Wearing a golden crown!'],
      party_hat: ['care_dress_hat', 'Hore! Topi pesta warna-warni!', 'Yay! Colorful party hat!'],
      star_glasses: ['care_dress_glasses', 'Lucunya! Kacamata bintang!', 'So cute! Starry glasses!'],
    };
    const [key, idTxt, enTxt] = clipMap[next];
    soundEngine.playVoiceClip(key, idTxt, enTxt, language);
  }, [careAccessory, clearCareIdleTrick, isNightMode, language, spawnBurst, triggerCareHappy]);

  const handleSelectCareBuddy = useCallback(
    (buddyId: CareBuddyId) => {
      if (isNightMode) return;
      if (careTimerRef.current) window.clearTimeout(careTimerRef.current);
      clearBathCleanTimer();
      clearCareIdleTrick();
      clearCareWetShake();
      setCareAction('idle');
      setCareBuddyId(buddyId);
      soundEngine.playCritterSound(buddyId);
      spawnBurst([0.75, 1.0, 0.3], 'hearts');
      triggerCareHappy(1500);
      const buddy = CARE_BUDDIES.find((b) => b.id === buddyId);
      window.setTimeout(() => {
        soundEngine.playVoiceClip(
          `care_buddy_${buddyId}`,
          `Ayo kita rawat ${buddy?.nameId ?? ''}!`,
          `Let us care for ${buddy?.nameEn ?? ''}!`,
          language
        );
      }, 320);
    },
    [clearBathCleanTimer, clearCareIdleTrick, clearCareWetShake, isNightMode, language, spawnBurst, triggerCareHappy]
  );

  const handleTapCareBuddyZone = useCallback(
    (zone: CareTouchZone, pos: [number, number, number]) => {
      if (isNightMode) return;
      clearCareIdleTrick();

      if (careAction === 'sleep') {
        setCareAction('idle');
        soundEngine.playSoftWake();
        soundEngine.playCritterSound(careBuddyId);
        spawnBurst(pos, 'hearts');
        triggerCareHappy(1600);
        triggerFioreMood('happy', 1000);
        soundEngine.playVoiceClip(
          'care_wake',
          'Selamat pagi! Sudah bangun segar lagi!',
          'Good morning! Awake and bright!',
          language
        );
        return;
      }

      triggerCareHappy(1600);
      triggerFioreMood('happy', 900);

      if (zone === 'bell') {
        soundEngine.playBellRing();
        setCareEarTwitch((n) => n + 1);
        spawnBurst(pos, 'stars', '#FFD93D');
        soundEngine.playVoiceClip(
          'care_bell',
          'Kring kring! Lonceng manisnya berbunyi!',
          'Jingle jingle! Sweet little bell!',
          language
        );
      } else if (zone === 'belly') {
        soundEngine.playGiggleTickle();
        soundEngine.playCritterSound(careBuddyId);
        setCareTailBoost((n) => n + 1);
        spawnBurst(pos, 'confetti', '#FF85B3');
        soundEngine.playVoiceClip(
          'care_tickle',
          'Hihi geli! Perutnya dikelitik Fiore!',
          'Hehe ticklish belly!',
          language
        );
      } else if (zone === 'tail') {
        soundEngine.playUiPop();
        soundEngine.playCritterSound(careBuddyId);
        setCareTailBoost((n) => n + 1);
        spawnBurst(pos, 'hearts');
        soundEngine.playVoiceClip(
          'care_tail',
          'Wush wush! Ekornya bergoyang senang!',
          'Swish swish! Happy wagging tail!',
          language
        );
      } else {
        soundEngine.playPetPurr();
        soundEngine.playCritterSound(careBuddyId);
        setCareEarTwitch((n) => n + 1);
        spawnBurst(pos, 'hearts');
        soundEngine.playVoiceClip(
          'care_pet_head',
          'Mrrr... senang sekali dielus Fiore!',
          'Purr... so happy to be petted!',
          language
        );
      }
    },
    [careAction, careBuddyId, clearCareIdleTrick, isNightMode, language, spawnBurst, triggerCareHappy, triggerFioreMood]
  );

  const handleStrokeCareBuddy = useCallback(
    (pos: [number, number, number]) => {
      if (isNightMode) return;
      clearCareIdleTrick();
      soundEngine.playPetPurr();
      triggerCareHappy(1800);
      setCareTailBoost((n) => n + 1);
      spawnBurst(pos, 'hearts');
      triggerFioreMood('happy', 1000);

      if (careAction === 'bath') {
        washOneMudSpot(pos);
      }

      careStrokeCountRef.current += 1;
      if (careStrokeCountRef.current >= 4) {
        careStrokeCountRef.current = 0;
        awardCareHeart();
      }
    },
    [awardCareHeart, careAction, clearCareIdleTrick, isNightMode, spawnBurst, triggerCareHappy, triggerFioreMood, washOneMudSpot]
  );

  const handlePopCareBathBubble = useCallback(
    (pos: [number, number, number]) => {
      if (isNightMode) return;
      if (careTimerRef.current) window.clearTimeout(careTimerRef.current);
      careTimerRef.current = window.setTimeout(() => {
        clearBathCleanTimer();
        setCareAction('idle');
      }, 9000);

      soundEngine.playBubblePop();
      spawnBurst(pos, 'confetti', '#8FE3FF');
      triggerCareHappy(1500);
      washOneMudSpot(pos);
    },
    [clearBathCleanTimer, isNightMode, spawnBurst, triggerCareHappy, washOneMudSpot]
  );

  const handleTapCareRubberDuck = useCallback(
    (pos: [number, number, number]) => {
      if (isNightMode) return;
      if (careTimerRef.current) window.clearTimeout(careTimerRef.current);
      careTimerRef.current = window.setTimeout(() => setCareAction('idle'), 9000);

      soundEngine.playRubberDuckSqueak();
      spawnBurst(pos, 'stars', '#FFE066');
      soundEngine.playVoiceClip(
        'care_duck',
        'Kwek kwek! Bebek karetnya ikut mandi!',
        'Squeak squeak! Rubber ducky bath!',
        language
      );
    },
    [isNightMode, language, spawnBurst]
  );

  const handleScrubCareToothbrush = useCallback(
    (pos: [number, number, number]) => {
      if (isNightMode) return;
      if (careTimerRef.current) window.clearTimeout(careTimerRef.current);
      careTimerRef.current = window.setTimeout(() => setCareAction('idle'), 9000);

      soundEngine.playToothbrushScrub();
      spawnBurst(pos, 'stars', '#4EE2C0');
      triggerCareHappy(1500);

      setCareBrushProgress((prev) => {
        const next = Math.min(3, prev + 1);
        if (prev < 3 && next === 3) {
          soundEngine.playSparkleShine();
          spawnBurst([0.75, 1.25, 0.45], 'stars', '#FFE66D');
          soundEngine.playVoiceClip(
            'care_brush_done',
            'Cling! Giginya sudah putih bersih berkilau!',
            'Sparkle! Teeth are shiny clean!',
            language
          );
          awardCareHeart('brush');
          if (careTimerRef.current) window.clearTimeout(careTimerRef.current);
          careTimerRef.current = window.setTimeout(() => setCareAction('idle'), 2000);
        }
        return next;
      });
    },
    [awardCareHeart, isNightMode, language, spawnBurst, triggerCareHappy]
  );

  const handleTapCareYarnBall = useCallback(
    (pos: [number, number, number]) => {
      if (isNightMode) return;
      if (careTimerRef.current) window.clearTimeout(careTimerRef.current);
      careTimerRef.current = window.setTimeout(() => setCareAction('idle'), 9000);

      setCareYarnBounceSeq((n) => n + 1);
      setCareTailBoost((n) => n + 1);
      triggerCareHappy(1800);
      soundEngine.playYarnBounce();
      soundEngine.playCritterSound(careBuddyId);
      spawnBurst(pos, 'confetti', '#FF6B9E');

      careYarnTapsRef.current += 1;
      if (careYarnTapsRef.current === 2 || (careYarnTapsRef.current === 1 && careNeed === 'play')) {
        awardCareHeart('play');
      }
    },
    [awardCareHeart, careBuddyId, careNeed, isNightMode, spawnBurst, triggerCareHappy]
  );

  const handleToggleCareSleepLamp = useCallback(
    (pos: [number, number, number]) => {
      if (isNightMode) return;
      setCareSleepLampOn((prev) => {
        const next = !prev;
        if (next) soundEngine.playSoftWake();
        else soundEngine.playUiPop();
        spawnBurst(pos, 'stars', next ? '#FFE66D' : '#DCD0FF');
        return next;
      });
    },
    [isNightMode, spawnBurst]
  );

  const handleTapCareThoughtBubble = useCallback(
    (need: CareNeedId) => {
      if (isNightMode) return;
      spawnBurst([1.3, 1.85, 0.35], 'stars', '#FFE66D');
      if (careThoughtTappedRef.current === need) {
        careThoughtTappedRef.current = null;
        handleCareAction(need);
        return;
      }
      careThoughtTappedRef.current = need;
      const hintMap: Record<CareNeedId, [string, string, string]> = {
        eat: ['care_need_eat', 'Perutnya lapar! Yuk kasih makan!', 'Tummy is hungry! Snack time!'],
        bath: ['care_need_bath', 'Ayo mandi busa biar segar!', 'Time for a bubbly bath!'],
        brush: ['care_need_brush', 'Yuk sikat gigi biar bersih!', 'Let us brush teeth clean!'],
        play: ['care_need_play', 'Ayo main bola benang bareng!', 'Let us play with yarn!'],
        sleep: ['care_need_sleep', 'Hoaam... waktunya bobok siang!', 'Yawn... sleepy nap time!'],
      };
      const [key, idTxt, enTxt] = hintMap[need];
      soundEngine.playUiPop();
      soundEngine.playVoiceClip(key, idTxt, enTxt, language);
    },
    [handleCareAction, isNightMode, language, spawnBurst]
  );

  // Garden handlers
  const handleTapGardenItem = useCallback(
    (item: GardenItemDef) => {
      if (isNightMode) return;
      soundEngine.playGardenPluck();
      setGardenPickedIds((prev) => ({ ...prev, [item.id]: true }));
      setGardenBasket((prev) => [...prev.slice(-23), item.id]);
      spawnBurst(item.position, 'confetti', item.color);
      setLastGardenLabel(language === 'en' ? item.nameEn : item.nameId);

      window.setTimeout(() => {
        setGardenPickedIds((prev) => ({ ...prev, [item.id]: false }));
      }, 1700);

      if (gardenChallenge && targetGardenId) {
        if (item.id === targetGardenId) {
          soundEngine.playCelebration();
          setGardenStars((s) => s + 1);
          setGardenSuccessText(
            language === 'en' ? `Yay! ${item.nameEn}!` : `Pintar! Dapat ${item.nameId}!`
          );
          triggerFioreMood('celebrate', 1300);
          soundEngine.playCustomPraiseOrFallback(
            `Yey, pintar sekali Fiore! Dapat ${item.nameId}!`,
            `Yay, great job Fiore! You picked ${item.nameEn}!`,
            language,
            `praise_garden_${item.id}`
          );
          const nextId = pickRandomGardenItem(item.id);
          if (roundTimerRef.current) window.clearTimeout(roundTimerRef.current);
          roundTimerRef.current = window.setTimeout(() => {
            setTargetGardenId(nextId);
            setGardenSuccessText(null);
            const nextObj = GARDEN_ITEMS.find((g) => g.id === nextId);
            if (nextObj) {
              soundEngine.playVoiceClip(
                `find_garden_${nextId}`,
                `Fiore, coba petik ${nextObj.nameId}!`,
                `Fiore, pick the ${nextObj.nameEn}!`,
                language
              );
            }
          }, 1650);
        } else {
          soundEngine.playSoftTryAgain();
          const targetObj = GARDEN_ITEMS.find((g) => g.id === targetGardenId);
          soundEngine.playVoiceClip(
            targetObj
              ? [`wrong_garden_${item.id}`, `find_garden_${targetObj.id}`]
              : `wrong_garden_${item.id}`,
            `Hehe, itu ${item.nameId}! Coba petik ${targetObj?.nameId ?? ''}!`,
            `Hehe, that is ${item.nameEn}! Pick the ${targetObj?.nameEn ?? ''}!`,
            language
          );
        }
      } else {
        triggerFioreMood('happy', 900);
        soundEngine.playVoiceClip(
          `garden_${item.id}`,
          `Ini ${item.nameId}! ${item.descId}`,
          `This is ${item.nameEn}! ${item.descEn}`,
          language
        );
      }
    },
    [gardenChallenge, isNightMode, language, spawnBurst, targetGardenId, triggerFioreMood]
  );

  const handleToggleGardenChallenge = useCallback(() => {
    soundEngine.playUiPop();
    setGardenSuccessText(null);
    setGardenChallenge((prev) => {
      const next = !prev;
      if (next) {
        const picked = pickRandomGardenItem();
        setTargetGardenId(picked);
        const obj = GARDEN_ITEMS.find((g) => g.id === picked);
        if (obj) {
          soundEngine.playVoiceClip(
            `find_garden_${picked}`,
            `Fiore, coba petik ${obj.nameId}!`,
            `Fiore, pick the ${obj.nameEn}!`,
            language
          );
        }
      } else {
        setTargetGardenId(null);
        soundEngine.playVoiceClip(
          'garden_free',
          'Bebas petik buah atau sayur sesukamu ya!',
          'Pick any fruit or veggie you like!',
          language
        );
      }
      return next;
    });
  }, [language]);

  const handleHarvestAllGarden = useCallback(() => {
    if (isNightMode) return;
    soundEngine.playCelebration();
    const allIds: Record<string, boolean> = {};
    GARDEN_ITEMS.forEach((g) => {
      allIds[g.id] = true;
    });
    setGardenPickedIds(allIds);
    setGardenBasket((prev) => [...prev, ...GARDEN_ITEMS.map((g) => g.id)].slice(-24));
    triggerFioreMood('celebrate', 1300);
    spawnBurst([-1.02, 0.75, 0.72], 'confetti');
    soundEngine.playVoiceClip(
      'garden_harvest_all',
      'Asyik! Semua buah dan sayur masuk keranjang!',
      'Yay! All fruits and veggies are in the basket!',
      language
    );
    window.setTimeout(() => {
      setGardenPickedIds({});
    }, 1850);
  }, [isNightMode, language, spawnBurst, triggerFioreMood]);

  const handleClearGardenBasket = useCallback(() => {
    soundEngine.playUiPop();
    setGardenBasket([]);
  }, []);

  // Paint handlers
  const handleSelectPaintTool = useCallback(
    (tool: PaintTool) => {
      soundEngine.playUiPop();
      setPaintTool(tool);
      if (tool === 'rainbow') {
        soundEngine.playVoiceClip(
          'paint_rainbow',
          'Wah! Kuas warna pelangi ajaib!',
          'Whoa! Magic rainbow brush!',
          language
        );
      } else if (tool === 'stamp') {
        soundEngine.playVoiceClip(
          'paint_stamp',
          'Ayo tempel stempel lucu di kertas!',
          'Tap the paper to place cute stamps!',
          language
        );
      }
    },
    [language]
  );

  const handleStampPlaced = useCallback((id: StampId) => {
    if (id === 'cat') soundEngine.playCritterSound('cat');
    else if (id === 'dino') soundEngine.playCritterSound('trex');
    else soundEngine.playPaintStamp();
  }, []);

  const handleClearPaint = useCallback(() => {
    soundEngine.playUiPop();
    setPaintClearNonce((n) => n + 1);
    soundEngine.playVoiceClip(
      'paint_clear',
      'Kertas sudah bersih kembali! Ayo lukis lagi!',
      'All clean! Let us paint a new picture!',
      language
    );
  }, [language]);

  const handleSavePaint = useCallback(() => {
    soundEngine.playCelebration();
    setPaintSaveNonce((n) => n + 1);
    soundEngine.playVoiceClip(
      'paint_save',
      'Yey! Lukisan Fiore sudah tersimpan!',
      'Yay! Fiore painting is saved!',
      language
    );
  }, [language]);

  const handleSelectMode = useCallback(
    (nextMode: AppMode, forceEnter = false) => {
      if (nextMode === mode && !forceEnter) return;
      soundEngine.playUiPop();
      stopSongPlayback();
      clearBathCleanTimer();
      clearCareIdleTrick();
      clearCareWetShake();
      clearStoryAutoTimer();
      storyModeActiveRef.current = nextMode === 'story';
      setShowHomeMap(false);
      setMode(nextMode);
      setCritterAction('idle');

      if (nextMode === 'animals') {
        speakCritter(ANIMALS[animalIndex % ANIMALS.length]);
      } else if (nextMode === 'dinos') {
        speakCritter(DINOS[dinoIndex % DINOS.length]);
      } else if (nextMode === 'vehicles') {
        speakVehicle(VEHICLES[vehicleIndex % VEHICLES.length]);
      } else if (nextMode === 'colors') {
        setPoppedBalloons({});
        setColorChallenge(false);
        setTargetColorId(null);
        setLastPoppedLabel(null);
        soundEngine.playVoiceClip(
          'colors_intro',
          'Pecahkan balon warna-warni!',
          'Pop the colorful balloons!',
          language
        );
      } else if (nextMode === 'music') {
        soundEngine.playVoiceClip('music_intro', 'Ayo main musik!', 'Let us play music!', language);
      } else if (nextMode === 'find') {
        const nextRound = pickFindRound(findFilter);
        setFindRound(nextRound);
        setHighlightedCritterId(null);
        setFindSuccessText(null);
        speakFindPrompt(nextRound.target);
      } else if (nextMode === 'count') {
        const nextRound = pickCountRound(countMax);
        setCountRound(nextRound);
        setCountedIndices([]);
        setCountSolved(false);
        setCountSuccessText(null);
        speakCountQuestion(nextRound);
      } else if (nextMode === 'shadow') {
        const nextRound = pickFindRound(shadowFilter);
        setShadowRound(nextRound);
        setShadowMatched(false);
        setShadowSuccessText(null);
        soundEngine.playVoiceClip(
          'shadow_intro',
          'Yuk cocokkan bayangan hewan dan dino ya, Fiore!',
          'Let us match the animal and dino shadows, Fiore!',
          language
        );
      } else if (nextMode === 'compare') {
        const nextRound = pickCompareRound(compareFilter);
        setCompareRound(nextRound);
        setCompareMatched(false);
        setCompareSuccessText(null);
        speakComparePrompt(nextRound.attribute);
      } else if (nextMode === 'abc') {
        setAbcPickerOpen(false);
        speakAbcItem(ABC_ITEMS[abcIndex % ABC_ITEMS.length]);
      } else if (nextMode === 'story') {
        speakStoryPage(activeStoryPage, storyPageIndex, activeStoryBook.pages);
      } else if (nextMode === 'care') {
        if (careTimerRef.current) window.clearTimeout(careTimerRef.current);
        setCareAction('idle');
        setCareNeed((prev) => prev ?? 'eat');
        soundEngine.playVoiceClip(
          'care_intro',
          'Ayo kita rawat teman lucu bersama Fiore!',
          'Let us take care of our cute friend with Fiore!',
          language
        );
      } else if (nextMode === 'garden') {
        setGardenPickedIds({});
        setGardenChallenge(false);
        setTargetGardenId(null);
        setLastGardenLabel(null);
        setGardenSuccessText(null);
        soundEngine.playVoiceClip(
          'garden_intro',
          'Ayo petik buah dan sayur segar di kebun Fiore!',
          'Let us pick fresh fruits and veggies in Fiore garden!',
          language
        );
      } else if (nextMode === 'paint') {
        soundEngine.playVoiceClip(
          'paint_intro',
          'Ayo melukis dengan jari dan stempel lucu, Fiore!',
          'Let us finger paint and add cute stamps, Fiore!',
          language
        );
      }
    },
    [
      abcIndex,
      activeStoryBook,
      activeStoryPage,
      animalIndex,
      clearBathCleanTimer,
      clearCareIdleTrick,
      clearCareWetShake,
      clearStoryAutoTimer,
      compareFilter,
      countMax,
      dinoIndex,
      findFilter,
      language,
      mode,
      shadowFilter,
      speakAbcItem,
      speakComparePrompt,
      speakCountQuestion,
      speakCritter,
      speakFindPrompt,
      speakStoryPage,
      speakVehicle,
      stopSongPlayback,
      storyPageIndex,
      vehicleIndex,
    ]
  );

  const handleOpenHomeMap = useCallback(() => {
    soundEngine.playUiPop();
    stopSongPlayback();
    clearStoryAutoTimer();
    storyModeActiveRef.current = false;
    setShowHomeMap(true);
    soundEngine.playVoiceClip(
      'home_welcome',
      'Pilih pulau bermain yang Fiore suka ya!',
      'Pick a play island you like, Fiore!',
      language
    );
  }, [clearStoryAutoTimer, language, stopSongPlayback]);

  const handleReplayVoice = useCallback(() => {
    if (mode === 'animals' || mode === 'dinos') handleTapActiveCritter();
    else if (mode === 'vehicles') handleHonkVehicle();
    else if (mode === 'colors') {
      if (colorChallenge && targetColorItem) {
        soundEngine.playVoiceClip(
          `find_color_${targetColorItem.colorId}`,
          `Cari warna ${targetColorItem.colorNameId}!`,
          `Find ${targetColorItem.colorNameEn}!`,
          language
        );
      } else {
        soundEngine.playVoiceClip(
          'colors_intro',
          'Pecahkan balon warna!',
          'Pop colorful balloons!',
          language
        );
      }
    } else if (mode === 'find') speakFindPrompt(findRound.target);
    else if (mode === 'count') {
      speakCountQuestion(countRound);
    } else if (mode === 'shadow') {
      soundEngine.playVoiceClip(
        'shadow_intro',
        'Yuk cocokkan bayangan hewan dan dino ya, Fiore!',
        'Let us match the animal and dino shadows, Fiore!',
        language
      );
    } else if (mode === 'compare') {
      speakComparePrompt(compareRound.attribute);
    } else if (mode === 'abc') {
      speakAbcItem(activeAbcItem);
    } else if (mode === 'story') {
      speakStoryPage(activeStoryPage, storyPageIndex, activeStoryBook.pages);
    } else if (mode === 'care') {
      const buddy = CARE_BUDDIES.find((b) => b.id === careBuddyId);
      soundEngine.playVoiceClip(
        `care_buddy_${careBuddyId}`,
        `Ayo kita rawat ${buddy?.nameId ?? ''}!`,
        `Let us care for ${buddy?.nameEn ?? ''}!`,
        language
      );
    } else if (mode === 'garden') {
      if (gardenChallenge && targetGardenId) {
        const obj = GARDEN_ITEMS.find((g) => g.id === targetGardenId);
        soundEngine.playVoiceClip(
          `find_garden_${targetGardenId}`,
          `Fiore, coba petik ${obj?.nameId ?? ''}!`,
          `Fiore, pick the ${obj?.nameEn ?? ''}!`,
          language
        );
      } else {
        soundEngine.playVoiceClip(
          'garden_intro',
          'Ayo petik buah dan sayur segar di kebun Fiore!',
          'Let us pick fresh fruits and veggies in Fiore garden!',
          language
        );
      }
    } else if (mode === 'paint') {
      soundEngine.playVoiceClip(
        'paint_intro',
        'Ayo melukis dengan jari dan stempel lucu, Fiore!',
        'Let us finger paint and add cute stamps, Fiore!',
        language
      );
    }
  }, [
    activeAbcItem,
    activeStoryBook,
    activeStoryPage,
    careBuddyId,
    colorChallenge,
    countRound,
    findRound.target,
    gardenChallenge,
    handleHonkVehicle,
    handleTapActiveCritter,
    language,
    mode,
    speakAbcItem,
    speakCountQuestion,
    speakFindPrompt,
    speakStoryPage,
    storyPageIndex,
    targetColorItem,
    targetGardenId,
  ]);

  const handleToggleSound = useCallback(() => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    soundEngine.setEnabled(next);
  }, [soundEnabled]);

  const handleToggleBgm = useCallback(() => {
    const next = !bgmEnabled;
    setBgmEnabled(next);
    soundEngine.setBgmEnabled(next);
  }, [bgmEnabled]);

  const handleChangeSleepMinutes = useCallback((mins: number) => {
    setSleepMinutes(mins);
    setIsNightMode(false);
    setSleepRemainingSec(mins > 0 ? mins * 60 : null);
  }, []);

  const handleToggleNightMode = useCallback(() => {
    setIsNightMode((prev) => {
      const next = !prev;
      if (next) {
        stopSongPlayback();
        soundEngine.playLullaby();
        soundEngine.playVoiceClip(
          'night',
          'Waktunya istirahat, Fiore! Dadah semuanya!',
          'Time to rest, Fiore! Goodnight!',
          language
        );
      } else {
        setSleepRemainingSec(sleepMinutes > 0 ? sleepMinutes * 60 : null);
        soundEngine.playUiPop();
        soundEngine.playVoiceClip(
          'morning',
          'Selamat pagi, Fiore!',
          'Good morning, Fiore!',
          language
        );
      }
      return next;
    });
  }, [language, sleepMinutes, stopSongPlayback]);

  // MSI Claw built-in gamepad & keyboard support
  useGamepadAndKeys({
    enabled: started && !showHomeMap && !isNightMode,
    mode,
    onPrev: handlePrevItem,
    onNext: handleNextItem,
    onInteract: () => {
      if (mode === 'animals' || mode === 'dinos') handleTapActiveCritter();
      else if (mode === 'vehicles') handleHonkVehicle();
      else if (mode === 'count') speakCountQuestion(countRound);
      else if (mode === 'find') speakFindPrompt(findRound.target);
      else if (mode === 'music') handleTapXylophoneKey(0, [-1.2, 0.55, 0.72], XYLOPHONE_KEYS[0].color);
      else if (mode === 'abc') handleTapAbcLetter();
      else if (mode === 'story') handleTapStoryScene();
      else if (mode === 'shadow') handleReplayVoice();
      else if (mode === 'compare') speakComparePrompt(compareRound.attribute);
      else if (mode === 'care') handleCareAction('bath');
      else if (mode === 'garden') handleHarvestAllGarden();
      else if (mode === 'paint') handleSelectPaintTool('rainbow');
    },
    onFeed: () => {
      if (mode === 'animals' || mode === 'dinos') handleFeedCritter();
      else if (mode === 'vehicles') handleWashVehicle();
      else if (mode === 'care') handleCareAction('eat');
    },
    onWaveFiore: handleTapFiore,
    onPrevMode: () => {
      const idx = MODES.indexOf(mode);
      handleSelectMode(MODES[(idx - 1 + MODES.length) % MODES.length]);
    },
    onNextMode: () => {
      const idx = MODES.indexOf(mode);
      handleSelectMode(MODES[(idx + 1) % MODES.length]);
    },
    onSelectFindSlot: (slot) => {
      if (mode === 'count') {
        const choice = countRound.choices[slot];
        if (choice !== undefined) handleSelectCountAnswer(choice);
        return;
      }
      if (mode === 'shadow') {
        const choice = shadowRound.choices[slot];
        if (choice) handleTapShadowChoice(choice, slot);
        return;
      }
      if (mode === 'compare') {
        handleTapCompareChoice(slot === 0 ? 'left' : 'right');
        return;
      }
      const choice = findRound.choices[slot];
      if (choice) handleTapFindChoice(choice, slot);
    },
  });

  const totalStars = findStars + countStars + shadowStars + compareStars + gardenStars + careStars;

  return (
    <main className={`app-shell ${isNightMode ? 'night-theme' : ''}`}>
      <WorldScene
        mode={mode}
        activeCritter={activeCritter}
        activeVehicle={activeVehicle}
        vehicleBoosting={vehicleBoosting}
        trafficLight={trafficLight}
        vehicleWashing={vehicleWashing}
        passengerId={passengerId}
        critterAction={critterAction}
        fioreMood={fioreMood}
        careBuddyId={careBuddyId}
        careAction={careAction}
        careNeed={careNeed}
        careAccessory={careAccessory}
        careDirtyLevel={careDirtyLevel}
        careBrushProgress={careBrushProgress}
        careYarnBounceSeq={careYarnBounceSeq}
        careSleepLampOn={careSleepLampOn}
        careHappyReaction={careHappyReaction}
        careTailBoost={careTailBoost}
        careEarTwitch={careEarTwitch}
        careCelebrating={careCelebrating}
        careIdleTrick={careIdleTrick}
        careWetShaking={careWetShaking}
        findChoices={findRound.choices}
        highlightedCritterId={highlightedCritterId}
        shadowChoices={shadowRound.choices}
        shadowTarget={shadowRound.target}
        shadowMatched={shadowMatched}
        abcItem={activeAbcItem}
        abcLetterBounce={abcLetterBounce}
        storyPage={activeStoryPage}
        gardenPickedIds={gardenPickedIds}
        gardenBasket={gardenBasket}
        countRound={countRound}
        countedIndices={countedIndices}
        countSolved={countSolved}
        poppedBalloons={poppedBalloons}
        activeSongKey={activeSongKey}
        musicDancing={musicDancing}
        isNightMode={isNightMode}
        weather={weather}
        eggCracked={eggCracked}
        compareRound={compareRound}
        compareMatched={compareMatched}
        bursts={bursts}
        treats={treats}
        onTapFiore={handleTapFiore}
        onTapActiveCritter={handleTapActiveCritter}
        onTapVehicle={handleHonkVehicle}
        onChangeTrafficLight={handleChangeTrafficLight}
        onTapCareBuddyZone={handleTapCareBuddyZone}
        onStrokeCareBuddy={handleStrokeCareBuddy}
        onPopCareBathBubble={handlePopCareBathBubble}
        onTapCareRubberDuck={handleTapCareRubberDuck}
        onScrubCareToothbrush={handleScrubCareToothbrush}
        onTapCareYarnBall={handleTapCareYarnBall}
        onToggleCareSleepLamp={handleToggleCareSleepLamp}
        onTapCareThoughtBubble={handleTapCareThoughtBubble}
        onTapShadowChoice={handleTapShadowChoice}
        onTapCompareChoice={handleTapCompareChoice}
        onTapAbcLetter={handleTapAbcLetter}
        onTapAbcAnimal={handleTapAbcAnimal}
        onTapStoryScene={handleTapStoryScene}
        onTapGardenItem={handleTapGardenItem}
        onTapProp={handleTapProp}
        onTapBalloon={handleTapBalloon}
        onTapXylophoneKey={handleTapXylophoneKey}
        onTapDrum={handleTapDrum}
        onTapFindChoice={handleTapFindChoice}
        onTapEgg={handleTapEgg}
        onTapCountObject={handleTapCountObject}
        onTreatArrived={handleTreatArrived}
        onSwipePrev={handlePrevItem}
        onSwipeNext={handleNextItem}
      />

      <PaintCanvas
        active={started && !showHomeMap && !isNightMode && mode === 'paint'}
        tool={paintTool}
        color={paintColor}
        stampId={paintStamp}
        clearNonce={paintClearNonce}
        saveNonce={paintSaveNonce}
        onStampPlaced={handleStampPlaced}
        onBrushStrokeStart={() => soundEngine.unlock()}
      />

      <HUD
        started={started}
        showHomeMap={showHomeMap}
        mode={mode}
        weather={weather}
        totalStars={totalStars}
        language={language}
        soundEnabled={soundEnabled}
        bgmEnabled={bgmEnabled}
        sleepMinutes={sleepMinutes}
        sleepRemainingSec={sleepRemainingSec}
        isNightMode={isNightMode}
        activeCritter={activeCritter}
        activeVehicle={activeVehicle}
        trafficLight={trafficLight}
        passengerId={passengerId}
        shadowFilter={shadowFilter}
        shadowStars={shadowStars}
        shadowSuccessText={shadowSuccessText}
        compareAttribute={compareRound.attribute}
        compareFilter={compareFilter}
        compareStars={compareStars}
        compareSuccessText={compareSuccessText}
        abcItem={activeAbcItem}
        abcIndex={abcIndex}
        abcPickerOpen={abcPickerOpen}
        storyId={storyId}
        storyPage={activeStoryPage}
        storyPageIndex={storyPageIndex}
        storyTotalPages={activeStoryBook.pages.length}
        storyAutoPlay={storyAutoPlay}
        careBuddyId={careBuddyId}
        careAction={careAction}
        careHearts={careHearts}
        careNeed={careNeed}
        careAccessory={careAccessory}
        gardenBasketCount={gardenBasket.length}
        gardenChallenge={gardenChallenge}
        targetGardenId={targetGardenId}
        gardenStars={gardenStars}
        lastGardenLabel={lastGardenLabel}
        gardenSuccessText={gardenSuccessText}
        paintTool={paintTool}
        paintColor={paintColor}
        paintStamp={paintStamp}
        colorChallenge={colorChallenge}
        targetColorItem={targetColorItem}
        lastPoppedLabel={lastPoppedLabel}
        playingSong={playingSong}
        findTarget={findRound.target}
        findFilter={findFilter}
        findStars={findStars}
        findSuccessText={findSuccessText}
        countRound={countRound}
        countMax={countMax}
        countStars={countStars}
        countSuccessText={countSuccessText}
        onStartApp={handleStartApp}
        onOpenHomeMap={handleOpenHomeMap}
        onSelectModeFromMap={(m) => handleSelectMode(m, true)}
        onSelectMode={handleSelectMode}
        onCycleWeather={handleCycleWeather}
        onPrevItem={handlePrevItem}
        onNextItem={handleNextItem}
        onReplayVoice={handleReplayVoice}
        onFeedCritter={handleFeedCritter}
        onPetCritter={handlePetCritter}
        onHonkVehicle={handleHonkVehicle}
        onChangeTrafficLight={handleChangeTrafficLight}
        onWashVehicle={handleWashVehicle}
        onCyclePassenger={handleCyclePassenger}
        onChangeShadowFilter={handleChangeShadowFilter}
        onNextShadowRound={handleNextShadowRound}
        onChangeCompareFilter={handleChangeCompareFilter}
        onNextCompareRound={handleNextCompareRound}
        onToggleAbcPicker={() => setAbcPickerOpen((p) => !p)}
        onSelectAbcIndex={handleSelectAbcIndex}
        onRandomAbc={handleRandomAbc}
        onSelectStory={handleSelectStory}
        onToggleStoryAutoPlay={handleToggleStoryAutoPlay}
        onCareAction={handleCareAction}
        onSelectCareBuddy={handleSelectCareBuddy}
        onCycleCareAccessory={handleCycleCareAccessory}
        onToggleGardenChallenge={handleToggleGardenChallenge}
        onHarvestAllGarden={handleHarvestAllGarden}
        onClearGardenBasket={handleClearGardenBasket}
        onSelectPaintTool={handleSelectPaintTool}
        onSelectPaintColor={(c) => {
          soundEngine.playUiPop();
          setPaintColor(c);
          if (paintTool === 'stamp') setPaintTool('brush');
        }}
        onSelectPaintStamp={(s) => {
          soundEngine.playUiPop();
          setPaintStamp(s);
          setPaintTool('stamp');
        }}
        onClearPaint={handleClearPaint}
        onSavePaint={handleSavePaint}
        onWaveFiore={handleTapFiore}
        onToggleColorChallenge={handleToggleColorChallenge}
        onPlaySong={handlePlaySong}
        onChangeFindFilter={handleChangeFindFilter}
        onSelectCountAnswer={handleSelectCountAnswer}
        onNextCountRound={handleNextCountRound}
        onToggleCountMax={handleToggleCountMax}
        onChangeLanguage={setLanguage}
        onToggleSound={handleToggleSound}
        onToggleBgm={handleToggleBgm}
        onChangeSleepMinutes={handleChangeSleepMinutes}
        onToggleNightMode={handleToggleNightMode}
      />
    </main>
  );
}

export default App;
