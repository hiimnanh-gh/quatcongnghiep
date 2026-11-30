import { useMemo } from 'react';
import { DataTable } from '@/components/data-display/table/DataTable';
import { createSensorTableColumns } from '@/features/environment/components/SensorTableColumns';

/**
 * Paginated, sortable DataTable view of environmental sensors.
 */
export function SensorTable({
  items = [],
  onSelectSensor,
  loading = false,
  isError = false,
  onRetry,
}) {
  const columns = useMemo(
    () => createSensorTableColumns({ onSelectSensor }),
    [onSelectSensor]
  );

  return (
    <DataTable
      columns={columns}
      data={items}
      loading={loading}
      error={isError ? 'Không thể tải bảng danh sách cảm biến.' : null}
      onRetry={onRetry}
      pageSize={8}
      emptyTitle="Không có cảm biến nào"
      emptyDescription="Thử điều chỉnh bộ lọc để xem các cảm biến khác."
    />
  );
}
