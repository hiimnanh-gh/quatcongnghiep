# AgriVent IoT — Development Roadmap

> Incremental delivery plan for the AgriVent IoT Smart Livestock Barn Ventilation Monitoring & Control Platform.

---

## Phase 1: Foundation & Architecture (Completed)

- **Task 01**: Initialize Vite + ReactJS (JavaScript ES6+/JSX) project, install core dependencies, configure `@/` alias, ESLint, Prettier, Vitest, Tailwind CSS v4, shadcn/ui (JS mode), semantic CSS tokens (light/dark), fonts (`Be Vietnam Pro`, `JetBrains Mono`), and minimal `StartupPage.jsx`.
- **Task 02**: Establish complete modular `src/` folder structure, feature directories, `docs/architecture.md`, and `docs/development-roadmap.md`.

## Phase 2: Design System & Core Application Shell

- **Design Tokens & UI Primitives**: Implement core `components/ui/` primitives (Button, Input, Select, Dialog, Badge, Card, Switch, etc.) and `components/feedback/` states.
- **Layouts & Navigation**: Implement `AppShellLayout.jsx`, `Sidebar`, `Header`, responsive navigation, and global error/404 pages in `src/pages/`.

## Phase 3: Core Infrastructure & Data Layer

- **API & Realtime Services**: Implement Axios client (`services/api/`), WebSocket telemetry client (`services/realtime/`), shared Zod schemas (`schemas/`), and centralized device/command constants (`constants/`).
- **Mock Layer**: Build dedicated mock datasets (`mocks/`) for offline/development simulation.

## Phase 4: Authentication & Farm/Barn Inventory

- **Auth (`features/auth/`)**: Login flow, session persistence, and role-based access guards.
- **Barns (`features/barns/`)**: Barn and zone directory, capacity/status overview, and active barn selector.

## Phase 5: Monitoring & Ventilation Control

- **Dashboard (`features/dashboard/`)**: Farm-wide real-time overview, KPIs, and critical alert banners.
- **Fans (`features/fans/`)**: Fan group and unit controls with explicit requested vs. confirmed state tracking, pending command indicators, and emergency override confirmations.
- **Environment (`features/environment/`)**: Live temperature, humidity, NH3, and airflow sensor visualizations.

## Phase 6: Automation, Alerts, Energy & History

- **Automation (`features/automation/`)**: Rule builder for temperature/humidity-driven fan curves and schedules.
- **Alerts (`features/alerts/`)**: Alarm feed, severity filtering, and acknowledgment workflow.
- **Energy (`features/energy/`)**: Power consumption trends and efficiency reporting.
- **History (`features/history/`)**: Historical telemetry explorer and command audit logs.
- **Settings (`features/settings/`)**: System preferences, thresholds, and farm configuration.
