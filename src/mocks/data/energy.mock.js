import { MEASUREMENT_UNITS } from '@/constants/measurementUnits';

export const MOCK_ENERGY_READINGS = [
  {
    id: 'ENG-A01',
    barnId: 'BARN-A',
    fanId: 'FAN-A01',
    powerKw: 1.18,
    energyKwh: 24.6,
    powerUnit: MEASUREMENT_UNITS.KILOWATT,
    energyUnit: MEASUREMENT_UNITS.KILOWATT_HOUR,
    timestamp: '2026-11-29T05:14:20+07:00',
  },
  {
    id: 'ENG-A04',
    barnId: 'BARN-A',
    fanId: 'FAN-A04',
    powerKw: 0.92,
    energyKwh: 19.4,
    powerUnit: MEASUREMENT_UNITS.KILOWATT,
    energyUnit: MEASUREMENT_UNITS.KILOWATT_HOUR,
    timestamp: '2026-11-29T05:14:25+07:00',
  },
  {
    id: 'ENG-B01',
    barnId: 'BARN-B',
    fanId: 'FAN-B01',
    powerKw: 1.32,
    energyKwh: 28.9,
    powerUnit: MEASUREMENT_UNITS.KILOWATT,
    energyUnit: MEASUREMENT_UNITS.KILOWATT_HOUR,
    timestamp: '2026-11-29T05:14:24+07:00',
  },
];
