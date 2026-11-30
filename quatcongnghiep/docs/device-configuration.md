# Device & Gateway Configuration (`docs/device-configuration.md`)

## 1. Authorized Fan Metadata
`DeviceConfiguration.jsx` and `DeviceConfigurationForm.jsx` allow users with `PERMISSIONS.MANAGE_DEVICES` to edit descriptive metadata via `fanService.updateFanMetadata`:
- Editable: `name`, `code`, `barnId`, `manufacturer`, `model`, `ratedPower`, `ratedVoltage`, `location`, `description`.
- Read-only: `capabilities.minSpeed`, `capabilities.maxSpeed`, `capabilities.supportsVariableSpeed`, `capabilities.supportsAutoMode`, and safety interlocks.
- Destructive device removal is intentionally omitted when operational dependencies or active commands may exist.

## 2. Gateway Management
`GatewayManagement.jsx` and `GatewayDetailPanel.jsx` display gateway ID, protocol, firmware version, connection status, last heartbeat, and registered device IDs.
- Editable via `gatewayService.updateGateway`: `name`, `barnId`, `description`.
- Firmware flashing, protocol reconfiguration, and secrets/credentials are not exposed in the demo client.

## 3. Audit Trail
All device and gateway metadata updates record `UPDATE_DEVICE_METADATA` or `UPDATE_GATEWAY_METADATA` entries in `repo.auditLogs`.
