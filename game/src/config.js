// Lullock configuration: every number that shapes the session lives here,
// so the pace, the dimming and the breathing cue can be tuned in one place.
// Nothing here is a score, a timer that fails you, or a speed target: the
// whole session is a slow wind-down, and every value below keeps it that way.

export const CONFIG = {
  // The night sky is drawn from a seeded random stream, so the same seed
  // always paints the same stars. Screenshots use seed 1.
  defaultSeed: 1,
  starCount: 150,

  // The moon dial: three constellation marks the crescent settles on, one
  // at a time, in order. Angles in degrees, 0 pointing right, growing
  // clockwise (canvas angles grow downward).
  markAngles: [115, 235, 325],
  // How close the crescent must be to a mark to settle on it, in degrees.
  settleToleranceDeg: 5,
  // The dial never snaps: it glides toward where the player points it,
  // and this cap keeps the glide slow even when the player drags far.
  maxTurnDegPerSec: 55,
  // How quickly the dial eases toward its target (per second).
  easePerSec: 1.6,
  // One click of a turn button nudges the dial by this many degrees.
  buttonNudgeDeg: 12,
  // Holding an arrow key turns the dial at this many degrees per second.
  keyTurnDegPerSec: 26,

  // Dimming: one step per settled star. The overlay deepens and the pad
  // quiets in the same four steps, so light and sound fade together.
  // Index 0 is the bright opening, index 3 the settled night.
  dimSteps: [0, 0.18, 0.36, 0.55],
  soundSteps: [0.32, 0.22, 0.13, 0.06],
  // Sky palette: dusk indigo at the opening, deep night blue at the end.
  skyTop: ['#33427a', '#26336b', '#1a2450', '#0d1330'],
  skyBottom: ['#1c2450', '#161d42', '#101736', '#080c22'],
  // Stars stay visible as the scene darkens, just a little softer.
  starAlphaSteps: [1, 0.9, 0.78, 0.66],

  // The closing breathing cue: four slow breaths. In, hold, out, in seconds.
  breathInSec: 4,
  breathHoldSec: 1.5,
  breathOutSec: 5,
  breathCount: 4,

  // How long the "settled" glow lingers on a mark before the next one
  // wakes, in seconds. Nothing rushes; the pause is part of the calm.
  settlePauseSec: 1.2,
};

// The words the session shows. Short, quiet, and never a score.
export const WORDS = {
  title: 'Lullock',
  subtitle: 'a bedtime puzzle that dims you to sleep',
  hintStart: 'Turn the dial slowly. Settle the crescent on each star.',
  hintSettled: [
    'One star settled. The night grows a little quieter.',
    'Two stars settled. The sky is dimming now.',
    'Three stars settled. The night is ready to rest.',
  ],
  breathingIn: 'breathe in',
  breathingHold: 'hold, softly',
  breathingOut: 'breathe out',
  goodNight: 'Good night.',
  beginAgain: 'begin again',
  soundOn: 'sound: on',
  soundOff: 'sound: off',
  turnLeft: 'turn left',
  turnRight: 'turn right',
};
