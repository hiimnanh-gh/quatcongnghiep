# AgriVent IoT — Data Models & Validation Schemas

> **Disclaimer**: All data structures and Zod schemas documented here are proposed frontend contracts for simulated IoT operation, not confirmed backend specifications.

---

## 1. Entity Relationships

```text
Farm (FARM-001)
  └──► Barn (BARN-A, BARN-B, BARN-C) ──► Gateway (GW-01, GW-02, GW-03)
         ├──► Fan (12 units) ──► FanCapabilities & FanTelemetry (actual vs. requested)
         ├──► Sensor (10 units) ──► SensorReading (value, unit, quality, timestamp)
         ├──► VentilationStage & AutomationRule & Schedule
         ├──► EnergyReading
         └──► Alert
```

---

## 2. Independent Status & State Separation

- **Operating State (`src/constants/deviceStatus.js`)**: `running`, `stopped`, `starting`, `stopping`, `fault`, `unknown`.
- **Connection State (`src/constants/connectionStatus.js`)**: `online`, `offline`, `connecting`, `reconnecting`, `stale`, `unknown`.
- **Operation Mode (`src/constants/operationMode.js`)**: `auto`, `remote`, `local`.
- **Command Lifecycle (`src/constants/commandStatus.js`)**: `created`, `submitted`, `pending`, `accepted`, `confirmed`, `rejected`, `timeout`, `failed`.
- **Requested vs. Actual Confirmed State**: `fanTelemetry.schema.js` models `actualSpeed` / `actualMode` separately from `requestedSpeed` / `requestedMode`. When a fan is `offline`, its physical `actualOperatingState` is treated as `unknown` until valid telemetry is received.

---

## 3. Hardware Capabilities & Nullable Measurements

`fanCapabilities.schema.js` supports three hardware profiles:

1. **Basic ON/OFF**: No speed control, RPM, power, or motor temperature telemetry (`null` values).
2. **Variable Speed**: Speed control + RPM measurement; power/motor temperature remain `null`.
3. **Extended Telemetry**: Speed control + RPM + current/voltage/power + motor temperature.

Unsupported or missing measurements are always `null`—never coerced to `0`.

---

## 4. Standardized Engineering Units (`src/constants/measurementUnits.js`)

`°C`, `%`, `RPM`, `A`, `V`, `kW`, `kWh`, `ppm`, `m/s`, `Pa`, `giờ`, `m²`.
Timestamps use ISO 8601 format with timezone offset (`z.iso.datetime({ offset: true })`).
