// The dimming: how the scene deepens as the session goes. One settled star
// moves the whole room one step darker and one step quieter, and the change
// is always a slow glide, never a jump: the current level eases toward its
// target, a little at a time, every frame.

import { CONFIG } from './config.js';

export class Dimming {
  constructor() {
    this.level = 0; // continuous 0..3, eased toward the settled count
    this.target = 0;
  }

  // Aim at the step that matches how many stars have settled.
  setSettledCount(count) {
    this.target = Math.min(CONFIG.dimSteps.length - 1, count);
  }

  update(dt) {
    const diff = this.target - this.level;
    // A slow ease: about two seconds to travel most of one step.
    this.level += diff * Math.min(1, dt * 1.2);
    if (Math.abs(this.target - this.level) < 0.001) this.level = this.target;
  }

  // 0 at the bright opening, 1 at the settled night.
  get amount() {
    return this.level / (CONFIG.dimSteps.length - 1);
  }

  // The overlay opacity for this frame, blended between the steps.
  get overlayOpacity() {
    return lerpStep(CONFIG.dimSteps, this.level);
  }

  // The pad volume for this frame, blended between the steps.
  get soundLevel() {
    return lerpStep(CONFIG.soundSteps, this.level);
  }
}

function lerpStep(steps, level) {
  const i = Math.min(steps.length - 2, Math.floor(level));
  const f = level - i;
  return steps[i] + (steps[i + 1] - steps[i]) * f;
}
