# Comprehensive QA Report (`docs/qa-report.md`)

> **Scope**: TASK 23 Final Frontend Audit — AgriVent IoT (`quatcongnghiep`)

## 1. Discovered & Resolved Issues

| ID | Affected File / Area | Severity | Root Cause | Implemented Fix | Regression Test | Status |
|---|---|---|---|---|---|---|
| QA-01 | `src/services/realtime/eventHandlers.js`, `src/config/queryKeys.js` | **P1** | `SENSOR_READING_UPDATED` used broad prefix `['sensors', 'history', sensorId]`, appending live samples to 24h/7d/custom historical caches and truncating them at 120 points. | Added `queryKeys.sensors.liveHistory(sensorId)` and restricted `SENSOR_READING_UPDATED` to `sensors.readings` + `sensors.liveHistory`. | `realtime.test.jsx`: *keeps liveHistory separate from historical 24h/7d/custom sensor caches* | Verified |
| QA-02 | `src/services/realtime/eventHandlers.js` | **P1** | `ENERGY_READING_UPDATED` invalidated the entire `['energy']` namespace on every tick, causing unnecessary refetches of historical energy charts. | Throttled invalidation (`5000ms`) targeting only `queryKeys.energy.summary(barnId)` and `queryKeys.energy.summary('all')`. | `realtime.test.jsx`: *throttles energy invalidations* | Verified |
| QA-03 | `src/features/fans/utils/fanControlPolicy.js`, `src/mocks/services/fanMockService.js` | **P0** | `fanControlPolicy.js` imported `SIMULATED_MIN_VENTILATION_POLICY` directly from `fanMockService.js` and did not validate telemetry `timestamp` freshness. | Decoupled policy via `fanService.getControlPolicy()` / `useFanControlPolicy()`, added `validateTelemetryFreshness()`, and enforced freshness + permission checks in `fanMockService.sendFanCommand`. | `fansAndControl.test.jsx`: *enforces control eligibility ... stale telemetry & missing freshness policy* | Verified |
| QA-04 | `src/features/fans/components/control/FanControlPanel.jsx` | **P1** | Variable-speed fans requested an arbitrary hardcoded `70%` start speed instead of device-specific configuration. | Added `resolveDefaultStartSpeed(fan)` using `capabilities.defaultStartSpeed ?? capabilities.minimumAllowedSpeed`; blocks START safely if missing. | `fansAndControl.test.jsx`: *resolveDefaultStartSpeed* | Verified |
| QA-05 | `src/mocks/utils/mockAccessControl.js` | **P2** | `requireMockPermission` read `actor.permissions` only, failing when test sessions stored `permissions` at the root of `useAuthStore`. | Added fallback to `useAuthStore.getState().permissions` when `actor.permissions` is omitted. | `fansAndControl.test.jsx`: *transitions offline command to TIMEOUT* | Verified |
| QA-06 | `src/services/realtime/realtimeClient.js` | **P2** | `reconnect()` did not reset `dispatcher` sequence/dedup state, risking rejection of valid post-reset events. | Called `dispatcher.reset()` inside `reconnect()`. | `realtime.test.jsx` | Verified |

## 2. Verification Summary
- **ESLint (`npm run lint`)**: Passed (0 errors, 0 warnings).
- **Vitest (`npm run test -- --run`)**: 24/24 test files passed.
- **Production Build (`npm run build`)**: Passed (`vite build` with chunk splitting, 0 chunk-size warnings).
- **Live Browser / Playwright E2E**: Not executed in this environment (`chrome_devtools` MCP `DevToolsActivePort` missing; Playwright not installed in `package.json`).
