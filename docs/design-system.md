# AgriVent IoT — Design System Documentation

> **Mandatory Rule**: All future UI and business components **must** reuse the centralized CSS design tokens defined in `src/styles/`. Never introduce arbitrary hardcoded hex colors, ad-hoc spacing values, or unapproved font families inside feature or page components.

---

## 1. Design Principles

- **Industrial IoT & Enterprise SaaS Clarity**: Prioritize scannable hierarchy, comfortable spacing, high contrast, and unambiguous operational feedback over decorative visuals.
- **No Marketing Styling**: Avoid excessive gradients, glassmorphism, oversized rounded corners, heavy shadows, and unnecessary animations.
- **Accessibility First**: Never rely on color alone to communicate device status—always pair status colors with icons and Vietnamese text labels.

---

## 2. Typography & Font Installation

Two locally hosted Fontsource packages are installed and imported in `src/styles/typography.css`:

- **Primary UI Font (`--font-sans`)**: `@fontsource/be-vietnam-pro` (weights `400`, `500`, `600`, `700`) with full Vietnamese diacritic support and system sans-serif fallbacks.
  - `400`: Regular body text
  - `500`: Labels and navigation items
  - `600`: Section titles and buttons
  - `700`: Page headings and KPI values
- **Secondary Technical Font (`--font-mono`)**: `@fontsource/jetbrains-mono` (weights `400`, `500`, `600`, `700`) for device IDs, engineering values, technical codes, timestamps, and tabular numerical displays (`.font-technical`, `.tabular-nums`).

### Typography Scale

| Role          | Token                  | Size   | Line Height | Weight                 |
| :------------ | :--------------------- | :----- | :---------- | :--------------------- |
| Display       | `--text-display`       | `32px` | `1.2`       | `700`                  |
| Page Title    | `--text-page-title`    | `24px` | `1.3`       | `700`                  |
| Section Title | `--text-section-title` | `18px` | `1.35`      | `600`                  |
| Card Title    | `--text-card-title`    | `16px` | `1.4`       | `600`                  |
| Body Large    | `--text-body-lg`       | `16px` | `1.5`       | `400`                  |
| Body Default  | `--text-body`          | `14px` | `1.5`       | `400`                  |
| Body Small    | `--text-body-sm`       | `13px` | `1.45`      | `400`                  |
| Caption       | `--text-caption`       | `12px` | `1.4`       | `400`                  |
| KPI Value     | `--text-kpi`           | `30px` | `1.15`      | `700` (`tabular-nums`) |

---

## 3. Color Tokens (Light & Dark Themes)

Defined in `src/styles/themes.css` using `:root` (Light) and `.dark` (Dark), and mapped to Tailwind v4 utilities in `src/styles/index.css` plus shadcn/ui semantic variables (`--background`, `--foreground`, `--card`, `--primary`, `--border`, `--ring`, etc.).

| Category         | Token                        | Light Value | Dark Value               |
| :--------------- | :--------------------------- | :---------- | :----------------------- |
| Brand Primary    | `--brand-primary`            | `#0F766E`   | `#2DD4BF`                |
| Brand Hover      | `--brand-primary-hover`      | `#115E59`   | `#5EEAD4`                |
| Brand Foreground | `--brand-primary-foreground` | `#FFFFFF`   | `#042F2E`                |
| Brand Accent     | `--brand-accent`             | `#14B8A6`   | `#14B8A6`                |
| Brand Subtle     | `--brand-primary-subtle`     | `#F0FDFA`   | `rgb(20 184 166 / 0.12)` |
| App Canvas       | `--bg-canvas`                | `#F5F7FA`   | `#0B1220`                |
| Card Surface     | `--bg-surface`               | `#FFFFFF`   | `#111C2E`                |
| Elevated Surface | `--bg-elevated`              | `#FFFFFF`   | `#1E293B`                |
| Muted Surface    | `--bg-muted`                 | `#F1F5F9`   | `#172235`                |
| Hover Surface    | `--bg-hover`                 | `#F8FAFC`   | `#233146`                |
| Sidebar Surface  | `--bg-sidebar`               | `#FFFFFF`   | `#101827`                |
| Header Surface   | `--bg-header`                | `#FFFFFF`   | `#111C2E`                |
| Primary Text     | `--text-primary`             | `#0F172A`   | `#F1F5F9`                |
| Secondary Text   | `--text-secondary`           | `#475569`   | `#CBD5E1`                |
| Muted Text       | `--text-muted`               | `#64748B`   | `#94A3B8`                |
| Disabled Text    | `--text-disabled`            | `#94A3B8`   | `#64748B`                |
| Default Border   | `--border-default`           | `#E2E8F0`   | `#334155`                |
| Strong Border    | `--border-strong`            | `#CBD5E1`   | `#475569`                |
| Focus Ring       | `--focus-ring`               | `#0F766E`   | `#2DD4BF`                |

