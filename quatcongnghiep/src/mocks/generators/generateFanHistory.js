import { CONNECTION_STATUS } from '@/constants/connectionStatus';
import { DEVICE_STATUS } from '@/constants/deviceStatus';
import { createSeededRandom } from '@/mocks/generators/seededRandom';

const RANGE_HOURS = { '24h': 24, '7d': 168, '30d': 720 };

/**
 * Generate reproducible historical fan telemetry with simulated faults and offline gaps.
 */
export function generateFanHistory({
  fanId = 'FAN-A01',
  range = '24h',
  intervalMinutes = 60,
  baseSpeed = 75,
  seed = 2048,
  includeSimulatedGaps = false,
  endTimeMs = Date.parse('2026-11-29T05:00:00+07:00'),
} = {}) {
  const rand = createSeededRandom(seed);
  const totalHours = RANGE_HOURS[range] || 24;
  const totalPoints = Math.min(240, Math.floor((totalHours * 60) / intervalMinutes));
  const stepMs = intervalMinutes * 60 * 1000;
  const startMs = endTimeMs - totalPoints * stepMs;

  const records = [];
  for (let i = 0; i <= totalPoints; i += 1) {
    const timestamp = new Date(startMs + i * stepMs).toISOString();
    const roll = rand();

    if (includeSimulatedGaps && roll < 0.04) {
      records.push({
        fanId,
        timestamp,
        actualOperatingState: DEVICE_STATUS.UNKNOWN,
        connectionStatus: CONNECTION_STATUS.OFFLINE,
        actualSpeed: null,
        power: null,
      });
    } else if (includeSimulatedGaps && roll < 0.07) {
      records.push({
        fanId,
        timestamp,
        actualOperatingState: DEVICE_STATUS.FAULT,
        connectionStatus: CONNECTION_STATUS.ONLINE,
        actualSpeed: 0,
        power: 0,
      });
    } else {
      const speed = Math.min(100, Math.max(30, Math.round(baseSpeed + (rand() - 0.5) * 16)));
      const power = Number(((speed / 100) * 1.45).toFixed(2));
      records.push({
        fanId,
        timestamp,
        actualOperatingState: DEVICE_STATUS.RUNNING,
        connectionStatus: CONNECTION_STATUS.ONLINE,
        actualSpeed: speed,
        power,
      });
    }
  }

  return records;
}
