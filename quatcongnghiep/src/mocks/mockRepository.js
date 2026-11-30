import { MOCK_ALERTS } from '@/mocks/data/alerts.mock';
import { MOCK_AUDIT_LOGS } from '@/mocks/data/auditLogs.mock';
import {
  MOCK_AUTOMATION_EXECUTIONS,
  MOCK_AUTOMATION_RULES,
  MOCK_VENTILATION_STAGES,
} from '@/mocks/data/automation.mock';
import { MOCK_BARN_LAYOUTS } from '@/mocks/data/barnLayouts.mock';
import { MOCK_BARNS } from '@/mocks/data/barns.mock';
import { MOCK_COMMANDS } from '@/mocks/data/commands.mock';
import { MOCK_ENERGY_READINGS } from '@/mocks/data/energy.mock';
import { MOCK_ENVIRONMENT_THRESHOLDS } from '@/mocks/data/environmentThresholds.mock';
import { MOCK_FAN_TELEMETRY } from '@/mocks/data/fanTelemetry.mock';
import { MOCK_FANS } from '@/mocks/data/fans.mock';
import { MOCK_FARMS } from '@/mocks/data/farms.mock';
import { MOCK_GATEWAYS } from '@/mocks/data/gateways.mock';
import { MOCK_SCHEDULES } from '@/mocks/data/schedules.mock';
import { MOCK_SENSOR_READINGS } from '@/mocks/data/sensorReadings.mock';
import { MOCK_SENSORS } from '@/mocks/data/sensors.mock';
import { MOCK_USERS } from '@/mocks/data/users.mock';
import { AppApiError } from '@/services/api/apiError';

function cloneData(value) {
  return JSON.parse(JSON.stringify(value));
}

function refreshOnlineTimestamps(items, field = 'timestamp') {
  const nowIso = new Date().toISOString();
  return items.map((item) =>
    item.connectionStatus === 'online' ? { ...item, [field]: nowIso } : item
  );
}

function refreshOnlineSensorReadings(readings, sensors) {
  const nowIso = new Date().toISOString();
  const onlineSensorIds = new Set(
    sensors.filter((s) => s.connectionStatus === 'online').map((s) => s.id)
  );
  return readings.map((item) =>
    onlineSensorIds.has(item.sensorId) ? { ...item, timestamp: nowIso } : item
  );
}

function createInitialState() {
  const sensors = cloneData(MOCK_SENSORS);
  return {
    farms: cloneData(MOCK_FARMS),
    gateways: refreshOnlineTimestamps(cloneData(MOCK_GATEWAYS), 'lastHeartbeat'),
    barns: cloneData(MOCK_BARNS),
    barnLayouts: cloneData(MOCK_BARN_LAYOUTS),
    fans: cloneData(MOCK_FANS),
    fanTelemetry: refreshOnlineTimestamps(cloneData(MOCK_FAN_TELEMETRY), 'timestamp'),
    sensors,
    sensorReadings: refreshOnlineSensorReadings(cloneData(MOCK_SENSOR_READINGS), sensors),
    commands: cloneData(MOCK_COMMANDS),
    ventilationStages: cloneData(MOCK_VENTILATION_STAGES),
    automationRules: cloneData(MOCK_AUTOMATION_RULES),
    automationExecutions: cloneData(MOCK_AUTOMATION_EXECUTIONS),
    environmentThresholds: cloneData(MOCK_ENVIRONMENT_THRESHOLDS),
    schedules: cloneData(MOCK_SCHEDULES),
    energyReadings: cloneData(MOCK_ENERGY_READINGS),
    alerts: cloneData(MOCK_ALERTS),
    auditLogs: cloneData(MOCK_AUDIT_LOGS),
    users: cloneData(MOCK_USERS),
    simulationScenarios: [],
    settings: {
      farmName: MOCK_FARMS[0].name,
      timezone: MOCK_FARMS[0].timezone,
      language: 'vi',
      dateFormat: 'dd/MM/yyyy',
      defaultDashboardRange: '24h',
      telemetryRefreshSeconds: 10,
      staleThresholdSeconds: 120,
      simulatedLatencyMs: 40,
      notifications: {
        criticalAlertsLocked: true,
        equipmentNonCritical: true,
        environmentalInfo: true,
        commandResult: true,
        automationActivity: true,
        inAppEnabled: true,
      },
    },
  };
}

let repositoryState = createInitialState();

export function getMockRepository() {
  return repositoryState;
}

export function resetMockRepository() {
  repositoryState = createInitialState();
  return repositoryState;
}

/**
 * Simulate async network latency, AbortSignal cancellation, and deterministic error scenarios.
 * @template T
 * @param {() => T} producer
 * @param {{ signal?: AbortSignal, delayMs?: number, simulateError?: { code?: string, message?: string, status?: number } }} [options]
 * @returns {Promise<T>}
 */
export function simulateMockRequest(producer, options = {}) {
  const defaultDelay = repositoryState?.settings?.simulatedLatencyMs ?? 40;
  const { signal, delayMs = defaultDelay, simulateError } = options;

  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(
        new AppApiError({
          code: 'REQUEST_CANCELED',
          message: 'Yêu cầu đã bị hủy.',
          isCanceled: true,
        })
      );
      return;
    }

    let settled = false;
    const onAbort = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timerId);
      reject(
        new AppApiError({
          code: 'REQUEST_CANCELED',
          message: 'Yêu cầu đã bị hủy.',
          isCanceled: true,
        })
      );
    };

    if (signal) {
      signal.addEventListener('abort', onAbort, { once: true });
    }

    const timerId = window.setTimeout(() => {
      if (settled) return;
      settled = true;
      if (signal) {
        signal.removeEventListener('abort', onAbort);
      }

      if (simulateError) {
        reject(
          new AppApiError({
            code: simulateError.code || 'MOCK_ERROR',
            message: simulateError.message || 'Lỗi mô phỏng từ dịch vụ dữ liệu.',
            status: simulateError.status || 500,
          })
        );
        return;
      }

      try {
        resolve(producer());
      } catch (err) {
        reject(err);
      }
    }, delayMs);
  });
}
