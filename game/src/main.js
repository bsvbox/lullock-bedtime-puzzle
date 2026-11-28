// Lullock's session: one slow rotating puzzle that dims and quiets as it
// goes, then closes on a short breathing cue. This file only wires the
// pieces together — the sky, the dial, the dimming, the sound and the
// breathing cue each live in their own file with one clear job.

import { CONFIG, WORDS } from './config.js';
import { buildStarfield, drawSky } from './night-sky.js';
import { MoonDial } from './moon-dial.js';
import { Dimming } from './dimming.js';
import { SoftSound } from './soft-sound.js';
import { BreathingCue } from './breathing-cue.js';
import { readShotParams, applyShotState } from './screenshot-states.js';

const canvas = document.getElementById('night');
const ctx = canvas.getContext('2d');
const veil = document.getElementById('veil');
const hintEl = document.getElementById('hint');
const breathEl = document.getElementById('breath-word');
const statusEl = document.getElementById('status');
const soundButton = document.getElementById('sound-toggle');
const beginAgainButton = document.getElementById('begin-again');
const turnLeftButton = document.getElementById('turn-left');
const turnRightButton = document.getElementById('turn-right');

const { shot, seed } = readShotParams(window.location.search);
const frozenTime = shot !== null; // screenshots hold time still

let width = 0;
let height = 0;
let stars = [];
let dial = new MoonDial();
let dimming = new Dimming();
let sound = new SoftSound();
let breathing = new BreathingCue();
let timeSec = 0;
let lastNow = 0;
let session = { dial, dimming, breathing, hint: WORDS.hintStart };

function layout() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  width = canvas.clientWidth;
  height = canvas.clientHeight;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  stars = buildStarfield(seed, width, height);
}

function dialCenter() {
  return { x: width / 2, y: height * 0.52 };
}

function dialRadius() {
  return Math.min(width, height) * 0.28;
}

function pointerAngle(event) {
  const rect = canvas.getBoundingClientRect();
  const { x, y } = dialCenter();
  const px = event.clientX - rect.left;
  const py = event.clientY - rect.top;
  return (Math.atan2(py - y, px - x) * 180) / Math.PI;
}

function setHint(text) {
  session.hint = text;
  hintEl.textContent = text;
  statusEl.textContent = text;
}

function beginBreathing() {
  breathing.start();
  hintEl.classList.add('hidden');
  breathEl.classList.remove('hidden');
  breathEl.textContent = WORDS.breathingIn;
  statusEl.textContent = 'The puzzle is settled. Breathe with the circle.';
}

function endSession() {
  breathEl.textContent = WORDS.goodNight;
  statusEl.textContent = 'Good night.';
  beginAgainButton.hidden = false;
}

function resetSession() {
  dial = new MoonDial();
  dimming = new Dimming();
  breathing = new BreathingCue();
  session = { dial, dimming, breathing, hint: WORDS.hintStart };
  breathEl.classList.add('hidden');
  hintEl.classList.remove('hidden');
  beginAgainButton.hidden = true;
  setHint(WORDS.hintStart);
}

// --- input: drag, keys, and the soft buttons. Every one of them only ever
// asks the dial to glide somewhere; none of them hurries it. ---

canvas.addEventListener('pointerdown', (event) => {
  sound.ensureStarted();
  canvas.classList.add('dragging');
  canvas.setPointerCapture(event.pointerId);
  dial.beginDrag(pointerAngle(event));
});

canvas.addEventListener('pointermove', (event) => {
  if (dial.dragging) dial.dragTo(pointerAngle(event));
});

canvas.addEventListener('pointerup', () => {
  canvas.classList.remove('dragging');
  dial.endDrag();
});

window.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowLeft' || event.key === 'a' || event.key === 'A') {
    sound.ensureStarted();
    dial.setKeyDirection(-1);
  } else if (event.key === 'ArrowRight' || event.key === 'd' || event.key === 'D') {
    sound.ensureStarted();
    dial.setKeyDirection(1);
  }
});

window.addEventListener('keyup', (event) => {
  if (['ArrowLeft', 'ArrowRight', 'a', 'A', 'd', 'D'].includes(event.key)) {
    dial.setKeyDirection(0);
  }
});

turnLeftButton.addEventListener('click', () => {
  sound.ensureStarted();
  dial.nudge(-CONFIG.buttonNudgeDeg);
});

turnRightButton.addEventListener('click', () => {
  sound.ensureStarted();
  dial.nudge(CONFIG.buttonNudgeDeg);
});

soundButton.addEventListener('click', () => {
  sound.ensureStarted();
  sound.setEnabled(!sound.enabled);
  soundButton.textContent = sound.enabled ? WORDS.soundOn : WORDS.soundOff;
});

beginAgainButton.addEventListener('click', () => {
  resetSession();
});

window.addEventListener('resize', layout);
layout();

// A screenshot state is a real moment of the session, held still.
if (shot) {
  applyShotState(shot, session);
  if (shot === 'breathing') {
    hintEl.classList.add('hidden');
    breathEl.classList.remove('hidden');
    breathEl.textContent = breathing.word();
  } else {
    setHint(session.hint);
  }
}

function frame(now) {
  const dt = lastNow === 0 ? 0.016 : Math.min(0.05, (now - lastNow) / 1000);
  lastNow = now;
  if (!frozenTime) timeSec += dt;

  // In a screenshot state time is frozen: the preset moment is drawn as it
  // is, with no updates, so the picture is the same on every capture.
  if (!frozenTime) {
    const settled = dial.update(dt);
    if (settled) {
      dimming.setSettledCount(dial.settledCount);
      sound.chime();
      if (dial.finished) {
        beginBreathing();
      } else {
        setHint(WORDS.hintSettled[dial.settledCount - 1]);
      }
    }
    dimming.update(dt);
    sound.setLevel(dimming.soundLevel);

    if (breathing.active) {
      breathEl.textContent = breathing.update(dt);
      if (breathing.done) endSession();
    }
  }

  const { x, y } = dialCenter();
  const radius = dialRadius();
  drawSky(ctx, width, height, stars, dimming.amount, frozenTime ? 1.2 : timeSec);
  if (!breathing.active && !breathing.done) {
    dial.draw(ctx, x, y, radius, dimming.amount, frozenTime ? 1.2 : timeSec);
  } else {
    breathing.draw(ctx, x, y, radius);
  }
  veil.style.opacity = String(dimming.overlayOpacity);

  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
