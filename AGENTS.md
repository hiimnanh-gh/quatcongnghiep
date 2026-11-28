# AgriVent IoT — Architecture & Development Rules (`AGENTS.md`)

> **Platform**: AgriVent IoT — Smart Livestock Barn Ventilation Monitoring & Control Platform  
> **Scope**: Mandatory engineering standards, modular architecture, design system conventions, data boundaries, and task execution workflow.

---

## 1. Architecture Rules

- **Core Stack**: Use **React**, **TypeScript**, and **Vite** for all frontend development.
- **Feature-Based Modular Architecture**: Organize code by domain/feature rather than flat technical buckets at the top level.
- **Strict Separation of Concerns**: Keep the following layers cleanly separated:
  - `pages/` — Route-level entry components (composition and layout wiring only).
  - `components/` — Reusable shared UI components and feature-scoped components.
  - `features/` — Domain modules encapsulating feature-specific components, hooks, services, stores, types, utilities, and mock data.
  - `hooks/` — Reusable custom React hooks.
  - `services/` — API / data-access abstraction layer.
  - `stores/` — Shared client state (Zustand).
  - `types/` — Shared TypeScript interfaces, types, and enums.
  - `utils/` — Pure helper functions, formatters, and validators.
  - `mocks/` — Dedicated mock data modules for development and testing.
- **One Page Per Route**: Every application route must have its own dedicated page component.
- **No Multi-Page Files**: Never implement multiple unrelated pages inside a single file.
- **No Business Logic in JSX**: Keep JSX focused on declarative rendering. Extract data transformations, conditional derivations, event orchestration, and side effects into hooks, utilities, or services.
- **No Monolithic Components**: Keep components small and focused on a single responsibility.
- **Composition Over Unnecessary Abstraction**: Prefer composing small, clear components (via `children`, slots, or compound patterns) over building over-engineered generic wrappers or configuration-heavy monoliths.

### Recommended Project Structure

```text
src/
├── app/                    # App bootstrap, router, providers (QueryClient, Theme, etc.)
├── assets/                 # Static assets (images, icons, fonts)
├── components/             # Shared, domain-agnostic reusable UI components
│   ├── ui/                 # Design-system primitives (Button, Card, Badge, Modal, Table, etc.)
│   └── layout/             # AppShell, Sidebar, Topbar, PageHeader, etc.
├── features/               # Feature-based domain modules
│   └── <feature-name>/
│       ├── components/     # Components used exclusively by this feature
│       ├── hooks/          # Feature-specific React / TanStack Query hooks
│       ├── services/       # Feature API/service functions
│       ├── stores/         # Feature-scoped Zustand store (only if needed)
│       ├── types/          # Domain types and DTOs
│       ├── utils/          # Feature-specific pure helpers
│       └── mocks/          # Feature-specific mock data
├── hooks/                  # Cross-feature reusable hooks
├── mocks/                  # Shared/global mock datasets and handlers
├── pages/                  # Route-level page components (one file/folder per route)
├── services/               # Shared API client, transport, and base service utilities
├── stores/                 # Global client state stores (e.g., UI preferences, active barn filter)
├── styles/                 # Global styles, theme variables, semantic design tokens
├── types/                  # Shared cross-feature TypeScript types
└── utils/                  # Shared pure utilities (date, number, unit formatting)
```

---

## 2. Component Rules

- **Shared vs. Feature Components**:
  - Extract reusable, domain-agnostic UI components into shared directories (`src/components/ui/`, `src/components/layout/`).
  - Keep feature-specific components inside their respective `src/features/<feature>/components/` directory.
- **No Duplication**: Do not duplicate existing shared components. Always inspect existing shared components before creating a new one.
- **Strictly Typed Props**: Every component must declare explicit, clearly typed TypeScript props (`interface` or `type`). Avoid `any`.
- **File Size Discipline**: Review any file that grows beyond approximately **200–250 lines** and split it into cohesive subcomponents, hooks, or utilities when appropriate.
- **Avoid Prop Drilling**: Do not pass props through multiple intermediate layers that do not use them. Use component composition (`children` / render slots) or shared state (TanStack Query cache / Zustand) where appropriate.

