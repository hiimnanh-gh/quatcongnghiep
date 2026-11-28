# AgriVent IoT — Architecture & Development Rules (`AGENTS.md`)

> **Platform**: AgriVent IoT — Smart Livestock Barn Ventilation Monitoring & Control Platform  
> **Scope**: Mandatory technology stack, file naming conventions, validation standards, modular architecture, design system, data boundaries, and task execution workflow.

---

## 1. Mandatory Technology Stack & Restrictions

- **Core Stack**: Use **ReactJS** with **JavaScript (ES6+)**, **JSX**, and **Vite** (React JavaScript template).
- **JavaScript ONLY — No TypeScript**:
  - Do **NOT** use TypeScript.
  - Do **NOT** generate `.ts` or `.tsx` files.
  - Do **NOT** create TypeScript `interface`, `type`, `enum`, generics, or type annotations.
  - Do **NOT** create `tsconfig.json`.
  - Do **NOT** migrate this project to TypeScript.
  - If any future instruction mentions TypeScript, typed interfaces, or `.tsx` files, automatically translate those requirements into JavaScript-compatible implementations (using ES6+ modules, `.js`/`.jsx` files, Zod schemas, centralized constants, and JSDoc).
- **Other Prohibited Technologies**:
  - Do **NOT** use Next.js.
  - Do **NOT** use Redux.

---

## 2. File Naming Conventions

Follow these exact naming conventions across the entire codebase:

- **React components**: `ComponentName.jsx`
- **Page components**: `PageName.jsx`
- **Layout components**: `LayoutName.jsx`
- **Custom hooks**: `useHookName.js`
- **API services**: `serviceName.js`
- **Zustand stores**: `storeName.js`
- **Utilities**: `utilityName.js`
- **Configuration**: `configName.js`
- **Constants**: `constantsName.js`
- **Validation schemas**: `schemaName.js`
- **Unit tests**: `componentName.test.jsx` or `utilityName.test.js`

---

## 3. JavaScript Data Validation & Documentation

Because this project uses JavaScript without TypeScript:

- **Runtime Validation with Zod**:
  - Use **Zod** for runtime data validation.
  - Use Zod schemas (`schemaName.js`) for forms, API responses, and WebSocket event payloads.
  - Avoid unnecessary runtime validation inside presentation-only components.
- **JSDoc**: Use JSDoc when helpful to document complex data structures, service contracts, and function parameters.
- **Centralized Constants**: Use centralized constants (`constantsName.js`) for device statuses, operating modes, permissions, and command states.
- **Clean Parameters**: Use object destructuring and clear, self-documenting function parameters.

---

## 4. Architecture Rules

- **Feature-Based Modular Architecture**: Organize code by domain/feature rather than flat technical buckets at the top level.
- **ES Modules & Functional React**:
  - Use ES Modules with `import` and `export`.
  - Use functional React components and React Hooks.
- **Strict Separation of Concerns**: Keep the following layers cleanly separated:
  - `pages/` — Route-level entry components (composition and layout wiring only).
  - `components/` — Reusable shared UI components and layout components.
  - `features/` — Domain modules encapsulating feature-specific components, hooks, services, stores, schemas, constants, utilities, and mock data.
  - `hooks/` — Reusable cross-feature custom React hooks.
  - `services/` — API / data-access abstraction layer.
  - `stores/` — Shared client state (Zustand).
  - `schemas/` — Shared Zod validation schemas.
  - `constants/` — Shared constants (statuses, modes, permissions, command states).
  - `utils/` — Pure helper functions, formatters, and validators.
  - `mocks/` — Dedicated mock data modules for development and testing.
