class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.volume = 0.35;
  }

  ensureContext() {
    if (this.muted || this.volume <= 0) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  tone(freq, duration = 0.12, type = 'sine', volume = 0.14, delay = 0) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const scaledVol = Math.max(0.0002, volume * Math.min(1, Math.max(0, this.volume)) * 1.4);
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(scaledVol, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playClick() {
    this.tone(520, 0.06, 'triangle', 0.1);
  }

  playTick() {
    this.tone(760, 0.035, 'square', 0.05);
  }

  playCorrect() {
    // Duolingo-inspired bright rising triad
    this.tone(523.25, 0.12, 'triangle', 0.16, 0);
    this.tone(659.25, 0.14, 'triangle', 0.16, 0.09);
    this.tone(783.99, 0.22, 'triangle', 0.18, 0.18);
  }

  playWrong() {
    this.tone(300, 0.16, 'sawtooth', 0.09, 0);
    this.tone(220, 0.24, 'sawtooth', 0.09, 0.14);
  }

  playCrown() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.tone(n, 0.22, 'triangle', 0.16, idx * 0.09);
    });
  }

  playFanfare() {
    const notes = [523.25, 659.25, 783.99, 659.25, 1046.5];
    const delays = [0, 0.1, 0.2, 0.32, 0.42];
    notes.forEach((n, i) => {
      this.tone(n, i === 4 ? 0.45 : 0.14, 'triangle', 0.18, delays[i]);
    });
  }
}

export const sound = new SoundEngine();
