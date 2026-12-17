import { BgmTheme, CritterId, LanguageMode, TrafficLightState, VehicleId, WeatherMode } from '../types';
import { XYLOPHONE_KEYS } from '../data/critters';

const CUSTOM_PRAISE_KEY = 'fiore_custom_praise';
const VOICE_PREF_ID_KEY = 'fiore_voice_id';
const VOICE_PREF_EN_KEY = 'fiore_voice_en';

const FEMALE_KEYWORDS = [
  'gadis',
  'damayanti',
  'siti',
  'putri',
  'google bahasa indonesia',
  'samantha',
  'jenny',
  'aria',
  'ava',
  'emma',
  'zira',
  'hazel',
  'karen',
  'serena',
  'susan',
  'female',
  'google us english',
  'google uk english female',
];

const MALE_KEYWORDS = [
  'ardi',
  'andika',
  'david',
  'mark',
  'guy',
  'male',
  'daniel',
  'george',
  'james',
  'ryan',
  'google uk english male',
];

interface BgmStep {
  melody: number | null;
  bass: number | null;
  perc: boolean;
}

const BGM_PATTERNS: Record<BgmTheme, { bpm: number; steps: BgmStep[] }> = {
  meadow: {
    bpm: 112,
    steps: [
      { melody: 523.25, bass: 130.81, perc: true },
      { melody: 659.25, bass: null, perc: false },
      { melody: 783.99, bass: 196.0, perc: true },
      { melody: 659.25, bass: null, perc: false },
      { melody: 880.0, bass: 174.61, perc: true },
      { melody: 783.99, bass: null, perc: false },
      { melody: 659.25, bass: 196.0, perc: true },
      { melody: null, bass: null, perc: false },
      { melody: 587.33, bass: 146.83, perc: true },
      { melody: 659.25, bass: null, perc: false },
      { melody: 698.46, bass: 196.0, perc: true },
      { melody: 587.33, bass: null, perc: false },
      { melody: 659.25, bass: 130.81, perc: true },
      { melody: 523.25, bass: null, perc: false },
      { melody: 783.99, bass: 196.0, perc: true },
      { melody: null, bass: null, perc: false },
    ],
  },
  jungle: {
    bpm: 116,
    steps: [
      { melody: 523.25, bass: 130.81, perc: true },
      { melody: null, bass: null, perc: true },
      { melody: 659.25, bass: 164.81, perc: false },
      { melody: 783.99, bass: null, perc: true },
      { melody: 1046.5, bass: 196.0, perc: true },
      { melody: 880.0, bass: null, perc: false },
      { melody: 783.99, bass: 164.81, perc: true },
      { melody: null, bass: null, perc: false },
      { melody: 698.46, bass: 174.61, perc: true },
      { melody: 659.25, bass: null, perc: false },
      { melody: 587.33, bass: 146.83, perc: true },
      { melody: 659.25, bass: null, perc: true },
      { melody: 783.99, bass: 196.0, perc: true },
      { melody: 587.33, bass: null, perc: false },
      { melody: 523.25, bass: 130.81, perc: true },
      { melody: null, bass: null, perc: false },
    ],
  },
  parade: {
    bpm: 118,
    steps: [
      { melody: 523.25, bass: 130.81, perc: true },
      { melody: 523.25, bass: null, perc: false },
      { melody: 659.25, bass: 196.0, perc: true },
      { melody: 783.99, bass: null, perc: true },
      { melody: 880.0, bass: 174.61, perc: true },
      { melody: 783.99, bass: null, perc: false },
      { melody: 659.25, bass: 130.81, perc: true },
      { melody: null, bass: null, perc: false },
      { melody: 698.46, bass: 174.61, perc: true },
      { melody: 783.99, bass: null, perc: false },
      { melody: 880.0, bass: 196.0, perc: true },
      { melody: 1046.5, bass: null, perc: true },
      { melody: 783.99, bass: 196.0, perc: true },
      { melody: 659.25, bass: null, perc: false },
      { melody: 523.25, bass: 130.81, perc: true },
      { melody: null, bass: null, perc: false },
    ],
  },
  lullaby: {
    bpm: 68,
    steps: [
      { melody: 659.25, bass: 130.81, perc: false },
      { melody: null, bass: null, perc: false },
      { melody: 587.33, bass: null, perc: false },
      { melody: 523.25, bass: 196.0, perc: false },
      { melody: 587.33, bass: 174.61, perc: false },
      { melody: null, bass: null, perc: false },
      { melody: 659.25, bass: 130.81, perc: false },
      { melody: null, bass: null, perc: false },
      { melody: 783.99, bass: 196.0, perc: false },
      { melody: null, bass: null, perc: false },
      { melody: 659.25, bass: null, perc: false },
      { melody: 587.33, bass: 146.83, perc: false },
      { melody: 523.25, bass: 130.81, perc: false },
      { melody: null, bass: null, perc: false },
      { melody: null, bass: null, perc: false },
      { melody: null, bass: null, perc: false },
    ],
  },
};

