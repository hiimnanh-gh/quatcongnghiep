import { useMemo } from 'react';
import { DataTable } from '@/components/data-display/table/DataTable';
import { createEnergyTableColumns } from '@/features/energy/components/EnergyTableColumns';

/**
 * Paginated, sortable DataTable of fan-level power and energy consumption.
 */
export function EnergyDeviceTable({
  deviceItems = [],
  loading = false,
  isError = false,
  onRetry,
}) {
  const columns = useMemo(() => createEnergyTableColumns(), []);

  return (
    <DataTable
      columns={columns}
      data={deviceItems}
      loading={loading}
      error={isError ? 'Không thể tải bảng chi tiết điện năng thiết bị.' : null}
      onRetry={onRetry}
      pageSize={8}
      enableColumnVisibility
      emptyTitle="Không có thiết bị phù hợp"
      emptyDescription="Thử thay đổi bộ lọc chuồng hoặc từ khóa tìm kiếm."
    />
  );
}
