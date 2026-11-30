import { useMemo } from 'react';
import { Eye } from 'lucide-react';
import { Link } from 'react-router-dom';
import { DataTable } from '@/components/data-display/table/DataTable';
import { DataTableColumnHeader } from '@/components/data-display/table/DataTableColumnHeader';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  getCommandStatusMeta,
  getCommandTypeLabel,
} from '@/features/history/utils/historyFormatters';
import { formatDateTime } from '@/utils/formatDateTime';

/**
 * Command lifecycle table (Submitted -> Pending -> Accepted -> Confirmed / Rejected / Timeout / Failed).
 * Does NOT provide automatic retry or replay for physical commands.
 */
export function CommandHistoryTable({
  commands = [],
  userMap,
  loading = false,
  isError = false,
  onRetry,
  onSelectCommand,
}) {
  const columns = useMemo(
    () => [
      {
        id: 'id',
        accessorFn: (row) => row.id,
        header: ({ column }) => <DataTableColumnHeader column={column} title="Mã lệnh" />,
        cell: ({ row }) => <span className="font-mono-tech font-medium">{row.original.id}</span>,
      },
      {
        id: 'deviceId',
        accessorFn: (row) => row.deviceId,
        header: 'Thiết bị',
        cell: ({ row }) => (
          <Link
            to={`/fans/${row.original.deviceId}`}
            className="font-mono-tech text-brand-primary font-medium hover:underline"
          >
            {row.original.deviceId}
          </Link>
        ),
      },
      {
        id: 'commandType',
        accessorFn: (row) => getCommandTypeLabel(row.commandType),
        header: 'Loại lệnh',
      },
      {
        id: 'requestedValue',
        accessorFn: (row) => String(row.requestedValue ?? ''),
        header: 'Giá trị yêu cầu',
        cell: ({ row }) => (
          <span className="font-mono-tech text-xs">
            {row.original.requestedValue !== null && row.original.requestedValue !== undefined
              ? String(row.original.requestedValue)
              : '—'}
          </span>
        ),
      },
      {
        id: 'requestedBy',
        accessorFn: (row) => userMap?.get(row.requestedBy) || row.requestedBy,
        header: 'Người yêu cầu',
      },
      {
        id: 'status',
        accessorFn: (row) => row.status,
        header: 'Trạng thái lệnh',
        cell: ({ row }) => {
          const meta = getCommandStatusMeta(row.original.status);
          return (
            <div className="space-y-0.5">
              <Badge variant={meta.variant} className="text-[11px]">
                {meta.label}
              </Badge>
              {row.original.errorMessage && (
                <p className="text-[var(--status-fault-fg)] max-w-xs text-[11px]">
                  {row.original.errorMessage}
                </p>
              )}
            </div>
          );
        },
      },
      {
        id: 'requestedAt',
        accessorFn: (row) => row.requestedAt,
        header: ({ column }) => <DataTableColumnHeader column={column} title="Gửi lúc" />,
        cell: ({ row }) => (
          <span className="font-mono-tech text-xs">{formatDateTime(row.original.requestedAt)}</span>
        ),
      },
      {
        id: 'confirmedAt',
        accessorFn: (row) => row.confirmedAt || '',
        header: 'Xác nhận cuối',
        cell: ({ row }) => (
          <span className="font-mono-tech text-xs">
            {row.original.confirmedAt
              ? formatDateTime(row.original.confirmedAt)
              : row.original.acknowledgedAt
                ? `Tiếp nhận: ${formatDateTime(row.original.acknowledgedAt)}`
                : '—'}
          </span>
        ),
      },
      {
        id: 'actions',
        header: 'Chi tiết',
        enableSorting: false,
        cell: ({ row }) => (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => onSelectCommand?.(row.original)}
            leadingIcon={<Eye className="h-3.5 w-3.5" />}
          >
            Xem
          </Button>
        ),
      },
    ],
    [userMap, onSelectCommand]
  );

  return (
    <DataTable
      columns={columns}
      data={commands}
      loading={loading}
      error={isError ? 'Không thể tải lịch sử lệnh điều khiển.' : null}
      onRetry={onRetry}
      pageSize={8}
      emptyTitle="Không có lệnh điều khiển nào"
      emptyDescription="Thử thay đổi bộ lọc thiết bị hoặc trạng thái lệnh."
    />
  );
}

