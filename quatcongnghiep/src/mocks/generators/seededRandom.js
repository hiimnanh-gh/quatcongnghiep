/**
 * Deterministic Mulberry32 pseudo-random number generator for reproducible mock histories.
 * @param {number} [seed]
 * @returns {() => number} Returns deterministic float in [0, 1).
 */
export function createSeededRandom(seed = 20261129) {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
