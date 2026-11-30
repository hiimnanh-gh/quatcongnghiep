import { ClearFiltersButton } from '@/components/filters/ClearFiltersButton';
import { DateRangeFilter } from '@/components/filters/DateRangeFilter';
import { FilterSelect } from '@/components/filters/FilterSelect';
import { SearchInput } from '@/components/filters/SearchInput';
import { COMMAND_STATUS } from '@/constants/commandStatus';
import { getCommandStatusMeta } from '@/features/history/utils/historyFormatters';

const EVENT_TYPE_OPTIONS = [
  { value: 'command', label: 'Lệnh điều khiển' },
  { value: 'automation', label: 'Tự động hóa' },
  { value: 'audit', label: 'Nhật ký hệ thống' },
];

const COMMAND_STATUS_OPTIONS = [
  COMMAND_STATUS.SUBMITTED,
  COMMAND_STATUS.PENDING,
  COMMAND_STATUS.ACCEPTED,
  COMMAND_STATUS.CONFIRMED,
  COMMAND_STATUS.REJECTED,
  COMMAND_STATUS.TIMEOUT,
  COMMAND_STATUS.FAILED,
].map((status) => ({
  value: status,
  label: getCommandStatusMeta(status).label,
}));

/**
 * URL-synchronized filter bar for HistoryPage.
 */
export function HistoryFilters({
  barns = [],
  deviceOptions = [],
  actorOptions = [],
  filters,
}) {
  const barnOptions = barns.map((b) => ({ value: b.id, label: `${b.name} (${b.code})` }));

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2.5">
        <SearchInput
          value={filters.search}
          onChange={filters.setSearch}
          placeholder="Tìm mã lệnh, thiết bị, nội dung..."
          ariaLabel="Tìm kiếm lịch sử vận hành"
          className="w-full sm:w-64"
        />

        <FilterSelect
          ariaLabel="Lọc theo chuồng"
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
          ariaLabel="Lọc theo loại sự kiện"
          placeholder="Tất cả loại sự kiện"
          allLabel="Tất cả loại sự kiện"
          value={filters.eventType}
          onChange={filters.setEventType}
          options={EVENT_TYPE_OPTIONS}
        />

        <FilterSelect
          ariaLabel="Lọc theo người thực hiện"
          placeholder="Tất cả người dùng"
          allLabel="Tất cả người dùng"
          value={filters.actorId}
          onChange={filters.setActorId}
          options={actorOptions}
        />

        <FilterSelect
          ariaLabel="Lọc theo trạng thái lệnh"
          placeholder="Tất cả trạng thái lệnh"
          allLabel="Tất cả trạng thái lệnh"
          value={filters.commandStatus}
          onChange={filters.setCommandStatus}
          options={COMMAND_STATUS_OPTIONS}
        />

        {filters.hasActiveFilters && <ClearFiltersButton onClick={filters.clearFilters} />}
      </div>

      <div className="border-border-default bg-bg-surface flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-md)] border px-4 py-2">
        <span className="text-text-secondary text-xs font-medium">Khoảng ngày ghi nhận:</span>
        <DateRangeFilter value={filters.dateRange} onChange={filters.setDateRange} />
      </div>
    </div>
  );
}

