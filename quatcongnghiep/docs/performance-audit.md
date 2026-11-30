# Performance & Bundle Audit (`docs/performance-audit.md`)

## 1. Bundle Optimization (`vite.config.js`)
Configured `build.rollupOptions.output.manualChunks` to separate stable vendor dependencies from application code and route-level lazy chunks (`AppRouter.jsx`):

| Chunk | Before Optimization | After Optimization |
|---|---|---|
| Main entry (`index.js`) | `737.00 kB` (gzip `232.31 kB`) | **`89.34 kB`** (gzip `27.81 kB`) — **-87.9%** |
| Chart module (`charts-vendor`) | `396.61 kB` (`ChartTooltip.js`) | `491.25 kB` (lazy-loaded only on chart routes) |
| `react-vendor` | Bundled in `index.js` | `246.22 kB` (gzip `78.64 kB`) |
| `ui-vendor` (`@radix-ui`, `lucide-react`) | Bundled in `index.js` | `173.77 kB` (gzip `54.95 kB`) |
| `tanstack-vendor` | Bundled in `index.js` | `152.22 kB` (gzip `40.77 kB`) |
| `validation-vendor` (`zod`, `react-hook-form`) | Bundled in `index.js` | `134.03 kB` (gzip `40.09 kB`) |
| Build warnings | 1 chunk > 500 kB warning | **0 warnings** |

## 2. Runtime & Cache Performance
- **Route-level lazy loading**: All 17 production routes in `AppRouter.jsx` use `React.lazy` + `Suspense`; dev-only routes (`DesignSystemPreview`, `UIComponentShowcase`) are excluded in production builds via `import.meta.env.DEV`.
- **Bounded rolling windows**: `eventHandlers.js` and `TimeSeriesChart.jsx` cap live sensor history arrays at `120` points.
- **Throttled energy invalidation**: `ENERGY_READING_UPDATED` throttles `energy.summary` invalidations to at most once every `5000ms`.
