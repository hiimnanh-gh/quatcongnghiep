import { formatDateTime } from '@/utils/formatDateTime';
import { formatDuration } from '@/utils/formatDuration';
import { formatMeasurement } from '@/utils/formatMeasurement';
import { formatCompactNumber, formatNumber, formatPercent } from '@/utils/formatNumber';

export function FormattingShowcase() {
  const sampleDate = '2026-11-29T04:30:00+07:00';

  return (
    <div className="grid gap-3 text-xs sm:grid-cols-2 lg:grid-cols-4">
      <div className="border-border-default rounded-lg border p-3">
        <p className="text-text-muted">formatNumber / Percent</p>
        <p className="font-technical mt-1 text-sm font-semibold">
          {formatNumber(1450.5, { precision: 1 })} • {formatPercent(72)}
        </p>
        <p className="font-technical text-text-secondary mt-0.5">
          Compact: {formatCompactNumber(12500)}
        </p>
      </div>
      <div className="border-border-default rounded-lg border p-3">
        <p className="text-text-muted">formatMeasurement</p>
        <p className="font-technical mt-1 text-sm font-semibold">
          {formatMeasurement(29.5, '°C', { precision: 1 }).displayText}
        </p>
        <p className="font-technical text-text-secondary mt-0.5">
          Zero: {formatMeasurement(0, 'RPM').displayText}
        </p>
      </div>
      <div className="border-border-default rounded-lg border p-3">
        <p className="text-text-muted">formatDuration (seconds)</p>
        <p className="font-technical mt-1 text-sm font-semibold">{formatDuration(3725)}</p>
        <p className="font-technical text-text-secondary mt-0.5">{formatDuration(0)}</p>
      </div>
      <div className="border-border-default rounded-lg border p-3">
        <p className="text-text-muted">formatDateTime</p>
        <p className="font-technical mt-1 text-sm font-semibold">{formatDateTime(sampleDate)}</p>
      </div>
    </div>
  );
}
