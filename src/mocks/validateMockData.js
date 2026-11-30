import { ALERT_STATUS } from '@/constants/alertStatus';
import { COMMAND_STATUS } from '@/constants/commandStatus';
import { MOCK_ALERTS } from '@/mocks/data/alerts.mock';
import { MOCK_AUDIT_LOGS } from '@/mocks/data/auditLogs.mock';
import { MOCK_AUTOMATION_RULES, MOCK_VENTILATION_STAGES } from '@/mocks/data/automation.mock';
import { MOCK_BARNS } from '@/mocks/data/barns.mock';
import { MOCK_COMMANDS } from '@/mocks/data/commands.mock';
import { MOCK_ENERGY_READINGS } from '@/mocks/data/energy.mock';
import { MOCK_FAN_TELEMETRY } from '@/mocks/data/fanTelemetry.mock';
import { MOCK_FANS } from '@/mocks/data/fans.mock';
import { MOCK_FARMS } from '@/mocks/data/farms.mock';
import { MOCK_GATEWAYS } from '@/mocks/data/gateways.mock';
import { MOCK_SCHEDULES } from '@/mocks/data/schedules.mock';
import { MOCK_SENSOR_READINGS } from '@/mocks/data/sensorReadings.mock';
import { MOCK_SENSORS } from '@/mocks/data/sensors.mock';
import { MOCK_USERS } from '@/mocks/data/users.mock';
import { alertSchema } from '@/schemas/alert.schema';
import { auditLogSchema } from '@/schemas/auditLog.schema';
import { automationRuleSchema } from '@/schemas/automationRule.schema';
import { barnSchema } from '@/schemas/barn.schema';
import { commandSchema } from '@/schemas/command.schema';
import { energyReadingSchema } from '@/schemas/energy.schema';
import { fanSchema } from '@/schemas/fan.schema';
import { fanTelemetrySchema } from '@/schemas/fanTelemetry.schema';
import { farmSchema } from '@/schemas/farm.schema';
import { gatewaySchema } from '@/schemas/gateway.schema';
import { scheduleSchema } from '@/schemas/schedule.schema';
import { sensorSchema } from '@/schemas/sensor.schema';
import { sensorReadingSchema } from '@/schemas/sensorReading.schema';
import { userSchema } from '@/schemas/user.schema';
import { ventilationStageSchema } from '@/schemas/ventilationStage.schema';

function validateCollection(name, items, schema, errors) {
  const seenIds = new Set();
  items.forEach((item, index) => {
    const parsed = schema.safeParse(item);
    if (!parsed.success) {
      errors.push(`[${name}#${index}] Schema error: ${parsed.error.issues[0]?.message}`);
    }
    if (item.id) {
      if (seenIds.has(item.id)) {
        errors.push(`[${name}] Duplicate id: ${item.id}`);
      }
      seenIds.add(item.id);
    }
  });
  return seenIds;
}

/**
 * Validate all centralized mock datasets for schema compliance, unique IDs, FKs, and hardware capability consistency.
 * @returns {{ valid: boolean, errors: string[], counts: Record<string, number> }}
 */
