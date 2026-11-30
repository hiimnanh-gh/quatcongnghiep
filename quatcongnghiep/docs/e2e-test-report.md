# End-to-End Browser Test Report (`docs/e2e-test-report.md`)

> **Scope**: TASK 24 — Actual Chromium Browser Testing via `@playwright/test` (`npm run test:e2e`)

## 1. Execution Environment
- **Runner**: `@playwright/test` (`1.65.1`) with Playwright-managed Chromium (`1 worker`, `baseURL: http://127.0.0.1:4173`)
- **Mode**: Mock simulation (`VITE_USE_MOCK_DATA=true`)
- **Runtime Monitors**: Attached to every test (`console.error`, `pageerror`, `requestfailed` excluding canceled navigations, and HTTP `>= 400` responses).

## 2. Test Results by Spec File (17 / 17 Passed)

| Spec File | Verified Scenarios | Result |
|---|---|---|
| `e2e/auth.spec.js` | Invalid credentials error alert, Demo Admin login, session restoration on reload, logout, `/forgot-password` | **PASS** (2/2) |
| `e2e/navigation.spec.js` | All Sidebar links, browser back/forward, direct URL refresh, `/profile`, `/403`, `/404` | **PASS** (1/1) |
| `e2e/dashboard.spec.js` | KPI cards (`Nhiệt độ hiện tại`, 6-card row), Recharts rendering, manual refresh | **PASS** (1/1) |
| `e2e/barns.spec.js` | Search, Grid/Table toggle, clear filters, `BARN-A` detail navigation, invalid `BARN-INVALID` state | **PASS** (1/1) |
| `e2e/scada.spec.js` | `BARN-A` SCADA SVG rendering, zoom/reset controls | **PASS** (1/1) |
| `e2e/fans.spec.js` | `FAN-A03` ON/OFF restriction, `FAN-B01` speed confirmation + telemetry update + `/fans` cross-page sync, `FAN-INVALID` state | **PASS** (1/1) |
| `e2e/environment.spec.js` | Sensor Grid/Table switching and history chart rendering | **PASS** (1/1) |
| `e2e/automation.spec.js` | Automation rules, stages, schedules, and dry-run simulation tab | **PASS** (1/1) |
| `e2e/energy.spec.js` | Energy KPIs, charts, actual CSV download & header/content verification | **PASS** (1/1) |
| `e2e/alerts.spec.js` | `ALT-001` detail & alert acknowledgement flow, `ALT-UNKNOWN` error state | **PASS** (1/1) |
| `e2e/history.spec.js` | Unified history tabs and report export dialog | **PASS** (1/1) |
| `e2e/settings.spec.js` | General, Users, Appearance sections, Light/Dark theme persistence | **PASS** (1/1) |
| `e2e/permissions.spec.js` | Viewer blocked from `/automation` & `/settings`; Operator blocked from `/settings?section=users` | **PASS** (2/2) |
| `e2e/realtime.spec.js` | Live connection indicator (`Đã kết nối`, `Dữ liệu mô phỏng`), simulation Pause, Step, Resume | **PASS** (1/1) |
| `e2e/responsive.spec.js` | Zero horizontal overflow across `/login` + 12 authenticated routes at `1366×768` & `390×844` + 5 Dashboard viewports (`1920`–`360`); mobile drawer; Light & Dark screenshots | **PASS** (1/1) |

## 3. Captured Screenshots (`e2e/screenshots/`)
- `dashboard-desktop-1920-light.png`
- `dashboard-laptop-1366-light.png`
- `dashboard-tablet-768-light.png`
- `dashboard-mobile-390-light.png`
- `dashboard-small-mobile-360-light.png`
- `dashboard-laptop-1366-dark.png`
- `scada-laptop-1366-dark.png`
- `barns-laptop-1366-light-after-polish.png`

## 4. Browser Console & Network Findings
- **Uncaught `pageerror`**: 0
- **`console.error`**: 0
- **HTTP `>= 400` / unexpected failed requests**: 0
