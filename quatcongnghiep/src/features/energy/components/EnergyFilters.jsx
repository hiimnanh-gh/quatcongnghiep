import { ChartTimeRangeSelector } from '@/components/charts/ChartTimeRangeSelector';
import { ClearFiltersButton } from '@/components/filters/ClearFiltersButton';
import { DateRangeFilter } from '@/components/filters/DateRangeFilter';
import { FilterSelect } from '@/components/filters/FilterSelect';
import { SearchInput } from '@/components/filters/SearchInput';
import { ENERGY_TIME_RANGES } from '@/features/energy/utils/energyFormatters';

/**
 * URL-synchronized filter bar for EnergyPage.
 */
export function EnergyFilters({ barns = [], fans = [], filters }) {
  const barnOptions = barns.map((b) => ({ value: b.id, label: `${b.name} (${b.code})` }));
  const scopedFans = filters.barnId ? fans.filter((f) => f.barnId === filters.barnId) : fans;
  const fanOptions = scopedFans.map((f) => ({ value: f.id, label: `${f.name} (${f.code})` }));

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <SearchInput
            value={filters.search}
            onChange={filters.setSearch}
            placeholder="Tìm mã hoặc tên quạt..."
            ariaLabel="Tìm kiếm thiết bị điện năng"
            className="w-full sm:w-60"
          />

          <FilterSelect
            ariaLabel="Lọc theo chuồng nuôi"
            placeholder="Tất cả chuồng"
            allLabel="Tất cả chuồng"
            value={filters.barnId}
            onChange={filters.setBarnId}
            options={barnOptions}
          />

          <FilterSelect
            ariaLabel="Lọc theo quạt"
            placeholder="Tất cả quạt"
            allLabel="Tất cả quạt"
            value={filters.fanId}
            onChange={filters.setFanId}
            options={fanOptions}
          />

          {filters.hasActiveFilters && <ClearFiltersButton onClick={filters.clearFilters} />}
        </div>

        <ChartTimeRangeSelector
          value={filters.timeRange}
          onChange={filters.setTimeRange}
          options={ENERGY_TIME_RANGES}
        />
      </div>

      {filters.timeRange === 'custom' && (
        <div className="border-border-default bg-bg-surface flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-md)] border px-4 py-2.5">
          <span className="text-text-secondary text-xs font-medium">Khoảng ngày tùy chọn:</span>
          <DateRangeFilter value={filters.customRange} onChange={filters.setCustomRange} />
        </div>
      )}
    </div>
  );
}
