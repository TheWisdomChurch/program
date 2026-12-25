import type { CampTrack } from '@/types/wpc27';

export interface AudioMetrics {
  bass: number;
  mid: number;
  high: number;
  energy: number;
  beat: number;
  isPlaying: boolean;
  bins: Float32Array;
}

const BIN_COUNT = 32;

/**
 * Worship Playlist Audio Engine with Real-Time Web Audio FFT Analysis
 * - Uses a single persistent HTMLAudioElement for reliable playback across track switches
 * - Feeds an AnalyserNode for 60fps audio-reactive 3D visuals (bass, mid, high, beat, 32-band spectrum)
 * - Supports track switching, auto-advance on end, mute/unmute, and automatic ducking
 */
class WpcAudioEngine {
  private audioEl: HTMLAudioElement | null = null;
  private ctx: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private sourceNode: MediaElementAudioSourceNode | null = null;
  private freqData: Uint8Array<ArrayBuffer> | null = null;

  private isPlaying = false;
  private isMuted = false;
  private isDucked = false;
  private baseVolume = 0.75;
  private onEndedCallback: (() => void) | null = null;

  // Smoothed metrics for silky 60fps 3D animations
  private smoothedBass = 0;
  private smoothedMid = 0;
  private smoothedHigh = 0;
  private smoothedEnergy = 0;
  private prevBass = 0;
  private beatPulse = 0;
  private bins = new Float32Array(BIN_COUNT);

  private ensureAudioElement(): HTMLAudioElement | null {
    if (typeof window === 'undefined') return null;

    if (!this.audioEl) {
      const audio = new Audio();
      audio.preload = 'auto';
      audio.onended = () => {
        if (this.onEndedCallback) {
          this.onEndedCallback();
        }
      };
      this.audioEl = audio;
    }

    return this.audioEl;
  }

  private ensureAnalyser(audio: HTMLAudioElement): void {
    if (typeof window === 'undefined') return;
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return;
        this.ctx = new AudioCtx();
      }

      if (!this.analyser) {
        this.analyser = this.ctx.createAnalyser();
        this.analyser.fftSize = 256;
        this.analyser.smoothingTimeConstant = 0.8;
        this.analyser.connect(this.ctx.destination);
        this.freqData = new Uint8Array(new ArrayBuffer(this.analyser.frequencyBinCount));
      }

      if (!this.sourceNode) {
        this.sourceNode = this.ctx.createMediaElementSource(audio);
        this.sourceNode.connect(this.analyser);
      }
    } catch (err) {
      console.warn('Web Audio analyser setup skipped:', err);
    }
  }

  public start(track: CampTrack, onEnded?: () => void): void {
    if (typeof window === 'undefined' || !track.audioUrl) return;

    const audio = this.ensureAudioElement();
    if (!audio) return;

    this.isPlaying = true;
    this.onEndedCallback = onEnded ?? null;

    audio.pause();
    audio.src = track.audioUrl;
    audio.currentTime = 0;
    audio.loop = !onEnded;
    audio.muted = this.isMuted;
    audio.volume = this.isMuted ? 0 : this.isDucked ? this.baseVolume * 0.25 : this.baseVolume;

    this.ensureAnalyser(audio);

    const playNow = () => {
      audio.play().catch((err) => {
        console.warn('Audio playback failed:', err);
      });
    };

    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().then(playNow).catch(playNow);
    } else {
      playNow();
    }
  }

  public setMuted(muted: boolean): void {
    this.isMuted = muted;
    this.applyVolume();
  }

  public setDucked(ducked: boolean): void {
    this.isDucked = ducked;
    this.applyVolume();
  }

  private applyVolume(): void {
    if (!this.audioEl) return;

    this.audioEl.muted = this.isMuted;
    this.audioEl.volume = this.isMuted
      ? 0
      : this.isDucked
        ? this.baseVolume * 0.25
        : this.baseVolume;
  }

  public getAudioMetrics(elapsedTime: number): AudioMetrics {
    const active =
      this.isPlaying &&
      !this.isMuted &&
      this.audioEl !== null &&
      !this.audioEl.paused &&
      this.analyser !== null &&
      this.freqData !== null;

    if (active && this.analyser && this.freqData) {
      this.analyser.getByteFrequencyData(this.freqData);

      let bassSum = 0;
      for (let i = 0; i < 6; i++) bassSum += this.freqData[i];
      const rawBass = bassSum / (6 * 255);

      let midSum = 0;
      for (let i = 6; i < 28; i++) midSum += this.freqData[i];
      const rawMid = midSum / (22 * 255);

      let highSum = 0;
      for (let i = 28; i < 72; i++) highSum += this.freqData[i];
      const rawHigh = highSum / (44 * 255);

      const rawEnergy = rawBass * 0.45 + rawMid * 0.35 + rawHigh * 0.2;

      this.smoothedBass += (rawBass - this.smoothedBass) * 0.28;
      this.smoothedMid += (rawMid - this.smoothedMid) * 0.22;
      this.smoothedHigh += (rawHigh - this.smoothedHigh) * 0.22;
      this.smoothedEnergy += (rawEnergy - this.smoothedEnergy) * 0.2;

      const bassDelta = rawBass - this.prevBass;
      if (bassDelta > 0.085 && rawBass > 0.42) {
        this.beatPulse = Math.min(1, this.beatPulse + 0.85);
      } else {
        this.beatPulse *= 0.88;
      }
      this.prevBass = rawBass;

      for (let i = 0; i < BIN_COUNT; i++) {
        const idx = Math.min(this.freqData.length - 1, Math.floor(i * 1.8));
        const val = this.freqData[idx] / 255;
        this.bins[i] += (val - this.bins[i]) * 0.32;
      }
    } else {
      const idle = 0.08 + Math.sin(elapsedTime * 1.4) * 0.04;
      this.smoothedBass += (idle - this.smoothedBass) * 0.08;
      this.smoothedMid += (idle * 0.8 - this.smoothedMid) * 0.08;
      this.smoothedHigh += (idle * 0.6 - this.smoothedHigh) * 0.08;
      this.smoothedEnergy += (idle - this.smoothedEnergy) * 0.08;
      this.beatPulse *= 0.88;

      for (let i = 0; i < BIN_COUNT; i++) {
        const wave = 0.08 + Math.sin(elapsedTime * 2.1 + i * 0.35) * 0.05;
        this.bins[i] += (wave - this.bins[i]) * 0.1;
      }
    }

    return {
      bass: this.smoothedBass,
      mid: this.smoothedMid,
      high: this.smoothedHigh,
      energy: this.smoothedEnergy,
      beat: this.beatPulse,
      isPlaying: active,
      bins: this.bins,
    };
  }

  public stop(): void {
    this.isPlaying = false;
    this.onEndedCallback = null;
    if (this.audioEl) {
      this.audioEl.pause();
      this.audioEl.currentTime = 0;
    }
  }
}

export const wpcAudioEngine = new WpcAudioEngine();
