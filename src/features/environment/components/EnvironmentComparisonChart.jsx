import { useMemo, useState } from 'react';
import { BarComparisonChart } from '@/components/charts/BarComparisonChart';
import { FilterSelect } from '@/components/filters/FilterSelect';
import { SENSOR_TYPE } from '@/constants/sensorType';
import {
  getSensorTypeMeta,
  ORDERED_SENSOR_TYPES,
} from '@/features/environment/utils/sensorFormatters';

/**
 * Barn-by-barn environmental comparison chart keeping incompatible units strictly separate.
 */
export function EnvironmentComparisonChart({
  barns = [],
  sensors = [],
  getBarnComparison,
  loading = false,
}) {
  const [mode, setMode] = useState(SENSOR_TYPE.TEMPERATURE);

  const modeOptions = useMemo(() => {
    const installedTypes = new Set(sensors.map((s) => s.type));
    const metricOpts = ORDERED_SENSOR_TYPES.filter((t) => installedTypes.has(t)).map((t) => {
      const meta = getSensorTypeMeta(t);
      return { value: t, label: `${meta.shortLabel} (${meta.unit})` };
    });
    return [
      ...metricOpts,
      { value: 'availability', label: 'Độ sẵn sàng cảm biến' },
      { value: 'warnings', label: 'Cảnh báo môi trường' },
    ];
  }, [sensors]);

  const comparison = useMemo(() => getBarnComparison(mode), [getBarnComparison, mode]);

  const activeOption = modeOptions.find((o) => o.value === mode);

  return (
    <div className="space-y-2">
      <BarComparisonChart
        title="So sánh môi trường giữa các chuồng"
        description={`Tiêu chí: ${activeOption?.label || mode} — Chỉ tổng hợp từ các mẫu đo hợp lệ.`}
        data={comparison.rows}
        xKey="label"
        series={comparison.series}
        yUnit={comparison.yUnit}
        loading={loading}
        height={280}
        actions={
          <FilterSelect
            ariaLabel="Chọn tiêu chí so sánh chuồng"
            includeAll={false}
            value={mode}
            onChange={setMode}
            options={modeOptions}
            className="w-52"
          />
        }
      />

      {barns.length > 0 && (
        <div className="border-border-default bg-bg-surface flex flex-wrap items-center gap-x-5 gap-y-1 rounded-[var(--radius-md)] border px-4 py-2 text-xs">
          {comparison.rows.map((row) => (
            <span key={row.barnId} className="text-text-secondary">
              {row.label}:{' '}
              <span className="font-mono-tech text-text-primary font-medium">
                {row.sampleCount} mẫu
              </span>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
