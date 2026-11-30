import { MEASUREMENT_UNITS } from '@/constants/measurementUnits';
import { createSeededRandom } from '@/mocks/generators/seededRandom';

const RANGE_HOURS = { today: 12, '24h': 24, '7d': 168, '30d': 720 };
const BASE_POWER_BY_BARN = { 'BARN-A': 2.1, 'BARN-B': 1.32, 'BARN-C': 0.85 };

/**
 * Generate reproducible historical energy consumption series with deterministic missing gaps.
 */
export function generateEnergyHistory({
  barnId = 'BARN-A',
  range = '24h',
  from,
  to,
  intervalMinutes,
  basePowerKw,
  seed = 3096,
  includeSimulatedGaps = false,
  endTimeMs = Date.parse('2026-11-29T05:00:00+07:00'),
} = {}) {
  const barnSeedOffset = barnId ? barnId.charCodeAt(barnId.length - 1) : 0;
  const rand = createSeededRandom(seed + barnSeedOffset);
  const resolvedBase = basePowerKw ?? BASE_POWER_BY_BARN[barnId] ?? 2.2;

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
  const dtHours = stepMs / (60 * 60 * 1000);

  const points = [];
  for (let i = 0; i <= totalPoints; i += 1) {
    const timestamp = new Date(effectiveStartMs + i * stepMs).toISOString();
    // Missing-data gaps only when an explicit offline/stale/missing simulation scenario is active
    if (includeSimulatedGaps && rand() < 0.04) {
      points.push({
        id: `ENG-${barnId}-${i + 1}`,
        barnId,
        fanId: null,
        powerKw: null,
        energyKwh: null,
        powerUnit: MEASUREMENT_UNITS.KILOWATT,
        energyUnit: MEASUREMENT_UNITS.KILOWATT_HOUR,
        timestamp,
      });
      continue;
    }

    const powerKw = Number(Math.max(0.1, resolvedBase + (rand() - 0.5) * 0.7).toFixed(2));
    const energyKwh = Number((powerKw * dtHours).toFixed(2));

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