---

## 4. Semantic Device Status Colors

Each device status provides base (`--status-<state>`), background (`--status-<state>-bg`), border (`--status-<state>-border`), and foreground (`--status-<state>-fg`) tokens adapted for both light and dark contrast:

- `running` (`#16A34A` / `#22C55E`)
- `stopped` (`#64748B` / `#94A3B8`)
- `starting` (`#0284C7` / `#38BDF8`)
- `stopping` (`#D97706` / `#F59E0B`)
- `warning` (`#D97706` / `#F59E0B`)
- `fault` (`#DC2626` / `#F87171`)
- `offline` (`#94A3B8` / `#64748B`)
- `unknown` (`#64748B` / `#94A3B8`)
- `pending` (`#2563EB` / `#60A5FA`)

---

## 5. Environmental Metric & Chart Colors

Defined in `src/styles/tokens.css`:

- `--metric-temperature`: `#D97706`
- `--metric-humidity`: `#0284C7`
- `--metric-airflow`: `#0F766E`
- `--metric-air-quality`: `#7C3AED`
- `--metric-energy`: `#2563EB`
- `--metric-pressure`: `#6366F1`
- Multi-series chart palette: `--chart-1` through `--chart-6`.

---

## 6. Spacing, Radius, Shadows, Layout & Motion

- **Spacing (`tokens.css`)**: 4px/8px increments (`--space-1`: `4px` to `--space-16`: `64px`); content padding (`24px` desktop, `20px` tablet, `16px` mobile), card padding (`24px`), card gap (`20px`), section gap (`24px`), form field gap (`16px`).
- **Border Radius (`tokens.css`)**: `--radius-sm` (`6px`), `--radius-md` (`8px` for buttons/inputs), `--radius-lg` (`12px` for cards), `--radius-xl` (`16px` for dialogs), `--radius-full` (`9999px` for pills/badges).
- **Shadows (`themes.css`)**: `--shadow-sm`, `--shadow-card`, `--shadow-dropdown`, `--shadow-dialog` (subtle in light mode and deepened/muted in dark mode).
- **Layout Dimensions (`tokens.css`)**: `--sidebar-width-expanded` (`248px`), `--sidebar-width-collapsed` (`72px`), `--header-height` (`64px`), `--input-height` (`40px`), `--button-height` (`40px`), `--button-height-lg` (`44px`), `--touch-target-min` (`44px`), `--table-row-height` (`52px`).
- **Motion (`tokens.css`, `globals.css`)**: `--transition-fast` (`120ms`), `--transition-standard` (`180ms`), `--transition-slow` (`240ms`), with `prefers-reduced-motion: reduce` respected globally.

---

## 7. Global Theme Management (Light, Dark, System)

### Theme Architecture

- **Single Source of Truth**: Global theme state is managed by `ThemeProvider` (`src/app/providers/ThemeProvider.jsx`) using React Context and wrapped at the root in `AppProviders.jsx`.
- **Supported Preferences** (`src/config/themeConfig.js`):
  - `light` (`Sáng`) — Default preference
  - `dark` (`Tối`)
  - `system` (`Theo hệ thống`) — Automatically tracks `prefers-color-scheme: dark`
- **Persistence**: Saved in `localStorage` under the namespaced key `agrivent-theme`. Invalid or restricted `localStorage` values fall back safely to `light`.
- **Cross-Tab Synchronization**: `ThemeProvider` listens to `window` `storage` events for `agrivent-theme` and cleans up all event listeners on unmount.
- **Document Application**: `applyThemeToDocument()` in `src/utils/themeUtils.js` toggles `.dark` on `document.documentElement` and sets `document.documentElement.style.colorScheme` (`light` or `dark`).

### Initial Flash Prevention (FOUC)

- An inline `<script>` in `index.html` reads `localStorage.getItem('agrivent-theme')` before the React bundle mounts, resolves `system` via `window.matchMedia('(prefers-color-scheme: dark)')`, and applies `.dark` and `colorScheme` immediately to `document.documentElement`.

### Usage in Future Components

- **`useTheme()`** (`src/hooks/useTheme.js`): Returns `{ theme, resolvedTheme, setTheme, toggleTheme }`. Throws a descriptive error if called outside `ThemeProvider`.
- **`ThemeToggle`** (`src/components/common/theme/ThemeToggle.jsx`): Compact header toggle button switching between `light` and `dark`.
- **`ThemeSelector`** (`src/components/common/theme/ThemeSelector.jsx`): Accessible `radiogroup` selector for Settings (`Sáng`, `Tối`, `Theo hệ thống`), showing the active resolved theme when `system` is selected.
- **Mandatory Rule**: Future pages and components must rely exclusively on `ThemeProvider`, `useTheme`, and semantic CSS tokens—never implement independent dark mode state or hardcoded light/dark colors.
