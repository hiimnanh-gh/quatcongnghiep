# UI/UX & Accessibility Audit (`docs/ui-ux-audit.md`)

## 1. Typography & Design System Consistency
- **Fonts**: `Be Vietnam Pro` for Vietnamese interface copy; `JetBrains Mono` for device IDs, barn/fan codes, timestamps, and numeric telemetry (`tabular-nums`).
- **Themes**: Light and dark modes implemented via centralized CSS semantic tokens in `src/styles/` and `ThemeProvider.jsx` (with FOUC-prevention script in `index.html`).
- **Language**: All user-facing labels, badges, error states, and empty states are in Vietnamese.

## 2. Responsive Layout & Navigation Coverage
- **AppShell (`MainLayout.jsx`)**: Sticky `Header` (~64px), collapsible desktop `Sidebar`, and `MobileSidebar` drawer (`Sheet`).
- **Views Audited**:
  - `BarnsPage`, `FansPage`, `EnvironmentPage`: Responsive Grid/Table view switching (`ViewModeToggle`), mobile-friendly stacked filters.
  - `BarnDetailPage` (`BarnScadaView`): Native SVG SCADA schematic with zoom/pan/reset/fullscreen controls and device/sensor selection.
  - `SettingsPage`: Secondary desktop sidebar + mobile `<select>` navigation with `?section=...` URL sync and unsaved-changes confirmation.
- **Accessibility**:
  - Status badges pair color with icons and Vietnamese text (`StatusBadge`, `ConnectionIndicator`).
  - `ConfirmDialog` and Radix `Dialog` handle Escape key and focus trapping.
  - `TimeSeriesChart` disables animation (`isAnimationActive={false}`) for live updates and reduced motion.

## 3. Remaining Visual QA Limitation
- Automated multi-viewport screenshot capture (`360×800` through `1920×1080`) could not run because Chrome remote debugging and Playwright were unavailable in this environment.
