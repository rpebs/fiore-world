import {
  Apple,
  Bath,
  BedDouble,
  BookOpen,
  Car,
  ChevronLeft,
  ChevronRight,
  CloudRain,
  Droplets,
  Footprints,
  Grid,
  HandHeart,
  Hash,
  Heart,
  Home,
  Moon,
  Music,
  Paintbrush,
  Palette,
  PawPrint,
  Puzzle,
  RotateCcw,
  Scale,
  Search,
  Shuffle,
  Smartphone,
  Snowflake,
  Sparkles,
  Sprout,
  Stamp,
  Star,
  Sun,
  Trash2,
  Type,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  AbcItem,
  AppMode,
  CareAction,
  CareBuddyId,
  ColorShapeItem,
  CompareAttribute,
  CompareFilter,
  CountQuizRound,
  CritterDef,
  FindFilter,
  GardenItemId,
  LanguageMode,
  PaintTool,
  PassengerId,
  SongId,
  StampId,
  StoryId,
  StoryPageDef,
  TrafficLightState,
  VehicleDef,
  WeatherMode,
} from '../../types';
import {
  ABC_ITEMS,
  CARE_BUDDIES,
  GARDEN_ITEMS,
  KID_SONGS,
  PAINT_COLORS,
  PAINT_STAMPS,
  PASSENGER_OPTIONS,
  STORY_BOOKS,
} from '../../data/critters';
import { HomeMap } from './HomeMap';
import { ParentGate } from './ParentGate';

interface HUDProps {
  started: boolean;
  showHomeMap: boolean;
  mode: AppMode;
  weather: WeatherMode;
  totalStars: number;
  language: LanguageMode;
  soundEnabled: boolean;
  bgmEnabled: boolean;
  sleepMinutes: number;
  sleepRemainingSec: number | null;
  isNightMode: boolean;
  activeCritter: CritterDef;
  activeVehicle: VehicleDef;
  trafficLight: TrafficLightState;
  passengerId: PassengerId;
  shadowFilter: FindFilter;
  shadowStars: number;
  shadowSuccessText: string | null;
  compareAttribute: CompareAttribute;
  compareFilter: CompareFilter;
  compareStars: number;
  compareSuccessText: string | null;
  abcItem: AbcItem;
  abcIndex: number;
  abcPickerOpen: boolean;
  storyId: StoryId;
  storyPage: StoryPageDef;
  storyPageIndex: number;
  storyTotalPages: number;
  careBuddyId: CareBuddyId;
  careAction: CareAction;
  gardenBasketCount: number;
  gardenChallenge: boolean;
  targetGardenId: GardenItemId | null;
  gardenStars: number;
  lastGardenLabel: string | null;
  gardenSuccessText: string | null;
  paintTool: PaintTool;
  paintColor: string;
  paintStamp: StampId;
  colorChallenge: boolean;
  targetColorItem: ColorShapeItem | null;
  lastPoppedLabel: string | null;
  playingSong: SongId | null;
  findTarget: CritterDef | null;
  findFilter: FindFilter;
  findStars: number;
  findSuccessText: string | null;
  countRound: CountQuizRound;
  countMax: 5 | 10;
  countStars: number;
  countSuccessText: string | null;
  onStartApp: () => void;
  onOpenHomeMap: () => void;
  onSelectModeFromMap: (mode: AppMode) => void;
  onSelectMode: (mode: AppMode) => void;
  onCycleWeather: () => void;
  onPrevItem: () => void;
  onNextItem: () => void;
  onReplayVoice: () => void;
  onFeedCritter: () => void;
  onPetCritter: () => void;
  onHonkVehicle: () => void;
  onChangeTrafficLight: (state: TrafficLightState) => void;
  onWashVehicle: () => void;
  onCyclePassenger: () => void;
  onChangeShadowFilter: (filter: FindFilter) => void;
  onNextShadowRound: () => void;
  onChangeCompareFilter: (filter: CompareFilter) => void;
  onNextCompareRound: () => void;
  onToggleAbcPicker: () => void;
  onSelectAbcIndex: (index: number) => void;
  onRandomAbc: () => void;
  onSelectStory: (id: StoryId) => void;
  onCareAction: (action: Exclude<CareAction, 'idle'>) => void;
  onSelectCareBuddy: (buddyId: CareBuddyId) => void;
  onToggleGardenChallenge: () => void;
  onHarvestAllGarden: () => void;
  onClearGardenBasket: () => void;
  onSelectPaintTool: (tool: PaintTool) => void;
  onSelectPaintColor: (color: string) => void;
  onSelectPaintStamp: (stamp: StampId) => void;
  onClearPaint: () => void;
  onSavePaint: () => void;
  onWaveFiore: () => void;
  onToggleColorChallenge: () => void;
  onPlaySong: (songId: SongId) => void;
  onChangeFindFilter: (filter: FindFilter) => void;
  onSelectCountAnswer: (choice: number) => void;
  onNextCountRound: () => void;
  onToggleCountMax: () => void;
  onChangeLanguage: (lang: LanguageMode) => void;
  onToggleSound: () => void;
  onToggleBgm: () => void;
  onChangeSleepMinutes: (minutes: number) => void;
  onToggleNightMode: () => void;
}

