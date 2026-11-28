import { MEASUREMENT_UNITS } from '@/constants/measurementUnits';
import { SENSOR_TYPE } from '@/constants/sensorType';

export const MOCK_VENTILATION_STAGES = [
  {
    id: 'STAGE-A1',
    barnId: 'BARN-A',
    stageNumber: 1,
    name: 'Cấp 1 — Thông gió nền (Mô phỏng)',
    minTemperature: 24,
    maxTemperature: 27,
    targetSpeed: 50,
    activeFanIds: ['FAN-A01', 'FAN-A02'],
    isSimulatedConfig: true,
  },
  {
    id: 'STAGE-A2',
    barnId: 'BARN-A',
    stageNumber: 2,
    name: 'Cấp 2 — Làm mát tăng cường (Mô phỏng)',
    minTemperature: 27,
    maxTemperature: 31,
    targetSpeed: 80,
    activeFanIds: ['FAN-A01', 'FAN-A02', 'FAN-A04'],
    isSimulatedConfig: true,
  },
];

export const MOCK_AUTOMATION_RULES = [
  {
    id: 'RULE-A01',
    barnId: 'BARN-A',
    name: 'Tăng tốc quạt khi nhiệt độ Chuồng A vượt ngưỡng mô phỏng',
    enabled: true,
    sensorType: SENSOR_TYPE.TEMPERATURE,
    condition: 'gte',
    threshold: 28,
    hysteresis: 0.5,
    unit: MEASUREMENT_UNITS.CELSIUS,
    targetFanIds: ['FAN-A01', 'FAN-A02'],
    targetSpeed: 80,
    isSimulatedConfig: true,
    updatedAt: '2026-11-28T14:00:00+07:00',
  },
  {
    id: 'RULE-B01',
    barnId: 'BARN-B',
    name: 'Thông gió giảm khí CO2 Chuồng B (Mô phỏng)',
    enabled: true,
    sensorType: SENSOR_TYPE.CO2,
    condition: 'gt',
    threshold: 1500,
    hysteresis: 100,
    unit: MEASUREMENT_UNITS.PPM,
    targetFanIds: ['FAN-B01', 'FAN-B03'],
    targetSpeed: 90,
    isSimulatedConfig: true,
    updatedAt: '2026-11-28T14:00:00+07:00',
  },
];
