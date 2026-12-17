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

export type StoryId = 'sleepy_kitty' | 'dino_egg' | 'rainbow_ride' | 'goodnight';

export type StoryMood = 'day' | 'sunset' | 'twilight' | 'night';

export type StoryLocation =
  | 'meadow'
  | 'sky_clouds'
  | 'dino_valley'
  | 'crystal_cave'
  | 'train_station'
  | 'jungle_stop'
  | 'beach_shore'
  | 'snow_island'
  | 'train_sleeper'
  | 'lantern_village'
  | 'lily_pond'
  | 'cozy_bedroom';

export type StoryCameraShot = 'wide' | 'center' | 'closeup' | 'cozy';

export type StorySceneType =
  | 'kitty_pillow_wind'
  | 'kitty_peekaboo'
  | 'kitty_balloon_launch'
  | 'kitty_cloud_bounce'
  | 'kitty_cloud_rabbit'
  | 'kitty_balloon_drift'
  | 'kitty_cloud_yawn'
  | 'kitty_cloud_sleep'
  | 'dino_egg_wobble'
  | 'dino_hatch_sneeze'
  | 'dino_tall_brachio'
  | 'dino_tricera_hide'
  | 'dino_ptero_fly'
  | 'dino_crystal_glow'
  | 'dino_nest_curl'
  | 'dino_cave_sleep'
  | 'train_depart_cat'
  | 'train_monkey_banana'
  | 'train_elephant_spray'
  | 'train_penguin_slide'
  | 'train_snowman_dance'
  | 'train_twilight_cruise'
  | 'train_cocoa_yawn'
  | 'train_sleeper_sleep'
  | 'moon_hide_cloud'
  | 'panda_lantern_walk'
  | 'frog_pond_song'
  | 'turtle_star_wish'
  | 'lanterns_float_up'
  | 'moon_smiles_back'
  | 'panda_hug_pillow'
  | 'village_goodnight_all';

export interface StoryPageDef {
  key: string;
  textId: string;
  textEn: string;
  isNight: boolean;
  mood: StoryMood;
  location: StoryLocation;
  cameraShot: StoryCameraShot;
  sceneType: StorySceneType;
  ambientCritter?: CritterId;
}

export interface StoryBookDef {
  id: StoryId;
  titleId: string;
  titleEn: string;
  pages: StoryPageDef[];
}

export type CareAction = 'idle' | 'bath' | 'brush' | 'eat' | 'sleep' | 'play';

export type CareBuddyId = 'cat' | 'trex' | 'duck' | 'panda';

export type CareAccessoryId = 'none' | 'bow' | 'crown' | 'party_hat' | 'star_glasses';

export type CareNeedId = 'eat' | 'bath' | 'brush' | 'play' | 'sleep';

export type CareTouchZone = 'head' | 'belly' | 'bell' | 'tail' | 'stroke';

export type CareSnackId = 'fish' | 'milk' | 'apple';

export type CareIdleTrick = 'none' | 'stretch' | 'yawn' | 'curious' | 'groom';

export type LanguageMode = 'id' | 'en' | 'both';

export type CritterCategory = 'animal' | 'dino';

export type TreatType = 'apple' | 'grass' | 'fish' | 'carrot' | 'fern' | 'berry' | 'banana' | 'milk';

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
