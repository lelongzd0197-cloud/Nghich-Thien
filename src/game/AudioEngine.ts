import { BGM_BOSS_MP3_PATH, BGM_CALM_MP3_PATH, BGM_SNOW_MP3_PATH } from './data';
import { RarityId, WeaponId } from './types';

export type MusicMood =
  | 'calm'
  | 'battle'
  | 'boss'
  | 'tribulation'
  | 'phenomenon'
  | 'snow'
  | 'arena'
  | 'tien_khu'
  | 'siege'
  | 'thien_ma_dien'
  | 'tower'
  | 'sa_mac'
  | 'battlefield'
  | 'dong_hai';

type TrackKey = 'calm' | 'boss' | 'snow';

const PENTA_D = [293.66, 329.63, 392.0, 440.0, 493.88, 587.33, 659.25];
const PENTA_SNOW = [587.33, 659.25, 783.99, 880.0, 987.77, 1174.66];

const TRACK_PATHS: Record<TrackKey, string> = {
  calm: BGM_CALM_MP3_PATH,
  boss: BGM_BOSS_MP3_PATH,
  snow: BGM_SNOW_MP3_PATH,
};

const MOOD_LABELS: Record<MusicMood, string> = {
  calm: 'Vân Ngoại Ngọc Khúc',
  battle: 'Rừng Yêu Thám Hiểm',
  boss: 'Long Lĩnh Lôi Minh',
  tribulation: 'Thiên Kiếp Giáng Lâm',
  phenomenon: 'Thiên Địa Dị Tượng',
  snow: 'Băng Hà Tuyết Vực',
  arena: 'Võ Đài Thái Cực',
  tien_khu: 'Tiên Khư Cổ Tích',
  siege: 'Thanh Vân Hộ Tông Chiến',
  thien_ma_dien: 'Thiên Ma Quyết Chiến',
  tower: 'Tháp Trấn Yêu',
  sa_mac: 'Hoàng Sa Cổ Mộ',
  battlefield: 'Cổ Chiến Trường 5v5',
  dong_hai: 'Đông Hải Tiên Đảo',
};

function moodToTrack(mood: MusicMood): TrackKey {
  if (mood === 'snow' || mood === 'tien_khu') return 'snow';
  if (
    mood === 'boss' ||
    mood === 'tribulation' ||
    mood === 'arena' ||
    mood === 'siege' ||
    mood === 'thien_ma_dien' ||
    mood === 'tower' ||
    mood === 'battlefield'
  ) {
    return 'boss';
  }
  return 'calm';
}

