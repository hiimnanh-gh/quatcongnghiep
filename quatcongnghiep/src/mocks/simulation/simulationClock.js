/**
 * Deterministic seeded PRNG (Mulberry32) and sequence clock for mock simulation.
 */
export function createSimulationClock(initialSeed = 20261130) {
  let seed = initialSeed >>> 0;
  let tickCount = 0;
  let sequence = 0;

  const nextRandom = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  return {
    nextRandom,
    nextSignedDelta(maxAbsDelta) {
      return (nextRandom() * 2 - 1) * maxAbsDelta;
    },
    nextTick() {
      tickCount += 1;
      return tickCount;
    },
    nextSequence() {
      sequence += 1;
      return sequence;
    },
    getTickCount() {
      return tickCount;
    },
    getSequence() {
      return sequence;
    },
    reset(newSeed = initialSeed) {
      seed = newSeed >>> 0;
      tickCount = 0;
      sequence = 0;
    },
  };
}

export function clampNumber(value, min, max, decimals = 1) {
  const clamped = Math.min(max, Math.max(min, value));
  const factor = 10 ** decimals;
  return Math.round(clamped * factor) / factor;
}