export function validateAllMockData() {
  const errors = [];

  const farmIds = validateCollection('farms', MOCK_FARMS, farmSchema, errors);
  const gatewayIds = validateCollection('gateways', MOCK_GATEWAYS, gatewaySchema, errors);
  const barnIds = validateCollection('barns', MOCK_BARNS, barnSchema, errors);
  const fanIds = validateCollection('fans', MOCK_FANS, fanSchema, errors);
  validateCollection('fanTelemetry', MOCK_FAN_TELEMETRY, fanTelemetrySchema, errors);
  validateCollection('sensors', MOCK_SENSORS, sensorSchema, errors);
  validateCollection('sensorReadings', MOCK_SENSOR_READINGS, sensorReadingSchema, errors);
  validateCollection('commands', MOCK_COMMANDS, commandSchema, errors);
  validateCollection('ventilationStages', MOCK_VENTILATION_STAGES, ventilationStageSchema, errors);
  validateCollection('automationRules', MOCK_AUTOMATION_RULES, automationRuleSchema, errors);
  validateCollection('schedules', MOCK_SCHEDULES, scheduleSchema, errors);
  validateCollection('energyReadings', MOCK_ENERGY_READINGS, energyReadingSchema, errors);
  validateCollection('alerts', MOCK_ALERTS, alertSchema, errors);
  validateCollection('auditLogs', MOCK_AUDIT_LOGS, auditLogSchema, errors);
  const userIds = validateCollection('users', MOCK_USERS, userSchema, errors);

  MOCK_BARNS.forEach((b) => {
    if (!farmIds.has(b.farmId)) errors.push(`Barn ${b.id} references unknown farmId ${b.farmId}`);
    if (!gatewayIds.has(b.gatewayId)) {
      errors.push(`Barn ${b.id} references unknown gatewayId ${b.gatewayId}`);
    }
  });

  const fanById = new Map(MOCK_FANS.map((f) => [f.id, f]));
  MOCK_FANS.forEach((f) => {
    if (!barnIds.has(f.barnId)) errors.push(`Fan ${f.id} references unknown barnId ${f.barnId}`);
  });

  MOCK_FAN_TELEMETRY.forEach((t) => {
    const fan = fanById.get(t.fanId);
    if (!fan) {
      errors.push(`FanTelemetry references unknown fanId ${t.fanId}`);
      return;
    }
    if (!fan.capabilities.supportsRpmMeasurement && t.rpm !== null) {
      errors.push(`Fan ${t.fanId} has rpm reading without supportsRpmMeasurement`);
    }
    if (!fan.capabilities.supportsPowerMeasurement && t.power !== null) {
      errors.push(`Fan ${t.fanId} has power reading without supportsPowerMeasurement`);
    }
    if (!fan.capabilities.supportsMotorTemperature && t.motorTemperature !== null) {
      errors.push(`Fan ${t.fanId} has motorTemperature without supportsMotorTemperature`);
    }
  });

  const sensorById = new Map(MOCK_SENSORS.map((s) => [s.id, s]));
  MOCK_SENSORS.forEach((s) => {
    if (!barnIds.has(s.barnId)) errors.push(`Sensor ${s.id} references unknown barnId ${s.barnId}`);
  });

  MOCK_SENSOR_READINGS.forEach((r) => {
    const sensor = sensorById.get(r.sensorId);
    if (!sensor) {
      errors.push(`SensorReading references unknown sensorId ${r.sensorId}`);
      return;
    }
    if (r.unit !== sensor.unit) {
      errors.push(`SensorReading for ${r.sensorId} unit mismatch: ${r.unit} !== ${sensor.unit}`);
    }
  });

  MOCK_COMMANDS.forEach((c) => {
    if (!fanIds.has(c.deviceId) && !barnIds.has(c.deviceId)) {
      errors.push(`Command ${c.id} references unknown deviceId ${c.deviceId}`);
    }
    if (!userIds.has(c.requestedBy)) {
      errors.push(`Command ${c.id} references unknown user ${c.requestedBy}`);
    }
    if (c.status === COMMAND_STATUS.CONFIRMED && !c.confirmedAt) {
      errors.push(`Command ${c.id} is confirmed without confirmedAt`);
    }
    if (
      (c.status === COMMAND_STATUS.TIMEOUT || c.status === COMMAND_STATUS.FAILED) &&
      !c.errorCode
    ) {
      errors.push(`Command ${c.id} is ${c.status} without errorCode`);
    }
  });

  MOCK_ALERTS.forEach((a) => {
    if (!barnIds.has(a.barnId)) errors.push(`Alert ${a.id} references unknown barnId ${a.barnId}`);
    if (a.status === ALERT_STATUS.ACKNOWLEDGED && !a.acknowledgedAt) {
      errors.push(`Alert ${a.id} is acknowledged without acknowledgedAt`);
    }
    if (a.status === ALERT_STATUS.RESOLVED && !a.resolvedAt) {
      errors.push(`Alert ${a.id} is resolved without resolvedAt`);
    }
  });

  return {
    valid: errors.length === 0,
    errors,
    counts: {
      farms: MOCK_FARMS.length,
      gateways: MOCK_GATEWAYS.length,
      barns: MOCK_BARNS.length,
      fans: MOCK_FANS.length,
      fanTelemetry: MOCK_FAN_TELEMETRY.length,
      sensors: MOCK_SENSORS.length,
      sensorReadings: MOCK_SENSOR_READINGS.length,
      commands: MOCK_COMMANDS.length,
      alerts: MOCK_ALERTS.length,
      users: MOCK_USERS.length,
    },
  };
}
