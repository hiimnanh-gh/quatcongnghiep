import { formatMeasurement } from '@/utils/formatMeasurement';

/**
 * Custom Recharts tooltip styled with semantic tokens and Vietnamese formatting.
 * @param {object} props
 * @param {boolean} [props.active]
 * @param {Array} [props.payload]
 * @param {string|number} [props.label]
 * @param {(label: any) => string} [props.labelFormatter]
 * @param {Record<string, string>} [props.unitMap]
 * @param {number} [props.precision]
 */
export function ChartTooltip({
  active,
  payload,
  label,
  labelFormatter,
  unitMap = {},
  precision = 1,
}) {
  if (!active || !payload || payload.length === 0) {
    return null;
  }

  const formattedLabel = typeof labelFormatter === 'function' ? labelFormatter(label) : label;

  return (
    <div className="border-border-default bg-bg-elevated text-text-primary min-w-[160px] rounded-[var(--radius-md)] border p-3 text-xs shadow-[var(--shadow-dropdown)]">
      {formattedLabel !== undefined && formattedLabel !== null && (
        <p className="text-text-secondary mb-2 font-medium">{formattedLabel}</p>
      )}
      <div className="space-y-1.5">
        {payload.map((entry, idx) => {
          const unit = unitMap[entry.dataKey] || entry.unit || '';
          const { displayText } = formatMeasurement(entry.value, unit, { precision });
          return (
            <div
              key={`${entry.dataKey}-${idx}`}
              className="flex items-center justify-between gap-4"
            >
              <span className="text-text-secondary flex items-center gap-1.5">
                <span
                  className="inline-block h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: entry.color || 'var(--chart-1)' }}
                />
                <span>{entry.name || entry.dataKey}</span>
              </span>
              <span className="font-technical text-text-primary font-semibold">{displayText}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
