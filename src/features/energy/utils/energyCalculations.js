import { toValidNumber } from '@/utils/formatNumber';

/**
 * Convert electrical power between W and kW.
 */
export function convertPower(value, fromUnit = 'kW', toUnit = 'kW') {
  const num = toValidNumber(value);
  if (num === null) return null;
  if (fromUnit === toUnit) return num;
  if (fromUnit === 'W' && toUnit === 'kW') return Number((num / 1000).toFixed(4));
  if (fromUnit === 'kW' && toUnit === 'W') return Number((num * 1000).toFixed(2));
  return num;
}

/**
 * Convert electrical energy between Wh and kWh.
 */
export function convertEnergy(value, fromUnit = 'kWh', toUnit = 'kWh') {
  const num = toValidNumber(value);
  if (num === null) return null;
  if (fromUnit === toUnit) return num;
  if (fromUnit === 'Wh' && toUnit === 'kWh') return Number((num / 1000).toFixed(4));
  if (fromUnit === 'kWh' && toUnit === 'Wh') return Number((num * 1000).toFixed(2));
  return num;
}

/**
 * Deduplicate timestamps, discard invalid/negative readings, and sort ascending by timestamp.
 */
export function normalizeAndSortSamples(samples = [], valueKey = 'powerKw') {
  const byTimestamp = new Map();

  for (const sample of samples) {
    if (!sample?.timestamp) continue;
    const ms = Date.parse(sample.timestamp);
    if (Number.isNaN(ms)) continue;
    const val = toValidNumber(sample[valueKey]);
    if (val === null || val < 0) continue;
    byTimestamp.set(ms, { ...sample, _ms: ms, _val: val });
  }

  return Array.from(byTimestamp.values()).sort((a, b) => a._ms - b._ms);
}

/**
 * Calculate accumulated energy from cumulative meter readings while handling meter resets.
 * When a counter resets (current < previous), the post-reset reading is added as a new segment.
 */
export function calculateMeteredEnergyWithResets(samples = [], valueKey = 'energyKwh') {
  const sorted = normalizeAndSortSamples(samples, valueKey);
  if (sorted.length === 0) {
    return { energyKwh: null, resetCount: 0, sampleCount: 0 };
  }
  if (sorted.length === 1) {
    return { energyKwh: Number(sorted[0]._val.toFixed(2)), resetCount: 0, sampleCount: 1 };
  }

  let total = 0;
  let resetCount = 0;
  for (let i = 1; i < sorted.length; i += 1) {
    const prev = sorted[i - 1]._val;
    const curr = sorted[i]._val;
    if (curr >= prev) {
      total += curr - prev;
    } else {
      // Meter reset detected: accumulate value counted since reset (0 -> curr)
      resetCount += 1;
      total += curr;
    }
  }

  return {
    energyKwh: Number(total.toFixed(2)),
    resetCount,
    sampleCount: sorted.length,
  };
}

/**
 * Estimate energy (kWh) from instantaneous power samples (kW) using timestamp-aware
 * trapezoidal numerical integration. Gaps larger than maxGapHours are skipped explicitly.
 */
export function integratePowerToEnergyKwh(
  samples = [],
  { valueKey = 'powerKw', maxGapHours = 2 } = {}
) {
  const sorted = normalizeAndSortSamples(samples, valueKey);
  if (sorted.length < 2) {
    return {
      energyKwh: null,
      coveredHours: 0,
      skippedGapsCount: 0,
      sampleCount: sorted.length,
      classification: 'estimated',
    };
  }

  let totalKwh = 0;
  let coveredHours = 0;
  let skippedGapsCount = 0;

  for (let i = 1; i < sorted.length; i += 1) {
    const prev = sorted[i - 1];
    const curr = sorted[i];
    const dtHours = (curr._ms - prev._ms) / (60 * 60 * 1000);

    if (dtHours <= 0) continue;
    if (dtHours > maxGapHours) {
      skippedGapsCount += 1;
      continue;
    }

    const avgPowerKw = (prev._val + curr._val) / 2;
    totalKwh += avgPowerKw * dtHours;
    coveredHours += dtHours;
  }

  return {
    energyKwh: coveredHours > 0 ? Number(totalKwh.toFixed(2)) : null,
    coveredHours: Number(coveredHours.toFixed(2)),
    skippedGapsCount,
    sampleCount: sorted.length,
    classification: 'estimated',
  };
}

/**
 * Compute peak and average power strictly from valid non-null samples.
 */
export function computePeakAndAvgPower(samples = [], valueKey = 'powerKw') {
  const sorted = normalizeAndSortSamples(samples, valueKey);
  if (sorted.length === 0) {
    return { peakKw: null, avgKw: null, sampleCount: 0 };
  }

  let peak = -Infinity;
  let sum = 0;
  for (const s of sorted) {
    if (s._val > peak) peak = s._val;
    sum += s._val;
  }

  return {
    peakKw: Number(peak.toFixed(2)),
    avgKw: Number((sum / sorted.length).toFixed(2)),
    sampleCount: sorted.length,
  };
}
