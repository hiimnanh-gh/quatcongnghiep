import { SENSOR_QUALITY } from '@/constants/sensorType';
import { createSeededRandom } from '@/mocks/generators/seededRandom';

const RANGE_HOURS = { '24h': 24, '7d': 168, '30d': 720 };

/**
 * Generate reproducible historical environmental sensor readings with gradual drift and missing gaps.
 * Supports preset ranges ('24h', '7d', '30d') as well as custom { from, to } ranges.
 */
export function generateSensorHistory({
  sensorId = 'SEN-A-TEMP-01',
  range = '24h',
  from,
  to,
  intervalMinutes,
  baseValue = 28.0,
  amplitude = 2.2,
  unit = '°C',
  seed = 1042,
  includeSimulatedGaps = false,
  endTimeMs = Date.parse('2026-11-29T05:00:00+07:00'),
} = {}) {
  const rand = createSeededRandom(seed);

  let startMs;
  let resolvedEndMs = endTimeMs;
  let totalHours;

  if (range === 'custom' && from && to) {
    const parsedFrom = Date.parse(`${from}T00:00:00+07:00`);
    const parsedTo = Date.parse(`${to}T23:59:59+07:00`);
    if (!Number.isNaN(parsedFrom) && !Number.isNaN(parsedTo) && parsedTo >= parsedFrom) {
      startMs = parsedFrom;
      resolvedEndMs = parsedTo;
      totalHours = Math.max(1, Math.round((resolvedEndMs - startMs) / (60 * 60 * 1000)));
    }
  }

  if (!totalHours) {
    totalHours = RANGE_HOURS[range] || 24;
  }

  const resolvedInterval =
    intervalMinutes || (totalHours <= 24 ? 60 : totalHours <= 168 ? 180 : 360);
  const totalPoints = Math.min(240, Math.max(2, Math.floor((totalHours * 60) / resolvedInterval)));
  const stepMs =
    startMs !== undefined
      ? Math.max(60 * 1000, Math.floor((resolvedEndMs - startMs) / totalPoints))
      : resolvedInterval * 60 * 1000;
  const effectiveStartMs = startMs !== undefined ? startMs : resolvedEndMs - totalPoints * stepMs;

  const points = [];
  for (let i = 0; i <= totalPoints; i += 1) {
    const ts = new Date(effectiveStartMs + i * stepMs).toISOString();
    // Missing-data gaps only when an explicit failure/offline/missing simulation scenario is active
    if (includeSimulatedGaps && rand() < 0.05) {
      points.push({
        sensorId,
        timestamp: ts,
        value: null,
        unit,
        quality: SENSOR_QUALITY.MISSING,
      });
      continue;
    }

    const wave = Math.sin((i / Math.max(1, totalPoints)) * Math.PI * 2 * (totalHours / 24));
    const noise = (rand() - 0.5) * (amplitude * 0.25);
    const precision = baseValue >= 100 ? 0 : 1;
    const value = Number((baseValue + wave * amplitude + noise).toFixed(precision));

    points.push({
      sensorId,
      timestamp: ts,
      value,
      unit,
      quality: SENSOR_QUALITY.VALID,
    });
  }

  return points;
}
