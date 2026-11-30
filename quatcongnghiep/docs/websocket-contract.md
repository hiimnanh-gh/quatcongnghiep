# Proposed WebSocket Contract (`docs/websocket-contract.md`)

> **Status**: Proposed frontend contract pending backend team confirmation. Real WebSocket mode remains inactive in demo mode (`VITE_USE_MOCK_DATA=true`).

## 1. Event Envelope (`realtimeEventSchema`)
```json
{
  "eventId": "EVT-SEN-104",
  "eventType": "SENSOR_READING_UPDATED",
  "entityId": "SEN-A01",
  "timestamp": "2026-11-30T10:05:00+07:00",
  "source": "ws-gateway",
  "sequence": 104,
  "version": 1,
  "payload": {}
}
```

## 2. Proposed Event Types
| Event Type | Target Entity | TanStack Query Cache Action |
|---|---|---|
| `FAN_TELEMETRY_UPDATED` | `fanId` | Updates `['fans', 'telemetry']` |
| `FAN_STATUS_CHANGED` | `fanId` | Updates `['fans', 'telemetry']` & invalidates `barns.detail(barnId)` |
| `SENSOR_READING_UPDATED` | `sensorId` | Updates `['sensors', 'readings']` & appends bounded point (max 120) to `['sensors', 'history', sensorId]` |
| `GATEWAY_STATUS_CHANGED` | `gatewayId` | Updates `gateways.all` & `gateways.detail(gatewayId)` |
| `COMMAND_STATUS_CHANGED` | `commandId` | Updates `commands.detail(commandId)` & invalidates `fans.commands(fanId)` / `['history', 'commands']` |
| `ALERT_CREATED` | `alertId` | Prepends non-duplicate alert to `['alerts', 'list']` & invalidates `alerts.all` |
| `ALERT_UPDATED` | `alertId` | Updates `['alerts', 'list']` & `alerts.detail(alertId)` |
| `ENERGY_READING_UPDATED` | `readingId` | Invalidates `['energy']` |
| `AUTOMATION_EXECUTION_UPDATED` | `executionId` | Invalidates `['automation', 'executions']` |

## 3. Reconnection Policy
`websocketClient.js` uses `reconnectPolicy.js` (exponential backoff from `1000ms` up to `30000ms` with ±25% jitter), cancels all reconnect timers on logout or `disconnect()`, and prevents duplicate socket instances.
