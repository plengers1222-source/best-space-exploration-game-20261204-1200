export class SoundBank {
  constructor() {
    this.muted = false;
    this.ctx = null;
  }

  ensure() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  _playTone(freq, duration, type = 'sine', gainVal = 0.1, detune = 0) {
    if (this.muted || !this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (detune) osc.detune.setValueAtTime(detune, now);

      gain.gain.setValueAtTime(gainVal, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + duration);
    } catch {}
  }

  blip() {
    // 660Hz square, 0.06s (ore pickup)
    this._playTone(660, 0.06, 'square', 0.08);
  }

  ping() {
    // 990Hz sine, 0.08s (scan tick)
    this._playTone(990, 0.08, 'sine', 0.06);
  }

  fanfare() {
    // survey complete — three ascending sine notes (523, 659, 784Hz)
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((f, i) => {
      setTimeout(() => this._playTone(f, 0.2, 'sine', 0.1), i * 150);
    });
  }

  thud() {
    // asteroid hit — low sawtooth 90Hz decay 0.25s + detuned second oscillator
    if (this.muted || !this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc1.type = 'sawtooth';
      osc2.type = 'sawtooth';
      osc1.frequency.setValueAtTime(90, now);
      osc2.frequency.setValueAtTime(85, now);
      osc2.detune.setValueAtTime(-15, now);

      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);

      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(this.ctx.destination);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 0.25);
      osc2.stop(now + 0.25);
    } catch {}
  }

  alarm() {
    // low fuel — two short 220Hz square beeps
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    [0, 150].forEach((delay) => {
      setTimeout(() => this._playTone(220, 0.08, 'square', 0.1), delay);
    });
  }

  gameOver() {
    // descending three notes
    if (this.muted || !this.ctx) return;
    [400, 320, 240].forEach((f, i) => {
      setTimeout(() => this._playTone(f, 0.25, 'sawtooth', 0.12), i * 180);
    });
  }
}
