# AgriVent IoT — Service Layer Architecture

## 1. Data Flow

```text
React Page / Component
  └──► Feature TanStack Query Hook (useBarns, useFans, useFanTelemetry...)
         └──► Domain Service (src/features/*/services/* or src/services/*)
                └──► serviceFactory (VITE_USE_MOCK_DATA)
                       ├── true  ──► Mock Service (src/mocks/services/* + mockRepository.js)
                       └── false ──► Real HTTP Service (httpClient.js + responseValidator.js + Zod)
```

- Components and pages **must never** import `src/mocks/` directly.
- Real API mode never silently falls back to mock data; HTTP and validation errors are normalized via `normalizeApiError()` (`src/services/api/apiError.js`).
- When `VITE_USE_MOCK_DATA=true`, the Header and Sidebar display **"Dữ liệu mô phỏng"** to distinguish simulated data from real hardware.

## 2. HTTP Infrastructure (`src/services/api/`)

- `httpClient.js`: Axios instance with `VITE_API_BASE_URL`, `15000ms` timeout, `withCredentials: true`, JSON headers, cancellation (`AbortSignal`), and error normalization.
- `endpoints.js`: Proposed REST endpoint constants (not confirmed backend routes).
- `responseValidator.js`: Runtime Zod validation (`validateResponse`, `validateListResponse`).
