# AgriVent IoT — Development Roadmap

> Incremental delivery plan for the AgriVent IoT Smart Livestock Barn Ventilation Monitoring & Control Platform.

---

## Phase 1: Foundation & Architecture (Completed)

- **Task 01**: Initialize Vite + ReactJS (JavaScript ES6+/JSX) project, install core dependencies, configure `@/` alias, ESLint, Prettier, Vitest, Tailwind CSS v4, shadcn/ui (JS mode), semantic CSS tokens (light/dark), fonts (`Be Vietnam Pro`, `JetBrains Mono`), and minimal `StartupPage.jsx`.
- **Task 02**: Establish complete modular `src/` folder structure, feature directories, `docs/architecture.md`, and `docs/development-roadmap.md`.

## Phase 2: Design System & Core Application Shell

- **Task 03 (Completed)**: Global CSS, typography (`Be Vietnam Pro`, `JetBrains Mono`), light/dark semantic tokens, spacing, radius, shadows, and `DesignSystemPreview.jsx`.
- **Task 04 (Completed)**: Global `ThemeProvider`, `useTheme`, `ThemeToggle`, `ThemeSelector`, `localStorage` persistence (`agrivent-theme`), and FOUC prevention.
- **Task 05 (Completed)**: Shared low-level UI component library (`src/components/ui/`) in JavaScript/JSX + dev showcase + `docs/ui-components.md`.
- **Task 06 (Completed)**: Reusable shared application components (`PageHeader`, `SectionHeader`, `StatusBadge`, `ConnectionIndicator`, `ModeBadge`, `LastUpdated`, `MetricCard`, `MetricGrid`, `MetricValue`, `TrendIndicator`, `InfoRow`, `DescriptionList`, `CardContainer`) and Vietnamese formatting utilities.
- **Task 07 (Completed)**: Shared feedback states, `ToastProvider`, `ConfirmDialog`, `ErrorBoundary`, generic TanStack `DataTable`, filter components, Recharts components, and utility hooks (`useDebounce`, `useMediaQuery`, `useDisclosure`).
- **Task 08 (Completed)**: Application Shell (`AppShell`, `MainLayout`, `AuthLayout`, `MinimalLayout`), AgriVent branding (`Logo`, `Brand`), centralized navigation (`src/config/navigation.js`), desktop `Sidebar`, `Header` (`Breadcrumbs`, `FarmSelector`, `HeaderNotifications`, `HeaderUserMenu`), `MobileSidebar`, and `ShellPreviewPage`.
- **Task 09 (Completed)**: React Router v7 lazy-loaded routes (`routeConfig.js`, `AppRouter.jsx`, `RouteLoading.jsx`, `RouteErrorBoundary.jsx`, `RouteScrollManager.jsx`), 15 independent feature pages, `ForbiddenPage` (`/403`), `NotFoundPage` (`/404`), and NavLink/Breadcrumb integration.
- **Task 10 (Completed)**: IoT domain constants (`src/constants/`), 20 Zod validation schemas (`src/schemas/`), centralized simulated mock datasets (`src/mocks/data/`), deterministic history generators (`src/mocks/generators/`), pure selectors (`src/mocks/selectors/`), `validateMockData.js`, and `docs/data-models.md`, `docs/mock-data.md`, `docs/api-contract.md`.
- **Task 11 (Completed)**: Axios HTTP client (`src/services/api/`), 13 domain services + mock services + `serviceFactory.js`, TanStack Query (`QueryProvider.jsx`, `queryClient.js`, `queryKeys.js`), foundational feature hooks, Zustand stores (`uiStore.js`, `farmStore.js`, `authStore.js`), `AppProviders.jsx`, `"Dữ liệu mô phỏng"` indicator, `DataIntegrationPreview.jsx`, and full foundation audit (`docs/foundation-checklist.md`).
- **Task 12 (Completed)**: Authentication, split-screen `LoginPage`, `ForgotPasswordPage`, read-only `ProfilePage`, `useSession`/`useLogin`/`useLogout`/`usePermissions`, `ProtectedRoute`/`PermissionGuard`/`PublicOnlyRoute`, RBAC Sidebar/Header filtering, and `docs/authentication.md`.
- **Task 13 (Completed)**: Main Dashboard Overview (`DashboardPage`, `DashboardHeader`, `DashboardFilters`, `DashboardKpiGrid`, `FanStatusOverview`, `EnvironmentOverviewChart`, `EnergyOverviewChart`, `BarnOverviewGrid`, `BarnOverviewCard`, `RecentAlerts`, `RecentActivities`, `GatewayOverview`, `DashboardSkeleton`, dashboard hooks & selectors).
- **Task 14 (Completed)**: Barn Management Page (`BarnsPage`, `BarnsHeader`, `BarnSummaryCards`, `BarnFilters`, `BarnGrid`, `BarnCard`, `BarnTable`, `BarnTableColumns`, `BarnForm`, `CreateBarnDialog`, `EditBarnDialog`, `BarnActionsMenu`, `BarnSkeleton`, `useBarnFilters`, `useBarnMetrics`, `useCreateBarn`, `useUpdateBarn`, `barnSelectors`, `barnForm.schema.js`).
- **Task 15 (Completed)**: Barn Detail Page & Interactive 2D SCADA Visualization (`BarnDetailPage`, `BarnDetailHeader`, `BarnDetailMetrics`, `BarnDetailTabs`, `BarnScada`, `ScadaCanvas`, `ScadaToolbar`, `ScadaFan`, `ScadaSensor`, `ScadaAirflow`, `ScadaDevicePanel`, `useBarnDetailData`, `useBarnScada`, `useScadaViewport`, `useSelectedDevice`, `docs/scada-architecture.md`).
- **Task 16 (Completed)**: Fan Management, Device Details & Simulated IoT Control (`FansPage`, `FanDetailPage`, `FanControlPanel`, `FanPowerControl`, `FanSpeedControl`, `FanModeControl`, `GroupControlDialog`, `CommandHistory`, `FanVisualization`, `FanTelemetryChart`, `fanControlPolicy`, `commandValidators`, `fanSelectors`, `useCommandStatus`, `useFanCommand`, `useGroupFanCommand`, `fanMockService` command lifecycle, `docs/fan-control.md`, `docs/command-lifecycle.md`).
- **Task 17 (Completed)**: Environmental Monitoring and Sensor Management (`EnvironmentPage`, `EnvironmentHeader`, `EnvironmentFilters`, `EnvironmentMetricGrid`, `EnvironmentMetricCard`, `EnvironmentThresholdIndicator`, `EnvironmentTrendChart`, `EnvironmentComparisonChart`, `SensorAvailabilitySummary`, `SensorGrid`, `SensorCard`, `SensorTable`, `SensorTableColumns`, `SensorDetailPanel`, `SensorHistoryChart`, `SensorHealthIndicator`, `EnvironmentRecentAlerts`, `useEnvironmentOverview`, `useEnvironmentFilters`, `useEnvironmentMetrics`, `useSensorDetail`, `measurementQuality`, `sensorFormatters`, `environmentSelectors`, `environmentThreshold.schema.js`, `environmentThresholds.mock.js`, `docs/environment-monitoring.md`).
- **Task 18 (Completed)**: Automation Rules, Ventilation Stages, Schedules and Rule Simulation (`AutomationPage`, `AutomationHeader`, `AutomationSummaryCards`, `AutomationTabs`, `RuleList`, `RuleCard`, `RuleTable`, `RuleBuilder`, `RuleForm`, `RuleConditionBuilder`, `RuleActionBuilder`, `RulePriorityField`, `RuleSafetySettings`, `CreateRuleDialog`, `EditRuleDialog`, `RuleConflictNotice`, `VentilationStageList`, `VentilationStageCard`, `VentilationStageEditor`, `VentilationStageChart`, `ScheduleList`, `ScheduleForm`, `ScheduleCalendar`, `RuleSimulator`, `SimulationInputs`, `SimulationResult`, `SimulationTimeline`, `AutomationExecutionHistory`, `AutomationExecutionDetail`, `ruleEvaluator`, `conflictDetector`, `ruleValidator`, `scheduleEvaluator`, `ventilationStageSelector`, `docs/automation.md`, `docs/rule-engine.md`, `docs/ventilation-policy.md`).
- **Task 19 (Completed)**: Energy Monitoring, Electricity Consumption and Cost Analytics (`EnergyPage`, `EnergyHeader`, `EnergyFilters`, `EnergySummaryCards`, `EnergyDataAvailability`, `PowerTrendChart`, `EnergyConsumptionChart`, `BarnEnergyComparison`, `FanEnergyComparison`, `EnergyDistributionChart`, `EnergyCostEstimator`, `ElectricityTariffForm`, `EnergyEfficiencyOverview`, `EnergyDeviceTable`, `EnergyTableColumns`, `EnergyExportDialog`, `energyCalculations`, `energyAggregations`, `electricityCost`, `energyFormatters`, `energyExport`, `docs/energy-monitoring.md`, `docs/energy-calculations.md`).
- **Task 20 (Completed)**: Alerts, Incident Management, Operation History and Audit Logs (`AlertsPage`, `AlertDetailPage`, `AlertsHeader`, `AlertSummaryCards`, `AlertFilters`, `AlertList`, `AlertCard`, `AlertTable`, `AlertTableColumns`, `AlertSeverityBadge`, `AlertStatusBadge`, `AlertDetailPanel`, `AlertTimeline`, `AcknowledgeAlertDialog`, `AlertTrendChart`, `HeaderNotifications`, `HistoryPage`, `HistoryHeader`, `HistorySummaryCards`, `HistoryFilters`, `HistoryTabs`, `ActivityTimeline`, `CommandHistoryTable`, `AuditLogTable`, `AutomationHistoryTable`, `HistoryDetailPanel`, `HistoryExportDialog`, `docs/alert-management.md`, `docs/audit-logging.md`, `docs/history-and-reporting.md`).
- **Next Phase**: Settings (`SettingsPage`) and Final Production Polish.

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
- **Settings (`features/settings/`)**: System preferences, thresholds, farm configuration, user administration, role matrix, device/gateway metadata, appearance, and simulation controls (Completed in TASK 21).
- **Realtime & Integration Readiness (`services/realtime/`, `mocks/simulation/`, `RealtimeProvider.jsx`)**: Centralized event contracts, WebSocket client readiness, mock simulation engine, TanStack Query cache synchronization, bounded live charts, and live connection indicators (Completed in TASK 22).
- **Final Audit, Optimization & Deployment Readiness**: Realtime cache separation, fan control freshness & policy decoupling, bundle chunk optimization, security/CSV audit, and QA/deployment documentation (Completed in TASK 23).
- **Actual Browser Testing, E2E QA & Final UI Polish**: Playwright Chromium E2E suite (`e2e/*.spec.js`, 17/17 passing), multi-viewport light/dark screenshot verification, and UI polish fixes for `SearchInput`, `MetricCard`, and `BarnFilters` (Completed in TASK 24).