export function HUD({
  started,
  showHomeMap,
  mode,
  weather,
  totalStars,
  language,
  soundEnabled,
  bgmEnabled,
  sleepMinutes,
  sleepRemainingSec,
  isNightMode,
  activeCritter,
  activeVehicle,
  trafficLight,
  passengerId,
  shadowFilter,
  shadowStars,
  shadowSuccessText,
  compareAttribute,
  compareFilter,
  compareStars,
  compareSuccessText,
  abcItem,
  abcIndex,
  abcPickerOpen,
  storyId,
  storyPage,
  storyPageIndex,
  storyTotalPages,
  careBuddyId,
  careAction,
  gardenBasketCount,
  gardenChallenge,
  targetGardenId,
  gardenStars,
  lastGardenLabel,
  gardenSuccessText,
  paintTool,
  paintColor,
  paintStamp,
  colorChallenge,
  targetColorItem,
  lastPoppedLabel,
  playingSong,
  findTarget,
  findFilter,
  findStars,
  findSuccessText,
  countRound,
  countMax,
  countStars,
  countSuccessText,
  onStartApp,
  onOpenHomeMap,
  onSelectModeFromMap,
  onSelectMode,
  onCycleWeather,
  onPrevItem,
  onNextItem,
  onReplayVoice,
  onFeedCritter,
  onPetCritter,
  onHonkVehicle,
  onChangeTrafficLight,
  onWashVehicle,
  onCyclePassenger,
  onChangeShadowFilter,
  onNextShadowRound,
  onChangeCompareFilter,
  onNextCompareRound,
  onToggleAbcPicker,
  onSelectAbcIndex,
  onRandomAbc,
  onSelectStory,
  onCareAction,
  onSelectCareBuddy,
  onToggleGardenChallenge,
  onHarvestAllGarden,
  onClearGardenBasket,
  onSelectPaintTool,
  onSelectPaintColor,
  onSelectPaintStamp,
  onClearPaint,
  onSavePaint,
  onWaveFiore,
  onToggleColorChallenge,
  onPlaySong,
  onChangeFindFilter,
  onSelectCountAnswer,
  onNextCountRound,
  onToggleCountMax,
  onChangeLanguage,
  onToggleSound,
  onToggleBgm,
  onChangeSleepMinutes,
  onToggleNightMode,
}: HUDProps) {
  const critterDisplayName =
    language === 'en'
      ? activeCritter.nameEn
      : language === 'both'
      ? `${activeCritter.nameId} • ${activeCritter.nameEn}`
      : activeCritter.nameId;

  const vehicleDisplayName =
    language === 'en'
      ? activeVehicle.nameEn
      : language === 'both'
      ? `${activeVehicle.nameId} • ${activeVehicle.nameEn}`
      : activeVehicle.nameId;

  const findPromptName = findTarget
    ? language === 'en'
      ? findTarget.nameEn
      : findTarget.nameId
    : '';

  const treatLabel =
    language === 'en' ? activeCritter.treatLabelEn : activeCritter.treatLabelId;

  const countQuestionText =
    language === 'en' ? countRound.subject.questionEn : countRound.subject.questionId;

  const passengerObj = PASSENGER_OPTIONS.find((p) => p.id === passengerId);
  const passengerLabel =
    passengerId === 'none'
      ? language === 'en'
        ? 'Ride'
        : 'Teman'
      : language === 'en'
      ? passengerObj?.labelEn
      : passengerObj?.labelId;

  const activeCareBuddy = CARE_BUDDIES.find((b) => b.id === careBuddyId);
  const targetGardenObj = GARDEN_ITEMS.find((g) => g.id === targetGardenId);
  const WeatherIcon = weather === 'rain' ? CloudRain : weather === 'snow' ? Snowflake : Sun;
  const comparePromptText =
    compareAttribute === 'big'
      ? language === 'en'
        ? 'Which is Bigger?'
        : 'Mana lebih Besar?'
      : compareAttribute === 'small'
      ? language === 'en'
        ? 'Which is Smaller?'
        : 'Mana lebih Kecil?'
      : compareAttribute === 'tall'
      ? language === 'en'
        ? 'Which is Taller?'
        : 'Mana lebih Tinggi?'
      : language === 'en'
      ? 'Which is Shorter?'
      : 'Mana lebih Pendek?';

  return (
    <>
      {/* Rotate-to-Landscape Prompt when held in portrait */}
      <div className="rotate-overlay" role="dialog" aria-label="Putar layar ke samping">
        <div className="rotate-card">
          <div className="welcome-badge">
            <img src="/icon.svg" alt="Avatar Fiore" className="welcome-avatar-img" />
          </div>
          <div className="rotate-phone-anim">
            <Smartphone size={46} />
          </div>
          <h2>Putar HP ke samping ya!</h2>
          <p>Dunia Fiore lebih seru dimainkan miring (landscape)</p>
        </div>
      </div>

      {/* Welcome Overlay */}
      {!started && (
        <div className="welcome-backdrop">
          <div className="welcome-card">
            <div className="welcome-badge">
              <img src="/icon.svg" alt="Avatar Fiore" className="welcome-avatar-img" />
            </div>
            <h1>Dunia Fiore</h1>
            <p className="welcome-sub">
              Halo Fiore! Yuk bermain Hewan, Dinosaurus, Warna, Mobil, dan Musik!
            </p>
            <button type="button" className="welcome-play-btn" onClick={onStartApp}>
              <Sparkles size={28} />
              <span>Ayo Main!</span>
            </button>
          </div>
        </div>
      )}

      {/* Island Home Map */}
      {started && showHomeMap && (
        <HomeMap
          activeMode={mode}
          language={language}
          weather={weather}
          totalStars={totalStars}
          soundEnabled={soundEnabled}
          bgmEnabled={bgmEnabled}
          sleepMinutes={sleepMinutes}
          sleepRemainingSec={sleepRemainingSec}
          isNightMode={isNightMode}
          onSelectWorld={onSelectModeFromMap}
          onCycleWeather={onCycleWeather}
          onToggleBgm={onToggleBgm}
          onChangeLanguage={onChangeLanguage}
          onToggleSound={onToggleSound}
          onChangeSleepMinutes={onChangeSleepMinutes}
          onToggleNightMode={onToggleNightMode}
        />
      )}

      {/* Main Toddler HUD */}
      {started && !showHomeMap && (
        <div className="hud-layer">
          <header className="hud-top">
            <div className="hud-top-left">
              <button
                type="button"
                className="home-btn"
                onClick={onOpenHomeMap}
                aria-label={language === 'en' ? 'Island Map' : 'Peta Pulau'}
                title={language === 'en' ? 'Island Map' : 'Peta Pulau'}
              >
                <Home size={19} strokeWidth={2.4} />
                <span>{language === 'en' ? 'Map' : 'Peta'}</span>
              </button>

              {(mode === 'animals' || mode === 'dinos') && (
                <button
                  type="button"
                  className="name-pill"
                  onClick={onReplayVoice}
                  aria-label="Ulangi suara"
                >
                  <Volume2 size={20} className="pill-speaker" />
                  <span>{critterDisplayName}</span>
                </button>
              )}

              {mode === 'vehicles' && (
                <div className="top-inline-group">
                  <button
                    type="button"
                    className="name-pill"
                    onClick={onReplayVoice}
                    aria-label="Ulangi suara kendaraan"
                  >
                    <Volume2 size={20} className="pill-speaker" />
                    <span>{vehicleDisplayName}</span>
                  </button>
                  <div className="traffic-light-pill" role="group" aria-label="Lampu Lalu Lintas">
                    {(['red', 'yellow', 'green'] as TrafficLightState[]).map((tl) => (
                      <button
                        key={tl}
                        type="button"
                        className={`tl-btn ${tl} ${trafficLight === tl ? 'active' : ''}`}
                        onClick={() => onChangeTrafficLight(tl)}
                        aria-label={
                          tl === 'red'
                            ? 'Lampu Merah Berhenti'
                            : tl === 'yellow'
                            ? 'Lampu Kuning Pelan'
                            : 'Lampu Hijau Jalan'
                        }
                      />
                    ))}
                  </div>
                </div>
              )}

              {mode === 'colors' && (
                <div className="top-inline-group">
                  <button type="button" className="name-pill" onClick={onReplayVoice}>
                    <Volume2 size={20} className="pill-speaker" />
                    <span>
                      {colorChallenge && targetColorItem
                        ? language === 'en'
                          ? `Pop ${targetColorItem.colorNameEn}!`
                          : `Pecahkan ${targetColorItem.colorNameId}!`
                        : lastPoppedLabel || 'Pecahkan Balon Warna!'}
                    </span>
                  </button>
                  <button
                    type="button"
                    className={`mini-pill-btn ${colorChallenge ? 'active' : ''}`}
                    onClick={onToggleColorChallenge}
                  >
                    {colorChallenge ? 'Mode Tebak' : 'Mode Bebas'}
                  </button>
                </div>
              )}

              {mode === 'music' && (
                <div className="top-inline-group">
                  {(Object.keys(KID_SONGS) as SongId[]).map((sid) => (
                    <button
                      key={sid}
                      type="button"
                      className={`mini-pill-btn song-btn ${playingSong === sid ? 'active' : ''}`}
                      onClick={() => onPlaySong(sid)}
                    >
                      <Music size={15} />
                      <span>{KID_SONGS[sid].title}</span>
                    </button>
                  ))}
                </div>
              )}

              {mode === 'find' && (
                <div className="top-inline-group">
                  <button
                    type="button"
                    className={`name-pill find-pill ${findSuccessText ? 'celebrate' : ''}`}
                    onClick={onReplayVoice}
                  >
                    <Volume2 size={20} className="pill-speaker" />
                    <span>
                      {findSuccessText
                        ? findSuccessText
                        : language === 'en'
                        ? `Find ${findPromptName}!`
                        : `Coba Cari ${findPromptName}`}
                    </span>
                  </button>
                  <div className="filter-pills">
                    {(
                      [
                        { id: 'all', label: 'Semua' },
                        { id: 'animal', label: 'Hewan' },
                        { id: 'dino', label: 'Dino' },
                      ] as const
                    ).map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        className={`mini-pill-btn ${findFilter === f.id ? 'active' : ''}`}
                        onClick={() => onChangeFindFilter(f.id)}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                  <div className="star-streak-pill" title="Bintang Fiore">
                    <Star size={16} fill="#FFD93D" color="#E5A910" />
                    <span>{findStars}</span>
                  </div>
                </div>
              )}

              {mode === 'count' && (
                <div className="top-inline-group">
                  <button
                    type="button"
                    className={`name-pill find-pill ${countSuccessText ? 'celebrate' : ''}`}
                    onClick={onReplayVoice}
                  >
                    <Volume2 size={20} className="pill-speaker" />
                    <span>{countSuccessText || countQuestionText}</span>
                  </button>
                  <button
                    type="button"
                    className="mini-pill-btn active"
                    onClick={onToggleCountMax}
                  >
                    1 - {countMax}
                  </button>
                  <div className="star-streak-pill" title="Bintang Berhitung Fiore">
                    <Star size={16} fill="#FFD93D" color="#E5A910" />
                    <span>{countStars}</span>
                  </div>
                  <button
                    type="button"
                    className="mini-pill-btn"
                    onClick={onNextCountRound}
                    aria-label="Soal baru"
                    title="Ganti soal"
                  >
                    <RotateCcw size={15} />
                    <span>Soal Baru</span>
                  </button>
                </div>
              )}

              {mode === 'shadow' && (
                <div className="top-inline-group">
                  <button
                    type="button"
                    className={`name-pill find-pill ${shadowSuccessText ? 'celebrate' : ''}`}
                    onClick={onReplayVoice}
                  >
                    <Volume2 size={20} className="pill-speaker" />
                    <span>
                      {shadowSuccessText ||
                        (language === 'en' ? 'Match the Shadow!' : 'Cocokkan Bayangan!')}
                    </span>
                  </button>
                  <div className="filter-pills">
                    {(
                      [
                        { id: 'all', label: 'Semua' },
                        { id: 'animal', label: 'Hewan' },
                        { id: 'dino', label: 'Dino' },
                      ] as const
                    ).map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        className={`mini-pill-btn ${shadowFilter === f.id ? 'active' : ''}`}
                        onClick={() => onChangeShadowFilter(f.id)}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                  <div className="star-streak-pill" title="Bintang Bayangan Fiore">
                    <Star size={16} fill="#FFD93D" color="#E5A910" />
                    <span>{shadowStars}</span>
                  </div>
                  <button
                    type="button"
                    className="mini-pill-btn"
                    onClick={onNextShadowRound}
                    aria-label="Soal bayangan baru"
                  >
                    <RotateCcw size={15} />
                    <span>Baru</span>
                  </button>
                </div>
              )}

              {mode === 'compare' && (
                <div className="top-inline-group">
                  <button
                    type="button"
                    className={`name-pill find-pill ${compareSuccessText ? 'celebrate' : ''}`}
                    onClick={onReplayVoice}
                  >
                    <Volume2 size={20} className="pill-speaker" />
                    <span>{compareSuccessText || comparePromptText}</span>
                  </button>
                  <div className="filter-pills">
                    {(
                      [
                        { id: 'all', label: 'Semua' },
                        { id: 'size', label: 'Besar-Kecil' },
                        { id: 'height', label: 'Tinggi-Pendek' },
                      ] as const
                    ).map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        className={`mini-pill-btn ${compareFilter === f.id ? 'active' : ''}`}
                        onClick={() => onChangeCompareFilter(f.id)}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                  <div className="star-streak-pill" title="Bintang Besar-Kecil">
                    <Star size={16} fill="#FFD93D" color="#E5A910" />
                    <span>{compareStars}</span>
                  </div>
                  <button
                    type="button"
                    className="mini-pill-btn"
                    onClick={onNextCompareRound}
                    aria-label="Soal bandingkan baru"
                  >
                    <RotateCcw size={15} />
                    <span>Baru</span>
                  </button>
                </div>
              )}

              {mode === 'abc' && (
                <div className="top-inline-group">
                  <button type="button" className="name-pill" onClick={onReplayVoice}>
                    <Volume2 size={20} className="pill-speaker" />
                    <span>
                      {abcItem.letter} —{' '}
                      {language === 'en'
                        ? abcItem.wordEn
                        : language === 'both'
                        ? `${abcItem.wordId} • ${abcItem.wordEn}`
                        : abcItem.wordId}
                    </span>
                  </button>
                  <div className="star-streak-pill">
                    <span>
                      {abcIndex + 1} / {ABC_ITEMS.length}
                    </span>
                  </div>
                </div>
              )}

              {mode === 'story' && (
                <div className="top-inline-group">
                  {STORY_BOOKS.map((book) => (
                    <button
                      key={book.id}
                      type="button"
                      className={`mini-pill-btn ${storyId === book.id ? 'active' : ''}`}
                      onClick={() => onSelectStory(book.id)}
                    >
                      <BookOpen size={14} />
                      <span>{language === 'en' ? book.titleEn : book.titleId}</span>
                    </button>
                  ))}
                  <div className="star-streak-pill">
                    <span>
                      {storyPageIndex + 1} / {storyTotalPages}
                    </span>
                  </div>
                </div>
              )}

              {mode === 'care' && (
                <div className="top-inline-group">
                  <button type="button" className="name-pill" onClick={onReplayVoice}>
                    <Volume2 size={20} className="pill-speaker" />
                    <span>
                      Rawat{' '}
                      {language === 'en'
                        ? activeCareBuddy?.nameEn
                        : activeCareBuddy?.nameId}
                    </span>
                  </button>
                  <div className="filter-pills">
                    {CARE_BUDDIES.map((b) => (
                      <button
                        key={b.id}
                        type="button"
                        className={`mini-pill-btn ${careBuddyId === b.id ? 'active' : ''}`}
                        onClick={() => onSelectCareBuddy(b.id)}
                      >
                        {language === 'en' ? b.nameEn : b.nameId}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {mode === 'garden' && (
                <div className="top-inline-group">
                  <button
                    type="button"
                    className={`name-pill ${gardenChallenge ? 'find-pill' : ''} ${
                      gardenSuccessText ? 'celebrate' : ''
                    }`}
                    onClick={onReplayVoice}
                  >
                    <Volume2 size={20} className="pill-speaker" />
                    <span>
                      {gardenSuccessText
                        ? gardenSuccessText
                        : gardenChallenge && targetGardenObj
                        ? language === 'en'
                          ? `Pick ${targetGardenObj.nameEn}!`
                          : `Petik ${targetGardenObj.nameId}!`
                        : lastGardenLabel || 'Kebun Buah Fiore!'}
                    </span>
                  </button>
                  <button
                    type="button"
                    className={`mini-pill-btn ${gardenChallenge ? 'active' : ''}`}
                    onClick={onToggleGardenChallenge}
                  >
                    {gardenChallenge ? 'Mode Petik' : 'Mode Bebas'}
                  </button>
                  <div className="star-streak-pill" title="Isi Keranjang Fiore">
                    <Star size={16} fill="#FFD93D" color="#E5A910" />
                    <span>{gardenChallenge ? gardenStars : gardenBasketCount}</span>
                  </div>
                </div>
              )}

              {mode === 'paint' && (
                <div className="top-inline-group">
                  <button type="button" className="name-pill" onClick={onReplayVoice}>
                    <Volume2 size={20} className="pill-speaker" />
                    <span>Lukis Fiore</span>
                  </button>
                  {paintTool === 'stamp' ? (
                    <div className="filter-pills">
                      {PAINT_STAMPS.map((st) => (
                        <button
                          key={st.id}
                          type="button"
                          className={`mini-pill-btn ${paintStamp === st.id ? 'active' : ''}`}
                          onClick={() => onSelectPaintStamp(st.id)}
                        >
                          {language === 'en' ? st.labelEn : st.labelId}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="paint-palette-pill" role="group" aria-label="Pilih warna kuas">
                      {PAINT_COLORS.map((c) => (
                        <button
                          key={c}
                          type="button"
                          className={`paint-color-dot ${
                            paintTool === 'brush' && paintColor === c ? 'active' : ''
                          }`}
                          style={{ background: c }}
                          onClick={() => onSelectPaintColor(c)}
                          aria-label={`Warna ${c}`}
                        />
                      ))}
                    </div>
                  )}
                  <button type="button" className="mini-pill-btn" onClick={onSavePaint}>
                    <span>Simpan</span>
                  </button>
                </div>
              )}
            </div>

            <div className="hud-top-right">
              <button
                type="button"
                className={`weather-toggle-btn weather-${weather}`}
                onClick={onCycleWeather}
                aria-label={language === 'en' ? 'Change weather' : 'Ganti cuaca'}
                title={
                  weather === 'rain' ? 'Hujan' : weather === 'snow' ? 'Salju' : 'Cerah'
                }
              >
                <WeatherIcon size={18} strokeWidth={2.4} />
              </button>
              <button
                type="button"
                className={`bgm-toggle-btn ${bgmEnabled ? 'active' : ''}`}
                onClick={onToggleBgm}
                aria-label={bgmEnabled ? 'Matikan musik latar' : 'Nyalakan musik latar'}
                title={bgmEnabled ? 'Musik Latar Nyala' : 'Musik Latar Mati'}
              >
                {bgmEnabled ? <Music size={20} /> : <VolumeX size={20} />}
              </button>
              <ParentGate
                language={language}
                soundEnabled={soundEnabled}
                bgmEnabled={bgmEnabled}
                sleepMinutes={sleepMinutes}
                sleepRemainingSec={sleepRemainingSec}
                isNightMode={isNightMode}
                onChangeLanguage={onChangeLanguage}
                onToggleSound={onToggleSound}
                onToggleBgm={onToggleBgm}
                onChangeSleepMinutes={onChangeSleepMinutes}
                onToggleNightMode={onToggleNightMode}
              />
            </div>
          </header>

          {isNightMode && (
            <div className="night-banner">
              <Moon size={20} />
              <span>Waktunya istirahat, Fiore! Dadah semuanya...</span>
            </div>
          )}

          {!isNightMode && mode === 'story' && (
            <button type="button" className="story-caption-pill" onClick={onReplayVoice}>
              <Volume2 size={18} className="pill-speaker" />
              <span>{language === 'en' ? storyPage.textEn : storyPage.textId}</span>
            </button>
          )}

          {/* Left/Right Navigation Arrows */}
          {(mode === 'animals' ||
            mode === 'dinos' ||
            mode === 'vehicles' ||
            mode === 'abc' ||
            mode === 'story') &&
            !isNightMode && (
            <div className="nav-arrows-row">
              <button
                type="button"
                className="toy-circle-btn nav-arrow"
                onClick={onPrevItem}
                aria-label="Sebelumnya"
              >
                <ChevronLeft size={32} />
              </button>
              <button
                type="button"
                className="toy-circle-btn nav-arrow"
                onClick={onNextItem}
                aria-label="Berikutnya"
              >
                <ChevronRight size={32} />
              </button>
            </div>
          )}

          {/* Centered High-Visibility Number Choices for Tebak Angka */}
          {!isNightMode && mode === 'count' && (
            <div className="count-answer-stage" role="group" aria-label="Pilih jawaban angka">
              {countRound.choices.map((choice, idx) => (
                <button
                  key={`${choice}-${idx}`}
                  type="button"
                  className={`count-choice-btn choice-${idx} ${
                    countSuccessText && choice === countRound.targetCount ? 'correct' : ''
                  }`}
                  onClick={() => onSelectCountAnswer(choice)}
                >
                  {choice}
                </button>
              ))}
            </div>
          )}

          <footer className="hud-bottom">
            {!isNightMode && (mode === 'animals' || mode === 'dinos') && (
              <div className="action-row">
                <button
                  type="button"
                  className="toy-action-btn feed-btn"
                  onClick={onFeedCritter}
                >
                  <Apple size={20} />
                  <span>Kasih {treatLabel}</span>
                </button>
                <button
                  type="button"
                  className="toy-action-btn pet-btn"
                  onClick={onPetCritter}
                >
                  <HandHeart size={20} />
                  <span>Elus</span>
                </button>
                <button
                  type="button"
                  className="toy-action-btn fiore-btn"
                  onClick={onWaveFiore}
                >
                  <Heart size={20} />
                  <span>Fiore</span>
                </button>
              </div>
            )}

            {!isNightMode && mode === 'vehicles' && (
              <div className="action-row">
                <button
                  type="button"
                  className="toy-action-btn feed-btn"
                  onClick={onHonkVehicle}
                >
                  <Car size={18} />
                  <span>Klakson</span>
                </button>
                <button
                  type="button"
                  className="toy-action-btn wash-btn"
                  onClick={onWashVehicle}
                >
                  <Droplets size={18} />
                  <span>Cuci Busa</span>
                </button>
                <button
                  type="button"
                  className="toy-action-btn fiore-btn"
                  onClick={onCyclePassenger}
                >
                  <Users size={18} />
                  <span>{passengerLabel}</span>
                </button>
              </div>
            )}

            {!isNightMode && mode === 'care' && (
              <div className="action-row">
                <button
                  type="button"
                  className={`toy-action-btn wash-btn ${careAction === 'bath' ? 'active-ring' : ''}`}
                  onClick={() => onCareAction('bath')}
                >
                  <Bath size={18} />
                  <span>Mandi</span>
                </button>
                <button
                  type="button"
                  className={`toy-action-btn brush-btn ${careAction === 'brush' ? 'active-ring' : ''}`}
                  onClick={() => onCareAction('brush')}
                >
                  <Sparkles size={18} />
                  <span>Sikat</span>
                </button>
                <button
                  type="button"
                  className={`toy-action-btn feed-btn ${careAction === 'eat' ? 'active-ring' : ''}`}
                  onClick={() => onCareAction('eat')}
                >
                  <Apple size={18} />
                  <span>Makan</span>
                </button>
                <button
                  type="button"
                  className={`toy-action-btn sleep-btn ${careAction === 'sleep' ? 'active-ring' : ''}`}
                  onClick={() => onCareAction('sleep')}
                >
                  <BedDouble size={18} />
                  <span>Bobok</span>
                </button>
              </div>
            )}

            {!isNightMode && mode === 'abc' && abcPickerOpen && (
              <div className="abc-grid-popover" role="group" aria-label="Pilih Huruf A sampai Z">
                {ABC_ITEMS.map((item, idx) => (
                  <button
                    key={item.letter}
                    type="button"
                    className={`abc-letter-chip ${abcIndex === idx ? 'active' : ''}`}
                    style={{
                      background: abcIndex === idx ? item.color : undefined,
                    }}
                    onClick={() => onSelectAbcIndex(idx)}
                  >
                    {item.letter}
                  </button>
                ))}
              </div>
            )}

            {!isNightMode && mode === 'abc' && (
              <div className="action-row">
                <button type="button" className="toy-action-btn feed-btn" onClick={onReplayVoice}>
                  <Volume2 size={18} />
                  <span>Bunyi Huruf</span>
                </button>
                <button
                  type="button"
                  className={`toy-action-btn wash-btn ${abcPickerOpen ? 'active-ring' : ''}`}
                  onClick={onToggleAbcPicker}
                >
                  <Grid size={18} />
                  <span>Pilih A-Z</span>
                </button>
                <button type="button" className="toy-action-btn fiore-btn" onClick={onRandomAbc}>
                  <Shuffle size={18} />
                  <span>Acak</span>
                </button>
              </div>
            )}

            {!isNightMode && mode === 'story' && (
              <div className="action-row">
                <button type="button" className="toy-action-btn fiore-btn" onClick={onReplayVoice}>
                  <Volume2 size={18} />
                  <span>Ulangi</span>
                </button>
                <button type="button" className="toy-action-btn count-add-btn" onClick={onNextItem}>
                  <BookOpen size={18} />
                  <span>
                    {storyPageIndex >= storyTotalPages - 1 ? 'Baca Lagi' : 'Lanjut Cerita'}
                  </span>
                </button>
              </div>
            )}

            {!isNightMode && mode === 'garden' && (
              <div className="action-row">
                <button
                  type="button"
                  className="toy-action-btn count-add-btn"
                  onClick={onHarvestAllGarden}
                >
                  <Sprout size={18} />
                  <span>Panen Semua</span>
                </button>
                <button
                  type="button"
                  className="toy-action-btn brush-btn"
                  onClick={onClearGardenBasket}
                >
                  <RotateCcw size={18} />
                  <span>Kosongkan</span>
                </button>
                <button
                  type="button"
                  className="toy-action-btn fiore-btn"
                  onClick={onWaveFiore}
                >
                  <Heart size={18} />
                  <span>Fiore</span>
                </button>
              </div>
            )}

            {!isNightMode && mode === 'paint' && (
              <div className="action-row">
                <button
                  type="button"
                  className={`toy-action-btn feed-btn ${paintTool === 'brush' ? 'active-ring' : ''}`}
                  onClick={() => onSelectPaintTool('brush')}
                >
                  <Paintbrush size={18} />
                  <span>Kuas</span>
                </button>
                <button
                  type="button"
                  className={`toy-action-btn rainbow-btn ${
                    paintTool === 'rainbow' ? 'active-ring' : ''
                  }`}
                  onClick={() => onSelectPaintTool('rainbow')}
                >
                  <Sparkles size={18} />
                  <span>Pelangi</span>
                </button>
                <button
                  type="button"
                  className={`toy-action-btn wash-btn ${paintTool === 'stamp' ? 'active-ring' : ''}`}
                  onClick={() => onSelectPaintTool('stamp')}
                >
                  <Stamp size={18} />
                  <span>Stempel</span>
                </button>
                <button
                  type="button"
                  className="toy-action-btn fiore-btn"
                  onClick={onClearPaint}
                >
                  <Trash2 size={18} />
                  <span>Hapus</span>
                </button>
              </div>
            )}

            {/* 13 Compact & Colorful Mode Buttons */}
            <nav className="mode-dock" aria-label="Pilih Dunia Belajar">
              <button
                type="button"
                className={`mode-btn mode-animals ${mode === 'animals' ? 'active' : ''}`}
                onClick={() => onSelectMode('animals')}
              >
                <PawPrint size={18} />
                <span>Hewan</span>
              </button>
              <button
                type="button"
                className={`mode-btn mode-dinos ${mode === 'dinos' ? 'active' : ''}`}
                onClick={() => onSelectMode('dinos')}
              >
                <Footprints size={18} />
                <span>Dino</span>
              </button>
              <button
                type="button"
                className={`mode-btn mode-colors ${mode === 'colors' ? 'active' : ''}`}
                onClick={() => onSelectMode('colors')}
              >
                <Palette size={18} />
                <span>Warna</span>
              </button>
              <button
                type="button"
                className={`mode-btn mode-vehicles ${mode === 'vehicles' ? 'active' : ''}`}
                onClick={() => onSelectMode('vehicles')}
              >
                <Car size={18} />
                <span>Mobil</span>
              </button>
              <button
                type="button"
                className={`mode-btn mode-music ${mode === 'music' ? 'active' : ''}`}
                onClick={() => onSelectMode('music')}
              >
                <Music size={18} />
                <span>Musik</span>
              </button>
              <button
                type="button"
                className={`mode-btn mode-count ${mode === 'count' ? 'active' : ''}`}
                onClick={() => onSelectMode('count')}
              >
                <Hash size={18} />
                <span>1 - 10</span>
              </button>
              <button
                type="button"
                className={`mode-btn mode-find ${mode === 'find' ? 'active' : ''}`}
                onClick={() => onSelectMode('find')}
              >
                <Search size={18} />
                <span>Cari!</span>
              </button>
              <button
                type="button"
                className={`mode-btn mode-shadow ${mode === 'shadow' ? 'active' : ''}`}
                onClick={() => onSelectMode('shadow')}
              >
                <Puzzle size={18} />
                <span>Bayangan</span>
              </button>
              <button
                type="button"
                className={`mode-btn mode-compare ${mode === 'compare' ? 'active' : ''}`}
                onClick={() => onSelectMode('compare')}
              >
                <Scale size={18} />
                <span>Besar/Kecil</span>
              </button>
              <button
                type="button"
                className={`mode-btn mode-abc ${mode === 'abc' ? 'active' : ''}`}
                onClick={() => onSelectMode('abc')}
              >
                <Type size={18} />
                <span>A - Z</span>
              </button>
              <button
                type="button"
                className={`mode-btn mode-garden ${mode === 'garden' ? 'active' : ''}`}
                onClick={() => onSelectMode('garden')}
              >
                <Sprout size={18} />
                <span>Kebun</span>
              </button>
              <button
                type="button"
                className={`mode-btn mode-paint ${mode === 'paint' ? 'active' : ''}`}
                onClick={() => onSelectMode('paint')}
              >
                <Paintbrush size={18} />
                <span>Lukis</span>
              </button>
              <button
                type="button"
                className={`mode-btn mode-care ${mode === 'care' ? 'active' : ''}`}
                onClick={() => onSelectMode('care')}
              >
                <Droplets size={18} />
                <span>Rawat</span>
              </button>
              <button
                type="button"
                className={`mode-btn mode-story ${mode === 'story' ? 'active' : ''}`}
                onClick={() => onSelectMode('story')}
              >
                <BookOpen size={18} />
                <span>Cerita</span>
              </button>
            </nav>
          </footer>
        </div>
      )}
    </>
  );
}