- **One Page Per Route**: Every application route must have its own dedicated `PageName.jsx` component.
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
│   ├── ui/                 # Design-system primitives (Button.jsx, Card.jsx, Badge.jsx, Modal.jsx, Table.jsx, etc.)
│   └── layout/             # AppShellLayout.jsx, Sidebar.jsx, Topbar.jsx, PageHeader.jsx, etc.
├── constants/              # Shared centralized constants (deviceStatusConstants.js, etc.)
├── features/               # Feature-based domain modules
│   └── <feature-name>/
│       ├── components/     # Feature-specific JSX components (ComponentName.jsx)
│       ├── constants/      # Feature-specific constants (constantsName.js)
│       ├── hooks/          # Feature-specific React / TanStack Query hooks (useHookName.js)
│       ├── mocks/          # Feature-specific mock data
│       ├── schemas/        # Feature-specific Zod schemas (schemaName.js)
│       ├── services/       # Feature API/service functions (serviceName.js)
│       ├── stores/         # Feature-scoped Zustand store (only if needed, storeName.js)
│       └── utils/          # Feature-specific pure helpers (utilityName.js)
├── hooks/                  # Cross-feature reusable hooks (useHookName.js)
├── mocks/                  # Shared/global mock datasets and handlers
├── pages/                  # Route-level page components (one PageName.jsx per route)
├── schemas/                # Shared Zod validation schemas (schemaName.js)
├── services/               # Shared API client, transport, and base service utilities
├── stores/                 # Global client state stores (e.g., uiStore.js, barnFilterStore.js)
├── styles/                 # Global styles, theme variables, semantic CSS design tokens
└── utils/                  # Shared pure utilities (date, number, unit formatting)
```

---

## 5. Component Rules

- **Shared vs. Feature Components**:
  - Extract reusable, domain-agnostic UI components into shared directories (`src/components/ui/`, `src/components/layout/`).
  - Keep feature-specific components inside their respective `src/features/<feature>/components/` directory.
- **No Duplication**: Do not duplicate existing shared components unnecessarily. Always inspect existing shared components before creating a new one.
- **Clear Component Props**: Use object destructuring with clear prop names, sensible defaults, and JSDoc where helpful.
- **File Size Discipline**: Review any file that grows beyond approximately **200–250 lines** and split it into cohesive subcomponents, hooks, or utilities when appropriate.
- **Avoid Prop Drilling**: Do not pass props through multiple intermediate layers that do not use them. Use component composition (`children` / render slots) or shared state (TanStack Query cache / Zustand) where appropriate.

---

## 6. Design & UI Rules

- **Enterprise SaaS Design System**: Maintain a consistent, clean, modern enterprise SaaS dashboard style suitable for industrial IoT monitoring and control.
- **Language Separation**:
  - **User-Facing Text**: All visible UI text (labels, headings, tooltips, status badges, error messages, empty states, notifications) **must be in Vietnamese**.
  - **Code & Technical Artifacts**: All source code, filenames, directory names, variables, and technical comments **must be in English**.
- **Typography**:
  - **Primary Font**: `Be Vietnam Pro` for all Vietnamese/Latin interface copy, headings, labels, and tables.
  - **Technical Font**: `JetBrains Mono` for technical identifiers (device IDs, barn/zone codes, MAC addresses, serial numbers, firmware versions, timestamps, and numeric telemetry readouts where tabular alignment is required).
- **Centralized Semantic CSS Tokens**: Use centralized semantic CSS design tokens (CSS variables such as `--bg-surface`, `--text-primary`, `--status-success`, `--status-warning`, `--status-danger`, etc.) instead of arbitrary hardcoded colors.
- **Light Mode & Dark Mode**: Support both light mode and dark mode consistently via centralized semantic tokens.
- **Usability, Accessibility & Responsiveness**:
  - Prioritize usability, scannable hierarchy, responsive layouts (desktop, tablet, mobile), and long-term maintainability.
  - Use unambiguous status indicators (never rely on color alone—pair with icons/labels), clear interactive states, and keyboard/screen-reader accessibility (`aria-*`, semantic HTML, sufficient contrast).
  - Critical control actions (e.g., emergency fan override, mode switching, threshold changes) must clearly communicate current vs. pending state and confirmation feedback.

---

## 7. Data Rules

- **No Inline Mock Data in Pages**: Never hardcode mock business data directly inside page or UI components.
- **Dedicated Mock Modules**: Keep all mock data isolated in dedicated mock modules (`src/mocks/` or `src/features/<feature>/mocks/`).
- **Mandatory Service Layer**: All business data must be accessed through a service layer (`services/`), never fetched or constructed ad-hoc inside components.
- **Server State with TanStack Query**: Use **TanStack Query** (`useQuery`, `useMutation`, query keys, cache invalidation) for all asynchronous/server state (telemetry, device lists, barn status, alerts, schedules, historical logs).
- **Client State with Zustand**: Use **Zustand** strictly for appropriate shared client-side UI/session state (e.g., sidebar collapse state, theme preference, active barn selection, view mode). Never mirror server state into Zustand.
- **Requested vs. Actual Confirmed Device State**:
  - Always model and display **requested (desired/pending) device state** separately from **actual confirmed (reported/telemetry) device state**.
  - When a user issues a control command (e.g., target fan speed, ON/OFF, auto/manual mode), represent the pending command explicitly until telemetry/acknowledgment confirms the device has reached the requested state, or surfaces a timeout/failure state.

---

## 8. Development Workflow

### Before Implementing Each Task

1. **Inspect existing project files** to understand current structure, conventions, schemas, constants, and services.
2. **Identify reusable components**, hooks, utilities, and CSS tokens already available in the codebase.
3. **Explain the intended implementation** clearly before making changes.
4. **Modify only files relevant to the current task**—avoid unrelated refactors or scope creep.

### After Implementing Each Task

1. **Run ESLint** (`npm run lint`).
2. **Run relevant unit tests** applicable to the changed modules.
3. **Run the production build** (`npm run build`).
4. **Do NOT run TypeScript checks** (this is a JavaScript-only project).
5. **Fix any errors** introduced by the task before concluding.
6. **Summarize created and modified files** with accurate paths.
7. **Report any unresolved issues**, warnings, or blocked checks transparently.

### Scope Discipline

- **Do not implement business pages or future features** unless explicitly requested by the user.
- Complete only the requested task cleanly, verify it, and stop.
