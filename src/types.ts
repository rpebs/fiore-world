export type AppMode =
  | 'animals'
  | 'dinos'
  | 'colors'
  | 'vehicles'
  | 'music'
  | 'count'
  | 'find'
  | 'shadow'
  | 'compare'
  | 'abc'
  | 'garden'
  | 'paint'
  | 'care'
  | 'story';

export type GardenItemId =
  | 'apple'
  | 'banana'
  | 'orange'
  | 'strawberry'
  | 'carrot'
  | 'watermelon';

export interface GardenItemDef {
  id: GardenItemId;
  nameId: string;
  nameEn: string;
  descId: string;
  descEn: string;
  color: string;
  position: [number, number, number];
}

export type PaintTool = 'brush' | 'rainbow' | 'stamp';

export type StampId = 'star' | 'heart' | 'cat' | 'dino' | 'flower' | 'rainbow';

export type TrafficLightState = 'green' | 'yellow' | 'red';

export type PassengerId = 'none' | 'cat' | 'duck' | 'trex';

export type AbcExtraModelId =
  | 'gecko'
  | 'eagle'
  | 'flamingo'
  | 'tiger'
  | 'fish'
  | 'giraffe'
  | 'bee'
  | 'monkey'
  | 'parrot'
  | 'orangutan'
  | 'deer'
  | 'caterpillar'
  | 'raptor'
  | 'walrus'
  | 'yak'
  | 'zebra';

export interface AbcItem {
  letter: string;
  wordId: string;
  wordEn: string;
  soundId: string;
  soundEn: string;
  color: string;
  critterId?: CritterId;
  extraModelId?: AbcExtraModelId;
}

export type StoryId = 'dino_egg' | 'rainbow_ride' | 'goodnight';

export type StorySceneType =
  | 'egg_closed'
  | 'egg_hatch'
  | 'feed_dino'
  | 'dance_dino'
  | 'car_cat'
  | 'cat_duck'
  | 'dance_friends'
  | 'sleep_friends'
  | 'brush_panda'
  | 'night_sky'
  | 'sleep_panda'
  | 'goodnight_all';

export interface StoryPageDef {
  key: string;
  textId: string;
  textEn: string;
  isNight: boolean;
  sceneType: StorySceneType;
}

export interface StoryBookDef {
  id: StoryId;
  titleId: string;
  titleEn: string;
  pages: StoryPageDef[];
}

export type CareAction = 'idle' | 'bath' | 'brush' | 'eat' | 'sleep';

export type CareBuddyId = 'cat' | 'trex' | 'duck' | 'panda';

export type LanguageMode = 'id' | 'en' | 'both';

export type CritterCategory = 'animal' | 'dino';

export type TreatType = 'apple' | 'grass' | 'fish' | 'carrot' | 'fern' | 'berry' | 'banana';

export type CritterId =
  | 'cat'
  | 'cow'
  | 'duck'
  | 'elephant'
  | 'lion'
  | 'rabbit'
  | 'panda'
  | 'dog'
  | 'giraffe'
  | 'monkey'
  | 'sheep'
  | 'penguin'
  | 'frog'
  | 'chicken'
  | 'zebra'
  | 'turtle'
  | 'trex'
  | 'triceratops'
  | 'brachiosaurus'
  | 'stegosaurus'
  | 'pterodactyl'
  | 'ankylosaurus';

export interface CritterDef {
  id: CritterId;
  category: CritterCategory;
  nameId: string;
  nameEn: string;
  soundTextId: string;
  soundTextEn: string;
  color: string;
  accentColor: string;
  treatType: TreatType;
  treatLabelId: string;
  treatLabelEn: string;
  scale: number;
}

export type VehicleId = 'car' | 'train' | 'plane' | 'firetruck' | 'boat';

export interface VehicleDef {
  id: VehicleId;
  nameId: string;
  nameEn: string;
  soundTextId: string;
  soundTextEn: string;
  color: string;
  accentColor: string;
}

export type ColorId = 'red' | 'yellow' | 'blue' | 'green' | 'purple' | 'orange';

export type ShapeId = 'heart' | 'star' | 'sphere' | 'cube' | 'diamond' | 'cone';

export interface ColorShapeItem {
  colorId: ColorId;
  shapeId: ShapeId;
  colorNameId: string;
  colorNameEn: string;
  shapeNameId: string;
  shapeNameEn: string;
  hex: string;
}

export type FindFilter = 'all' | 'animal' | 'dino';

export interface CountQuizSubject {
  id: string;
  kind: 'critter' | 'balloon';
  critterId?: CritterId;
  balloonColorHex?: string;
  questionId: string;
  questionEn: string;
  answerNounId: string;
  answerNounEn: string;
}

export interface CountQuizRound {
  subject: CountQuizSubject;
  targetCount: number;
  choices: number[];
}

export type SongId = 'balonku' | 'cicak' | 'twinkle';

export interface SongNote {
  keyIndex: number;
  beats: number;
}

export type BgmTheme = 'meadow' | 'jungle' | 'parade' | 'lullaby';

export type FioreMood = 'idle' | 'happy' | 'celebrate' | 'dance' | 'sleepy';

export type CritterAction = 'idle' | 'react' | 'eat' | 'pet' | 'dance' | 'sleepy';

export interface BurstEvent {
  id: number;
  position: [number, number, number];
  kind: 'stars' | 'hearts' | 'confetti';
  tint?: string;
}

export interface TreatFlightEvent {
  id: number;
  from: [number, number, number];
  to: [number, number, number];
  treatType: TreatType;
}

export type WeatherMode = 'sunny' | 'rain' | 'snow';

export type BackgroundPropId = 'sun' | 'cloud' | 'tree' | 'butterfly';

export type CompareAttribute = 'big' | 'small' | 'tall' | 'short';

export type CompareFilter = 'all' | 'size' | 'height';

export interface CompareRound {
  attribute: CompareAttribute;
  left: { critterId: CritterId; scale: number };
  right: { critterId: CritterId; scale: number };
  correctSide: 'left' | 'right';
}
