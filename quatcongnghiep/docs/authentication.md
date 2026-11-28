# AgriVent IoT — Authentication & RBAC Architecture

> **Security Notice**: Mock authentication (`VITE_USE_MOCK_DATA=true`) is strictly for frontend development. Production authorization must always be enforced by backend APIs and local equipment controllers.

---

## 1. Authentication Flow

- **Session Initialization (`useSession.js` + `AppRouter.jsx`)**: On mount, `initializeSession()` calls `authService.getCurrentProfile()`.
  - In mock mode, restores the active demo user ID from `sessionStorage` (`agrivent-demo-user-id`)—no passwords or production tokens are ever stored.
  - In real API mode, calls `GET /auth/me` via `httpClient` (`withCredentials: true`).
- **Route Guards (`src/app/router/`)**:
  - `ProtectedRoute.jsx`: Waits for `isInitialized` (showing `RouteLoading`), redirects unauthenticated users to `/login` preserving `state.from`.
  - `PublicOnlyRoute.jsx`: Redirects authenticated users away from `/login` and `/forgot-password` to `state.from` or `/dashboard`.
  - `PermissionGuard.jsx`: Checks `usePermissions().can(requiredPermission)` and redirects unauthorized users to `/403`.

---

## 2. Demo Accounts (Mock Mode Only)

| Role                       | Alias / Email                               | Password        |
| :------------------------- | :------------------------------------------ | :-------------- |
| Quản trị viên (`admin`)    | `admin` / `admin.demo@agrivent.local`       | `AgriVent@2026` |
| Vận hành viên (`operator`) | `operator` / `operator.demo@agrivent.local` | `AgriVent@2026` |
| Người giám sát (`viewer`)  | `viewer` / `viewer.demo@agrivent.local`     | `AgriVent@2026` |

---

## 3. Role & Permission Matrix (`src/constants/permissions.js`)

| Permission           | Admin | Operator | Viewer |
| :------------------- | :---: | :------: | :----: |
| `telemetry:view`     |   ✓   |    ✓     |   ✓    |
| `fans:control`       |   ✓   |    ✓     |   —    |
| `automation:manage`  |   ✓   |    ✓     |   —    |
| `alerts:acknowledge` |   ✓   |    ✓     |   —    |
| `devices:manage`     |   ✓   |    —     |   —    |
| `users:manage`       |   ✓   |    —     |   —    |
| `reports:export`     |   ✓   |    ✓     |   ✓    |
