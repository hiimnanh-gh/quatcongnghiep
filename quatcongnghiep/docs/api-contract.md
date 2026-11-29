# AgriVent IoT — Proposed Frontend API & Realtime Contracts

> **Status**: Proposed frontend contracts (validated by `src/schemas/`). Backend endpoints and WebSocket payloads remain to be finalized in Phase 3 service integration.

---

## 1. Proposed REST Resources

- `GET /farms`, `GET /barns?farmId=...`, `GET /barns/:barnId`
- `GET /fans?barnId=...`, `GET /fans/:fanId/telemetry`
- `POST /fans/:fanId/commands` → validated by `command.schema.js` (`START`, `STOP`, `SET_SPEED`, `SET_MODE`, `GROUP_START`, `GROUP_STOP`)
- `GET /fans/:fanId/commands`, `GET /commands/:commandId`, `POST /fans/commands/group` → theo dõi vòng đời lệnh bất đồng bộ và điều khiển nhóm quạt.
- `GET /sensors?barnId=...`, `GET /sensors/:sensorId/readings?range=24h|7d|30d`
- `GET /alerts`, `POST /alerts/:alertId/acknowledge`
- `GET /energy?barnId=...&range=...`
- `GET /audit-logs?page=1&pageSize=20` → paginated responses validated with `pagination.schema.js`
- Error responses validated with `apiError.schema.js` (`code`, `message`, `status`, `details`).

---

## 2. Proposed Realtime Telemetry & Command Events

- `fan.telemetry.updated` (`fanTelemetrySchema`)
- `sensor.reading.updated` (`sensorReadingSchema`)
- `gateway.status.changed` (`gatewaySchema`)
- `command.status.changed` (`commandSchema`)
- `alert.created` / `alert.updated` (`alertSchema`)
