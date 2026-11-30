# AgriVent IoT — Frontend Architecture Documentation

> **Project Root**: `quatcongnghiep/` (within repository root `../`)  
> **Mandatory Rules**: Governed by [AGENTS.md](../../AGENTS.md) at the repository root.

---

## 1. JavaScript-Only Technology Stack

This project strictly uses **ReactJS with JavaScript (ES6+) and JSX** on **Vite**:

- **No TypeScript**: `.ts`, `.tsx`, `tsconfig.json`, TypeScript `interface`, `type`, `enum`, and generics are strictly prohibited.
- **UI & Styling**: Tailwind CSS v4 (centralized semantic CSS tokens in `src/styles/index.css`) and `shadcn/ui` configured in JavaScript mode (`"tsx": false` in `components.json`).
- **Routing & State**: React Router (`react-router-dom`), TanStack Query (server/async state), Zustand (client UI/session state).
- **Validation & Data**: Zod runtime schemas (`schemaName.js`), Axios, React Hook Form + `@hookform/resolvers`, Recharts, TanStack Table, `date-fns`, and JSDoc where helpful.
- **Typography & Localization**: `Be Vietnam Pro` for Vietnamese UI copy; `JetBrains Mono` for technical identifiers and tabular telemetry. All visible UI text must be in Vietnamese; all code, filenames, and comments must be in English.

---

## 2. Folder Responsibilities (`src/`)

| Directory                      | Responsibility                                                                                                               |
| :----------------------------- | :--------------------------------------------------------------------------------------------------------------------------- |
| `src/app/providers/`           | Root application providers (QueryClientProvider, Router, theme synchronization).                                             |
| `src/app/router/`              | Central route definitions and route guards.                                                                                  |
| `src/assets/`                  | Static assets organized into `fonts/`, `images/`, and `icons/`.                                                              |
| `src/config/`                  | Environment and app-level configuration (e.g., `envConfig.js`).                                                              |
| `src/components/ui/`           | Low-level UI primitives (Button, Input, Select, Dialog, Checkbox, etc.).                                                     |
| `src/components/common/`       | Reusable domain-agnostic app components (PageHeader, Logo, StatusBadge, etc.).                                               |
| `src/components/layout/`       | Navigation chrome and shell building blocks (Sidebar, Header, etc.).                                                         |
| `src/components/feedback/`     | Loading, empty, error, offline, and confirmation UI components.                                                              |
| `src/components/forms/`        | Reusable form wrappers and field primitives.                                                                                 |
| `src/components/charts/`       | Reusable chart wrappers and visualization primitives.                                                                        |
| `src/components/data-display/` | Reusable tables, metric cards, and structured data display components.                                                       |
| `src/layouts/`                 | Top-level page layout wrappers (e.g., `AppShellLayout.jsx`, `AuthLayout.jsx`).                                               |
| `src/features/`                | Independent domain modules encapsulating feature-specific logic and pages.                                                   |
| `src/pages/`                   | Global/system pages only (e.g., `StartupPage.jsx`, error/404 pages). Business pages live in `src/features/<feature>/pages/`. |
| `src/services/api/`            | Shared Axios HTTP client, interceptors, and base API helpers.                                                                |
| `src/services/realtime/`       | WebSocket / real-time telemetry transport client and event dispatchers.                                                      |
| `src/hooks/`                   | Cross-feature reusable React hooks.                                                                                          |
| `src/schemas/`                 | Shared Zod validation schemas reused across features.                                                                        |
| `src/constants/`               | Shared constants (device statuses, operating modes, permissions, command states).                                            |
| `src/mocks/`                   | Shared mock datasets and mock handlers for development/testing.                                                              |
| `src/lib/`                     | Third-party library wrappers and adapters.                                                                                   |
| `src/stores/`                  | Global client-side Zustand stores (UI preferences, active barn selection).                                                   |
| `src/styles/`                  | Global stylesheets, Tailwind v4 `@theme` mapping, and light/dark semantic CSS tokens.                                        |
| `src/test/`                    | Vitest and Testing Library setup (`setupTest.js`) and shared test utilities.                                                 |
| `src/utils/`                   | Pure utility functions (class merging, date/number/unit formatting).                                                         |

---

## 3. Feature-Based Architecture

Business capabilities are isolated in `src/features/<feature-name>/`:

