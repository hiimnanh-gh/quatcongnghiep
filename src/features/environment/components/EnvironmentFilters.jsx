import { ActiveFilterList } from '@/components/filters/ActiveFilterList';
import { ClearFiltersButton } from '@/components/filters/ClearFiltersButton';
import { FilterSelect } from '@/components/filters/FilterSelect';
import { SearchInput } from '@/components/filters/SearchInput';
import { ViewModeToggle } from '@/components/filters/ViewModeToggle';
import { CONNECTION_STATUS } from '@/constants/connectionStatus';
import { SENSOR_QUALITY } from '@/constants/sensorType';
import {
  getSensorTypeLabel,
  ORDERED_SENSOR_TYPES,
} from '@/features/environment/utils/sensorFormatters';
import { SENSOR_SORT_OPTIONS } from '@/features/environment/utils/environmentSelectors';

const QUALITY_FILTER_OPTIONS = [
  { value: SENSOR_QUALITY.VALID, label: 'Hợp lệ' },
  { value: SENSOR_QUALITY.STALE, label: 'Dữ liệu cũ' },
  { value: SENSOR_QUALITY.INVALID, label: 'Không hợp lệ' },
  { value: SENSOR_QUALITY.MISSING, label: 'Thiếu dữ liệu' },
];

const CONNECTION_FILTER_OPTIONS = [
  { value: CONNECTION_STATUS.ONLINE, label: 'Trực tuyến' },
  { value: CONNECTION_STATUS.STALE, label: 'Chậm cập nhật' },
  { value: CONNECTION_STATUS.OFFLINE, label: 'Ngoại tuyến' },
];

/**
 * Shared filter toolbar for EnvironmentPage synchronized with URL query params.
 */
export function EnvironmentFilters({
  barns = [],
  filters,
  totalCount = 0,
  filteredCount = 0,
}) {
  const barnOptions = barns.map((b) => ({ value: b.id, label: `${b.name} (${b.code})` }));
  const typeOptions = ORDERED_SENSOR_TYPES.map((t) => ({
    value: t,
    label: getSensorTypeLabel(t),
  }));

  const activeFilters = [
    filters.barnId && {
      key: 'barnId',
      label: `Chuồng: ${barns.find((b) => b.id === filters.barnId)?.name || filters.barnId}`,
      onRemove: () => filters.setBarnId(''),
    },
    filters.type && {
      key: 'type',
      label: `Loại: ${getSensorTypeLabel(filters.type)}`,
      onRemove: () => filters.setType(''),
    },
    filters.quality && {
      key: 'quality',
      label: `Chất lượng: ${QUALITY_FILTER_OPTIONS.find((q) => q.value === filters.quality)?.label || filters.quality}`,
      onRemove: () => filters.setQuality(''),
    },
    filters.connectionStatus && {
      key: 'connection',
      label: `Kết nối: ${CONNECTION_FILTER_OPTIONS.find((c) => c.value === filters.connectionStatus)?.label || filters.connectionStatus}`,
      onRemove: () => filters.setConnectionStatus(''),
    },
    filters.search && {
      key: 'search',
      label: `Từ khóa: "${filters.search}"`,
      onRemove: () => filters.setSearch(''),
    },
  ].filter(Boolean);

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <SearchInput
            value={filters.search}
            onChange={filters.setSearch}
            placeholder="Tìm mã, tên cảm biến, vị trí..."
            ariaLabel="Tìm kiếm cảm biến"
            className="w-full sm:w-64"
          />

          <FilterSelect
            ariaLabel="Chọn chuồng nuôi"
            placeholder="Tất cả chuồng"
            allLabel="Tất cả chuồng"
            value={filters.barnId}
            onChange={filters.setBarnId}
            options={barnOptions}
          />

          <FilterSelect
            ariaLabel="Lọc theo loại cảm biến"
            placeholder="Tất cả loại cảm biến"
            allLabel="Tất cả loại cảm biến"
            value={filters.type}
            onChange={filters.setType}
            options={typeOptions}
          />

          <FilterSelect
            ariaLabel="Lọc theo chất lượng dữ liệu"
            placeholder="Tất cả chất lượng"
            allLabel="Tất cả chất lượng"
            value={filters.quality}
            onChange={filters.setQuality}
            options={QUALITY_FILTER_OPTIONS}
          />

          <FilterSelect
            ariaLabel="Lọc theo kết nối"
            placeholder="Tất cả kết nối"
            allLabel="Tất cả kết nối"
            value={filters.connectionStatus}
            onChange={filters.setConnectionStatus}
            options={CONNECTION_FILTER_OPTIONS}
          />

          {filters.hasActiveFilters && <ClearFiltersButton onClick={filters.clearFilters} />}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2.5 lg:justify-end">
          <FilterSelect
            ariaLabel="Sắp xếp cảm biến"
            placeholder="Sắp xếp"
            includeAll={false}
            value={filters.sortBy}
            onChange={filters.setSortBy}
            options={SENSOR_SORT_OPTIONS}
          />

          <ViewModeToggle value={filters.viewMode} onChange={filters.setViewMode} />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <ActiveFilterList filters={activeFilters} />
        <p className="text-text-muted text-xs">
          Hiển thị <span className="font-mono-tech font-medium">{filteredCount}</span> /{' '}
          <span className="font-mono-tech font-medium">{totalCount}</span> cảm biến
        </p>
      </div>
    </div>
  );
}