---

## 3. Design Rules

- **Enterprise SaaS Design System**: Maintain a consistent, clean, high-trust enterprise SaaS visual language suitable for industrial IoT monitoring and control.
- **Language Separation**:
  - **User-Facing Text**: All UI labels, headings, tooltips, status badges, error messages, empty states, and notifications **must be in Vietnamese**.
  - **Code & Technical Artifacts**: All source code, filenames, directory names, variables, types, and technical comments **must be in English**.
- **Typography**:
  - **Primary UI Font**: `Be Vietnam Pro` for all Vietnamese/Latin interface copy, headings, labels, and tables.
  - **Technical Monospace Font**: `JetBrains Mono` for technical identifiers (device IDs, barn/zone codes, MAC addresses, serial numbers, firmware versions, timestamps, and numeric telemetry readouts where tabular alignment is required).
- **Semantic Design Tokens**: Use semantic design tokens (CSS variables / theme tokens such as `--bg-surface`, `--text-primary`, `--status-success`, `--status-warning`, `--status-danger`, etc.) instead of arbitrary hardcoded hex/RGB colors.
- **Responsive Design & Dark Mode**: All layouts, dashboards, tables, and control panels must support responsive breakpoints (desktop, tablet, mobile) and full dark mode parity via semantic tokens.
- **Operational Clarity & Accessibility**:
  - Prioritize scannable hierarchy, unambiguous status indicators (never rely on color alone—pair with icons/labels), clear interactive states, and keyboard/screen-reader accessibility (`aria-*`, semantic HTML, sufficient contrast).
  - Critical control actions (e.g., emergency fan override, mode switching, threshold changes) must clearly communicate current vs. pending state and confirmation feedback.

---

## 4. Data Rules

- **No Inline Mock Data in Pages**: Never hardcode mock business data directly inside page or UI components.
- **Dedicated Mock Modules**: Keep all mock data isolated in dedicated mock modules (`src/mocks/` or `src/features/<feature>/mocks/`).
- **Mandatory Service Layer**: All business data must be accessed through a service layer (`services/`), never fetched or constructed ad-hoc inside components.
- **Server State with TanStack Query**: Use **TanStack Query** (`useQuery`, `useMutation`, query keys, cache invalidation) for all asynchronous/server state (telemetry, device lists, barn status, alerts, schedules, historical logs).
- **Client State with Zustand**: Use **Zustand** strictly for appropriate shared client-side UI/session state (e.g., sidebar collapse state, theme preference, active barn selection, view mode). Never mirror server state into Zustand.
- **Requested vs. Actual Confirmed Device State**:
  - Always model and display **requested (desired/pending) device state** separately from **actual confirmed (reported/telemetry) device state**.
  - When a user issues a control command (e.g., target fan speed, ON/OFF, auto/manual mode), represent the pending command explicitly until telemetry/acknowledgment confirms the device has reached the requested state, or surfaces a timeout/failure state.

---

## 5. Development Workflow

### Before Implementing Each Task

1. **Inspect existing project files** to understand current structure, conventions, types, and services.
2. **Identify reusable components**, hooks, utilities, and tokens already available in the codebase.
3. **Explain the intended implementation** clearly before making changes.
4. **Modify only files relevant to the current task**—avoid unrelated refactors or scope creep.

### After Implementing Each Task

1. **Run TypeScript checks** (e.g., `npx tsc --noEmit`).
2. **Run lint checks** (e.g., `npm run lint`).
3. **Run relevant tests** (unit/integration tests applicable to the changed modules).
4. **Run the production build** (`npm run build`).
5. **Fix any errors** introduced by the task before concluding.
6. **Summarize created and modified files** with accurate paths.
7. **Report any unresolved issues**, warnings, or blocked checks transparently.

### Scope Discipline

- **Do not implement future features** unless explicitly requested by the user.
- Complete only the requested task cleanly, verify it, and stop.
