import { useMemo } from 'react';
import { DataTable } from '@/components/data-display/table/DataTable';
import { createAlertTableColumns } from '@/features/alerts/components/AlertTableColumns';

/**
 * Paginated, sortable table view of alerts.
 */
export function AlertTable({
  alerts = [],
  barns = [],
  canAcknowledge = false,
  onAcknowledge,
  loading = false,
  isError = false,
  onRetry,
}) {
  const columns = useMemo(
    () => createAlertTableColumns({ barns, canAcknowledge, onAcknowledge }),
    [barns, canAcknowledge, onAcknowledge]
  );

  return (
    <DataTable
      columns={columns}
      data={alerts}
      loading={loading}
      error={isError ? 'Không thể tải bảng cảnh báo.' : null}
      onRetry={onRetry}
      pageSize={8}
      emptyTitle="Không có cảnh báo nào"
      emptyDescription="Thử thay đổi bộ lọc để xem các cảnh báo khác."
    />
  );
}

