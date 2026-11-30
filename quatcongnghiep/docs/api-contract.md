# Proposed REST API Contract (`docs/api-contract.md`)

> **Status**: Proposed frontend REST API contract pending backend implementation. All feature modules access data exclusively through the Service Layer (`src/features/*/services/` and `src/services/`).

## 1. Common Conventions
- **Authentication**: Cookie/Bearer session managed by backend (`Authorization` / HttpOnly cookie; no credentials stored in `localStorage`).
- **Pagination**: `?page=1&pageSize=20` returning `{ items, total, page, pageSize }` or validated array responses.
- **Error Format**: `{ code: string, message: string, status: number, details?: object }`.

## 2. Endpoints Summary
| Domain | Endpoints | Methods | Related Realtime Event |
|---|---|---|---|
| **Authentication** | `/auth/login`, `/auth/logout`, `/auth/me`, `/auth/forgot-password` | `POST`, `GET` | — |
| **Farms** | `/farms`, `/farms/:farmId` | `GET`, `PATCH` | — |
| **Barns** | `/barns`, `/barns/:barnId`, `/barns/:barnId/layout` | `GET`, `POST`, `PATCH` | `FAN_STATUS_CHANGED` |
| **Fans & Telemetry** | `/fans`, `/fans/:fanId`, `/fans/:fanId/telemetry`, `/fans/:fanId/history` | `GET`, `PATCH` | `FAN_TELEMETRY_UPDATED`, `FAN_STATUS_CHANGED` |
| **Device Commands** | `/fans/:fanId/commands`, `/fans/commands/group`, `/commands/:commandId` | `GET`, `POST` | `COMMAND_STATUS_CHANGED` |
| **Sensors** | `/sensors`, `/sensors/readings`, `/sensors/:sensorId/history`, `/environment/thresholds` | `GET`, `PUT` | `SENSOR_READING_UPDATED` |
| **Gateways** | `/gateways`, `/gateways/:gatewayId` | `GET`, `PATCH` | `GATEWAY_STATUS_CHANGED` |
| **Automation** | `/automation`, `/automation/executions` | `GET`, `POST`, `PATCH` | `AUTOMATION_EXECUTION_UPDATED` |
| **Energy** | `/energy/summary`, `/energy/history` | `GET` | `ENERGY_READING_UPDATED` |
| **Alerts** | `/alerts`, `/alerts/:alertId`, `/alerts/:alertId/acknowledge` | `GET`, `POST`, `PATCH` | `ALERT_CREATED`, `ALERT_UPDATED` |
| **Audit & History** | `/history/audit-logs`, `/history/commands` | `GET` | `COMMAND_STATUS_CHANGED` |
| **Users** | `/users`, `/users/:userId`, `/users/:userId/status` | `GET`, `POST`, `PATCH` | — |
| **Settings** | `/settings` | `GET`, `PUT` | — |
