// The night sky: a slow gradient, seeded stars that twinkle gently, and a
// small soft moon in the corner. Nothing here moves fast or flashes; the sky
// only breathes, very slowly, while the player turns the dial.

import { CONFIG } from './config.js';
import { makeRandom, range } from './random.js';

// Build one starfield from a seed: each star keeps its place, size, and
// twinkle phase, so the sky is the same on every visit with that seed.
export function buildStarfield(seed, width, height) {
  const random = makeRandom(seed);
  const stars = [];
  for (let i = 0; i < CONFIG.starCount; i++) {
    stars.push({
      x: random() * width,
      y: random() * height * 0.82,
      r: range(random, 0.5, 1.9),
      // Twinkle is a slow sine: a full cycle takes 6 to 14 seconds.
      phase: random() * Math.PI * 2,
      speed: range(random, 0.45, 1.05),
      baseAlpha: range(random, 0.35, 0.95),
    });
  }
  return stars;
}

// Paint the sky for this frame. `dim` is 0 at the bright opening and 1 at
// the settled night; `t` is seconds since the session began (frozen for
// screenshots, so a still picture is always the same picture).
export function drawSky(ctx, width, height, stars, dim, t) {
  const top = lerpColor(CONFIG.skyTop, dim);
  const bottom = lerpColor(CONFIG.skyBottom, dim);
  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, top);
  gradient.addColorStop(1, bottom);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  const starAlpha = lerp(CONFIG.starAlphaSteps, dim);
  for (const star of stars) {
    const twinkle = 0.72 + 0.28 * Math.sin(t * star.speed + star.phase);
    ctx.globalAlpha = star.baseAlpha * starAlpha * twinkle;
    ctx.fillStyle = '#e8ecff';
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // A small soft moon, high in the corner, dimming with the rest of the sky.
  const moonX = width * 0.86;
  const moonY = height * 0.16;
  const moonR = Math.min(width, height) * 0.045;
  const glow = ctx.createRadialGradient(moonX, moonY, moonR * 0.2, moonX, moonY, moonR * 3.2);
  glow.addColorStop(0, `rgba(235, 238, 255, ${0.22 * (1 - dim * 0.5)})`);
  glow.addColorStop(1, 'rgba(235, 238, 255, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(moonX - moonR * 3.2, moonY - moonR * 3.2, moonR * 6.4, moonR * 6.4);
  ctx.fillStyle = `rgba(233, 236, 255, ${0.92 - dim * 0.25})`;
  ctx.beginPath();
  ctx.arc(moonX, moonY, moonR, 0, Math.PI * 2);
  ctx.fill();
  // Two quiet craters, barely there.
  ctx.fillStyle = `rgba(190, 196, 225, ${0.35 - dim * 0.1})`;
  ctx.beginPath();
  ctx.arc(moonX - moonR * 0.3, moonY - moonR * 0.15, moonR * 0.18, 0, Math.PI * 2);
  ctx.arc(moonX + moonR * 0.25, moonY + moonR * 0.3, moonR * 0.13, 0, Math.PI * 2);
  ctx.fill();
}

// Pick a value from a 4-step table by a continuous dim amount in [0, 1].
function lerp(steps, dim) {
  const scaled = dim * (steps.length - 1);
  const i = Math.min(steps.length - 2, Math.floor(scaled));
  const f = scaled - i;
  return steps[i] + (steps[i + 1] - steps[i]) * f;
}

// Blend the 4-step palette the same way, returning a hex colour string.
function lerpColor(hexSteps, dim) {
  const scaled = dim * (hexSteps.length - 1);
  const i = Math.min(hexSteps.length - 2, Math.floor(scaled));
  const f = scaled - i;
  const a = parseHex(hexSteps[i]);
  const b = parseHex(hexSteps[i + 1]);
  const mix = (x, y) => Math.round(x + (y - x) * f);
  return `rgb(${mix(a[0], b[0])}, ${mix(a[1], b[1])}, ${mix(a[2], b[2])})`;
}

function parseHex(hex) {
  return [
    parseInt(hex.slice(1, 3), 16),
    parseInt(hex.slice(3, 5), 16),
    parseInt(hex.slice(5, 7), 16),
  ];
}
