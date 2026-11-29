import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { DataTable } from '@/components/data-display/table/DataTable';
import { Button } from '@/components/ui/button';
import { createFanTableColumns } from '@/features/fans/components/list/FanTableColumns';

/**
 * Table view for FansPage reusing the shared generic DataTable.
 */
export function FanTable({
  items = [],
  loading = false,
  isError = false,
  error = null,
  hasActiveFilters = false,
  canControl = false,
  selectedFanIds = [],
  commands = [],
  permissions = [],
  barnRunningCountMap = new Map(),
  onRetry,
  onClearFilters,
  onToggleSelect,
  onQuickStart,
  onQuickStop,
}) {
  const navigate = useNavigate();

  const columns = useMemo(
    () =>
      createFanTableColumns({
        canControl,
        selectedFanIds,
        commands,
        permissions,
        barnRunningCountMap,
        onToggleSelect,
        onViewDetails: (fan) => navigate(`/fans/${fan.id}`),
        onQuickStart,
        onQuickStop,
      }),
    [
      canControl,
      selectedFanIds,
      commands,
      permissions,
      barnRunningCountMap,
      onToggleSelect,
      navigate,
      onQuickStart,
      onQuickStop,
    ]
  );

  return (
    <DataTable
      columns={columns}
      data={items}
      loading={loading}
      error={isError ? error || 'Không thể tải danh sách quạt.' : null}
      onRetry={onRetry}
      searchable={false}
      initialPageSize={10}
      pageSizeOptions={[10, 20, 50]}
      emptyAction={
        hasActiveFilters ? (
          <Button type="button" variant="outline" size="sm" onClick={onClearFilters}>
            Xóa bộ lọc
          </Button>
        ) : null
      }
    />
  );
}
