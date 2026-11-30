# Frontend Security Audit (`docs/security-audit.md`)

## 1. Verified Frontend Controls
- **Mock Mode Isolation**: `authMockService` and `simulationEngine` operate only when `VITE_USE_MOCK_DATA` is `true`. Real API mode (`VITE_USE_MOCK_DATA=false`) never falls back to mock data or simulated safety policies (`fanService.getControlPolicy()` fails safely).
- **No Exposed Credentials**: Zero plaintext passwords, API secrets, or MQTT credentials in source code or `localStorage` (`agrivent-ui` stores only `sidebarCollapsed`, `defaultViewMode`, `density`; `agrivent-theme` stores only theme preference).
- **CSV Formula Injection Protection**: Both `energyExport.js` and `historyFormatters.js` sanitize every cell via `sanitizeCsvCell()` (prefixing `^[=+\-@\t\r]` with `'`) and omit passwords/tokens.
- **Service-Layer Authorization**: `userMockService`, `settingsMockService`, `farmMockService`, `gatewayMockService`, and `fanMockService` enforce `requireMockPermission(...)`, self-deactivation blocking, last-active-admin protection, and privilege-escalation checks.
- **No Debug Logs**: `console.log(` scan across `src/` returned 0 matches.

## 2. Mandatory Backend Security Requirements
> **Important**: Frontend authorization checks are UX guards only and do not constitute production security.
- Backend must enforce JWT/cookie session validation, RBAC permissions (`PERMISSIONS.*`), rate limiting, and audit logging on every API/WebSocket request.
- Backend/PLC must enforce minimum ventilation interlocks, mode authority (`LOCAL` vs `REMOTE`), and command idempotency.
