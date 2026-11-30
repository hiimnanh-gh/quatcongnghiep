import { generateEnergyHistory } from '@/mocks/generators/generateEnergyHistory';
import { getMockRepository, simulateMockRequest } from '@/mocks/mockRepository';
import { isScenarioActive, SIMULATION_SCENARIO } from '@/mocks/simulation/simulationScenarios';
import { energyReadingSchema } from '@/schemas/energy.schema';
import { validateListResponse } from '@/services/api/responseValidator';

export const energyMockService = {
  getEnergySummary(barnId, options = {}) {
    return simulateMockRequest(() => {
      const repo = getMockRepository();
      const list = barnId
        ? repo.energyReadings.filter((item) => item.barnId === barnId)
        : repo.energyReadings;
      const validated = validateListResponse(
        energyReadingSchema,
        list,
        'energyMockService.getEnergySummary'
      );
      const totalPowerKw = Number(
        validated.reduce((sum, item) => sum + (item.powerKw || 0), 0).toFixed(2)
      );
      const totalEnergyKwh = Number(
        validated.reduce((sum, item) => sum + (item.energyKwh || 0), 0).toFixed(2)
      );
      return { totalPowerKw, totalEnergyKwh, readings: validated };
    }, options);
  },

  getEnergyHistory(barnId = 'BARN-A', range = '24h', options = {}) {
    return simulateMockRequest(() => {
      const repo = getMockRepository();
      return generateEnergyHistory({
        barnId,
        range,
        from: options.from,
        to: options.to,
        includeSimulatedGaps: Boolean(
          options.includeSimulatedGaps ||
            isScenarioActive(repo, SIMULATION_SCENARIO.GATEWAY_DISCONNECTED) ||
            isScenarioActive(repo, SIMULATION_SCENARIO.STALE_TELEMETRY)
        ),
      });
    }, options);
  },
};
