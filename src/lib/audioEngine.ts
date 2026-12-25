import type { CampTrack } from '@/types/wpc27';

/**
 * Worship Playlist Audio Engine
 * - Plays tracks from `track.audioUrl`
 * - Supports track switching, auto-advance on end, mute/unmute, and automatic ducking
 */
class WpcAudioEngine {
  private audioEl: HTMLAudioElement | null = null;
  private isPlaying = false;
  private isMuted = false;
  private isDucked = false;
  private baseVolume = 0.32;
  private onEndedCallback: (() => void) | null = null;

  public start(track: CampTrack, onEnded?: () => void): void {
    this.stop();
    this.isPlaying = true;
    this.onEndedCallback = onEnded ?? null;

    if (typeof window !== 'undefined' && track.audioUrl) {
      const audio = new Audio(track.audioUrl);
      audio.loop = !onEnded;
      audio.preload = 'auto';
      audio.volume = this.isMuted ? 0 : this.isDucked ? this.baseVolume * 0.2 : this.baseVolume;
      audio.onended = () => {
        if (this.audioEl === audio && this.onEndedCallback) {
          this.onEndedCallback();
        }
      };
      this.audioEl = audio;

      audio.play().catch((err) => {
        console.warn('Audio playback failed:', err);
      });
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
    if (!this.isPlaying || !this.audioEl) return;

    this.audioEl.volume = this.isMuted
      ? 0
      : this.isDucked
        ? this.baseVolume * 0.2
        : this.baseVolume;
  }

  public stop(): void {
    this.isPlaying = false;
    this.onEndedCallback = null;
    if (this.audioEl) {
      this.audioEl.onended = null;
      this.audioEl.pause();
      this.audioEl.src = '';
      this.audioEl = null;
    }
  }
}

export const wpcAudioEngine = new WpcAudioEngine();
