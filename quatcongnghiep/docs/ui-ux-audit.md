# UI/UX & Accessibility Audit (`docs/ui-ux-audit.md`)

## 1. Typography & Design System Consistency
- **Fonts**: `Be Vietnam Pro` for Vietnamese interface copy; `JetBrains Mono` for device IDs, barn/fan codes, timestamps, and numeric telemetry (`tabular-nums`).
- **Themes**: Light and dark modes verified via Playwright screenshots across `1920×1080`, `1366×768`, `768×1024`, `390×844`, and `360×800`.

## 2. Visual Polish Fixes Implemented (TASK 24 & TASK 25)
1. **Duplicate clear `×` icon (`SearchInput.jsx`)**: Switched `<Input type="search">` to `type="text" role="searchbox"` to suppress Chromium's native cancel button.
2. **KPI title truncation (`MetricCard.jsx`)**: Replaced single-line `truncate` with `line-clamp-2 leading-snug` and compacted padding (`p-3.5 sm:p-4`, `gap-1.5`).
3. **Blank Sort `<select>` (`BarnFilters.jsx`)**: Normalized `'name_asc'` to `''` so `FilterSelect` renders `"Tên chuồng (A–Z)"`.
4. **Dashboard Information Density & Above-the-Fold Charts (`DashboardPage.jsx`, `DashboardKpiGrid.jsx`, `MetricGrid.jsx`)**:
   - Upgraded `DashboardKpiGrid` to a single 6-card row on desktop (`xl:grid-cols-6`) and 2-column compact cards on mobile (`grid-cols-2`).
   - Both `EnvironmentOverviewChart` and `FanStatusOverview` are now visible above the fold at `1366×768`.
5. **Simplified Dashboard Header & Toolbar (`DashboardHeader.jsx`, `DashboardFilters.jsx`)**:
   - Removed duplicated farm badge and simulation badge from `DashboardHeader` (already displayed in global Header & Sidebar).
   - Removed duplicated refresh button from `StaleDataBanner` on Dashboard and compacted the filter toolbar.
6. **Freshness & Connection Scope Clarity**:
   - Fixed `mockRepository.js` (`refreshOnlineSensorReadings`) and `dashboardSelectors.js` (`isValidCurrentSensorReading`) so online sensor readings start fresh and stale timestamps are excluded from current averages.
   - Labeled global Header explicitly as `Realtime: Đã kết nối` (`HeaderConnectionStatus.jsx`) and Sidebar footer as `Gateway 2/3` (`SidebarFooter.jsx`, `MainLayout.jsx`), replacing the misleading `'reconnecting'` label on partial gateway outage.

## 3. Responsive Verification (`e2e/responsive.spec.js`)
- `/login` at `360×800`: **PASS** (0 horizontal overflow)
- `/dashboard` at `1920×1080`, `1366×768`, `768×1024`, `390×844`, `360×800`: **PASS** (0 horizontal overflow)
- All 12 authenticated routes (`/dashboard`, `/barns`, `/barns/BARN-A`, `/fans`, `/fans/FAN-B01`, `/environment`, `/automation`, `/energy`, `/alerts`, `/history`, `/settings`, `/profile`) at `1366×768` and `390×844`: **PASS** (0 horizontal overflow)