export class AudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private synthGain: GainNode | null = null;
  private tracks: Partial<Record<TrackKey, HTMLAudioElement>> = {};
  private trackFailed: Partial<Record<TrackKey, boolean>> = {};
  private fadeTimers: Partial<Record<TrackKey, number>> = {};
  private bgmTimer: number | null = null;
  private windNode: AudioBufferSourceNode | null = null;
  private windGain: GainNode | null = null;
  private rainNode: AudioBufferSourceNode | null = null;
  private rainGain: GainNode | null = null;
  private rainActive = false;
  private step = 0;
  private muted = false;
  private volume = 0.7;
  private mood: MusicMood = 'calm';
  private unlocked = false;

  public getMoodLabel(): string {
    return MOOD_LABELS[this.mood];
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public getVolume(): number {
    return this.volume;
  }

  public setMuted(m: boolean) {
    this.muted = m;
    this.applyVolumeTargets();
    if (m) {
      for (const key of ['calm', 'boss', 'snow'] as TrackKey[]) {
        this.tracks[key]?.pause();
      }
      if (this.rainGain && this.ctx) {
        this.rainGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.15);
      }
    } else if (this.unlocked) {
      this.applyMoodPlayback();
      this.setWeatherRain(this.rainActive);
    }
  }

  public setVolume(v: number) {
    this.volume = Math.max(0, Math.min(1, v));
    this.applyVolumeTargets();
  }

  public unlock() {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.synthGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : this.volume;
      this.synthGain.gain.value = 0;
      this.synthGain.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    for (const key of ['calm', 'boss', 'snow'] as TrackKey[]) {
      if (!this.tracks[key]) {
        const el = new Audio(TRACK_PATHS[key]);
        el.loop = true;
        el.preload = 'auto';
        el.volume = 0;
        el.addEventListener('error', () => {
          this.trackFailed[key] = true;
          this.applyMoodPlayback();
        });
        this.tracks[key] = el;
      }
    }
    this.unlocked = true;
    if (this.bgmTimer === null) {
      this.startSynthLoop();
    }
    this.applyMoodPlayback();
    this.setWeatherRain(this.rainActive);
  }

  public setMood(next: MusicMood) {
    if (this.mood === next) return;
    this.mood = next;
    if (this.unlocked) {
      this.applyMoodPlayback();
    }
  }

  public setWeatherRain(active: boolean) {
    this.rainActive = active;
    if (!this.ctx || !this.masterGain || !this.unlocked) return;
    if (active && !this.muted) {
      if (!this.rainNode) {
        const bufSize = this.ctx.sampleRate * 2;
        const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < bufSize; i++) data[i] = (Math.random() * 2 - 1) * 0.28;
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        src.loop = true;
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'highpass';
        filter.frequency.value = 1100;
        const gain = this.ctx.createGain();
        gain.gain.value = 0;
        src.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain);
        src.start();
        this.rainNode = src;
        this.rainGain = gain;
      }
      this.rainGain?.gain.setTargetAtTime(0.032, this.ctx.currentTime, 0.6);
    } else if (this.rainGain) {
      this.rainGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.4);
    }
  }

  private getTargetTrackVolume(key: TrackKey): number {
    if (this.muted || this.trackFailed[key]) return 0;
    const activeKey = moodToTrack(this.mood);
    if (key !== activeKey) return 0;
    const scale = key === 'boss' ? 0.52 : key === 'snow' ? 0.48 : 0.46;
    return this.volume * scale;
  }

  private applyVolumeTargets() {
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : this.volume, this.ctx.currentTime, 0.08);
    }
    for (const key of ['calm', 'boss', 'snow'] as TrackKey[]) {
      if (this.tracks[key]) {
        this.rampTrack(key, this.getTargetTrackVolume(key), 0.25);
      }
    }
  }

  private applyMoodPlayback() {
    const activeKey = moodToTrack(this.mood);
    for (const key of ['calm', 'boss', 'snow'] as TrackKey[]) {
      const el = this.tracks[key];
      if (!el) continue;
      const target = this.getTargetTrackVolume(key);
      if (target > 0 && !this.muted && !this.trackFailed[key]) {
        el.play().catch(() => {});
        this.rampTrack(key, target, 1.5);
      } else {
        this.rampTrack(key, 0, 1.5);
      }
    }

    const useFallbackSynth = Boolean(this.trackFailed[activeKey]);
    if (this.synthGain && this.ctx) {
      this.synthGain.gain.setTargetAtTime(useFallbackSynth ? 0.85 : 0.0, this.ctx.currentTime, 0.5);
    }
    if (this.mood === 'snow' && !this.muted && useFallbackSynth) {
      this.ensureWindLoop();
    } else if (this.windGain && this.ctx) {
      this.windGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.5);
    }
  }

  private rampTrack(key: TrackKey, target: number, durationSec: number) {
    const el = this.tracks[key];
    if (!el) return;
    if (this.fadeTimers[key] !== undefined) {
      window.clearInterval(this.fadeTimers[key]);
      delete this.fadeTimers[key];
    }
    const start = el.volume;
    const steps = Math.max(1, Math.round(durationSec * 20));
    let cur = 0;
    this.fadeTimers[key] = window.setInterval(() => {
      cur++;
      const audioEl = this.tracks[key];
      if (!audioEl) return;
      const t = Math.min(1, cur / steps);
      audioEl.volume = Math.max(0, Math.min(1, start + (target - start) * t));
      if (t >= 1) {
        if (this.fadeTimers[key] !== undefined) {
          window.clearInterval(this.fadeTimers[key]);
          delete this.fadeTimers[key];
        }
        if (target === 0) {
          audioEl.pause();
        }
      }
    }, 50);
  }

  private ensureWindLoop() {
    if (!this.ctx || !this.synthGain) return;
    if (!this.windNode) {
      const bufSize = this.ctx.sampleRate * 2;
      const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) data[i] = (Math.random() * 2 - 1) * 0.4;
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 650;
      filter.Q.value = 2.4;
      const gain = this.ctx.createGain();
      gain.gain.value = 0;
      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.synthGain);
      src.start();
      this.windNode = src;
      this.windGain = gain;
    }
    if (this.windGain) {
      this.windGain.gain.setTargetAtTime(0.055, this.ctx.currentTime, 0.5);
    }
  }

  private startSynthLoop() {
    if (this.bgmTimer !== null) return;
    this.bgmTimer = window.setInterval(() => {
      if (this.muted || !this.ctx || !this.synthGain || this.ctx.state !== 'running') return;
      const activeKey = moodToTrack(this.mood);
      if (!this.trackFailed[activeKey]) return;

      const now = this.ctx.currentTime;
      const isSnow = this.mood === 'snow' || this.mood === 'tien_khu';
      const isBattle =
        this.mood === 'battle' ||
        this.mood === 'boss' ||
        this.mood === 'arena' ||
        this.mood === 'siege' ||
        this.mood === 'thien_ma_dien' ||
        this.mood === 'tower';
      const isTrib = this.mood === 'tribulation';
      const isPhenom = this.mood === 'phenomenon';

      const scale = isSnow ? PENTA_SNOW : PENTA_D;
      const pattern = isTrib
        ? [0, 3, 2, 0, 4, 3, 1, 0]
        : isPhenom
          ? [0, 2, 4, 5, 6, 4, 5, 6]
          : isSnow
            ? [0, 3, 4, 2, 5, 3, 1, 4]
            : [0, 3, 2, 4, 5, 3, 2, 1];
      const freq = scale[pattern[this.step % pattern.length]] * (isTrib ? 0.5 : 1);

      const pluck = this.ctx.createOscillator();
      const pg = this.ctx.createGain();
      pluck.type = 'triangle';
      pluck.frequency.setValueAtTime(freq, now);
      pg.gain.setValueAtTime(0.001, now);
      pg.gain.linearRampToValueAtTime(isSnow ? 0.055 : 0.075, now + 0.012);
      pg.gain.exponentialRampToValueAtTime(0.0008, now + (isSnow ? 0.85 : 0.36));
      pluck.connect(pg);
      pg.connect(this.synthGain);
      pluck.start(now);
      pluck.stop(now + 0.9);

      if (isBattle || isTrib) {
        const drum = this.ctx.createOscillator();
        const dg = this.ctx.createGain();
        drum.type = 'sine';
        drum.frequency.setValueAtTime(124, now);
        drum.frequency.exponentialRampToValueAtTime(38, now + 0.17);
        dg.gain.setValueAtTime(0.14, now);
        dg.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
        drum.connect(dg);
        dg.connect(this.synthGain);
        drum.start(now);
        drum.stop(now + 0.21);
      }

      this.step++;
    }, 340);
  }

  public dispose() {
    if (this.bgmTimer !== null) {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
    for (const key of ['calm', 'boss', 'snow'] as TrackKey[]) {
      if (this.fadeTimers[key] !== undefined) {
        window.clearInterval(this.fadeTimers[key]);
        delete this.fadeTimers[key];
      }
      this.tracks[key]?.pause();
      delete this.tracks[key];
    }
    for (const node of [this.windNode, this.rainNode]) {
      if (node) {
        try {
          node.stop();
        } catch {
          // ignore
        }
      }
    }
    this.windNode = null;
    this.rainNode = null;
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }

  public playAttack(weapon: WeaponId) {
    if (this.muted || !this.ctx || !this.masterGain || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const jitter = 0.94 + Math.random() * 0.12;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    if (weapon === 'kiem' || weapon === 'quat') {
      osc.type = weapon === 'quat' ? 'sine' : 'sawtooth';
      osc.frequency.setValueAtTime((weapon === 'quat' ? 660 : 540) * jitter, now);
      osc.frequency.exponentialRampToValueAtTime(175 * jitter, now + 0.11);
      g.gain.setValueAtTime(0.06, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    } else if (weapon === 'truong') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(340 * jitter, now);
      osc.frequency.exponentialRampToValueAtTime(800 * jitter, now + 0.14);
      g.gain.setValueAtTime(0.07, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    } else if (weapon === 'dao' || weapon === 'quyen') {
      osc.type = weapon === 'dao' ? 'sawtooth' : 'square';
      osc.frequency.setValueAtTime((weapon === 'dao' ? 260 : 210) * jitter, now);
      osc.frequency.exponentialRampToValueAtTime(75 * jitter, now + 0.14);
      g.gain.setValueAtTime(0.08, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    } else {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(700 * jitter, now);
      osc.frequency.exponentialRampToValueAtTime(280 * jitter, now + 0.08);
      g.gain.setValueAtTime(0.07, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    }
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  public playHit(crit: boolean) {
    if (this.muted || !this.ctx || !this.masterGain || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = crit ? 'square' : 'triangle';
    osc.frequency.setValueAtTime(crit ? 330 : 190, now);
    osc.frequency.exponentialRampToValueAtTime(60, now + (crit ? 0.15 : 0.1));
    g.gain.setValueAtTime(crit ? 0.095 : 0.06, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + (crit ? 0.16 : 0.11));
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.19);
  }

  public playCountdownDrum(finalGong = false) {
    if (this.muted || !this.ctx || !this.masterGain || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    if (finalGong) {
      [196, 293.66, 440, 587.33].forEach((freq, i) => {
        if (!this.ctx || !this.masterGain) return;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = i === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, now);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.96, now + 1.1);
        g.gain.setValueAtTime(i === 0 ? 0.18 : 0.08, now);
        g.gain.exponentialRampToValueAtTime(0.0008, now + 1.25);
        osc.connect(g);
        g.connect(this.masterGain);
        osc.start(now);
        osc.stop(now + 1.3);
      });
    } else {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(150, now);
      osc.frequency.exponentialRampToValueAtTime(52, now + 0.24);
      g.gain.setValueAtTime(0.2, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.3);
    }
  }

  public playAnvil() {
    if (this.muted || !this.ctx || !this.masterGain || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    [880, 1320, 1760].forEach((f, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now);
      g.gain.setValueAtTime(idx === 0 ? 0.14 : 0.06, now);
      g.gain.exponentialRampToValueAtTime(0.0008, now + 0.55);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.58);
    });
  }

  public playGavel() {
    if (this.muted || !this.ctx || !this.masterGain || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(70, now + 0.14);
    g.gain.setValueAtTime(0.22, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  public playSplash() {
    if (this.muted || !this.ctx || !this.masterGain || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const len = Math.floor(this.ctx.sampleRate * 0.22);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.4));
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const f = this.ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.setValueAtTime(950, now);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.14, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    src.connect(f);
    f.connect(g);
    g.connect(this.masterGain);
    src.start(now);
  }

  public playAchievement() {
    if (this.muted || !this.ctx || !this.masterGain || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.08);
      g.gain.setValueAtTime(0.09, now + idx * 0.08);
      g.gain.exponentialRampToValueAtTime(0.0008, now + idx * 0.08 + 0.55);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now + idx * 0.08);
      osc.stop(now + idx * 0.08 + 0.6);
    });
  }

  public playLootPing(rarity: RarityId) {
    if (this.muted || !this.ctx || !this.masterGain || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const notes = rarity === 'than' ? [880, 1174.66, 1567.98] : rarity === 'thien' ? [784, 1174.66] : [587.33];
    notes.forEach((f, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now + idx * 0.06);
      g.gain.setValueAtTime(0.09, now + idx * 0.06);
      g.gain.exponentialRampToValueAtTime(0.0008, now + idx * 0.06 + 0.35);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now + idx * 0.06);
      osc.stop(now + idx * 0.06 + 0.38);
    });
  }

  public playReplyChime() {
    if (this.muted || !this.ctx || !this.masterGain || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.065);
      g.gain.setValueAtTime(0.045, now + i * 0.065);
      g.gain.exponentialRampToValueAtTime(0.0008, now + i * 0.065 + 0.4);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now + i * 0.065);
      osc.stop(now + i * 0.065 + 0.44);
    });
  }

  public playThunder() {
    if (this.muted || !this.ctx || !this.masterGain || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const len = Math.floor(this.ctx.sampleRate * 0.48);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.34));
    const noise = this.ctx.createBufferSource();
    noise.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1150, now);
    filter.frequency.exponentialRampToValueAtTime(150, now + 0.45);
    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(0.24, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
    noise.connect(filter);
    filter.connect(ng);
    ng.connect(this.masterGain);
    noise.start(now);

    const boom = this.ctx.createOscillator();
    const bg = this.ctx.createGain();
    boom.type = 'sine';
    boom.frequency.setValueAtTime(102, now);
    boom.frequency.exponentialRampToValueAtTime(28, now + 0.44);
    bg.gain.setValueAtTime(0.26, now);
    bg.gain.exponentialRampToValueAtTime(0.001, now + 0.46);
    boom.connect(bg);
    bg.connect(this.masterGain);
    boom.start(now);
    boom.stop(now + 0.48);
  }

  public playChime(positive = true) {
    if (this.muted || !this.ctx || !this.masterGain || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const notes = positive ? [587.33, 739.99, 880.0, 1174.66] : [329.63, 261.63];
    notes.forEach((n, i) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(n, now + i * 0.08);
      g.gain.setValueAtTime(0.08, now + i * 0.08);
      g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.42);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now + i * 0.08);
      osc.stop(now + i * 0.08 + 0.45);
    });
  }

  public playTypeTick() {
    if (this.muted || !this.ctx || !this.masterGain || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(620 + Math.random() * 140, now);
    g.gain.setValueAtTime(0.025, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.035);
  }

  public playTeleport() {
    if (this.muted || !this.ctx || !this.masterGain || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(980, now + 0.55);
    g.gain.setValueAtTime(0.11, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.62);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.65);
  }

  public playHarvest() {
    if (this.muted || !this.ctx || !this.masterGain || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    [440, 587.33, 880].forEach((f, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now + idx * 0.05);
      g.gain.setValueAtTime(0.08, now + idx * 0.05);
      g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.05 + 0.25);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now + idx * 0.05);
      osc.stop(now + idx * 0.05 + 0.28);
    });
  }

  public playCoinFlip() {
    if (this.muted || !this.ctx || !this.masterGain || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    [1318.5, 1760].forEach((f, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + idx * 0.045);
      g.gain.setValueAtTime(0.09, now + idx * 0.045);
      g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.045 + 0.25);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now + idx * 0.045);
      osc.stop(now + idx * 0.045 + 0.28);
    });
  }

  public playMeridianChime() {
    if (this.muted || !this.ctx || !this.masterGain || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    [523.25, 783.99, 1046.5].forEach((f, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + idx * 0.055);
      g.gain.setValueAtTime(0.11, now + idx * 0.055);
      g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.055 + 0.45);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now + idx * 0.055);
      osc.stop(now + idx * 0.055 + 0.48);
    });
  }

  public playBattleHorn() {
    if (this.muted || !this.ctx || !this.masterGain || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(146.83, now);
    osc.frequency.linearRampToValueAtTime(220, now + 0.4);
    g.gain.setValueAtTime(0.12, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.68);
  }

  public playEncounterChime() {
    if (this.muted || !this.ctx || !this.masterGain || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const notes = [659.25, 880, 1174.66, 1318.51];
    notes.forEach((f, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + idx * 0.085);
      g.gain.setValueAtTime(0.095, now + idx * 0.085);
      g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.085 + 0.52);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now + idx * 0.085);
      osc.stop(now + idx * 0.085 + 0.56);
    });
  }
}
