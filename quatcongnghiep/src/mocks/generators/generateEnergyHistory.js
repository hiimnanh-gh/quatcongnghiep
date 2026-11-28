import { MEASUREMENT_UNITS } from '@/constants/measurementUnits';
import { createSeededRandom } from '@/mocks/generators/seededRandom';

const RANGE_HOURS = { '24h': 24, '7d': 168, '30d': 720 };

/**
 * Generate reproducible historical energy consumption series.
 */
export function generateEnergyHistory({
  barnId = 'BARN-A',
  range = '24h',
  intervalMinutes = 60,
  basePowerKw = 3.2,
  seed = 3096,
  endTimeMs = Date.parse('2026-11-29T05:00:00+07:00'),
} = {}) {
  const rand = createSeededRandom(seed);
  const totalHours = RANGE_HOURS[range] || 24;
  const totalPoints = Math.min(240, Math.floor((totalHours * 60) / intervalMinutes));
  const stepMs = intervalMinutes * 60 * 1000;
  const startMs = endTimeMs - totalPoints * stepMs;

  const points = [];
  for (let i = 0; i <= totalPoints; i += 1) {
    const timestamp = new Date(startMs + i * stepMs).toISOString();
    const powerKw = Number((basePowerKw + (rand() - 0.5) * 0.9).toFixed(2));
    const energyKwh = Number((powerKw * (intervalMinutes / 60)).toFixed(2));

    points.push({
      id: `ENG-${barnId}-${i + 1}`,
      barnId,
      fanId: null,
      powerKw,
      energyKwh,
      powerUnit: MEASUREMENT_UNITS.KILOWATT,
      energyUnit: MEASUREMENT_UNITS.KILOWATT_HOUR,
      timestamp,
    });
  }

  return points;
}
