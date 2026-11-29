import { useMemo } from 'react';
import { ConnectionIndicator } from '@/components/common/ConnectionIndicator';
import { StatusBadge } from '@/components/common/StatusBadge';
import { DataTable } from '@/components/data-display/table/DataTable';
import { DataTableColumnHeader } from '@/components/data-display/table/DataTableColumnHeader';
import { formatDateTime } from '@/utils/formatDateTime';
import { formatMeasurement } from '@/utils/formatMeasurement';

/**
 * Tabular operating state history for a fan device.
 */
export function FanOperatingHistory({ history = [], loading = false }) {
  const reversed = useMemo(() => [...history].reverse(), [history]);

  const columns = useMemo(
    () => [
      {
        id: 'timestamp',
        accessorKey: 'timestamp',
        header: ({ column }) => <DataTableColumnHeader column={column} title="Thời gian" />,
        cell: ({ row }) => (
          <span className="font-mono-tech text-xs">{formatDateTime(row.original.timestamp)}</span>
        ),
      },
      {
        id: 'state',
        accessorKey: 'actualOperatingState',
        header: 'Trạng thái',
        cell: ({ row }) => (
          <StatusBadge status={row.original.actualOperatingState || 'unknown'} size="sm" />
        ),
      },
      {
        id: 'connection',
        accessorKey: 'connectionStatus',
        header: 'Kết nối',
        cell: ({ row }) => (
          <ConnectionIndicator status={row.original.connectionStatus || 'unknown'} size="sm" />
        ),
      },
      {
        id: 'speed',
        accessorKey: 'actualSpeed',
        header: 'Tốc độ',
        cell: ({ row }) => (
          <span className="font-mono-tech">
            {formatMeasurement(row.original.actualSpeed, '%', { precision: 0 }).displayText}
          </span>
        ),
      },
      {
        id: 'power',
        accessorKey: 'power',
        header: 'Công suất',
        cell: ({ row }) => (
          <span className="font-mono-tech">
            {formatMeasurement(row.original.power, 'kW', { precision: 2 }).displayText}
          </span>
        ),
      },
    ],
    []
  );

  return (
    <DataTable
      columns={columns}
      data={reversed}
      loading={loading}
      searchable={false}
      initialPageSize={10}
    />
  );
}
