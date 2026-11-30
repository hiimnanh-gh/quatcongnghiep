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
| QA-07 | `src/components/filters/SearchInput.jsx` | **P2** | `<input type="search">` rendered a duplicate native clear `×` icon beside the custom clear button in Chromium. | Switched to `type="text"` with `role="searchbox"`. | `e2e/barns.spec.js` & `barns-laptop-1366-light-after-polish.png` | Verified |
| QA-08 | `src/components/data-display/MetricCard.jsx` | **P2** | Single-line `truncate` clipped Vietnamese KPI labels on `1366×768` cards. | Updated to `line-clamp-2 leading-snug`. | `e2e/screenshots/barns-laptop-1366-light-after-polish.png` | Verified |
| QA-09 | `src/features/barns/components/BarnFilters.jsx` | **P2** | `FilterSelect` received `'name_asc'` while filtering `'name_asc'` out of `options`, leaving the sort dropdown blank. | Normalized `'name_asc'` to `''` to match `allLabel`. | `e2e/screenshots/barns-laptop-1366-light-after-polish.png` | Verified |
| QA-10 | `src/mocks/mockRepository.js`, `src/features/dashboard/utils/dashboardSelectors.js` | **P1** | Sensor readings lacked `connectionStatus`, so initial timestamps remained 1 day old while header showed `"Vừa cập nhật"`; `isValidCurrentSensorReading` did not validate timestamp freshness. | Added `refreshOnlineSensorReadings()` and freshness check in `isValidCurrentSensorReading()`. | `realtime.test.jsx`: *rejects stale sensor timestamps* | Verified |
| QA-11 | `src/layouts/MainLayout.jsx`, `HeaderConnectionStatus.jsx`, `SidebarFooter.jsx` | **P2** | Partial gateway outage (`2/3` online) mapped to `'reconnecting'` (`"Đang kết nối lại"`), conflicting with `"Đã kết nối"` in Header. | Added `Realtime:` scope prefix in Header, mapped partial outage to `'stale'`, and displayed `Gateway 2/3` count in Sidebar. | `dashboard-laptop-1366-light.png` | Verified |

## 2. Verification Summary
- **ESLint (`npm run lint`)**: **PASS** (0 errors, 0 warnings).
- **Vitest (`npm run test -- --run`)**: **PASS** (24/24 test files, 126/126 test cases).
- **Playwright E2E (`npm run test:e2e`)**: **PASS** (17/17 browser E2E tests across 15 specs, 0 console/page errors).
- **Production Build & Preview (`npm run build`, `vite preview`)**: **PASS** (0 chunk-size warnings; preview server returns HTTP 200).
