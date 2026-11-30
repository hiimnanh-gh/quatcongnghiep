import { CheckCircle2, Eye } from 'lucide-react';
import { Link } from 'react-router-dom';
import { DataTableColumnHeader } from '@/components/data-display/table/DataTableColumnHeader';
import { Button } from '@/components/ui/button';
import { ALERT_STATUS } from '@/constants/alertStatus';
import { AlertSeverityBadge } from '@/features/alerts/components/AlertSeverityBadge';
import { AlertStatusBadge } from '@/features/alerts/components/AlertStatusBadge';
import { getAlertCategoryLabel } from '@/features/alerts/utils/alertFormatters';
import { formatDateTime } from '@/utils/formatDateTime';

/**
 * Column definitions for AlertTable.
 */
export function createAlertTableColumns({ barns = [], canAcknowledge = false, onAcknowledge }) {
  const barnMap = new Map(barns.map((b) => [b.id, b.name]));

  return [
    {
      id: 'id',
      accessorFn: (row) => row.id,
      header: ({ column }) => <DataTableColumnHeader column={column} title="Mã" />,
      cell: ({ row }) => (
        <Link
          to={`/alerts/${row.original.id}`}
          className="font-mono-tech text-brand-primary font-medium hover:underline"
        >
          {row.original.id}
        </Link>
      ),
    },
    {
      id: 'severity',
      accessorFn: (row) => row.severity,
      header: 'Mức độ',
      cell: ({ row }) => <AlertSeverityBadge severity={row.original.severity} />,
    },
    {
      id: 'title',
      accessorFn: (row) => row.title,
      header: ({ column }) => <DataTableColumnHeader column={column} title="Nội dung cảnh báo" />,
      cell: ({ row }) => (
        <div>
          <Link to={`/alerts/${row.original.id}`} className="font-medium hover:underline">
            {row.original.title}
          </Link>
          <p className="text-text-muted text-xs">{getAlertCategoryLabel(row.original.category)}</p>
        </div>
      ),
    },
    {
      id: 'barn',
      accessorFn: (row) => barnMap.get(row.barnId) || row.barnId,
      header: 'Chuồng',
    },
    {
      id: 'device',
      accessorFn: (row) => row.deviceId || '',
      header: 'Thiết bị',
      cell: ({ row }) => (
        <span className="font-mono-tech text-xs">{row.original.deviceId || '—'}</span>
      ),
    },
    {
      id: 'status',
      accessorFn: (row) => row.status,
      header: 'Trạng thái',
      cell: ({ row }) => <AlertStatusBadge status={row.original.status} />,
    },
    {
      id: 'occurredAt',
      accessorFn: (row) => row.occurredAt,
      header: ({ column }) => <DataTableColumnHeader column={column} title="Thời gian" />,
      cell: ({ row }) => (
        <span className="font-mono-tech text-xs">{formatDateTime(row.original.occurredAt)}</span>
      ),
    },
    {
      id: 'actions',
      header: 'Thao tác',
      enableSorting: false,
      cell: ({ row }) => {
        const isActive = row.original.status === ALERT_STATUS.ACTIVE;
        return (
          <div className="flex items-center gap-1">
            <Button asChild variant="ghost" size="sm">
              <Link to={`/alerts/${row.original.id}`} aria-label={`Chi tiết ${row.original.id}`}>
                <Eye className="h-3.5 w-3.5" />
              </Link>
            </Button>
            {canAcknowledge && isActive && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => onAcknowledge?.(row.original)}
                aria-label={`Xác nhận ${row.original.id}`}
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
              </Button>
            )}
          </div>
        );
      },
    },
  ];
}

