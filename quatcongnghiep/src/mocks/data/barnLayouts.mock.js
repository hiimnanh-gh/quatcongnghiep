/**
 * Fictional demonstration SVG schematic coordinates (0-1000 x 0-500 coordinate space).
 * Not verified engineering blueprints.
 */
export const MOCK_BARN_LAYOUTS = {
  'BARN-A': {
    barnId: 'BARN-A',
    isFictionalDemo: true,
    coordinateSystem: { width: 1000, height: 500, unit: 'px' },
    dimensionsLabel: '50m × 12.4m (Mô phỏng)',
    corridors: [{ id: 'COR-A1', x: 40, y: 230, width: 920, height: 40 }],
    pens: [
      { id: 'PEN-A1', label: 'Ô A1', x: 60, y: 40, width: 420, height: 170 },
      { id: 'PEN-A2', label: 'Ô A2', x: 520, y: 40, width: 420, height: 170 },
      { id: 'PEN-A3', label: 'Ô A3', x: 60, y: 290, width: 420, height: 170 },
      { id: 'PEN-A4', label: 'Ô A4', x: 520, y: 290, width: 420, height: 170 },
    ],
    intakes: [
      { id: 'IN-A1', x: 20, y: 90, width: 16, height: 90 },
      { id: 'IN-A2', x: 20, y: 320, width: 16, height: 90 },
    ],
    fans: [
      { deviceId: 'FAN-A01', x: 965, y: 75 },
      { deviceId: 'FAN-A02', x: 965, y: 165 },
      { deviceId: 'FAN-A03', x: 965, y: 315 },
      { deviceId: 'FAN-A04', x: 965, y: 405 },
    ],
    sensors: [
      { deviceId: 'SEN-A-TEMP-01', x: 490, y: 150 },
      { deviceId: 'SEN-A-HUM-01', x: 490, y: 350 },
      { deviceId: 'SEN-A-NH3-01', x: 850, y: 250 },
    ],
  },
  'BARN-B': {
    barnId: 'BARN-B',
    isFictionalDemo: true,
    coordinateSystem: { width: 1000, height: 500, unit: 'px' },
    dimensionsLabel: '48m × 12m (Mô phỏng)',
    corridors: [{ id: 'COR-B1', x: 40, y: 230, width: 920, height: 40 }],
    pens: [
      { id: 'PEN-B1', label: 'Ô B1', x: 60, y: 40, width: 880, height: 170 },
      { id: 'PEN-B2', label: 'Ô B2', x: 60, y: 290, width: 880, height: 170 },
    ],
    intakes: [{ id: 'IN-B1', x: 20, y: 140, width: 16, height: 220 }],
    fans: [
      { deviceId: 'FAN-B01', x: 965, y: 75 },
      { deviceId: 'FAN-B02', x: 965, y: 165 },
      { deviceId: 'FAN-B03', x: 965, y: 315 },
      { deviceId: 'FAN-B04', x: 965, y: 405 },
    ],
    sensors: [
      { deviceId: 'SEN-B-TEMP-01', x: 500, y: 140 },
      { deviceId: 'SEN-B-HUM-01', x: 500, y: 360 },
      { deviceId: 'SEN-B-CO2-01', x: 300, y: 250 },
      { deviceId: 'SEN-B-AIR-01', x: 880, y: 250 },
    ],
  },
  'BARN-C': {
    barnId: 'BARN-C',
    isFictionalDemo: true,
    coordinateSystem: { width: 1000, height: 500, unit: 'px' },
    dimensionsLabel: '60m × 12.3m (Mô phỏng)',
    corridors: [{ id: 'COR-C1', x: 40, y: 40, width: 920, height: 32 }],
    pens: [{ id: 'PEN-C1', label: 'Sàn nuôi C1', x: 60, y: 90, width: 880, height: 370 }],
    intakes: [{ id: 'IN-C1', x: 20, y: 120, width: 16, height: 260 }],
    fans: [
      { deviceId: 'FAN-C01', x: 965, y: 110 },
      { deviceId: 'FAN-C02', x: 965, y: 200 },
      { deviceId: 'FAN-C03', x: 965, y: 290 },
      { deviceId: 'FAN-C04', x: 965, y: 380 },
    ],
    sensors: [
      { deviceId: 'SEN-C-TEMP-01', x: 220, y: 260 },
      { deviceId: 'SEN-C-HUM-01', x: 220, y: 310 },
      { deviceId: 'SEN-C-PRES-01', x: 780, y: 260 },
    ],
  },
};
