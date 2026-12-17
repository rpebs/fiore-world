import {
  BookOpen,
  Car,
  CloudRain,
  Footprints,
  HandHeart,
  Hash,
  Moon,
  Music,
  Paintbrush,
  Palette,
  PawPrint,
  Puzzle,
  Scale,
  Search,
  Snowflake,
  Sparkles,
  Sprout,
  Star,
  Sun,
  Type,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AppMode, LanguageMode, WeatherMode } from '../../types';
import { ParentGate } from './ParentGate';

interface HomeMapProps {
  activeMode: AppMode;
  language: LanguageMode;
  weather: WeatherMode;
  totalStars: number;
  soundEnabled: boolean;
  bgmEnabled: boolean;
  sleepMinutes: number;
  sleepRemainingSec: number | null;
  isNightMode: boolean;
  onSelectWorld: (mode: AppMode) => void;
  onCycleWeather: () => void;
  onToggleBgm: () => void;
  onChangeLanguage: (lang: LanguageMode) => void;
  onToggleSound: () => void;
  onChangeSleepMinutes: (minutes: number) => void;
  onToggleNightMode: () => void;
}

interface WorldCardDef {
  mode: AppMode;
  labelId: string;
  labelEn: string;
  bgGradient: string;
  accent: string;
  icon: typeof PawPrint;
}

const WORLD_CARDS: WorldCardDef[] = [
  {
    mode: 'care',
    labelId: 'Rawat',
    labelEn: 'Care',
    bgGradient: 'linear-gradient(155deg, #DDFBF2 0%, #B3F2DF 100%)',
    accent: '#059669',
    icon: HandHeart,
  },
  {
    mode: 'story',
    labelId: 'Cerita',
    labelEn: 'Story',
    bgGradient: 'linear-gradient(155deg, #E8EEFF 0%, #C6D4FF 100%)',
    accent: '#4338CA',
    icon: BookOpen,
  },
  {
    mode: 'animals',
    labelId: 'Hewan',
    labelEn: 'Animals',
    bgGradient: 'linear-gradient(155deg, #FFF3DB 0%, #FFDFA8 100%)',
    accent: '#E97718',
    icon: PawPrint,
  },
  {
    mode: 'dinos',
    labelId: 'Dino',
    labelEn: 'Dinos',
    bgGradient: 'linear-gradient(155deg, #E2FCE8 0%, #B8F0C8 100%)',
    accent: '#1F9D55',
    icon: Footprints,
  },
  {
    mode: 'colors',
    labelId: 'Warna',
    labelEn: 'Colors',
    bgGradient: 'linear-gradient(155deg, #FFE6F1 0%, #FFC5DF 100%)',
    accent: '#E12D74',
    icon: Palette,
  },
  {
    mode: 'vehicles',
    labelId: 'Mobil',
    labelEn: 'Vehicles',
    bgGradient: 'linear-gradient(155deg, #E3F2FF 0%, #BFE0FF 100%)',
    accent: '#2563EB',
    icon: Car,
  },
  {
    mode: 'music',
    labelId: 'Musik',
    labelEn: 'Music',
    bgGradient: 'linear-gradient(155deg, #FFF5CC 0%, #FFE08A 100%)',
    accent: '#C97B05',
    icon: Music,
  },
  {
    mode: 'count',
    labelId: '1 - 10',
    labelEn: 'Count',
    bgGradient: 'linear-gradient(155deg, #DFFBF7 0%, #B4F2EA 100%)',
    accent: '#0D9488',
    icon: Hash,
  },
  {
    mode: 'find',
    labelId: 'Cari!',
    labelEn: 'Find!',
    bgGradient: 'linear-gradient(155deg, #FFE7E2 0%, #FFC4B8 100%)',
    accent: '#E04436',
    icon: Search,
  },
  {
    mode: 'shadow',
    labelId: 'Bayangan',
    labelEn: 'Shadow',
    bgGradient: 'linear-gradient(155deg, #F0E8FF 0%, #D9C8FF 100%)',
    accent: '#6D28D9',
    icon: Puzzle,
  },
  {
    mode: 'compare',
    labelId: 'Besar/Kecil',
    labelEn: 'Big/Small',
    bgGradient: 'linear-gradient(155deg, #FCE7FF 0%, #F3BFFF 100%)',
    accent: '#A21CAF',
    icon: Scale,
  },
  {
    mode: 'abc',
    labelId: 'A - Z',
    labelEn: 'A - Z',
    bgGradient: 'linear-gradient(155deg, #FFEDE0 0%, #FFD0AD 100%)',
    accent: '#EA580C',
    icon: Type,
  },
  {
    mode: 'garden',
    labelId: 'Kebun',
    labelEn: 'Garden',
    bgGradient: 'linear-gradient(155deg, #ECFCDA 0%, #C8F29E 100%)',
    accent: '#4D7C0F',
    icon: Sprout,
  },
  {
    mode: 'paint',
    labelId: 'Lukis',
    labelEn: 'Paint',
    bgGradient: 'linear-gradient(155deg, #FFE4EF 0%, #FFBDD9 100%)',
    accent: '#DB2777',
    icon: Paintbrush,
  },
];

