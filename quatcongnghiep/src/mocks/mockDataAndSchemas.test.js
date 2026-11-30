import { DEVICE_STATUS } from '@/constants/deviceStatus';
import { SENSOR_QUALITY, SENSOR_TYPE } from '@/constants/sensorType';
import { generateEnergyHistory } from '@/mocks/generators/generateEnergyHistory';
import { generateFanHistory } from '@/mocks/generators/generateFanHistory';
import { generateSensorHistory } from '@/mocks/generators/generateSensorHistory';
import {
  calculateSummaryMetrics,
  calculateValidEnvironmentalAverages,
  findFansByBarn,
  findUnresolvedAlerts,
  resolveFanWithContext,
} from '@/mocks/selectors/iotSelectors';
import { validateAllMockData } from '@/mocks/validateMockData';

describe('IoT Data Models, Schemas, Selectors & Generators', () => {
  it('validates all centralized mock datasets against Zod schemas and relationships', () => {
    const result = validateAllMockData();
    expect(result.errors).toEqual([]);
    expect(result.valid).toBe(true);
    expect(result.counts.farms).toBe(1);
    expect(result.counts.barns).toBe(3);
    expect(result.counts.fans).toBe(12);
  });

  it('excludes stale, invalid, and missing readings from environmental averages', () => {
    const barnBAvg = calculateValidEnvironmentalAverages('BARN-B');
    expect(barnBAvg[SENSOR_TYPE.TEMPERATURE].average).toBe(30.8);
    expect(barnBAvg[SENSOR_TYPE.AIR_VELOCITY]).toBeUndefined();

    const barnCAvg = calculateValidEnvironmentalAverages('BARN-C');
    expect(barnCAvg[SENSOR_TYPE.TEMPERATURE].average).toBe(29.1);
    expect(barnCAvg[SENSOR_TYPE.HUMIDITY]).toBeUndefined();
    expect(barnCAvg[SENSOR_TYPE.DIFFERENTIAL_PRESSURE]).toBeUndefined();
  });

  it('resolves barn fans, unresolved alerts, and summary metrics consistently', () => {
    expect(findFansByBarn('BARN-A')).toHaveLength(4);
    expect(findUnresolvedAlerts()).toHaveLength(3);

    const summary = calculateSummaryMetrics();
    expect(summary.totalBarns).toBe(3);
    expect(summary.totalFans).toBe(12);
    expect(summary.fanStates[DEVICE_STATUS.RUNNING]).toBe(5);

    const fanContext = resolveFanWithContext('FAN-A04');
    expect(fanContext.barn.name).toBe('Chuồng A');
    expect(fanContext.telemetry.requestedSpeed).toBe(85);
    expect(fanContext.telemetry.actualSpeed).toBe(60);
  });

  it('generates deterministic, reproducible, and continuous normal-operation history', () => {
    const run1 = generateSensorHistory({ range: '24h', seed: 1042 });
    const run2 = generateSensorHistory({ range: '24h', seed: 1042 });
    expect(run1).toEqual(run2);
    expect(run1.every((p) => p.quality === SENSOR_QUALITY.VALID && p.value !== null)).toBe(true);

    const gappedRun = generateSensorHistory({ range: '24h', seed: 1042, includeSimulatedGaps: true });
    expect(gappedRun.some((p) => p.quality === SENSOR_QUALITY.MISSING && p.value === null)).toBe(
      true
    );

    const fanRun1 = generateFanHistory({ range: '7d', seed: 2048 });
    const fanRun2 = generateFanHistory({ range: '7d', seed: 2048 });
    expect(fanRun1).toEqual(fanRun2);
    expect(fanRun1.every((p) => p.actualSpeed !== null && p.power !== null)).toBe(true);

    const energyRun1 = generateEnergyHistory({ range: '24h', seed: 3096 });
    const energyRun2 = generateEnergyHistory({ range: '24h', seed: 3096 });
    expect(energyRun1).toEqual(energyRun2);
    expect(energyRun1.every((p) => p.powerKw !== null && p.energyKwh !== null)).toBe(true);

    const energyGapped = generateEnergyHistory({
      range: '24h',
      seed: 3096,
      includeSimulatedGaps: true,
    });
    expect(energyGapped.some((p) => p.powerKw === null && p.energyKwh === null)).toBe(true);
  });
});
