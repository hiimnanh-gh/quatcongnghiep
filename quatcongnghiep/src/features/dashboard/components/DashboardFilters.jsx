import { CalendarClock, Warehouse } from 'lucide-react';
import { ChartTimeRangeSelector } from '@/components/charts/ChartTimeRangeSelector';
import { FilterSelect } from '@/components/filters/FilterSelect';
import { DASHBOARD_TIME_RANGES } from '@/features/dashboard/utils/dashboardFormatters';

/**
 * Dashboard filter bar separating farm/barn scope from historical chart time range.
 */
export function DashboardFilters({
  farms = [],
  selectedFarmId = '',
  onFarmChange,
  barns = [],
  selectedBarnId = '',
  onBarnChange,
  timeRange = '24h',
  onTimeRangeChange,
}) {
  const farmOptions = farms.map((farm) => ({ value: farm.id, label: farm.name }));
  const barnOptions = barns.map((barn) => ({
    value: barn.id,
    label: `${barn.name} (${barn.code})`,
  }));

  return (
    <section
      aria-label="Bộ lọc tổng quan trang trại"
      className="border-border-default bg-bg-surface flex flex-col gap-3 rounded-[var(--radius-lg)] border p-4 shadow-[var(--shadow-sm)]"
    >
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
          {farms.length > 1 && (
            <FilterSelect
              value={selectedFarmId}
              onChange={onFarmChange}
              options={farmOptions}
              allLabel="Tất cả trang trại"
              ariaLabel="Chọn trang trại"
              className="sm:w-52"
            />
          )}

          <div className="flex items-center gap-2">
            <Warehouse
              className="text-text-muted hidden h-4 w-4 shrink-0 sm:block"
              aria-hidden="true"
            />
            <FilterSelect
              value={selectedBarnId}
              onChange={onBarnChange}
              options={barnOptions}
              allLabel="Tất cả chuồng nuôi"
              ariaLabel="Lọc theo chuồng nuôi"
              className="sm:w-56"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <span className="text-text-secondary inline-flex items-center gap-1.5 text-xs font-medium">
            <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Biểu đồ lịch sử:</span>
          </span>
          <ChartTimeRangeSelector
            value={timeRange}
            onChange={onTimeRangeChange}
            options={DASHBOARD_TIME_RANGES}
          />
        </div>
      </div>

      <p className="text-text-muted text-xs">
        Khoảng thời gian chỉ áp dụng cho dữ liệu lịch sử; các chỉ số hiện tại và trạng thái thiết bị
        luôn phản ánh đo lường trực tiếp mới nhất.
      </p>
    </section>
  );
}
