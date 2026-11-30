import { Link } from 'react-router-dom';
import { ConnectionIndicator } from '@/components/common/ConnectionIndicator';
import { LastUpdated } from '@/components/common/LastUpdated';
import { ModeBadge } from '@/components/common/ModeBadge';
import { DataTableColumnHeader } from '@/components/data-display/table/DataTableColumnHeader';
import { DataTableRowActions } from '@/components/data-display/table/DataTableRowActions';
import { Badge } from '@/components/ui/badge';
import { formatFanRatio, getLivestockLabel } from '@/features/dashboard/utils/dashboardFormatters';
import { formatMeasurement } from '@/utils/formatMeasurement';
import { formatNumber } from '@/utils/formatNumber';

/**
 * Build TanStack Table column definitions for BarnTable.
 */
export function createBarnTableColumns({ canManageBarns = false, onViewDetails, onEdit }) {
  return [
    {
      id: 'code',
      accessorFn: (row) => row.barn.code,
      header: ({ column }) => <DataTableColumnHeader column={column} title="Mã chuồng" />,
      cell: ({ row }) => (
        <span className="font-mono-tech text-text-primary font-medium">
          {row.original.barn.code}
        </span>
      ),
    },
    {
      id: 'name',
      accessorFn: (row) => row.barn.name,
      header: ({ column }) => <DataTableColumnHeader column={column} title="Tên chuồng" />,
      cell: ({ row }) => (
        <Link
          to={`/barns/${row.original.barn.id}`}
          className="text-brand-primary font-medium hover:underline"
        >
          {row.original.barn.name}
        </Link>
      ),
    },
    {
      id: 'livestockType',
      accessorFn: (row) => getLivestockLabel(row.barn.livestockType),
      header: ({ column }) => <DataTableColumnHeader column={column} title="Loại vật nuôi" />,
      cell: ({ row }) => <span>{getLivestockLabel(row.original.barn.livestockType)}</span>,
    },
    {
      id: 'animalCount',
      accessorFn: (row) => row.barn.animalCount,
      header: ({ column }) => <DataTableColumnHeader column={column} title="Số lượng vật nuôi" />,
      cell: ({ row }) => (
        <span className="font-mono-tech">
          {formatNumber(row.original.barn.animalCount, { precision: 0 })} con
        </span>
      ),
    },
    {
      id: 'temperature',
      accessorFn: (row) => row.currentTemperature ?? -Infinity,
      header: ({ column }) => <DataTableColumnHeader column={column} title="Nhiệt độ" />,
      cell: ({ row }) => {
        const { displayText } = formatMeasurement(row.original.currentTemperature, '°C', {
          precision: 1,
        });
        return (
          <div className="flex items-center gap-1.5">
            <span className="font-mono-tech">{displayText}</span>
            {row.original.isTempStale && (
              <Badge variant="warning" className="px-1.5 py-0 text-[10px]">
                Cũ
              </Badge>
            )}
          </div>
        );
      },
    },
    {
      id: 'humidity',
      accessorFn: (row) => row.currentHumidity ?? -Infinity,
      header: ({ column }) => <DataTableColumnHeader column={column} title="Độ ẩm" />,
      cell: ({ row }) => {
        const { displayText } = formatMeasurement(row.original.currentHumidity, '%', {
          precision: 1,
        });
        return (
          <div className="flex items-center gap-1.5">
            <span className="font-mono-tech">{displayText}</span>
            {row.original.isHumStale && (
              <Badge variant="warning" className="px-1.5 py-0 text-[10px]">
                Cũ
              </Badge>
            )}
          </div>
        );
      },
    },
    {
      id: 'fans',
      accessorFn: (row) => row.runningFanCount,
      header: ({ column }) => <DataTableColumnHeader column={column} title="Quạt hoạt động" />,
      cell: ({ row }) => (
        <span className="font-mono-tech">
          {formatFanRatio(row.original.runningFanCount, row.original.totalFanCount)}
        </span>
      ),
    },
    {
      id: 'operationMode',
      accessorFn: (row) => row.barn.operationMode,
      header: 'Chế độ vận hành',
      cell: ({ row }) => <ModeBadge mode={row.original.barn.operationMode} size="sm" />,
    },
    {
      id: 'connectionStatus',
      accessorFn: (row) => row.connectionStatus,
      header: 'Kết nối',
      cell: ({ row }) => <ConnectionIndicator status={row.original.connectionStatus} size="sm" />,
    },
    {
      id: 'alerts',
      accessorFn: (row) => row.unresolvedAlertCount,
      header: ({ column }) => <DataTableColumnHeader column={column} title="Cảnh báo" />,
      cell: ({ row }) => {
        const count = row.original.unresolvedAlertCount;
        return count > 0 ? (
          <Badge variant="warning" className="px-2 py-0.5 text-[11px]">
            {count} cảnh báo
          </Badge>
        ) : (
          <span className="text-text-muted text-xs">Không có</span>
        );
      },
    },
    {
      id: 'lastUpdatedAt',
      accessorFn: (row) => row.lastUpdatedAt || '',
      header: ({ column }) => <DataTableColumnHeader column={column} title="Cập nhật lần cuối" />,
      cell: ({ row }) => <LastUpdated timestamp={row.original.lastUpdatedAt} showLabel={false} />,
    },
    {
      id: 'actions',
      header: 'Thao tác',
      enableHiding: false,
      cell: ({ row }) => {
        const actions = [
          {
            label: 'Xem chi tiết',
            onClick: (original) => onViewDetails?.(original.barn),
          },
        ];
        if (canManageBarns) {
          actions.push({
            label: 'Chỉnh sửa thông tin',
            onClick: (original) => onEdit?.(original.barn),
          });
        }
        return <DataTableRowActions row={row} actions={actions} />;
      },
    },
  ];
}
