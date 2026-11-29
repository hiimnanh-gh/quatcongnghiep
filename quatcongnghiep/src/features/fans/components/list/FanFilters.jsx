import { ClearFiltersButton } from '@/components/filters/ClearFiltersButton';
import { FilterSelect } from '@/components/filters/FilterSelect';
import { SearchInput } from '@/components/filters/SearchInput';
import { ViewModeToggle } from '@/components/filters/ViewModeToggle';
import { CONNECTION_STATUS } from '@/constants/connectionStatus';
import { DEVICE_STATUS } from '@/constants/deviceStatus';
import { OPERATION_MODE } from '@/constants/operationMode';
import { FAN_SORT_OPTIONS } from '@/features/fans/utils/fanSelectors';

const STATUS_OPTIONS = [
  { value: DEVICE_STATUS.RUNNING, label: 'Đang hoạt động' },
  { value: DEVICE_STATUS.STOPPED, label: 'Đã dừng' },
  { value: DEVICE_STATUS.STARTING, label: 'Đang khởi động' },
  { value: DEVICE_STATUS.FAULT, label: 'Gặp sự cố' },
  { value: DEVICE_STATUS.UNKNOWN, label: 'Không xác định' },
];

const CONNECTION_OPTIONS = [
  { value: CONNECTION_STATUS.ONLINE, label: 'Trực tuyến' },
  { value: CONNECTION_STATUS.OFFLINE, label: 'Ngoại tuyến' },
  { value: CONNECTION_STATUS.STALE, label: 'Dữ liệu cũ' },
];

const MODE_OPTIONS = [
  { value: OPERATION_MODE.AUTO, label: 'Tự động' },
  { value: OPERATION_MODE.REMOTE, label: 'Điều khiển từ xa' },
  { value: OPERATION_MODE.LOCAL, label: 'Tại chỗ' },
];

const CAPABILITY_OPTIONS = [
  { value: 'variable_speed', label: 'Hỗ trợ biến tần (%)' },
  { value: 'on_off_only', label: 'Chỉ Bật/Tắt (ON/OFF)' },
  { value: 'power_monitored', label: 'Có đo công suất (kW)' },
];

/**
 * Search, filter, sort, clear, and grid/table switcher for FansPage.
 */
export function FanFilters({
  filters,
  barns = [],
  activeFilterCount = 0,
  onFilterChange,
  onClearFilters,
  viewMode = 'grid',
  onViewModeChange,
}) {
  const barnOptions = barns.map((b) => ({ value: b.id, label: `${b.name} (${b.code})` }));

  return (
    <section
      aria-label="Bộ lọc danh sách quạt"
      className="border-border-default bg-bg-surface space-y-3 rounded-[var(--radius-lg)] border p-4 shadow-[var(--shadow-sm)]"
    >
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-col gap-2.5 sm:flex-row sm:items-center">
          <SearchInput
            value={filters.search}
            onChange={(value) => onFilterChange('search', value)}
            placeholder="Tìm theo tên hoặc mã quạt..."
            ariaLabel="Tìm kiếm quạt"
            className="w-full sm:max-w-xs"
          />
          <ClearFiltersButton onClear={onClearFilters} activeCount={activeFilterCount} />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <FilterSelect
            value={filters.sortBy}
            onChange={(value) => onFilterChange('sortBy', value || 'name_asc')}
            options={FAN_SORT_OPTIONS.filter((opt) => opt.value !== 'name_asc')}
            allLabel="Tên quạt (A–Z)"
            ariaLabel="Sắp xếp quạt"
            className="sm:w-52"
          />
          <ViewModeToggle value={viewMode} onChange={onViewModeChange} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
        <FilterSelect
          value={filters.barnId}
          onChange={(value) => onFilterChange('barnId', value)}
          options={barnOptions}
          allLabel="Tất cả chuồng nuôi"
          ariaLabel="Lọc theo chuồng nuôi"
          className="sm:w-full"
        />

        <FilterSelect
          value={filters.status}
          onChange={(value) => onFilterChange('status', value)}
          options={STATUS_OPTIONS}
          allLabel="Tất cả trạng thái"
          ariaLabel="Lọc theo trạng thái vận hành"
          className="sm:w-full"
        />

        <FilterSelect
          value={filters.connection}
          onChange={(value) => onFilterChange('connection', value)}
          options={CONNECTION_OPTIONS}
          allLabel="Tất cả kết nối"
          ariaLabel="Lọc theo kết nối"
          className="sm:w-full"
        />

        <FilterSelect
          value={filters.mode}
          onChange={(value) => onFilterChange('mode', value)}
          options={MODE_OPTIONS}
          allLabel="Tất cả chế độ"
          ariaLabel="Lọc theo chế độ"
          className="sm:w-full"
        />

        <FilterSelect
          value={filters.capability}
          onChange={(value) => onFilterChange('capability', value)}
          options={CAPABILITY_OPTIONS}
          allLabel="Tất cả phần cứng"
          ariaLabel="Lọc theo khả năng phần cứng"
          className="sm:w-full"
        />
      </div>
    </section>
  );
}
