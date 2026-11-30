import { useMemo } from 'react';
import { DataTable } from '@/components/data-display/table/DataTable';
import { DataTableColumnHeader } from '@/components/data-display/table/DataTableColumnHeader';
import { CommandStatusIndicator } from '@/features/fans/components/control/CommandStatusIndicator';
import { formatDateTime } from '@/utils/formatDateTime';

/**
 * Command history table for a fan device.
 */
export function CommandHistory({ commands = [], loading = false, isError = false, onRetry }) {
  const columns = useMemo(
    () => [
      {
        id: 'id',
        accessorKey: 'id',
        header: ({ column }) => <DataTableColumnHeader column={column} title="Mã lệnh" />,
        cell: ({ row }) => <span className="font-mono-tech font-medium">{row.original.id}</span>,
      },
      {
        id: 'commandType',
        accessorKey: 'commandType',
        header: 'Thao tác yêu cầu',
        cell: ({ row }) => <span className="font-mono-tech">{row.original.commandType}</span>,
      },
      {
        id: 'requestedValue',
        accessorKey: 'requestedValue',
        header: 'Giá trị yêu cầu',
        cell: ({ row }) => (
          <span className="font-mono-tech">
            {row.original.requestedValue !== null && row.original.requestedValue !== undefined
              ? String(row.original.requestedValue)
              : '—'}
          </span>
        ),
      },
      {
        id: 'requestedBy',
        accessorKey: 'requestedBy',
        header: 'Người yêu cầu',
        cell: ({ row }) => <span className="font-mono-tech">{row.original.requestedBy}</span>,
      },
      {
        id: 'requestedAt',
        accessorKey: 'requestedAt',
        header: ({ column }) => <DataTableColumnHeader column={column} title="Thời gian gửi" />,
        cell: ({ row }) => (
          <span className="font-mono-tech text-xs">{formatDateTime(row.original.requestedAt)}</span>
        ),
      },
      {
        id: 'status',
        accessorKey: 'status',
        header: 'Trạng thái lệnh',
        cell: ({ row }) => <CommandStatusIndicator status={row.original.status} />,
      },
      {
        id: 'confirmedAt',
        accessorKey: 'confirmedAt',
        header: 'Thời gian xác nhận',
        cell: ({ row }) => (
          <span className="font-mono-tech text-xs">
            {row.original.confirmedAt ? formatDateTime(row.original.confirmedAt) : '—'}
          </span>
        ),
      },
      {
        id: 'errorMessage',
        accessorKey: 'errorMessage',
        header: 'Ghi chú / Lỗi',
        cell: ({ row }) => (
          <span className="text-text-secondary text-xs">{row.original.errorMessage || '—'}</span>
        ),
      },
    ],
    []
  );

  return (
    <DataTable
      columns={columns}
      data={commands}
      loading={loading}
      error={isError ? 'Không thể tải lịch sử lệnh điều khiển.' : null}
      onRetry={onRetry}
      searchPlaceholder="Tìm theo mã lệnh hoặc loại lệnh..."
      initialPageSize={10}
    />
  );
}
