# AgriVent IoT — State Management & Provider Hierarchy

## 1. State Boundaries

- **Server / Asynchronous State (TanStack Query)**:
  - Configured in `src/config/queryClient.js`, `src/config/queryKeys.js`, and `src/app/providers/QueryProvider.jsx`.
  - Tiered stale times: `STATIC_METADATA` (5 min), `OPERATIONAL_CONFIG` (1 min), `LIVE_TELEMETRY` (10s).
  - Never mirror TanStack Query server data into Zustand.
- **Client / Session UI State (Zustand)**:
  - `src/stores/uiStore.js`: Desktop sidebar collapse preference (`agrivent-ui`) + transient mobile drawer state.
  - `src/stores/farmStore.js`: Selected farm ID (`agrivent-farm`).
  - `src/stores/authStore.js`: Minimal session metadata placeholder (no credentials/secrets).
- **Theme State (React Context)**:
  - `src/app/providers/ThemeProvider.jsx` + `useTheme()` (`agrivent-theme`).

## 2. Provider Hierarchy (`src/app/providers/AppProviders.jsx`)

```text
ErrorBoundary
  └── ThemeProvider
        └── QueryProvider
              └── ToastProvider
                    └── TooltipProvider
                          └── BrowserRouter
```
