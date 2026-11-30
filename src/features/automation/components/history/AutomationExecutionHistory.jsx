import { useMemo, useState } from 'react';
import { Eye } from 'lucide-react';
import { DataTable } from '@/components/data-display/table/DataTable';
import { DataTableColumnHeader } from '@/components/data-display/table/DataTableColumnHeader';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { AutomationExecutionDetail } from '@/features/automation/components/history/AutomationExecutionDetail';
import { formatDateTime } from '@/utils/formatDateTime';

const EXECUTION_STATUS_BADGE = Object.freeze({
  simulated_executed: { label: 'Thực thi (Mô phỏng)', variant: 'success' },
  blocked: { label: 'Bị chặn', variant: 'destructive' },
  failed: { label: 'Thất bại', variant: 'destructive' },
  skipped: { label: 'Bỏ qua', variant: 'neutral' },
});

/**
 * Simulated automation execution history DataTable.
 */
export function AutomationExecutionHistory({
  executions = [],
  barns = [],
  loading = false,
  isError = false,
  onRetry,
}) {
  const [selected, setSelected] = useState(null);
  const barnMap = useMemo(() => new Map(barns.map((b) => [b.id, b.name])), [barns]);

  const columns = useMemo(
    () => [
      {
        id: 'id',
        accessorFn: (row) => row.id,
        header: ({ column }) => <DataTableColumnHeader column={column} title="Mã thực thi" />,
        cell: ({ row }) => <span className="font-mono-tech font-medium">{row.original.id}</span>,
      },
      {
        id: 'ruleId',
        accessorFn: (row) => row.ruleId,
        header: 'Quy tắc',
        cell: ({ row }) => (
          <div>
            <p className="font-mono-tech text-xs font-medium">{row.original.ruleId}</p>
            <p className="text-text-muted text-xs">{row.original.ruleName}</p>
          </div>
        ),
      },
      {
        id: 'barn',
        accessorFn: (row) => barnMap.get(row.barnId) || row.barnId,
        header: 'Chuồng',
      },
      {
        id: 'trigger',
        accessorFn: (row) => row.triggerSummary,
        header: 'Điều kiện & Hành động',
        cell: ({ row }) => (
          <div className="text-xs">
            <p>{row.original.triggerSummary}</p>
            <p className="text-text-muted">{row.original.proposedAction}</p>
          </div>
        ),
      },
      {
        id: 'status',
        accessorFn: (row) => row.status,
        header: 'Trạng thái',
        cell: ({ row }) => {
          const meta = EXECUTION_STATUS_BADGE[row.original.status] || {
            label: row.original.status,
            variant: 'neutral',
          };
          return (
            <div className="space-y-0.5">
              <Badge variant={meta.variant} className="text-[11px]">
                {meta.label}
              </Badge>
              {row.original.blockReason && (
                <p className="text-text-muted max-w-xs truncate text-[11px]">
                  {row.original.blockReason}
                </p>
              )}
            </div>
          );
        },
      },
      {
        id: 'commandId',
        accessorFn: (row) => row.commandId || '',
        header: 'Mã lệnh',
        cell: ({ row }) => (
          <span className="font-mono-tech text-xs">{row.original.commandId || '—'}</span>
        ),
      },
      {
        id: 'executedAt',
        accessorFn: (row) => row.executedAt,
        header: ({ column }) => <DataTableColumnHeader column={column} title="Thời gian" />,
        cell: ({ row }) => (
          <span className="font-mono-tech text-xs">{formatDateTime(row.original.executedAt)}</span>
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
            onClick={() => setSelected(row.original)}
            leadingIcon={<Eye className="h-3.5 w-3.5" />}
          >
            Xem
          </Button>
        ),
      },
    ],
    [barnMap]
  );

  return (
    <>
      <DataTable
        columns={columns}
        data={executions}
        loading={loading}
        error={isError ? 'Không thể tải lịch sử thực thi tự động hóa.' : null}
        onRetry={onRetry}
        pageSize={8}
        emptyTitle="Chưa có lịch sử thực thi"
        emptyDescription="Các bản ghi mô phỏng chỉ xuất hiện từ quy trình thực thi, không tạo giả từ kiểm thử UI."
      />
      <AutomationExecutionDetail
        execution={selected}
        open={Boolean(selected)}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
      />
    </>
  );
}
