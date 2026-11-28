import { SENSOR_QUALITY } from '@/constants/sensorType';
import { createSeededRandom } from '@/mocks/generators/seededRandom';

const RANGE_HOURS = { '24h': 24, '7d': 168, '30d': 720 };

/**
 * Generate reproducible historical environmental sensor readings with gradual drift and missing gaps.
 * @param {object} [options]
 * @param {string} [options.sensorId]
 * @param {'24h'|'7d'|'30d'} [options.range]
 * @param {number} [options.intervalMinutes]
 * @param {number} [options.baseValue]
 * @param {number} [options.amplitude]
 * @param {string} [options.unit]
 * @param {number} [options.seed]
 * @param {number} [options.endTimeMs]
 */
export function generateSensorHistory({
  sensorId = 'SEN-A-TEMP-01',
  range = '24h',
  intervalMinutes = 60,
  baseValue = 28.0,
  amplitude = 2.2,
  unit = '°C',
  seed = 1042,
  endTimeMs = Date.parse('2026-11-29T05:00:00+07:00'),
} = {}) {
  const rand = createSeededRandom(seed);
  const totalHours = RANGE_HOURS[range] || 24;
  const totalPoints = Math.min(240, Math.floor((totalHours * 60) / intervalMinutes));
  const stepMs = intervalMinutes * 60 * 1000;
  const startMs = endTimeMs - totalPoints * stepMs;

  const points = [];
  for (let i = 0; i <= totalPoints; i += 1) {
    const ts = new Date(startMs + i * stepMs).toISOString();
    // Deterministic missing-data gap (~5% probability)
    if (rand() < 0.05) {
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
    const noise = (rand() - 0.5) * 0.4;
    const value = Number((baseValue + wave * amplitude + noise).toFixed(1));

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
