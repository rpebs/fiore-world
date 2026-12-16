import { useEffect, useRef, useState } from 'react';
import {
  Check,
  Download,
  Gamepad2,
  Maximize2,
  Mic,
  Minimize2,
  Moon,
  Music,
  Play,
  Settings,
  Square,
  Sun,
  Trash2,
  Volume2,
  VolumeX,
  WifiOff,
  X,
} from 'lucide-react';
import { LanguageMode } from '../../types';
import { soundEngine } from '../../audio/soundEngine';

interface ParentGateProps {
  language: LanguageMode;
  soundEnabled: boolean;
  bgmEnabled: boolean;
  sleepMinutes: number;
  sleepRemainingSec: number | null;
  isNightMode: boolean;
  onChangeLanguage: (lang: LanguageMode) => void;
  onToggleSound: () => void;
  onToggleBgm: () => void;
  onChangeSleepMinutes: (minutes: number) => void;
  onToggleNightMode: () => void;
}

const HOLD_DURATION_MS = 2000;

export function ParentGate({
  language,
  soundEnabled,
  bgmEnabled,
  sleepMinutes,
  sleepRemainingSec,
  isNightMode,
  onChangeLanguage,
  onToggleSound,
  onToggleBgm,
  onChangeSleepMinutes,
  onToggleNightMode,
}: ParentGateProps) {
  const [holdProgress, setHoldProgress] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const [hasCustomPraise, setHasCustomPraise] = useState(() => soundEngine.hasCustomPraise());
  const [isRecording, setIsRecording] = useState(false);
  const [micStatus, setMicStatus] = useState<string | null>(null);
  const [offlineCaching, setOfflineCaching] = useState(false);
  const [offlineStatus, setOfflineStatus] = useState<string | null>(null);
  const [offlineDone, setOfflineDone] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const voicePrefix: 'id' | 'en' = language === 'en' ? 'en' : 'id';
  const [selectedVoice, setSelectedVoice] = useState(() =>
    soundEngine.getPreferredVoiceName(voicePrefix)
  );

  const holdRafRef = useRef<number | null>(null);
  const holdStartRef = useRef<number>(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setVoices(soundEngine.getAvailableVoices(voicePrefix));
    setSelectedVoice(soundEngine.getPreferredVoiceName(voicePrefix));
  }, [isOpen, voicePrefix]);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
      if (holdRafRef.current) cancelAnimationFrame(holdRafRef.current);
      if (recordTimerRef.current) window.clearTimeout(recordTimerRef.current);
    };
  }, []);

  const stopHold = () => {
    if (holdRafRef.current) {
      cancelAnimationFrame(holdRafRef.current);
      holdRafRef.current = null;
    }
    setHoldProgress(0);
  };

  const startHold = () => {
    stopHold();
    holdStartRef.current = performance.now();

    const tick = (now: number) => {
      const elapsed = now - holdStartRef.current;
      const pct = Math.min(1, elapsed / HOLD_DURATION_MS);
      setHoldProgress(pct);
      if (pct >= 1) {
        stopHold();
        setIsOpen(true);
        return;
      }
      holdRafRef.current = requestAnimationFrame(tick);
    };

    holdRafRef.current = requestAnimationFrame(tick);
  };

  const toggleFullscreen = async () => {
    const el = document.documentElement as HTMLElement & {
      webkitRequestFullscreen?: () => Promise<void> | void;
    };
    const doc = document as Document & {
      webkitFullscreenElement?: Element | null;
      webkitExitFullscreen?: () => Promise<void> | void;
    };
    try {
      if (!doc.fullscreenElement && !doc.webkitFullscreenElement) {
        await (el.requestFullscreen?.() ?? el.webkitRequestFullscreen?.());
        const orientation = screen.orientation as ScreenOrientation & {
          lock?: (orientation: string) => Promise<void>;
        };
        orientation?.lock?.('landscape')?.catch(() => {});
      } else {
        await (doc.exitFullscreen?.() ?? doc.webkitExitFullscreen?.());
      }
    } catch {
      // Fullscreen may be blocked by browser policy
    }
  };

  const startRecording = async () => {
    if (isRecording) {
      mediaRecorderRef.current?.stop();
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setMicStatus('Browser belum mendukung rekam suara.');
      return;
    }
    try {
      setMicStatus(null);
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const chunks: BlobPart[] = [];
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunks.push(ev.data);
      };

      recorder.onstop = () => {
        stream.getTracks().forEach((tr) => tr.stop());
        if (recordTimerRef.current) window.clearTimeout(recordTimerRef.current);
        setIsRecording(false);

        const blob = new Blob(chunks, { type: recorder.mimeType || 'audio/webm' });
        const reader = new FileReader();
        reader.onloadend = () => {
          if (typeof reader.result === 'string') {
            const saved = soundEngine.saveCustomPraiseData(reader.result);
            setHasCustomPraise(saved);
            setMicStatus(saved ? 'Suara pujian tersimpan!' : 'Gagal menyimpan audio.');
          }
        };
        reader.readAsDataURL(blob);
      };

      recorder.start();
      setIsRecording(true);
      setMicStatus('Merekam... (maks 4 detik)');

      recordTimerRef.current = window.setTimeout(() => {
        if (recorder.state === 'recording') {
          recorder.stop();
        }
      }, 4000);
    } catch {
      setIsRecording(false);
      setMicStatus('Izin mikrofon ditolak atau tidak tersedia.');
    }
  };

  const clearPraise = () => {
    soundEngine.clearCustomPraise();
    setHasCustomPraise(false);
    setMicStatus('Rekaman dihapus.');
  };

  const cacheAllOfflineAudio = async () => {
    if (offlineCaching) return;
    if (!('caches' in window)) {
      setOfflineStatus('Browser ini belum mendukung penyimpanan cache offline.');
      return;
    }
    setOfflineCaching(true);
    setOfflineDone(false);
    setOfflineStatus('Menyiapkan daftar suara...');
    try {
      const resp = await fetch('/audio/manifest.json');
      if (!resp.ok) throw new Error('Manifest tidak ditemukan');
      const data = (await resp.json()) as { id?: string[]; en?: string[] };
      const allUrls = [...(data.id ?? []), ...(data.en ?? [])];
      const cache = await caches.open('fiore-audio-v1');
      let done = 0;
      const batchSize = 8;
      for (let i = 0; i < allUrls.length; i += batchSize) {
        const batch = allUrls.slice(i, i + batchSize);
        await Promise.all(
          batch.map(async (url) => {
            const exists = await cache.match(url);
            if (!exists) {
              const r = await fetch(url);
              if (r.ok) await cache.put(url, r);
            }
          })
        );
        done = Math.min(allUrls.length, i + batch.length);
        setOfflineStatus(`Menyimpan ${done}/${allUrls.length} suara...`);
      }
      setOfflineDone(true);
      setOfflineStatus(`Tersimpan Offline (${allUrls.length} suara)! Siap tanpa internet.`);
    } catch {
      setOfflineStatus('Gagal mengunduh semua suara. Pastikan terhubung internet.');
    } finally {
      setOfflineCaching(false);
    }
  };

  const formatCountdown = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const circumference = 2 * Math.PI * 20;

  return (
    <>
      <button
        type="button"
        className="parent-hold-btn"
        aria-label="Pengaturan Orang Tua (tahan 2 detik)"
        title="Tahan 2 detik untuk Pengaturan Orang Tua"
        onPointerDown={startHold}
        onPointerUp={stopHold}
        onPointerLeave={stopHold}
        onPointerCancel={stopHold}
        onContextMenu={(e) => e.preventDefault()}
      >
        <svg className="hold-ring" viewBox="0 0 48 48">
          <circle cx="24" cy="24" r="20" className="hold-ring-bg" />
          <circle
            cx="24"
            cy="24"
            r="20"
            className="hold-ring-fg"
            style={{
              strokeDasharray: circumference,
              strokeDashoffset: circumference * (1 - holdProgress),
            }}
          />
        </svg>
        <Settings size={20} />
      </button>

      {isOpen && (
        <div className="parent-modal-backdrop" onClick={() => setIsOpen(false)}>
          <div className="parent-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="parent-modal-header">
              <div>
                <h2>Mode Orang Tua — Dunia Fiore</h2>
                <p>Aman dari sentuhan tak sengaja si kecil</p>
              </div>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setIsOpen(false)}
                aria-label="Tutup"
              >
                <X size={22} />
              </button>
            </div>

            <div className="parent-modal-body">
              <div className="parent-section">
                <label className="parent-label">Bahasa Suara</label>
                <div className="pill-group">
                  {(
                    [
                      { id: 'id', label: 'Indonesia' },
                      { id: 'en', label: 'English' },
                      { id: 'both', label: 'ID + EN' },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className={`pill-btn ${language === item.id ? 'active' : ''}`}
                      onClick={() => onChangeLanguage(item.id)}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="parent-section">
                <label className="parent-label">Pilihan Suara Wanita / Narator</label>
                <div className="voice-picker-row">
                  <select
                    className="voice-select"
                    value={selectedVoice}
                    onChange={(e) => {
                      const val = e.target.value;
                      setSelectedVoice(val);
                      soundEngine.setPreferredVoiceName(voicePrefix, val);
                    }}
                  >
                    <option value="">Otomatis (Suara Wanita Terbaik)</option>
                    {voices.map((v) => (
                      <option key={v.name} value={v.name}>
                        {v.name} ({v.lang})
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    className="pill-btn active"
                    onClick={() =>
                      soundEngine.playVoiceClip(
                        'test_voice',
                        'Hai Fiore sayang! Coba cari Kucing ya!',
                        'Hi sweet Fiore! Try to find the Cat!',
                        language
                      )
                    }
                  >
                    <Play size={16} />
                    <span>Tes Suara</span>
                  </button>
                </div>
              </div>

              <div className="parent-section row-split">
                <div>
                  <label className="parent-label">Suara &amp; Musik</label>
                  <div className="pill-group">
                    <button
                      type="button"
                      className={`pill-btn ${soundEnabled ? 'active' : ''}`}
                      onClick={onToggleSound}
                    >
                      {soundEnabled ? <Volume2 size={17} /> : <VolumeX size={17} />}
                      <span>{soundEnabled ? 'Suara Aktif' : 'Suara Mati'}</span>
                    </button>
                    <button
                      type="button"
                      className={`pill-btn ${bgmEnabled ? 'active' : ''}`}
                      onClick={onToggleBgm}
                    >
                      <Music size={17} />
                      <span>{bgmEnabled ? 'BGM On' : 'BGM Off'}</span>
                    </button>
                  </div>
                </div>

                <div>
                  <label className="parent-label">Layar Penuh</label>
                  <button
                    type="button"
                    className={`pill-btn ${isFullscreen ? 'active' : ''}`}
                    onClick={toggleFullscreen}
                  >
                    {isFullscreen ? <Minimize2 size={17} /> : <Maximize2 size={17} />}
                    <span>{isFullscreen ? 'Keluar Fullscreen' : 'Fullscreen'}</span>
                  </button>
                </div>
              </div>

              <div className="parent-section">
                <div className="label-row">
                  <label className="parent-label">Timer Istirahat (Sleep Mode)</label>
                  {sleepRemainingSec !== null && !isNightMode && (
                    <span className="countdown-chip">
                      Sisa {formatCountdown(sleepRemainingSec)}
                    </span>
                  )}
                </div>
                <div className="pill-group">
                  {[0, 5, 10, 15].map((mins) => (
                    <button
                      key={mins}
                      type="button"
                      className={`pill-btn ${sleepMinutes === mins ? 'active' : ''}`}
                      onClick={() => onChangeSleepMinutes(mins)}
                    >
                      {mins === 0 ? 'Mati' : `${mins} Menit`}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  className={`night-toggle-btn ${isNightMode ? 'active' : ''}`}
                  onClick={onToggleNightMode}
                >
                  {isNightMode ? <Sun size={18} /> : <Moon size={18} />}
                  <span>
                    {isNightMode ? 'Bangunkan Dunia Fiore' : 'Coba Mode Tidur Sekarang'}
                  </span>
                </button>
              </div>

              <div className="parent-section">
                <label className="parent-label">
                  Rekam Pujian Mama / Papa (diputar saat Fiore berhasil!)
                </label>
                <div className="pill-group">
                  <button
                    type="button"
                    className={`pill-btn ${isRecording ? 'recording' : ''}`}
                    onClick={startRecording}
                  >
                    {isRecording ? <Square size={16} /> : <Mic size={16} />}
                    <span>{isRecording ? 'Stop Rekam' : 'Rekam Pujian (4s)'}</span>
                  </button>
                  {hasCustomPraise && (
                    <>
                      <button
                        type="button"
                        className="pill-btn"
                        onClick={() =>
                          soundEngine.playCustomPraiseOrFallback(
                            'Pintar sekali Fiore!',
                            'Good job Fiore!',
                            language
                          )
                        }
                      >
                        <Play size={16} />
                        <span>Putar</span>
                      </button>
                      <button type="button" className="pill-btn danger" onClick={clearPraise}>
                        <Trash2 size={16} />
                        <span>Hapus</span>
                      </button>
                    </>
                  )}
                </div>
                {micStatus && <p className="mic-hint">{micStatus}</p>}
              </div>

              <div className="parent-section">
                <label className="parent-label">
                  Mode Offline (Tanpa Internet / Di Perjalanan)
                </label>
                <div className="pill-group">
                  <button
                    type="button"
                    className={`pill-btn ${offlineDone ? 'active' : ''}`}
                    onClick={cacheAllOfflineAudio}
                    disabled={offlineCaching}
                  >
                    {offlineDone ? (
                      <Check size={16} />
                    ) : offlineCaching ? (
                      <WifiOff size={16} />
                    ) : (
                      <Download size={16} />
                    )}
                    <span>
                      {offlineDone
                        ? 'Tersimpan Offline ✓'
                        : offlineCaching
                        ? 'Sedang Menyimpan...'
                        : 'Simpan Semua Suara Offline'}
                    </span>
                  </button>
                </div>
                {offlineStatus && <p className="mic-hint">{offlineStatus}</p>}
              </div>

              <div className="parent-section controller-legend">
                <div className="legend-title">
                  <Gamepad2 size={18} />
                  <span>Kontrol MSI Claw / Gamepad</span>
                </div>
                <div className="legend-grid">
                  <span>
                    <b>D-Pad / Stik:</b> Ganti / Pilih
                  </span>
                  <span>
                    <b>Tombol A:</b> Bunyi &amp; Aksi
                  </span>
                  <span>
                    <b>Tombol X:</b> Kasih Makan
                  </span>
                  <span>
                    <b>Tombol Y:</b> Sapa Fiore
                  </span>
                  <span>
                    <b>LB / RB:</b> Ganti Dunia Main
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
