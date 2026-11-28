import { getMockRepository, simulateMockRequest } from '@/mocks/mockRepository';
import { calculateSummaryMetrics } from '@/mocks/selectors/iotSelectors';

export const telemetryMockService = {
  getFarmTelemetrySnapshot(options = {}) {
    return simulateMockRequest(() => {
      const repo = getMockRepository();
      return calculateSummaryMetrics({
        barns: repo.barns,
        fans: repo.fans,
        telemetry: repo.fanTelemetry,
        sensors: repo.sensors,
        readings: repo.sensorReadings,
        alerts: repo.alerts,
      });
    }, options);
  },
};
