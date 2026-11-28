// The closing breathing cue: after the third star settles, the dial rests
// and a soft circle breathes with the player — in, hold, out — four slow
// times, then the session ends on "Good night." Nothing is timed to fail:
// a breath is only ever a suggestion, and the circle simply keeps breathing
// until the player is ready to let it go.

import { CONFIG, WORDS } from './config.js';

const TAU = Math.PI * 2;

export class BreathingCue {
  constructor() {
    this.active = false;
    this.done = false;
    this.elapsed = 0; // seconds since the cue began
    this.breathIndex = 0;
    this.phase = 'in'; // 'in' | 'hold' | 'out'
    this.phaseElapsed = 0;
  }

  get breathDuration() {
    return CONFIG.breathInSec + CONFIG.breathHoldSec + CONFIG.breathOutSec;
  }

  start() {
    this.active = true;
    this.done = false;
    this.elapsed = 0;
    this.breathIndex = 0;
    this.phase = 'in';
    this.phaseElapsed = 0;
  }

  // Advance by dt seconds. Returns the word to show right now.
  update(dt) {
    if (!this.active || this.done) return this.word();
    this.elapsed += dt;
    this.phaseElapsed += dt;
    const limit =
      this.phase === 'in'
        ? CONFIG.breathInSec
        : this.phase === 'hold'
          ? CONFIG.breathHoldSec
          : CONFIG.breathOutSec;
    if (this.phaseElapsed >= limit) {
      this.phaseElapsed = 0;
      if (this.phase === 'in') this.phase = 'hold';
      else if (this.phase === 'hold') this.phase = 'out';
      else {
        this.phase = 'in';
        this.breathIndex += 1;
        if (this.breathIndex >= CONFIG.breathCount) {
          this.done = true;
          this.active = false;
        }
      }
    }
    return this.word();
  }

  word() {
    if (this.done) return WORDS.goodNight;
    if (!this.active) return '';
    if (this.phase === 'in') return WORDS.breathingIn;
    if (this.phase === 'hold') return WORDS.breathingHold;
    return WORDS.breathingOut;
  }

  // 0 when the circle is smallest (empty lungs), 1 at its fullest.
  // Eased with a sine so the turn at each end is gentle, never abrupt.
  get fullness() {
    if (this.phase === 'in') {
      const f = this.phaseElapsed / CONFIG.breathInSec;
      return 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, f));
    }
    if (this.phase === 'hold') return 1;
    const f = this.phaseElapsed / CONFIG.breathOutSec;
    return 0.5 + 0.5 * Math.cos(Math.PI * Math.min(1, f));
  }

  // Draw the breathing circle at the centre of the dial's place.
  draw(ctx, cx, cy, baseRadius) {
    if (!this.active && !this.done) return;
    const minR = baseRadius * 0.42;
    const maxR = baseRadius * 0.95;
    const r = minR + (maxR - minR) * this.fullness;
    const alpha = this.done ? 0.5 : 0.75;
    // The outer halo, faint and wide.
    const halo = ctx.createRadialGradient(cx, cy, r * 0.4, cx, cy, r * 1.6);
    halo.addColorStop(0, `rgba(200, 210, 245, ${0.14 * alpha})`);
    halo.addColorStop(1, 'rgba(200, 210, 245, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(cx - r * 1.6, cy - r * 1.6, r * 3.2, r * 3.2);
    // The circle itself: a thin ring that swells and shrinks.
    ctx.strokeStyle = `rgba(228, 232, 255, ${0.85 * alpha})`;
    ctx.lineWidth = Math.max(1.5, baseRadius * 0.012);
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, TAU);
    ctx.stroke();
    // A soft filled heart at its centre, dimmer than the ring.
    ctx.fillStyle = `rgba(210, 218, 245, ${0.16 * alpha})`;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.55, 0, TAU);
    ctx.fill();
  }
}
