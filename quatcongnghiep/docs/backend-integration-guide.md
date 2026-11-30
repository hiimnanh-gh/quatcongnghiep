# Backend Integration Guide (`docs/backend-integration-guide.md`)

## 1. Switching from Mock Mode to Real API Mode
1. Set `VITE_USE_MOCK_DATA=false` in `.env` (or deployment environment).
2. Configure `VITE_API_BASE_URL` and `VITE_WS_URL` to point to the confirmed backend services.
3. `selectService(mockService, realService)` automatically routes REST calls to `httpClient` and `createRealtimeAdapter()` routes realtime transport to `websocketClient.js`.
4. Real API failures will surface explicit error states (`AppApiError`) without silently falling back to mock data.

## 2. Backend Contract Checklist
- Confirm REST response shapes match Zod schemas in `src/schemas/` (see `docs/api-contract.md`).
- Confirm WebSocket event envelopes match `realtimeEventSchema` (see `docs/websocket-contract.md`).
- Configure WebSocket authentication (e.g., session cookie handshake) and optional heartbeat message format in `websocketClient.setHeartbeatConfig(...)`.
- Ensure physical device command confirmation, PLC safety interlocks, and production automation remain enforced on the backend/controller.