class SoundEngine {
  private ctx: AudioContext | null = null;
  private bgmGain: GainNode | null = null;
  private enabled = true;
  private bgmEnabled = true;
  private bgmTheme: BgmTheme | null = null;
  private bgmTimer: number | null = null;
  private bgmStepIndex = 0;
  private nextStepTime = 0;
  private duckTimer: number | null = null;
  private activeAudio: HTMLAudioElement | null = null;
  private clipQueueToken = 0;
  private cachedVoices: SpeechSynthesisVoice[] = [];

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.refreshVoices();
      try {
        window.speechSynthesis.addEventListener('voiceschanged', () => {
          this.refreshVoices();
        });
      } catch {
        // Ignore if addEventListener is unsupported on older speechSynthesis
      }
    }
  }

  private refreshVoices(): SpeechSynthesisVoice[] {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
    try {
      const list = window.speechSynthesis.getVoices();
      if (list.length > 0) this.cachedVoices = list;
      return this.cachedVoices;
    } catch {
      return [];
    }
  }

  private scoreVoice(v: SpeechSynthesisVoice, prefix: string): number {
    const name = v.name.toLowerCase();
    const lang = v.lang.toLowerCase();
    let score = 0;

    if (lang.startsWith(prefix)) score += 100;
    else return -500;

    if (
      name.includes('natural') ||
      name.includes('neural') ||
      name.includes('online') ||
      name.includes('google')
    ) {
      score += 55;
    }

    if (FEMALE_KEYWORDS.some((kw) => name.includes(kw))) {
      score += 90;
    }

    if (MALE_KEYWORDS.some((kw) => new RegExp(`\\b${kw}\\b`, 'i').test(name))) {
      score -= 140;
    }

    return score;
  }

  public getAvailableVoices(prefix: 'id' | 'en'): SpeechSynthesisVoice[] {
    const all = this.refreshVoices();
    return all
      .filter((v) => v.lang.toLowerCase().startsWith(prefix))
      .sort((a, b) => this.scoreVoice(b, prefix) - this.scoreVoice(a, prefix));
  }

  public getPreferredVoiceName(prefix: 'id' | 'en'): string {
    try {
      const key = prefix === 'id' ? VOICE_PREF_ID_KEY : VOICE_PREF_EN_KEY;
      return localStorage.getItem(key) ?? '';
    } catch {
      return '';
    }
  }

  public setPreferredVoiceName(prefix: 'id' | 'en', name: string): void {
    try {
      const key = prefix === 'id' ? VOICE_PREF_ID_KEY : VOICE_PREF_EN_KEY;
      if (name) localStorage.setItem(key, name);
      else localStorage.removeItem(key);
    } catch {
      // Ignore storage errors
    }
  }

  private pickBestFemaleVoice(prefix: 'id' | 'en'): SpeechSynthesisVoice | null {
    const candidates = this.getAvailableVoices(prefix);
    const preferred = this.getPreferredVoiceName(prefix);
    if (preferred) {
      const exact = candidates.find((v) => v.name === preferred);
      if (exact) return exact;
    }
    if (candidates.length > 0) return candidates[0];

    // Never return null if a female voice exists in another locale (avoids Windows male default David)
    const all = this.refreshVoices();
    const femaleAny = all
      .filter((v) => FEMALE_KEYWORDS.some((kw) => v.name.toLowerCase().includes(kw)))
      .sort(
        (a, b) =>
          (b.name.toLowerCase().includes('natural') ? 1 : 0) -
          (a.name.toLowerCase().includes('natural') ? 1 : 0)
      );
    return femaleAny[0] ?? null;
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.bgmGain = this.ctx.createGain();
      this.bgmGain.gain.setValueAtTime(0.14, this.ctx.currentTime);
      this.bgmGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public unlock(): void {
    this.ensureContext();
    this.refreshVoices();
  }

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    if (!enabled) {
      this.stopSpeech();
      this.stopBgm();
    } else if (this.bgmEnabled && this.bgmTheme) {
      this.startBgm(this.bgmTheme);
    }
  }

  public setBgmEnabled(enabled: boolean): void {
    this.bgmEnabled = enabled;
    if (!enabled) {
      this.stopBgmLoopOnly();
    } else if (this.enabled && this.bgmTheme) {
      this.startBgm(this.bgmTheme);
    }
  }

  public isBgmEnabled(): boolean {
    return this.bgmEnabled;
  }

  public startBgm(theme: BgmTheme): void {
    this.bgmTheme = theme;
    if (!this.enabled || !this.bgmEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    if (this.bgmTimer !== null) {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }

    this.nextStepTime = ctx.currentTime + 0.08;
    const scheduleAheadSec = 0.22;

    this.bgmTimer = window.setInterval(() => {
      if (!this.ctx || !this.bgmGain || !this.enabled || !this.bgmEnabled || !this.bgmTheme) {
        return;
      }
      const pattern = BGM_PATTERNS[this.bgmTheme];
      const stepDuration = 60 / pattern.bpm / 2; // 8th-note steps

      while (this.nextStepTime < this.ctx.currentTime + scheduleAheadSec) {
        const step = pattern.steps[this.bgmStepIndex % pattern.steps.length];
        this.scheduleBgmStep(this.ctx, this.bgmGain, step, this.nextStepTime, stepDuration);
        this.nextStepTime += stepDuration;
        this.bgmStepIndex = (this.bgmStepIndex + 1) % pattern.steps.length;
      }
    }, 65);
  }

  private stopBgmLoopOnly(): void {
    if (this.bgmTimer !== null) {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  public stopBgm(): void {
    this.bgmTheme = null;
    this.stopBgmLoopOnly();
  }

  private restoreBgm(): void {
    if (this.duckTimer !== null) {
      window.clearTimeout(this.duckTimer);
      this.duckTimer = null;
    }
    if (this.ctx && this.bgmGain && this.bgmEnabled) {
      this.bgmGain.gain.setTargetAtTime(0.14, this.ctx.currentTime, 0.25);
    }
  }

  private duckBgm(durationMs = 1350): void {
    if (!this.ctx || !this.bgmGain || !this.bgmEnabled) return;
    const now = this.ctx.currentTime;
    this.bgmGain.gain.cancelScheduledValues(now);
    this.bgmGain.gain.setTargetAtTime(0.038, now, 0.06);

    if (this.duckTimer !== null) window.clearTimeout(this.duckTimer);
    this.duckTimer = window.setTimeout(() => {
      this.duckTimer = null;
      if (this.ctx && this.bgmGain && this.bgmEnabled) {
        this.bgmGain.gain.setTargetAtTime(0.14, this.ctx.currentTime, 0.22);
      }
    }, durationMs);
  }

  private scheduleBgmStep(
    ctx: AudioContext,
    dest: AudioNode,
    step: BgmStep,
    when: number,
    dur: number
  ): void {
    // Warm marimba/kalimba melody
    if (step.melody) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = this.bgmTheme === 'lullaby' ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(step.melody, when);
      gain.gain.setValueAtTime(0.001, when);
      gain.gain.linearRampToValueAtTime(0.24, when + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, when + dur * 1.45);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(when);
      osc.stop(when + dur * 1.5);
    }

    // Soft bouncy bass pluck
    if (step.bass) {
      const bassOsc = ctx.createOscillator();
      const bassGain = ctx.createGain();
      bassOsc.type = 'sine';
      bassOsc.frequency.setValueAtTime(step.bass, when);
      bassGain.gain.setValueAtTime(0.001, when);
      bassGain.gain.linearRampToValueAtTime(0.32, when + 0.02);
      bassGain.gain.exponentialRampToValueAtTime(0.001, when + dur * 1.7);
      bassOsc.connect(bassGain);
      bassGain.connect(dest);
      bassOsc.start(when);
      bassOsc.stop(when + dur * 1.75);
    }

    // Light woodblock/shaker pulse
    if (step.perc) {
      const pOsc = ctx.createOscillator();
      const pGain = ctx.createGain();
      pOsc.type = 'triangle';
      pOsc.frequency.setValueAtTime(920, when);
      pOsc.frequency.exponentialRampToValueAtTime(420, when + 0.03);
      pGain.gain.setValueAtTime(0.001, when);
      pGain.gain.linearRampToValueAtTime(0.06, when + 0.004);
      pGain.gain.exponentialRampToValueAtTime(0.001, when + 0.035);
      pOsc.connect(pGain);
      pGain.connect(dest);
      pOsc.start(when);
      pOsc.stop(when + 0.04);
    }
  }

  public stopSpeech(): void {
    this.clipQueueToken += 1;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore
      }
    }
    if (this.activeAudio) {
      this.activeAudio.pause();
      this.activeAudio.currentTime = 0;
      this.activeAudio = null;
    }
  }

  public playVoiceClip(
    keys: string | string[],
    fallbackId: string,
    fallbackEn: string,
    lang: LanguageMode,
    onComplete?: () => void
  ): void {
    if (!this.enabled) return;
    const keyList = Array.isArray(keys) ? keys : [keys];

    // If parent explicitly picked a custom browser TTS voice, honor it
    const activePref =
      lang === 'en' ? this.getPreferredVoiceName('en') : this.getPreferredVoiceName('id');
    if (activePref) {
      this.speak(fallbackId, fallbackEn, lang, onComplete);
      return;
    }

    this.stopSpeech();
    const token = ++this.clipQueueToken;

    const urls: string[] = [];
    if (lang === 'id') {
      keyList.forEach((k) => urls.push(`/audio/id/${k}.mp3`));
    } else if (lang === 'en') {
      keyList.forEach((k) => urls.push(`/audio/en/${k}.mp3`));
    } else {
      keyList.forEach((k) => urls.push(`/audio/id/${k}.mp3`));
      keyList.forEach((k) => urls.push(`/audio/en/${k}.mp3`));
    }

    this.duckBgm(urls.length * 18000);

    const playNext = (idx: number) => {
      if (token !== this.clipQueueToken || !this.enabled) return;
      if (idx >= urls.length) {
        this.restoreBgm();
        onComplete?.();
        return;
      }
      const audio = new Audio(urls[idx]);
      audio.volume = 1.0;
      this.activeAudio = audio;
      audio.onended = () => {
        if (token === this.clipQueueToken) {
          playNext(idx + 1);
        }
      };
      audio.onerror = () => {
        if (token === this.clipQueueToken) {
          this.speak(fallbackId, fallbackEn, lang, onComplete);
        }
      };
      void audio.play().catch(() => {
        if (token === this.clipQueueToken) {
          this.speak(fallbackId, fallbackEn, lang, onComplete);
        }
      });
    };

    playNext(0);
  }

  public speak(
    textId: string,
    textEn: string,
    lang: LanguageMode,
    onComplete?: () => void
  ): void {
    if (!this.enabled) return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      onComplete?.();
      return;
    }

    this.duckBgm(lang === 'both' ? 18000 : 12000);

    try {
      const synth = window.speechSynthesis;
      synth.cancel();

      const buildUtterance = (text: string, langCode: string, prefix: 'id' | 'en') => {
        const utt = new SpeechSynthesisUtterance(text);
        utt.lang = langCode;
        const voice = this.pickBestFemaleVoice(prefix);
        if (voice) utt.voice = voice;

        const isNatural = Boolean(
          voice && /google|natural|neural|online/i.test(voice.name)
        );
        utt.rate = isNatural ? 1.0 : 0.98;
        utt.pitch = isNatural ? 1.06 : 1.12;
        utt.volume = 1;
        return utt;
      };

      const utterances: SpeechSynthesisUtterance[] = [];
      if (lang === 'id') {
        utterances.push(buildUtterance(textId, 'id-ID', 'id'));
      } else if (lang === 'en') {
        utterances.push(buildUtterance(textEn, 'en-US', 'en'));
      } else {
        utterances.push(buildUtterance(textId, 'id-ID', 'id'));
        if (textEn.trim().toLowerCase() !== textId.trim().toLowerCase()) {
          utterances.push(buildUtterance(textEn, 'en-US', 'en'));
        }
      }

      const last = utterances[utterances.length - 1];
      if (last) {
        last.onend = () => {
          this.restoreBgm();
          onComplete?.();
        };
        last.onerror = () => {
          this.restoreBgm();
          onComplete?.();
        };
      }
      utterances.forEach((utt) => synth.speak(utt));
    } catch {
      this.restoreBgm();
      onComplete?.();
    }
  }

  public hasCustomPraise(): boolean {
    try {
      return Boolean(localStorage.getItem(CUSTOM_PRAISE_KEY));
    } catch {
      return false;
    }
  }

  public getCustomPraiseData(): string | null {
    try {
      return localStorage.getItem(CUSTOM_PRAISE_KEY);
    } catch {
      return null;
    }
  }

  public saveCustomPraiseData(dataUrl: string): boolean {
    try {
      localStorage.setItem(CUSTOM_PRAISE_KEY, dataUrl);
      return true;
    } catch {
      return false;
    }
  }

  public clearCustomPraise(): void {
    try {
      localStorage.removeItem(CUSTOM_PRAISE_KEY);
    } catch {
      // Ignore
    }
  }

  public playCustomPraiseOrFallback(
    fallbackId: string,
    fallbackEn: string,
    lang: LanguageMode,
    fallbackClipKeys: string | string[] = 'praise_generic'
  ): void {
    if (!this.enabled) return;
    const dataUrl = this.getCustomPraiseData();
    if (dataUrl) {
      try {
        this.stopSpeech();
        this.duckBgm(2600);
        const audio = new Audio(dataUrl);
        this.activeAudio = audio;
        void audio.play().catch(() => {
          this.playVoiceClip(fallbackClipKeys, fallbackId, fallbackEn, lang);
        });
        return;
      } catch {
        // Fallback
      }
    }
    this.playVoiceClip(fallbackClipKeys, fallbackId, fallbackEn, lang);
  }

  private playTone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType = 'sine',
    gainPeak = 0.22,
    delay = 0,
    filterFreq?: number
  ): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(40, freqStart), start);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), start + duration);

    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(gainPeak, start + Math.min(0.04, duration * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.001, start + duration);

    if (filterFreq) {
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(filterFreq, start);
      osc.connect(filter);
      filter.connect(gain);
    } else {
      osc.connect(gain);
    }

    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + duration + 0.03);
  }

  public playUiPop(): void {
    this.playTone(440, 700, 0.09, 'sine', 0.16);
  }

  public playFioreGiggle(): void {
    this.playTone(587, 740, 0.1, 'sine', 0.18, 0);
    this.playTone(740, 880, 0.1, 'sine', 0.18, 0.11);
    this.playTone(880, 1046, 0.15, 'triangle', 0.16, 0.22);
  }

  public playPetPurr(): void {
    this.playTone(523, 659, 0.11, 'sine', 0.15, 0);
    this.playTone(659, 784, 0.12, 'sine', 0.16, 0.1);
    this.playTone(784, 987, 0.15, 'triangle', 0.14, 0.2);
  }

  public playMunch(): void {
    this.playTone(320, 180, 0.08, 'triangle', 0.2, 0);
    this.playTone(360, 210, 0.08, 'triangle', 0.2, 0.11);
    this.playTone(440, 660, 0.14, 'sine', 0.18, 0.23);
  }

  public playEggCrack(): void {
    this.playTone(520, 240, 0.06, 'square', 0.12, 0, 1200);
    this.playTone(640, 320, 0.07, 'square', 0.12, 0.08, 1200);
    this.playTone(523, 784, 0.18, 'triangle', 0.2, 0.18);
    this.playTone(784, 1046, 0.22, 'sine', 0.2, 0.32);
  }

  public playBalloonPop(): void {
    this.playTone(340, 95, 0.08, 'sawtooth', 0.2, 0, 900);
    this.playTone(680, 1180, 0.14, 'sine', 0.16, 0.05);
  }

  public playXylophoneNote(keyIndex: number): void {
    const item = XYLOPHONE_KEYS[Math.max(0, Math.min(XYLOPHONE_KEYS.length - 1, keyIndex))];
    this.playTone(item.freq, item.freq * 1.005, 0.36, 'triangle', 0.25, 0);
    this.playTone(item.freq * 2, item.freq * 2, 0.14, 'sine', 0.09, 0.01);
  }

  public playDrumHit(isHigh = false): void {
    const startFreq = isHigh ? 240 : 160;
    const endFreq = isHigh ? 110 : 72;
    this.playTone(startFreq, endFreq, 0.18, 'sine', 0.28, 0);
    this.playTone(startFreq * 1.8, endFreq * 1.4, 0.06, 'triangle', 0.12, 0);
  }

  public playCountNote(count: number): void {
    const scale = [
      523.25, 587.33, 659.25, 698.46, 783.99,
      880.0, 987.77, 1046.5, 1174.66, 1318.51,
    ];
    const freq = scale[Math.max(0, Math.min(scale.length - 1, count - 1))];
    this.playTone(freq, freq * 1.015, 0.26, 'triangle', 0.24, 0);
    this.playTone(freq * 2, freq * 2, 0.16, 'sine', 0.09, 0.02);
  }

  public playCelebration(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, n * 1.03, 0.18, 'triangle', 0.2, idx * 0.09);
    });
  }

  public playSoftTryAgain(): void {
    this.playTone(440, 520, 0.14, 'sine', 0.14, 0);
  }

  public playLullaby(): void {
    const notes = [523.25, 493.88, 440, 392];
    notes.forEach((n, idx) => {
      this.playTone(n, n * 0.99, 0.38, 'sine', 0.12, idx * 0.32);
    });
  }

  public playTrafficChime(state: TrafficLightState): void {
    if (state === 'green') {
      this.playTone(523.25, 587.33, 0.11, 'triangle', 0.19, 0);
      this.playTone(659.25, 783.99, 0.14, 'triangle', 0.2, 0.11);
      this.playTone(783.99, 1046.5, 0.18, 'sine', 0.18, 0.23);
    } else if (state === 'yellow') {
      this.playTone(587.33, 554.37, 0.16, 'sine', 0.16, 0);
      this.playTone(523.25, 493.88, 0.18, 'sine', 0.15, 0.17);
    } else {
      this.playTone(480, 210, 0.24, 'triangle', 0.2, 0, 900);
    }
  }

  public playBubbleWash(): void {
    const pops = [520, 660, 780, 920, 1080];
    pops.forEach((f, idx) => {
      this.playTone(f * 0.85, f * 1.18, 0.085, 'sine', 0.17, idx * 0.075);
    });
  }

  public playToothbrushScrub(): void {
    [0, 1, 2, 3].forEach((idx) => {
      const f = idx % 2 === 0 ? 720 : 960;
      const next = idx % 2 === 0 ? 960 : 720;
      this.playTone(f, next, 0.07, 'triangle', 0.14, idx * 0.085);
    });
    this.playTone(1046.5, 1318.5, 0.2, 'sine', 0.18, 0.36);
  }

  public playBellRing(): void {
    this.playTone(1567.98, 1580, 0.16, 'sine', 0.18, 0);
    this.playTone(3135.96, 3140, 0.12, 'sine', 0.09, 0.01);
    this.playTone(1567.98, 1580, 0.22, 'sine', 0.18, 0.13);
    this.playTone(3135.96, 3140, 0.16, 'sine', 0.09, 0.14);
  }

  public playRubberDuckSqueak(): void {
    this.playTone(720, 1250, 0.09, 'triangle', 0.22, 0);
    this.playTone(1250, 880, 0.11, 'triangle', 0.18, 0.08);
  }

  public playBubblePop(): void {
    this.playTone(480, 1080, 0.08, 'sine', 0.22, 0);
    this.playTone(1180, 1480, 0.05, 'sine', 0.11, 0.04);
  }

  public playYarnBounce(): void {
    this.playTone(300, 540, 0.11, 'sine', 0.2, 0);
    this.playTone(540, 380, 0.12, 'triangle', 0.16, 0.09);
  }

  public playSparkleShine(): void {
    [1046.5, 1318.51, 1567.98, 2093.0].forEach((freq, idx) => {
      this.playTone(freq, freq * 1.02, 0.16, 'sine', 0.16, idx * 0.065);
    });
  }

  public playGiggleTickle(): void {
    [587.33, 783.99, 659.25, 987.77].forEach((freq, idx) => {
      this.playTone(freq, freq * 1.12, 0.09, 'triangle', 0.18, idx * 0.075);
    });
  }

  public playSoftWake(): void {
    [440, 554.37, 659.25].forEach((freq, idx) => {
      this.playTone(freq, freq * 1.02, 0.18, 'sine', 0.15, idx * 0.1);
    });
  }

  public playWetShake(): void {
    [460, 620, 520, 740, 580, 840, 680, 960].forEach((freq, idx) => {
      this.playTone(freq, freq * 1.28, 0.08, 'sine', 0.15, idx * 0.095);
    });
  }

  public playSoftYawn(): void {
    this.playTone(520, 360, 0.42, 'sine', 0.09, 0);
  }

  public playSoftStretch(): void {
    this.playTone(392, 523.25, 0.36, 'sine', 0.08, 0);
  }

  public playSneezeChime(): void {
    this.playTone(420, 620, 0.14, 'sine', 0.17, 0);
    this.playTone(880, 520, 0.16, 'triangle', 0.2, 0.16);
  }

  public playPageTurn(): void {
    this.playTone(523.25, 587.33, 0.14, 'sine', 0.16, 0);
    this.playTone(659.25, 783.99, 0.2, 'triangle', 0.16, 0.12);
  }

  public playTwinkleChime(): void {
    this.playTone(880, 1046.5, 0.22, 'sine', 0.08, 0);
    this.playTone(1318.51, 1567.98, 0.28, 'sine', 0.07, 0.11);
  }

  public playAbcChime(): void {
    this.playTone(523.25, 523.25, 0.11, 'triangle', 0.18, 0);
    this.playTone(659.25, 659.25, 0.11, 'triangle', 0.18, 0.09);
    this.playTone(783.99, 1046.5, 0.18, 'sine', 0.18, 0.18);
  }

  public playGardenPluck(): void {
    this.playTone(360, 780, 0.12, 'sine', 0.2, 0);
    this.playTone(784, 987.77, 0.16, 'triangle', 0.18, 0.09);
  }

  public playPaintStamp(): void {
    this.playTone(280, 580, 0.1, 'triangle', 0.2, 0);
    this.playTone(880, 1046.5, 0.13, 'sine', 0.16, 0.08);
  }

  public playWeatherSound(weather: WeatherMode): void {
    if (weather === 'rain') {
      [740, 620, 880, 540, 790].forEach((f, idx) => {
        this.playTone(f, f * 0.72, 0.08, 'sine', 0.15, idx * 0.065);
      });
    } else if (weather === 'snow') {
      [1046.5, 1318.5, 1567.98].forEach((f, idx) => {
        this.playTone(f, f * 1.02, 0.22, 'sine', 0.14, idx * 0.09);
      });
    } else {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
        this.playTone(f, f * 1.01, 0.18, 'triangle', 0.16, idx * 0.07);
      });
    }
  }

  public playPropPop(): void {
    this.playTone(587.33, 880, 0.12, 'sine', 0.18, 0);
    this.playTone(880, 1174.66, 0.14, 'triangle', 0.16, 0.08);
  }

  public playVehicleSound(id: VehicleId): void {
    this.duckBgm(900);
    switch (id) {
      case 'car':
        this.playTone(540, 540, 0.11, 'triangle', 0.2, 0);
        this.playTone(680, 680, 0.14, 'triangle', 0.2, 0.14);
        break;
      case 'train':
        this.playTone(440, 440, 0.22, 'sawtooth', 0.14, 0, 1200);
        this.playTone(554, 554, 0.26, 'sawtooth', 0.14, 0.25, 1300);
        break;
      case 'plane':
        this.playTone(220, 640, 0.34, 'sine', 0.18, 0);
        this.playTone(640, 360, 0.28, 'sine', 0.14, 0.32);
        break;
      case 'firetruck':
        this.playTone(580, 780, 0.22, 'sine', 0.16, 0);
        this.playTone(780, 580, 0.22, 'sine', 0.16, 0.22);
        this.playTone(580, 780, 0.2, 'sine', 0.16, 0.44);
        break;
      case 'boat':
        this.playTone(175, 160, 0.32, 'sawtooth', 0.15, 0, 480);
        this.playTone(220, 200, 0.34, 'sawtooth', 0.14, 0.36, 520);
        break;
    }
  }

  public playCritterSound(id: CritterId): void {
    this.duckBgm(800);
    switch (id) {
      case 'cat':
        this.playTone(520, 790, 0.16, 'triangle', 0.2, 0);
        this.playTone(790, 440, 0.24, 'triangle', 0.2, 0.15);
        break;
      case 'dog':
        this.playTone(320, 460, 0.11, 'triangle', 0.22, 0);
        this.playTone(340, 490, 0.12, 'triangle', 0.22, 0.16);
        break;
      case 'cow':
        this.playTone(155, 130, 0.45, 'sawtooth', 0.16, 0, 520);
        this.playTone(130, 118, 0.32, 'sawtooth', 0.13, 0.42, 460);
        break;
      case 'duck':
        this.playTone(430, 310, 0.12, 'sawtooth', 0.15, 0, 1100);
        this.playTone(450, 300, 0.13, 'sawtooth', 0.15, 0.17, 1100);
        break;
      case 'elephant':
        this.playTone(260, 540, 0.24, 'sawtooth', 0.16, 0, 1400);
        this.playTone(540, 460, 0.26, 'sawtooth', 0.14, 0.22, 1300);
        break;
      case 'lion':
        this.playTone(210, 115, 0.48, 'sawtooth', 0.18, 0, 650);
        this.playTone(150, 100, 0.28, 'triangle', 0.16, 0.2, 500);
        break;
      case 'rabbit':
        this.playTone(300, 620, 0.12, 'sine', 0.2, 0);
        this.playTone(340, 720, 0.13, 'sine', 0.2, 0.16);
        break;
      case 'panda':
        this.playTone(380, 520, 0.11, 'sine', 0.18, 0);
        this.playTone(520, 640, 0.13, 'sine', 0.18, 0.14);
        break;
      case 'giraffe':
        this.playTone(340, 480, 0.14, 'sine', 0.18, 0);
        this.playTone(460, 560, 0.18, 'sine', 0.16, 0.16);
        break;
      case 'monkey':
        this.playTone(460, 740, 0.11, 'triangle', 0.2, 0);
        this.playTone(680, 960, 0.12, 'triangle', 0.2, 0.14);
        break;
      case 'sheep':
        this.playTone(310, 290, 0.12, 'sawtooth', 0.14, 0, 950);
        this.playTone(330, 280, 0.14, 'sawtooth', 0.14, 0.14, 950);
        this.playTone(315, 275, 0.18, 'sawtooth', 0.13, 0.29, 900);
        break;
      case 'penguin':
        this.playTone(520, 430, 0.11, 'triangle', 0.19, 0);
        this.playTone(560, 460, 0.13, 'triangle', 0.19, 0.14);
        break;
      case 'frog':
        this.playTone(190, 340, 0.11, 'sawtooth', 0.16, 0, 720);
        this.playTone(210, 390, 0.13, 'sawtooth', 0.16, 0.18, 760);
        break;
      case 'chicken':
        this.playTone(540, 720, 0.08, 'triangle', 0.19, 0);
        this.playTone(620, 820, 0.08, 'triangle', 0.19, 0.11);
        this.playTone(700, 940, 0.18, 'triangle', 0.2, 0.22);
        break;
      case 'zebra':
        this.playTone(520, 780, 0.13, 'sawtooth', 0.14, 0, 1250);
        this.playTone(760, 460, 0.22, 'sawtooth', 0.14, 0.14, 1150);
        break;
      case 'turtle':
        this.playTone(280, 340, 0.16, 'sine', 0.18, 0);
        this.playTone(340, 420, 0.18, 'sine', 0.18, 0.18);
        break;
      case 'trex':
        this.playTone(190, 95, 0.42, 'sawtooth', 0.19, 0, 580);
        this.playTone(240, 115, 0.3, 'sawtooth', 0.15, 0.18, 680);
        break;
      case 'triceratops':
        this.playTone(165, 195, 0.22, 'sawtooth', 0.15, 0, 520);
        this.playTone(195, 140, 0.3, 'triangle', 0.18, 0.2);
        break;
      case 'brachiosaurus':
        this.playTone(290, 410, 0.35, 'sine', 0.18, 0);
        this.playTone(410, 350, 0.32, 'sine', 0.16, 0.33);
        break;
      case 'stegosaurus':
        this.playTone(180, 95, 0.14, 'triangle', 0.24, 0);
        this.playTone(160, 85, 0.14, 'triangle', 0.24, 0.18);
        this.playTone(320, 420, 0.16, 'sine', 0.16, 0.35);
        break;
      case 'pterodactyl':
        this.playTone(680, 1120, 0.14, 'sine', 0.18, 0);
        this.playTone(1040, 760, 0.16, 'triangle', 0.16, 0.14);
        break;
      case 'ankylosaurus':
        this.playTone(150, 85, 0.16, 'triangle', 0.24, 0);
        this.playTone(360, 540, 0.18, 'sine', 0.16, 0.16);
        break;
    }
  }
}

export const soundEngine = new SoundEngine();
