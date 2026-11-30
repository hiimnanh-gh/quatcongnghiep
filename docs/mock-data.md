# AgriVent IoT — Centralized Simulated Mock Datasets

> **Notice**: All datasets under `src/mocks/` are **simulated** for frontend development and testing.

---

## 1. Mock Entity Inventory

- **Farms (`farms.mock.js`)**: 1 farm (`FARM-001` — _Trang trại AgriVent Demo_, `Asia/Ho_Chi_Minh`).
- **Gateways (`gateways.mock.js`)**: 3 gateways (`GW-01` online, `GW-02` online, `GW-03` offline).
- **Barns (`barns.mock.js`)**: 3 barns (`BARN-A` Chuồng A, `BARN-B` Chuồng B, `BARN-C` Chuồng C).
- **Fans (`fans.mock.js` & `fanTelemetry.mock.js`)**: 12 industrial fans (`FAN-A01..A04`, `FAN-B01..B04`, `FAN-C01..C04`) mixing running, stopped, starting, fault (`E-OVERCURRENT`), offline, stale, pending command, and varied hardware capabilities.
- **Sensors (`sensors.mock.js` & `sensorReadings.mock.js`)**: 10 sensors across temperature, humidity, NH3, CO2, air velocity, and differential pressure, including `valid`, `stale`, `invalid`, and `missing` (`null`) readings.
- **Commands (`commands.mock.js`)**: 4 commands (`pending`, `accepted`, `confirmed`, `timeout`).
- **Alerts (`alerts.mock.js`)**: 4 alerts (`active`, `acknowledged`, `resolved`).
- **Users (`users.mock.js`)**: 3 simulated profiles (`admin`, `operator`, `viewer`) without real credentials.
- **Barn Schematics (`barnLayouts.mock.js`)**: Fictional 1000×500 SVG demonstration coordinates for `BARN-A`, `BARN-B`, and `BARN-C`.

---

## 2. Deterministic Generators (`src/mocks/generators/`)

- `seededRandom.js`: Mulberry32 PRNG for reproducible histories.
- `generateSensorHistory.js`, `generateFanHistory.js`, `generateEnergyHistory.js`, `generateAuditHistory.js`: Generate 24h, 7d, and 30d histories with missing-data intervals (`null`), faults, and offline gaps.

---

## 3. Selectors & Validation

- `src/mocks/selectors/iotSelectors.js`: Pure selectors excluding `stale`, `invalid`, and `missing` readings from environmental averages.
- `src/mocks/validateMockData.js`: `validateAllMockData()` verifies Zod schemas, unique IDs, foreign keys, capability rules, unit consistency, and command/alert lifecycles.