- `auth` — Authentication, session handling, and role permissions
- `dashboard` — Farm-wide overview, KPIs, and live status summary
- `barns` — Barn and zone inventory, layout, and assignment
- `fans` — Ventilation fan monitoring, manual/auto control, and requested vs. confirmed state
- `environment` — Temperature, humidity, ammonia, airflow, and sensor telemetry
- `automation` — Threshold rules, schedules, and automated ventilation policies
- `energy` — Power consumption analytics and efficiency metrics
- `alerts` — Real-time alarms, threshold breaches, and acknowledgment workflows
- `history` — Historical telemetry logs, command audit trails, and exports
- `settings` — System configuration, user preferences, and farm profiles

Each feature directory grows on demand with:

```text
src/features/<feature-name>/
├── pages/          # Feature route pages (e.g., DashboardPage.jsx)
├── components/     # Feature-specific JSX components
├── hooks/          # Feature-specific hooks and TanStack Query hooks
├── services/       # Feature API/realtime service functions
├── schemas/        # Feature Zod validation schemas
├── utils/          # Feature pure helper functions
├── constants/      # Feature-scoped constants
└── mocks/          # Feature-scoped mock datasets (optional)
```

> **Page Placement Rule**: Business pages belong in `src/features/<feature>/pages/`. Only global/system pages (such as `StartupPage.jsx` or `NotFoundPage.jsx`) live in `src/pages/`. Never maintain two competing locations for the same page.

---

## 4. Naming Conventions

| Artifact Type      | Convention                                       | Example                    |
| :----------------- | :----------------------------------------------- | :------------------------- |
| React components   | `ComponentName.jsx`                              | `FanControlCard.jsx`       |
| Page components    | `PageName.jsx`                                   | `DashboardPage.jsx`        |
| Layout components  | `LayoutName.jsx`                                 | `AppShellLayout.jsx`       |
| Custom hooks       | `useHookName.js`                                 | `useFanTelemetry.js`       |
| API services       | `serviceName.js`                                 | `fanService.js`            |
| Zustand stores     | `storeName.js`                                   | `uiStore.js`               |
| Utilities          | `utilityName.js`                                 | `cnUtility.js`             |
| Configuration      | `configName.js`                                  | `envConfig.js`             |
| Constants          | `constantsName.js`                               | `deviceStatusConstants.js` |
| Validation schemas | `schemaName.js`                                  | `fanCommandSchema.js`      |
| Unit tests         | `componentName.test.jsx` / `utilityName.test.js` | `startupPage.test.jsx`     |

---

## 5. Shared Component Placement Rules

- **`components/ui/`**: Pure, low-level UI primitives with no business knowledge.
- **`components/common/`**: Reusable application-level building blocks shared across multiple features.
- **`components/layout/`**: Shell navigation components (`Sidebar`, `Header`, breadcrumbs) composed by `src/layouts/`.
- **`components/feedback/`**: Standardized loading skeletons, empty states, error boundaries, offline banners, and confirmation dialogs.
- **`components/forms/`**: Reusable React Hook Form + Zod field wrappers.
- **`components/charts/`**: Reusable Recharts wrappers respecting semantic CSS tokens.
- **`components/data-display/`**: Reusable TanStack Table wrappers and KPI/metric cards.
- **`features/<feature>/components/`**: Components tied to a specific domain feature.

---

## 6. Dependency Direction

Dependencies flow strictly downward to prevent circular imports and keep business logic decoupled from UI:

```text
app/ (providers, router)
  └──► layouts/ & pages/ & features/*/pages/
         └──► features/*/components/ & components/*
                └──► features/*/hooks/ & hooks/ & stores/
                       └──► features/*/services/ & services/*
                              └──► schemas/ & constants/ & utils/ & lib/ & config/
```

- Features must **not** import internal components or private hooks from other features directly; shared contracts belong in `components/`, `hooks/`, `schemas/`, `constants/`, or `services/`.
- Business logic and data fetching must never live inside JSX; extract them into hooks, services, or utilities.
- Requested device state must always be modeled separately from actual confirmed telemetry state.

---

## 7. Routing & Production SPA Deployment

- **Browser Routing**: The application uses `BrowserRouter` (`src/app/providers/AppProviders.jsx`) with a single centralized router (`src/app/router/AppRouter.jsx`) and metadata registry (`src/app/router/routeConfig.js`).
- **Production SPA History Fallback**: Because routes use clean HTML5 History API paths (e.g., `/dashboard`, `/fans/FAN-A01`, `/barns/BARN-01`), production static hosting (Nginx, Vercel, Netlify, Cloudflare Pages) **must** configure a fallback rewrite rule serving `index.html` for unknown paths so direct URL access and browser refreshes resolve through React Router instead of returning a server-side 404.
