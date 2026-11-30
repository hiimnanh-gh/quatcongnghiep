# Mock Simulation Engine (`docs/simulation-engine.md`)

## 1. Architecture
The centralized simulation engine lives in `src/mocks/simulation/` and is only active when `VITE_USE_MOCK_DATA=true`.
- `simulationEngine.js`: Singleton controller (`getSimulationEngine()`) with a single `setInterval` loop, preventing duplicate timers under React StrictMode or route navigation.
- `simulationClock.js`: Deterministic Mulberry32 PRNG, bounded delta generator, and monotonic sequence counter.
- Domain simulators: `sensorSimulator.js`, `fanSimulator.js` (capability-aware: RPM, power, motorTemperature only simulated when hardware capability flags are `true`), `energySimulator.js`, `gatewaySimulator.js`, `alertSimulator.js`.

## 2. Mock-Only Simulation Controls (`/settings?section=system`)
Authorized users in demo mode can:
- Start, Pause, Resume, Step, or Reset the simulation (Reset requires `ConfirmDialog` confirmation).
- Adjust simulation interval (`1s` – `30s`).
- Toggle test scenarios (`simulationScenarios.js`): `GATEWAY_DISCONNECTED`, `SENSOR_DISCONNECTED`, `STALE_TELEMETRY`, `INVALID_MEASUREMENTS`, `FAN_FAULT`, `COMMAND_REJECTED`, `COMMAND_TIMEOUT`.
