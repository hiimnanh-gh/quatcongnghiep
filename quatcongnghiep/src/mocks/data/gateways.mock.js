import { CONNECTION_STATUS } from '@/constants/connectionStatus';

export const MOCK_GATEWAYS = [
  {
    id: 'GW-01',
    name: 'Bộ điều khiển trung tâm Chuồng A',
    barnId: 'BARN-A',
    protocol: 'MQTT / TLS',
    firmwareVersion: 'v2.4.1',
    connectionStatus: CONNECTION_STATUS.ONLINE,
    lastHeartbeat: '2026-11-29T05:14:30+07:00',
    description: 'Cổng kết nối cảm biến môi trường và 4 quạt thông gió Chuồng A.',
    deviceIds: ['FAN-A01', 'FAN-A02', 'FAN-A03', 'FAN-A04', 'SEN-A01', 'SEN-A02'],
  },
  {
    id: 'GW-02',
    name: 'Bộ điều khiển trung tâm Chuồng B',
    barnId: 'BARN-B',
    protocol: 'Modbus TCP / MQTT',
    firmwareVersion: 'v2.4.1',
    connectionStatus: CONNECTION_STATUS.ONLINE,
    lastHeartbeat: '2026-11-29T05:14:25+07:00',
    description: 'Cổng thu thập dữ liệu Modbus RS485 và điều khiển quạt Chuồng B.',
    deviceIds: ['FAN-B01', 'FAN-B02', 'FAN-B03', 'FAN-B04', 'SEN-B01', 'SEN-B02'],
  },
  {
    id: 'GW-03',
    name: 'Bộ điều khiển trung tâm Chuồng C',
    barnId: 'BARN-C',
    protocol: 'MQTT / RS485',
    firmwareVersion: 'v2.3.8',
    connectionStatus: CONNECTION_STATUS.OFFLINE,
    lastHeartbeat: '2026-11-29T04:42:00+07:00',
    description: 'Cổng dự phòng tại Chuồng C, đang ở trạng thái mất kết nối mô phỏng.',
    deviceIds: ['FAN-C01', 'FAN-C02', 'FAN-C03', 'FAN-C04', 'SEN-C01', 'SEN-C02'],
  },
];
