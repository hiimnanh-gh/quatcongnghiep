# AgriVent IoT — Shared Application Components (`src/components/common/` & `src/components/data-display/`)

> **Component Hierarchy**:  
> `Design Tokens` → `UI Primitives (src/components/ui/)` → **Shared Application Components** → `Feature Components (src/features/*/components/)` → `Pages`

---

## 1. Common Components (`src/components/common/`)

| Component             | File                      | Purpose                                                                                                                                                        | Key Props                                                                                |
| :-------------------- | :------------------------ | :------------------------------------------------------------------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------- |
| `PageHeader`          | `PageHeader.jsx`          | Standard route header with breadcrumbs, icon, description, and action slots                                                                                    | `title`, `description`, `breadcrumbs`, `icon`, `actions`, `secondaryActions`, `children` |
| `SectionHeader`       | `SectionHeader.jsx`       | Section heading with semantic heading tag (`h2`–`h4`) and optional actions                                                                                     | `title`, `description`, `icon`, `actions`, `as`                                          |
| `StatusBadge`         | `StatusBadge.jsx`         | Centralized presentation status badge (`running`, `stopped`, `starting`, `stopping`, `fault`, `offline`, `unknown`, `pending`, `warning`, `critical`, `stale`) | `status`, `size`, `showIcon`, `customLabel`                                              |
| `ConnectionIndicator` | `ConnectionIndicator.jsx` | Explicit connectivity indicator (`connected`, `disconnected`, `connecting`, `reconnecting`, `stale`, `unknown`)                                                | `status`, `showLabel`, `size`, `lastSeen`                                                |
| `ModeBadge`           | `ModeBadge.jsx`           | Read-only operating mode badge (`AUTO`, `REMOTE`, `LOCAL`, `UNKNOWN`)                                                                                          | `mode`, `showIcon`, `showDescription`, `size`                                            |
| `LastUpdated`         | `LastUpdated.jsx`         | Timestamp display with shared tick timer and explicit `staleAfter` threshold                                                                                   | `timestamp`, `format`, `showIcon`, `showRelativeTime`, `staleAfter`                      |

---

## 2. Data Display Components (`src/components/data-display/`)

| Component         | File                  | Purpose                                                                                                                        | Key Props                                                                                                                                   |
| :---------------- | :-------------------- | :----------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------ |
| `MetricValue`     | `MetricValue.jsx`     | Tabular numeric measurement + unit; keeps `0` distinct from `null`/`undefined`/`NaN`                                           | `value`, `unit`, `precision`, `size`, `unavailableLabel`                                                                                    |
| `MetricCard`      | `MetricCard.jsx`      | Compact KPI card composing `Card`, `MetricValue`, `Skeleton`, `StatusBadge`, `LastUpdated`                                     | `label`, `value`, `unit`, `precision`, `icon`, `description`, `trend`, `status`, `loading`, `unavailable`, `timestamp`, `footer`, `actions` |
| `MetricGrid`      | `MetricGrid.jsx`      | Responsive CSS Grid layout for `MetricCard` items                                                                              | `columns` (`2`\|`3`\|`4`\|`6`), `gap` (`sm`\|`default`\|`lg`)                                                                               |
| `TrendIndicator`  | `TrendIndicator.jsx`  | Trend arrow + delta keeping `direction` (`up`/`down`/`unchanged`) independent of `sentiment` (`positive`/`negative`/`neutral`) | `direction`, `value`, `unit`, `comparisonLabel`, `sentiment`, `showIcon`                                                                    |
| `InfoRow`         | `InfoRow.jsx`         | Label-value row with optional technical font, unit, and accessible clipboard copy                                              | `label`, `value`, `unit`, `icon`, `technical`, `copyable`                                                                                   |
| `DescriptionList` | `DescriptionList.jsx` | Semantic `<dl>` list in 1 or 2 columns (`stacked` or `horizontal`)                                                             | `items`, `columns`, `variant`                                                                                                               |
| `CardContainer`   | `CardContainer.jsx`   | Standardized `Card` wrapper with header, action slot, loading skeleton, and footer                                             | `title`, `description`, `icon`, `actions`, `footer`, `loading`                                                                              |

---

## 3. Formatting Utilities (`src/utils/`)

- `formatNumber.js`: `formatNumber`, `formatPercent`, `formatCompactNumber`, `toValidNumber`
- `formatDateTime.js`: `parseValidDate`, `formatDate`, `formatTime`, `formatDateTime`, `formatRelativeTime`
- `formatDuration.js`: `formatDuration(totalSeconds)` (expects **seconds**)
- `formatMeasurement.js`: `formatMeasurement(value, unit, options)`

---

## 4. Rules for Future Feature Components

- Reuse `PageHeader`, `SectionHeader`, `MetricCard`, `StatusBadge`, `ConnectionIndicator`, `ModeBadge`, `LastUpdated`, `InfoRow`, and `DescriptionList` instead of recreating similar layouts inside features.
- Keep `StatusBadge`, `ConnectionIndicator`, and `ModeBadge` strictly presentation-only; pass validated/derived state from feature hooks or services.
- Never infer `warning` or `critical` states inside `MetricCard` or `TrendIndicator`; supply `status` and `sentiment` explicitly.
