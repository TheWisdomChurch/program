import type { CampTrack } from '@/types/wpc27';

/**
 * Spatial Ambient Worship Audio Engine
 * - Plays real MP3/WAV tracks when `track.audioUrl` is present and reachable
 * - Automatically falls back to a warm harmonic worship pad if the MP3 file hasn't been uploaded yet
 * - Supports smooth volume fade-in, track switching, mute/unmute, and automatic ducking
 */
class WpcAudioEngine {
  private audioEl: HTMLAudioElement | null = null;
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private oscillators: OscillatorNode[] = [];
  private isPlaying = false;
  private isMuted = false;
  private isDucked = false;
  private baseVolume = 0.32;
  private padVolume = 0.14;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.0001;
      this.masterGain.connect(this.ctx.destination);
    }
    return this.ctx;
  }

  public start(track: CampTrack): void {
    this.stop();
    this.isPlaying = true;

    if (typeof window !== 'undefined' && track.audioUrl) {
      const audio = new Audio(track.audioUrl);
      audio.loop = true;
      audio.crossOrigin = 'anonymous';
      audio.volume = this.isMuted ? 0 : this.isDucked ? this.baseVolume * 0.2 : this.baseVolume;
      this.audioEl = audio;

      audio.play().catch(() => {
        // File not yet uploaded to /public/audio/ or blocked — seamlessly fall back to warm worship pad
        if (this.audioEl === audio) {
          this.audioEl = null;
          this.startSynthPad(track);
        }
      });
      return;
    }

    this.startSynthPad(track);
  }

  private startSynthPad(track: CampTrack): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    if (ctx.state === 'suspended') {
      void ctx.resume();
    }

    this.stopOscillators();

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 520;
    filter.Q.value = 1.1;
    filter.connect(this.masterGain);

    track.moodFreqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.value = freq;
      osc.detune.value = (idx - 1.5) * 3.5;

      const oscGain = ctx.createGain();
      oscGain.gain.value = idx === 0 ? 0.34 : 0.17;
      osc.connect(oscGain);
      oscGain.connect(filter);
      osc.start();
      this.oscillators.push(osc);
    });

    this.applyVolume(1.4);
  }

  public setMuted(muted: boolean): void {
    this.isMuted = muted;
    this.applyVolume(0.4);
  }

  public setDucked(ducked: boolean): void {
    this.isDucked = ducked;
    this.applyVolume(0.5);
  }

  private applyVolume(rampSeconds: number): void {
    if (!this.isPlaying) return;

    if (this.audioEl) {
      this.audioEl.volume = this.isMuted
        ? 0
        : this.isDucked
          ? this.baseVolume * 0.2
          : this.baseVolume;
    }

    if (this.ctx && this.masterGain && this.oscillators.length > 0) {
      const target = this.isMuted
        ? 0.0001
        : this.isDucked
          ? this.padVolume * 0.2
          : this.padVolume;
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(Math.max(this.masterGain.gain.value, 0.0001), now);
      this.masterGain.gain.exponentialRampToValueAtTime(target, now + rampSeconds);
    }
  }

  private stopOscillators(): void {
    this.oscillators.forEach((osc) => {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        // already stopped
      }
    });
    this.oscillators = [];
  }

  public stop(): void {
    this.isPlaying = false;
    if (this.audioEl) {
      this.audioEl.pause();
      this.audioEl.src = '';
      this.audioEl = null;
    }
    this.stopOscillators();
  }
}

export const wpcAudioEngine = new WpcAudioEngine();
