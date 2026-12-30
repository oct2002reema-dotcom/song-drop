import type { Drop } from '../types';

type MoodKey = Drop['chordMood'];

const MOOD_CHORDS: Record<MoodKey, number[][]> = {
  warm: [
    [220.0, 277.18, 329.63, 415.3], // Amaj7
    [196.0, 246.94, 293.66, 369.99], // Gmaj7
    [174.61, 220.0, 261.63, 329.63], // Fmaj7
    [164.81, 196.0, 246.94, 293.66], // Em7
  ],
  midnight: [
    [146.83, 174.61, 220.0, 261.63], // Dm7
    [130.81, 155.56, 196.0, 233.08], // Cm7
    [116.54, 146.83, 174.61, 220.0], // Bbmaj7
    [110.0, 130.81, 164.81, 196.0], // Am7
  ],
  rain: [
    [164.81, 196.0, 246.94, 293.66], // Em7
    [130.81, 164.81, 196.0, 246.94], // Cmaj7
    [146.83, 174.61, 220.0, 261.63], // Dm7
    [123.47, 146.83, 185.0, 220.0], // Bm7
  ],
  nostalgia: [
    [174.61, 220.0, 261.63, 329.63], // Fmaj7
    [164.81, 196.0, 246.94, 293.66], // Em7
    [146.83, 174.61, 220.0, 261.63], // Dm7
    [130.81, 164.81, 196.0, 246.94], // Cmaj7
  ],
};

class AmbientPreviewPlayer {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private timer: number | null = null;
  private activeDropId: string | null = null;
  private chordIndex = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.08;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playChord(freqs: number[]) {
    const ctx = this.ctx;
    const master = this.masterGain;
    if (!ctx || !master) return;
    const now = ctx.currentTime;
    const duration = 3.2;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 920;
    filter.connect(master);

    freqs.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const noteGain = ctx.createGain();
      osc.type = i % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.value = freq;
      osc.detune.value = (i - 1.5) * 4;

      noteGain.gain.setValueAtTime(0.0001, now);
      noteGain.gain.exponentialRampToValueAtTime(0.28 / freqs.length, now + 0.55);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(noteGain);
      noteGain.connect(filter);
      osc.start(now);
      osc.stop(now + duration + 0.1);
    });
  }

  public start(dropId: string, mood: MoodKey) {
    this.stop();
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.activeDropId = dropId;
    this.chordIndex = 0;

    const chords = MOOD_CHORDS[mood] || MOOD_CHORDS.warm;
    this.playChord(chords[0]);
    this.chordIndex = 1;

    this.timer = window.setInterval(() => {
      if (this.activeDropId !== dropId) {
        this.stop();
        return;
      }
      this.playChord(chords[this.chordIndex % chords.length]);
      this.chordIndex += 1;
    }, 2800);
  }

  public stop() {
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
    this.activeDropId = null;
  }
}

export const previewPlayer = new AmbientPreviewPlayer();
