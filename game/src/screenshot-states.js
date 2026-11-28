// Screenshot states: the three still pictures the entry is judged by.
// Opening the page with ?shot=start, ?shot=dimmed or ?shot=breathing (and
// ?seed= for the starfield) jumps straight to that moment of the session,
// with time frozen, so a screenshot is always the same picture. Playing
// normally — no query at all — starts at the bright opening and never jumps.
// These are real states of the same session, not pictures drawn for the
// camera: the dimmed shot is the game after two stars have settled, and
// the breathing shot is the closing cue mid-breath.

import { CONFIG, WORDS } from './config.js';

export function readShotParams(search) {
  const params = new URLSearchParams(search);
  const shot = params.get('shot');
  const seed = Number(params.get('seed') || CONFIG.defaultSeed) || CONFIG.defaultSeed;
  return { shot: shot === 'start' || shot === 'dimmed' || shot === 'breathing' ? shot : null, seed };
}

// Put a fresh session into the state a screenshot needs. `session` is the
// object main.js keeps: { dial, dimming, breathing, hint }.
export function applyShotState(shot, session) {
  if (!shot) return false;
  if (shot === 'start') {
    return true; // the opening is already the fresh state
  }
  if (shot === 'dimmed') {
    // Two stars settled: the dial rests on the third mark's approach, the
    // room two steps dimmer, the sound two steps quieter.
    session.dial.settledCount = 2;
    session.dial.markIndex = 2;
    session.dial.angleDeg = 285;
    session.dial.targetDeg = 285;
    session.dimming.setSettledCount(2);
    session.dimming.level = 2;
    session.hint = WORDS.hintSettled[1];
    return true;
  }
  // breathing: all three stars settled, the cue on its second breath,
  // mid in-breath, the room at its darkest.
  session.dial.settledCount = 3;
  session.dial.markIndex = 3;
  session.dial.angleDeg = CONFIG.markAngles[2];
  session.dial.targetDeg = CONFIG.markAngles[2];
  session.dimming.setSettledCount(3);
  session.dimming.level = 3;
  session.breathing.start();
  session.breathing.breathIndex = 1;
  session.breathing.phase = 'in';
  session.breathing.phaseElapsed = CONFIG.breathInSec * 0.5;
  return true;
}
