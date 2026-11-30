import { ClearFiltersButton } from '@/components/filters/ClearFiltersButton';
import { FilterSelect } from '@/components/filters/FilterSelect';
import { SearchInput } from '@/components/filters/SearchInput';
import { ViewModeToggle } from '@/components/filters/ViewModeToggle';
import { CONNECTION_STATUS } from '@/constants/connectionStatus';
import { LIVESTOCK_TYPE } from '@/constants/livestockType';
import { OPERATION_MODE } from '@/constants/operationMode';
import { BARN_HEALTH_STATUS, BARN_SORT_OPTIONS } from '@/features/barns/utils/barnSelectors';

const LIVESTOCK_OPTIONS = [
  { value: LIVESTOCK_TYPE.SWINE, label: 'Lợn' },
  { value: LIVESTOCK_TYPE.POULTRY, label: 'Gia cầm' },
  { value: LIVESTOCK_TYPE.DAIRY_CATTLE, label: 'Bò sữa' },
];

const CONNECTION_OPTIONS = [
  { value: CONNECTION_STATUS.ONLINE, label: 'Trực tuyến' },
  { value: CONNECTION_STATUS.OFFLINE, label: 'Ngoại tuyến' },
  { value: CONNECTION_STATUS.STALE, label: 'Dữ liệu cũ' },
  { value: CONNECTION_STATUS.UNKNOWN, label: 'Không xác định' },
];

const HEALTH_OPTIONS = [
  { value: BARN_HEALTH_STATUS.NORMAL, label: 'Bình thường' },
  { value: BARN_HEALTH_STATUS.ATTENTION, label: 'Cần chú ý' },
];

const MODE_OPTIONS = [
  { value: OPERATION_MODE.AUTO, label: 'Tự động' },
  { value: OPERATION_MODE.REMOTE, label: 'Điều khiển từ xa' },
  { value: OPERATION_MODE.LOCAL, label: 'Tại chỗ' },
];

const ALERT_OPTIONS = [
  { value: 'with_alerts', label: 'Có cảnh báo chưa xử lý' },
  { value: 'no_alerts', label: 'Không có cảnh báo' },
];

/**
 * Search, multi-criteria filter, sort, clear, and grid/table view switcher.
 */
export function BarnFilters({
  filters,
  activeFilterCount = 0,
  onFilterChange,
  onClearFilters,
  viewMode = 'grid',
  onViewModeChange,
}) {
  return (
    <section
      aria-label="Bộ lọc danh sách chuồng nuôi"
      className="border-border-default bg-bg-surface space-y-3 rounded-[var(--radius-lg)] border p-4 shadow-[var(--shadow-sm)]"
    >
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-col gap-2.5 sm:flex-row sm:items-center">
          <SearchInput
            value={filters.search}
            onChange={(value) => onFilterChange('search', value)}
            placeholder="Tìm theo tên hoặc mã chuồng..."
            ariaLabel="Tìm kiếm chuồng nuôi"
            className="w-full sm:max-w-xs"
          />

          <ClearFiltersButton onClear={onClearFilters} activeCount={activeFilterCount} />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <FilterSelect
            value={filters.sortBy === 'name_asc' ? '' : filters.sortBy}
            onChange={(value) => onFilterChange('sortBy', value || 'name_asc')}
            options={BARN_SORT_OPTIONS.filter((opt) => opt.value !== 'name_asc')}
            allLabel="Tên chuồng (A–Z)"
            ariaLabel="Sắp xếp chuồng nuôi"
            className="sm:w-52"
          />
          <ViewModeToggle value={viewMode} onChange={onViewModeChange} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
        <FilterSelect
          value={filters.livestockType}
          onChange={(value) => onFilterChange('livestockType', value)}
          options={LIVESTOCK_OPTIONS}
          allLabel="Tất cả vật nuôi"
          ariaLabel="Lọc theo loại vật nuôi"
          className="sm:w-full"
        />

        <FilterSelect
          value={filters.connectionStatus}
          onChange={(value) => onFilterChange('connectionStatus', value)}
          options={CONNECTION_OPTIONS}
          allLabel="Tất cả kết nối"
          ariaLabel="Lọc theo trạng thái kết nối"
          className="sm:w-full"
        />

        <FilterSelect
          value={filters.operationalHealth}
          onChange={(value) => onFilterChange('operationalHealth', value)}
          options={HEALTH_OPTIONS}
          allLabel="Tất cả tình trạng"
          ariaLabel="Lọc theo tình trạng vận hành"
          className="sm:w-full"
        />

        <FilterSelect
          value={filters.operationMode}
          onChange={(value) => onFilterChange('operationMode', value)}
          options={MODE_OPTIONS}
          allLabel="Tất cả chế độ"
          ariaLabel="Lọc theo chế độ vận hành"
          className="sm:w-full"
        />

        <FilterSelect
          value={filters.hasAlerts}
          onChange={(value) => onFilterChange('hasAlerts', value)}
          options={ALERT_OPTIONS}
          allLabel="Tất cả cảnh báo"
          ariaLabel="Lọc theo cảnh báo"
          className="sm:w-full"
        />
      </div>
    </section>
  );
}
