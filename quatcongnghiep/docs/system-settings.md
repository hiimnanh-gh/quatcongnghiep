# System Settings (`docs/system-settings.md`)

## 1. Overview
The `/settings` route (`SettingsPage.jsx`) provides centralized, URL-synchronized (`?section=...`) configuration for AgriVent IoT in 9 grouped sections:

- `general`: Farm display name, timezone, Vietnamese-only language indicator, date format, default dashboard range.
- `farm`: Farm profile metadata (`name`, `address`, `timezone`, `description`).
- `users`: Demo user administration (requires `PERMISSIONS.MANAGE_USERS`).
- `permissions`: Read-only role & permission matrix.
- `devices`: Authorized fan metadata configuration (`name`, `code`, `barnId`, `manufacturer`, `model`, `ratedPower`, `ratedVoltage`, `location`, `description`).
- `gateways`: Gateway status monitoring and non-sensitive metadata editing.
- `notifications`: In-app notification preferences with locked critical safety alerts and unavailable Email/SMS indicators.
- `appearance`: Theme (`light`/`dark`/`system`) via `ThemeSelector` and persisted UI preferences (`sidebarCollapsed`, `defaultViewMode`, `density`) in `useUiStore`.
- `system`: Application version, runtime environment, data source status, telemetry freshness settings, and mock repository reset.

## 2. Persistence & Cache Synchronization
- System settings and notification preferences are managed via `settingsService` (`settingsMockService` in demo mode) and cached under `queryKeys.settings.all`.
- Updating general or farm settings synchronizes `repo.settings` and `repo.farms[0]`, invalidating `queryKeys.settings.all`, `queryKeys.farms.all`, and `queryKeys.history.auditLogs()`.
- Resetting demo data (`settingsService.resetDemoData()`) restores `mockRepository` to initial defaults and invalidates all TanStack Query caches.

## 3. Unsaved Changes Protection
Editable forms track dirty state via React Hook Form (`isDirty`) and notify `SettingsPage.jsx`, which prompts confirmation before switching sections with unsaved changes.
