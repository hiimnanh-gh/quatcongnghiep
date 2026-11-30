# Realtime Architecture (`docs/realtime-architecture.md`)

## 1. Overview
AgriVent IoT uses a single centralized real-time pipeline shared across all routes:
- **Provider**: `src/app/providers/RealtimeProvider.jsx` mounted once in `AppProviders.jsx`.
- **Client Facade**: `src/services/realtime/realtimeClient.js` (`getRealtimeClient()`).
- **Adapter Selection**: `src/services/realtime/realtimeAdapter.js` selects `mockRealtimeClient` when `VITE_USE_MOCK_DATA` is `true`, and `websocketClient` when `false` (no silent fallback to mock data).
- **Validation & Dispatch**: `eventDispatcher.js` validates every incoming event with `realtimeEventSchema` (Zod) and delegates to `eventHandlers.js` and `realtimeSubscriptions.js`.
- **State Separation**:
  - `useRealtimeStore` (`src/stores/realtimeStore.js`) holds only connection/simulation metadata (`connectionStatus`, `transportMode`, `browserOnline`, `lastEventAt`, `isStale`, `simulation`).
  - **TanStack Query** (`queryKeys.js`) remains the single cache for telemetry, devices, gateways, alerts, energy, commands, and automation executions.

## 2. Deduplication, Out-of-Order Protection & Freshness
- `eventHandlers.js` maintains a bounded `Set` of seen `eventId`s (max 500) to drop duplicates.
- Per `${eventType}:${entityId}` sequence/timestamp tracking rejects older or out-of-order messages so newer confirmed measurements are never overwritten.
- `RealtimeProvider` monitors `lastEventAt` against `staleThresholdSeconds` and marks `isStale` when telemetry becomes outdated.
- `MainLayout.jsx` surfaces distinct statuses for browser network availability, realtime transport, gateway connectivity, and stale data across `Header` and `Sidebar`.
