import { useMemo } from 'react';
import { Eye } from 'lucide-react';
import { DataTable } from '@/components/data-display/table/DataTable';
import { DataTableColumnHeader } from '@/components/data-display/table/DataTableColumnHeader';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { getAuditActionLabel } from '@/features/history/utils/historyFormatters';
import { formatDateTime } from '@/utils/formatDateTime';

/**
 * Read-only system audit log table excluding passwords, tokens, and sensitive credentials.
 */
export function AuditLogTable({
  auditLogs = [],
  loading = false,
  isError = false,
  onRetry,
  onSelectLog,
}) {
  const columns = useMemo(
    () => [
      {
        id: 'id',
        accessorFn: (row) => row.id,
        header: ({ column }) => <DataTableColumnHeader column={column} title="Mã nhật ký" />,
        cell: ({ row }) => <span className="font-mono-tech font-medium">{row.original.id}</span>,
      },
      {
        id: 'actorName',
        accessorFn: (row) => row.actorName,
        header: 'Người thực hiện',
      },
      {
        id: 'action',
        accessorFn: (row) => getAuditActionLabel(row.action),
        header: 'Hành động',
      },
      {
        id: 'targetId',
        accessorFn: (row) => row.targetId,
        header: 'Đối tượng',
        cell: ({ row }) => (
          <span className="font-mono-tech text-xs">{row.original.targetId}</span>
        ),
      },
      {
        id: 'summary',
        accessorFn: (row) => row.summary,
        header: 'Nội dung',
        cell: ({ row }) => (
          <div className="space-y-0.5 text-xs">
            <p>{row.original.summary}</p>
            {(row.original.beforeValue || row.original.afterValue) && (
              <p className="font-mono-tech text-text-muted">
                {row.original.beforeValue || '—'} → {row.original.afterValue || '—'}
              </p>
            )}
          </div>
        ),
      },
      {
        id: 'result',
        accessorFn: (row) => row.result || 'success',
        header: 'Kết quả',
        cell: ({ row }) => (
          <Badge
            variant={row.original.result === 'failed' ? 'destructive' : 'success'}
            className="text-[11px]"
          >
            {row.original.result === 'failed' ? 'Thất bại' : 'Thành công'}
          </Badge>
        ),
      },
      {
        id: 'timestamp',
        accessorFn: (row) => row.timestamp,
        header: ({ column }) => <DataTableColumnHeader column={column} title="Thời gian" />,
        cell: ({ row }) => (
          <span className="font-mono-tech text-xs">{formatDateTime(row.original.timestamp)}</span>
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
            onClick={() => onSelectLog?.(row.original)}
            leadingIcon={<Eye className="h-3.5 w-3.5" />}
          >
            Xem
          </Button>
        ),
      },
    ],
    [onSelectLog]
  );

  return (
    <DataTable
      columns={columns}
      data={auditLogs}
      loading={loading}
      error={isError ? 'Không thể tải nhật ký hệ thống.' : null}
      onRetry={onRetry}
      pageSize={8}
      emptyTitle="Chưa có nhật ký phù hợp"
      emptyDescription="Nhật ký kiểm toán chỉ đọc và chỉ hiển thị các sự kiện đã ghi nhận."
    />
  );
}

