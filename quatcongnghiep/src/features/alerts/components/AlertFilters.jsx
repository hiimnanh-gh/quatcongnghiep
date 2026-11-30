import { ClearFiltersButton } from '@/components/filters/ClearFiltersButton';
import { DateRangeFilter } from '@/components/filters/DateRangeFilter';
import { FilterSelect } from '@/components/filters/FilterSelect';
import { SearchInput } from '@/components/filters/SearchInput';
import { ViewModeToggle } from '@/components/filters/ViewModeToggle';
import { ALERT_SEVERITY } from '@/constants/alertSeverity';
import { ALERT_STATUS } from '@/constants/alertStatus';
import { ALERT_CATEGORY_LABELS } from '@/features/alerts/utils/alertFormatters';

const SEVERITY_OPTIONS = [
  { value: ALERT_SEVERITY.CRITICAL, label: 'Nghiêm trọng' },
  { value: ALERT_SEVERITY.WARNING, label: 'Cảnh báo' },
  { value: ALERT_SEVERITY.INFO, label: 'Thông tin' },
];

const STATUS_OPTIONS = [
  { value: ALERT_STATUS.ACTIVE, label: 'Chưa xác nhận' },
  { value: ALERT_STATUS.ACKNOWLEDGED, label: 'Đã xác nhận' },
  { value: ALERT_STATUS.RESOLVED, label: 'Đã xử lý' },
];

const CATEGORY_OPTIONS = Object.entries(ALERT_CATEGORY_LABELS).map(([value, label]) => ({
  value,
  label,
}));

/**
 * URL-synchronized filter toolbar for AlertsPage.
 */
export function AlertFilters({ barns = [], deviceOptions = [], filters }) {
  const barnOptions = barns.map((b) => ({ value: b.id, label: `${b.name} (${b.code})` }));

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <SearchInput
            value={filters.search}
            onChange={filters.setSearch}
            placeholder="Tìm mã, tiêu đề hoặc thiết bị..."
            ariaLabel="Tìm kiếm cảnh báo"
            className="w-full sm:w-64"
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
            ariaLabel="Lọc theo thiết bị"
            placeholder="Tất cả thiết bị"
            allLabel="Tất cả thiết bị"
            value={filters.deviceId}
            onChange={filters.setDeviceId}
            options={deviceOptions}
          />

          <FilterSelect
            ariaLabel="Lọc theo mức độ"
            placeholder="Tất cả mức độ"
            allLabel="Tất cả mức độ"
            value={filters.severity}
            onChange={filters.setSeverity}
            options={SEVERITY_OPTIONS}
          />

          <FilterSelect
            ariaLabel="Lọc theo phân loại"
            placeholder="Tất cả phân loại"
            allLabel="Tất cả phân loại"
            value={filters.category}
            onChange={filters.setCategory}
            options={CATEGORY_OPTIONS}
          />

          <FilterSelect
            ariaLabel="Lọc theo trạng thái xử lý"
            placeholder="Tất cả trạng thái"
            allLabel="Tất cả trạng thái"
            value={filters.status}
            onChange={filters.setStatus}
            options={STATUS_OPTIONS}
          />

          {filters.hasActiveFilters && <ClearFiltersButton onClick={filters.clearFilters} />}
        </div>

        <ViewModeToggle
          value={filters.viewMode === 'table' ? 'table' : 'grid'}
          onChange={(mode) => filters.setViewMode(mode === 'table' ? 'table' : 'list')}
        />
      </div>

      <div className="border-border-default bg-bg-surface flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-md)] border px-4 py-2">
        <span className="text-text-secondary text-xs font-medium">Lọc theo ngày phát sinh:</span>
        <DateRangeFilter value={filters.dateRange} onChange={filters.setDateRange} />
      </div>
    </div>
  );
}

