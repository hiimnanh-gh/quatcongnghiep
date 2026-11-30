/**
 * Centralized TanStack Query key factories.
 */
export const queryKeys = Object.freeze({
  farms: {
    all: ['farms'],
    detail: (farmId) => ['farms', 'detail', farmId],
  },
  barns: {
    all: ['barns'],
    list: (filters = {}) => ['barns', 'list', filters],
    detail: (barnId) => ['barns', 'detail', barnId],
    layout: (barnId) => ['barns', 'layout', barnId],
  },
  fans: {
    all: ['fans'],
    list: (filters = {}) => ['fans', 'list', filters],
    detail: (fanId) => ['fans', 'detail', fanId],
    telemetry: (filters = {}) => ['fans', 'telemetry', filters],
    history: (fanId, range = '24h') => ['fans', 'history', fanId, range],
    commands: (fanId) => ['fans', 'commands', fanId],
    controlPolicy: ['fans', 'controlPolicy'],
  },
  commands: {
    detail: (commandId) => ['commands', commandId],
  },
  sensors: {
    all: ['sensors'],
    list: (filters = {}) => ['sensors', 'list', filters],
    readings: (filters = {}) => ['sensors', 'readings', filters],
    liveHistory: (sensorId) => ['sensors', 'liveHistory', sensorId],
    history: (sensorId, range = '24h', customRange = null) =>
      customRange
        ? ['sensors', 'history', sensorId, range, customRange]
        : ['sensors', 'history', sensorId, range],
    thresholds: (filters = {}) => ['sensors', 'thresholds', filters],
  },
  gateways: {
    all: ['gateways'],
    detail: (gatewayId) => ['gateways', 'detail', gatewayId],
  },
  automation: {
    all: ['automation'],
    byBarn: (barnId = 'all') => ['automation', barnId],
    executions: (filters = {}) => ['automation', 'executions', filters],
  },
  energy: {
    summary: (barnId = 'all') => ['energy', 'summary', barnId],
    history: (barnId = 'all', range = '24h', customRange = null) =>
      customRange
        ? ['energy', 'history', barnId, range, customRange]
        : ['energy', 'history', barnId, range],
  },
  alerts: {
    all: ['alerts'],
    list: (filters = {}) => ['alerts', 'list', filters],
    detail: (alertId) => ['alerts', 'detail', alertId],
  },
  history: {
    auditLogs: (filters = {}) => ['history', 'auditLogs', filters],
    commands: (filters = {}) => ['history', 'commands', filters],
  },
  users: {
    all: ['users'],
  },
  settings: {
    all: ['settings'],
  },
});
