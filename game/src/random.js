// A small seeded random stream (mulberry32). The night sky is painted from
// it, so the same seed always draws the same stars: the game looks the same
// every time it opens, and screenshots are reproducible.

export function makeRandom(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Pick a value in [min, max) from a stream.
export function range(random, min, max) {
  return min + random() * (max - min);
}
