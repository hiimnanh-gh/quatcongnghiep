export const SIMULATION_SCENARIO = Object.freeze({
  GATEWAY_DISCONNECTED: 'GATEWAY_DISCONNECTED',
  SENSOR_DISCONNECTED: 'SENSOR_DISCONNECTED',
  STALE_TELEMETRY: 'STALE_TELEMETRY',
  INVALID_MEASUREMENTS: 'INVALID_MEASUREMENTS',
  FAN_FAULT: 'FAN_FAULT',
  COMMAND_REJECTED: 'COMMAND_REJECTED',
  COMMAND_TIMEOUT: 'COMMAND_TIMEOUT',
});

export const SIMULATION_SCENARIO_LABELS = Object.freeze({
  [SIMULATION_SCENARIO.GATEWAY_DISCONNECTED]: 'Mất kết nối Gateway (GW-01)',
  [SIMULATION_SCENARIO.SENSOR_DISCONNECTED]: 'Mất kết nối cảm biến (SEN-A01)',
  [SIMULATION_SCENARIO.STALE_TELEMETRY]: 'Dữ liệu telemetry bị cũ (Stale)',
  [SIMULATION_SCENARIO.INVALID_MEASUREMENTS]: 'Gói tin đo lường lỗi định dạng (Invalid)',
  [SIMULATION_SCENARIO.FAN_FAULT]: 'Sự cố quạt (FAN-A02)',
  [SIMULATION_SCENARIO.COMMAND_REJECTED]: 'Từ chối lệnh điều khiển (Rejected)',
  [SIMULATION_SCENARIO.COMMAND_TIMEOUT]: 'Quá thời gian lệnh điều khiển (Timeout)',
});

/**
 * Check whether a simulation scenario is active in the mock repository.
 * @param {object} repo
 * @param {string} scenario
 * @returns {boolean}
 */
export function isScenarioActive(repo, scenario) {
  return Boolean(repo?.simulationScenarios?.includes(scenario));
}
