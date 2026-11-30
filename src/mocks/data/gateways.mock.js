import { CONNECTION_STATUS } from '@/constants/connectionStatus';

export const MOCK_GATEWAYS = [
  {
    id: 'GW-01',
    name: 'Bộ điều khiển trung tâm Chuồng A',
    protocol: 'MQTT / TLS',
    firmwareVersion: 'v2.4.1',
    connectionStatus: CONNECTION_STATUS.ONLINE,
    lastHeartbeat: '2026-11-29T05:14:30+07:00',
  },
  {
    id: 'GW-02',
    name: 'Bộ điều khiển trung tâm Chuồng B',
    protocol: 'Modbus TCP / MQTT',
    firmwareVersion: 'v2.4.1',
    connectionStatus: CONNECTION_STATUS.ONLINE,
    lastHeartbeat: '2026-11-29T05:14:25+07:00',
  },
  {
    id: 'GW-03',
    name: 'Bộ điều khiển trung tâm Chuồng C',
    protocol: 'MQTT / RS485',
    firmwareVersion: 'v2.3.8',
    connectionStatus: CONNECTION_STATUS.OFFLINE,
    lastHeartbeat: '2026-11-29T04:42:00+07:00',
  },
];
