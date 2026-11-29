import { useMemo } from 'react';
import { Copy, Edit, Trash2 } from 'lucide-react';
import { DataTable } from '@/components/data-display/table/DataTable';
import { DataTableColumnHeader } from '@/components/data-display/table/DataTableColumnHeader';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import {
  formatRuleActionSummary,
  formatRuleConditionSummary,
} from '@/features/automation/utils/ruleValidator';

/**
 * Paginated, sortable table of automation rules.
 */
export function RuleTable({
  rules = [],
  barns = [],
  stages = [],
  conflictReport,
  canManage = false,
  isMutating = false,
  onToggle,
  onEdit,
  onDuplicate,
  onDelete,
}) {
  const barnMap = useMemo(() => new Map(barns.map((b) => [b.id, b.name])), [barns]);

  const columns = useMemo(
    () => [
      {
        id: 'id',
        accessorFn: (row) => row.id,
        header: ({ column }) => <DataTableColumnHeader column={column} title="Mã" />,
        cell: ({ row }) => <span className="font-mono-tech font-medium">{row.original.id}</span>,
      },
      {
        id: 'name',
        accessorFn: (row) => row.name,
        header: ({ column }) => <DataTableColumnHeader column={column} title="Tên quy tắc" />,
        cell: ({ row }) => (
          <div>
            <p className="font-medium">{row.original.name}</p>
            <p className="text-text-muted text-xs">{formatRuleConditionSummary(row.original)}</p>
          </div>
        ),
      },
      {
        id: 'barn',
        accessorFn: (row) => barnMap.get(row.barnId) || row.barnId,
        header: 'Chuồng',
      },
      {
        id: 'action',
        accessorFn: (row) => formatRuleActionSummary(row, stages),
        header: 'Hành động đề xuất',
      },
      {
        id: 'priority',
        accessorFn: (row) => row.priority ?? 50,
        header: ({ column }) => <DataTableColumnHeader column={column} title="Ưu tiên" />,
        cell: ({ row }) => (
          <span className="font-mono-tech">{row.original.priority ?? 50}</span>
        ),
      },
      {
        id: 'enabled',
        accessorFn: (row) => (row.enabled ? 1 : 0),
        header: 'Trạng thái',
        cell: ({ row }) => {
          const rule = row.original;
          const hasBlocking = conflictReport?.hasBlockingConflictsFor(rule.id);
          return (
            <div className="flex items-center gap-2">
              <Switch
                checked={Boolean(rule.enabled)}
                disabled={!canManage || isMutating || (!rule.enabled && hasBlocking)}
                onCheckedChange={(checked) => onToggle?.(rule, checked)}
                aria-label={`Bật/tắt ${rule.name}`}
              />
              <Badge variant={hasBlocking ? 'destructive' : rule.enabled ? 'success' : 'neutral'}>
                {hasBlocking ? 'Xung đột' : rule.enabled ? 'Đang bật' : 'Đang tắt'}
              </Badge>
            </div>
          );
        },
      },
      ...(canManage
        ? [
            {
              id: 'actions',
              header: 'Thao tác',
              enableSorting: false,
              cell: ({ row }) => (
                <div className="flex items-center gap-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => onEdit?.(row.original)}
                    aria-label={`Sửa ${row.original.name}`}
                  >
                    <Edit className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => onDuplicate?.(row.original)}
                    aria-label={`Nhân bản ${row.original.name}`}
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => onDelete?.(row.original)}
                    aria-label={`Xóa ${row.original.name}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              ),
            },
          ]
        : []),
    ],
    [barnMap, stages, conflictReport, canManage, isMutating, onToggle, onEdit, onDuplicate, onDelete]
  );

  return (
    <DataTable
      columns={columns}
      data={rules}
      pageSize={8}
      emptyTitle="Chưa có quy tắc phù hợp"
      emptyDescription="Thử thay đổi bộ lọc hoặc tạo quy tắc tự động mới."
    />
  );
}
