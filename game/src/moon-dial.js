// The moon dial: the one puzzle piece of the session. A crescent rides a
// quiet ring, and the player turns it slowly — by dragging, by arrow keys,
// or by the soft turn buttons — to settle it on each constellation mark in
// turn. There is no timer and no wrong move: the dial only ever glides,
// and it settles when it is close enough.

import { CONFIG } from './config.js';

const TAU = Math.PI * 2;
const DEG = Math.PI / 180;

export class MoonDial {
  constructor() {
    this.angleDeg = 0; // where the crescent points now
    this.targetDeg = 0; // where the player is turning it toward
    this.markIndex = 0; // which constellation mark is awake
    this.settledCount = 0;
    this.settlePause = 0; // seconds left in the pause after a settling
    this.justSettled = false; // true for one frame after a settling
    this.dragging = false;
    this.keyDirection = 0; // -1, 0, or 1 while an arrow key is held
  }

  get currentMarkDeg() {
    return CONFIG.markAngles[this.markIndex];
  }

  get finished() {
    return this.settledCount >= CONFIG.markAngles.length;
  }

  // Point the dial at an angle the player asked for (drag or button).
  // The dial itself only ever moves at its capped, gentle speed.
  aimAt(angleDeg) {
    this.targetDeg = angleDeg;
  }

  nudge(deltaDeg) {
    this.targetDeg += deltaDeg;
  }

  setKeyDirection(direction) {
    this.keyDirection = direction;
  }

  beginDrag(angleDeg) {
    this.dragging = true;
    this.aimAt(angleDeg);
  }

  dragTo(angleDeg) {
    if (this.dragging) this.aimAt(angleDeg);
  }

  endDrag() {
    this.dragging = false;
  }

  // Advance the dial by dt seconds. Returns true on the frame a mark settles.
  update(dt) {
    this.justSettled = false;
    if (this.settlePause > 0) {
      this.settlePause = Math.max(0, this.settlePause - dt);
      return false;
    }
    if (this.keyDirection !== 0) {
      this.targetDeg += this.keyDirection * CONFIG.keyTurnDegPerSec * dt;
    }
    const diff = shortestArc(this.targetDeg - this.angleDeg);
    const maxStep = CONFIG.maxTurnDegPerSec * dt;
    const step = Math.max(-maxStep, Math.min(maxStep, diff));
    this.angleDeg += step * Math.min(1, CONFIG.easePerSec * dt + 0.25);
    this.angleDeg = wrapDeg(this.angleDeg);
    this.targetDeg = wrapDeg(this.targetDeg);

    if (!this.finished) {
      const gap = Math.abs(shortestArc(this.currentMarkDeg - this.angleDeg));
      if (gap <= CONFIG.settleToleranceDeg) {
        this.angleDeg = this.currentMarkDeg;
        this.settledCount += 1;
        this.markIndex += 1;
        this.settlePause = CONFIG.settlePauseSec;
        this.justSettled = true;
        return true;
      }
    }
    return false;
  }

  // Draw the ring, the marks, and the crescent on the canvas.
  draw(ctx, cx, cy, radius, dim, t) {
    // The ring: a thin, quiet circle.
    ctx.strokeStyle = `rgba(214, 220, 245, ${0.5 - dim * 0.18})`;
    ctx.lineWidth = Math.max(1.5, radius * 0.012);
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, TAU);
    ctx.stroke();

    // The constellation marks: four-point stars on the ring.
    CONFIG.markAngles.forEach((markDeg, i) => {
      const settled = i < this.settledCount;
      const awake = i === this.markIndex && !this.finished;
      const rad = markDeg * DEG;
      const x = cx + Math.cos(rad) * radius;
      const y = cy + Math.sin(rad) * radius;
      const pulse = awake ? 0.75 + 0.25 * Math.sin(t * 0.8) : 1;
      const size = radius * (settled ? 0.085 : 0.065);
      const alpha = (settled ? 0.95 : awake ? 0.85 * pulse : 0.4) * (1 - dim * 0.25);
      drawFourPointStar(ctx, x, y, size, `rgba(232, 236, 255, ${alpha})`);
      if (settled) {
        ctx.strokeStyle = `rgba(232, 236, 255, ${0.35 * (1 - dim * 0.3)})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(x, y, size * 1.9, 0, TAU);
        ctx.stroke();
      }
    });

    // The crescent: a soft moon disc with a bite taken out of it, riding
    // the ring at the dial's angle.
    const rad = this.angleDeg * DEG;
    const px = cx + Math.cos(rad) * radius;
    const py = cy + Math.sin(rad) * radius;
    const r = radius * 0.16;
    const glow = ctx.createRadialGradient(px, py, r * 0.2, px, py, r * 2.4);
    glow.addColorStop(0, `rgba(240, 243, 255, ${0.3 * (1 - dim * 0.4)})`);
    glow.addColorStop(1, 'rgba(240, 243, 255, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(px - r * 2.4, py - r * 2.4, r * 4.8, r * 4.8);
    ctx.fillStyle = `rgba(238, 241, 255, ${0.96 - dim * 0.2})`;
    ctx.beginPath();
    ctx.arc(px, py, r, 0, TAU);
    ctx.fill();
    // The bite: a disc of sky colour offset toward the ring's centre.
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(px - r * 0.45, py - r * 0.2, r * 0.92, 0, TAU);
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
  }
}

function drawFourPointStar(ctx, x, y, size, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y - size);
  ctx.quadraticCurveTo(x, y, x + size, y);
  ctx.quadraticCurveTo(x, y, x, y + size);
  ctx.quadraticCurveTo(x, y, x - size, y);
  ctx.quadraticCurveTo(x, y, x, y - size);
  ctx.fill();
}

// The signed smallest angle between two headings, in (-180, 180].
function shortestArc(deltaDeg) {
  let d = ((deltaDeg % 360) + 360) % 360;
  if (d > 180) d -= 360;
  return d;
}

function wrapDeg(deg) {
  return ((deg % 360) + 360) % 360;
}
