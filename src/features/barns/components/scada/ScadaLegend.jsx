const LEGEND_ITEMS = [
  { label: 'Đang hoạt động', color: 'var(--status-running)' },
  { label: 'Đã dừng', color: 'var(--status-stopped)' },
  { label: 'Đang chuyển', color: 'var(--status-starting)' },
  { label: 'Gặp sự cố', color: 'var(--status-fault)' },
  { label: 'Ngoại tuyến', color: 'var(--status-offline)' },
  { label: 'Dữ liệu cũ / Chưa rõ', color: 'var(--status-warning)' },
];

/**
 * Compact legend for SCADA device status colors and schematic airflow indicator.
 */
export function ScadaLegend({ dimensionsLabel = '' }) {
  return (
    <div className="border-border-default bg-bg-muted/30 flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-md)] border px-3 py-2 text-xs">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
        {LEGEND_ITEMS.map((item) => (
          <span key={item.label} className="text-text-secondary inline-flex items-center gap-1.5">
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: item.color }}
              aria-hidden="true"
            />
            <span>{item.label}</span>
          </span>
        ))}
      </div>

      {dimensionsLabel && (
        <span className="font-mono-tech text-text-muted text-[11px]">{dimensionsLabel}</span>
      )}
    </div>
  );
}