export function HomeMap({
  activeMode,
  language,
  weather,
  totalStars,
  soundEnabled,
  bgmEnabled,
  sleepMinutes,
  sleepRemainingSec,
  isNightMode,
  onSelectWorld,
  onCycleWeather,
  onToggleBgm,
  onChangeLanguage,
  onToggleSound,
  onChangeSleepMinutes,
  onToggleNightMode,
}: HomeMapProps) {
  const weatherLabel =
    weather === 'rain'
      ? language === 'id'
        ? 'Hujan'
        : 'Rain'
      : weather === 'snow'
      ? language === 'id'
        ? 'Salju'
        : 'Snow'
      : language === 'id'
      ? 'Cerah'
      : 'Sunny';

  const WeatherIcon =
    weather === 'rain' ? CloudRain : weather === 'snow' ? Snowflake : Sun;

  return (
    <div className={`home-map-overlay ${isNightMode ? 'is-night' : ''}`}>
      <div className="home-map-header">
        <div className="home-map-brand">
          <div className="home-fiore-badge" aria-hidden="true">
            <Sparkles size={18} strokeWidth={2.5} />
          </div>
          <div className="home-map-title-group">
            <h1 className="home-map-title">
              {language === 'id' ? 'Pulau Belajar Fiore' : "Fiore's Learning Island"}
            </h1>
            <p className="home-map-subtitle">
              {language === 'id'
                ? 'Pilih pulau bermain favoritmu!'
                : 'Pick your favorite island world!'}
            </p>
          </div>
        </div>

        <div className="home-map-controls">
          <div className="star-counter-pill" aria-label="Total stars">
            <Star size={16} fill="#F7B500" color="#F7B500" />
            <span>{totalStars}</span>
          </div>

          <button
            type="button"
            className={`weather-toggle-btn weather-${weather}`}
            onClick={onCycleWeather}
            aria-label={language === 'id' ? 'Ganti cuaca' : 'Change weather'}
          >
            <WeatherIcon size={17} strokeWidth={2.4} />
            <span>{weatherLabel}</span>
          </button>

          {isNightMode && (
            <span className="night-badge">
              <Moon size={14} />
            </span>
          )}

          <button
            type="button"
            className={`bgm-quick-btn ${bgmEnabled ? 'on' : 'off'}`}
            onClick={onToggleBgm}
            aria-label={bgmEnabled ? 'Matikan musik latar' : 'Nyalakan musik latar'}
          >
            {bgmEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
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
      </div>

      <div className="home-map-grid">
        {WORLD_CARDS.map((card) => {
          const Icon = card.icon;
          const isCurrent = activeMode === card.mode;
          return (
            <button
              key={card.mode}
              type="button"
              className={`home-world-card ${isCurrent ? 'is-current' : ''}`}
              style={{
                background: card.bgGradient,
                ['--card-accent' as string]: card.accent,
              }}
              onClick={() => onSelectWorld(card.mode)}
            >
              <span className="home-world-icon">
                <Icon size={26} strokeWidth={2.4} />
              </span>
              <span className="home-world-label">
                {language === 'id' ? card.labelId : card.labelEn}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
