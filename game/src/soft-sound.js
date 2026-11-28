// Soft sound: a low two-note pad that hums under the session, and a single
// gentle chime each time a star settles. Everything is synthesized with the
// Web Audio API — no audio files, no network — and the master gain follows
// the dimming, so the room quiets as it darkens. Sound starts only after
// the player's first gesture, as browsers require, and can be switched off.

export class SoftSound {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.padGain = null;
    this.enabled = true;
    this.started = false;
    this.level = 0.32;
  }

  // Call from a user gesture (pointer down, key press). Safe to call often.
  ensureStarted() {
    if (this.started) {
      if (this.ctx && this.ctx.state === 'suspended') void this.ctx.resume();
      return;
    }
    if (typeof window === 'undefined' || !window.AudioContext) return;
    try {
      this.ctx = new window.AudioContext();
    } catch {
      return; // No audio on this browser; the game stays silent and fine.
    }
    this.started = true;
    this.master = this.ctx.createGain();
    this.master.gain.value = this.enabled ? this.level : 0;
    this.master.connect(this.ctx.destination);
    this.startPad();
  }

  // Two slow sine voices a fifth apart, through a low-pass filter, so the
  // pad feels like a hum rather than a note. It never changes pitch.
  startPad() {
    if (!this.ctx) return;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 480;
    this.padGain = this.ctx.createGain();
    this.padGain.gain.value = 0.5;
    filter.connect(this.padGain);
    this.padGain.connect(this.master);
    for (const freq of [110, 164.81]) {
      const voice = this.ctx.createOscillator();
      voice.type = 'sine';
      voice.frequency.value = freq;
      voice.detune.value = freq === 110 ? -4 : 3;
      voice.connect(filter);
      voice.start();
    }
  }

  // Follow the dimming: the target gain eases over two seconds, never jumps.
  setLevel(level) {
    this.level = level;
    if (!this.ctx || !this.master) return;
    const target = this.enabled ? level : 0;
    this.master.gain.setTargetAtTime(target, this.ctx.currentTime, 0.8);
  }

  // One soft bell when a star settles: a sine that blooms and fades slowly.
  chime() {
    if (!this.ctx || !this.master || !this.enabled) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = 660;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.22, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.8);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(now);
    osc.stop(now + 3);
    // A quiet fifth above it, a breath later, for warmth.
    const fifth = this.ctx.createOscillator();
    fifth.type = 'sine';
    fifth.frequency.value = 990;
    const fifthGain = this.ctx.createGain();
    fifthGain.gain.setValueAtTime(0, now + 0.25);
    fifthGain.gain.linearRampToValueAtTime(0.08, now + 0.35);
    fifthGain.gain.exponentialRampToValueAtTime(0.0001, now + 3);
    fifth.connect(fifthGain);
    fifthGain.connect(this.master);
    fifth.start(now + 0.25);
    fifth.stop(now + 3.2);
  }

  setEnabled(on) {
    this.enabled = on;
    if (this.ctx && this.master) {
      this.master.gain.setTargetAtTime(on ? this.level : 0, this.ctx.currentTime, 0.4);
    }
  }
}
