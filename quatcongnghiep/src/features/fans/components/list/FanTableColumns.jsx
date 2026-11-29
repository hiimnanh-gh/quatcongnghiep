import { Link } from 'react-router-dom';
import { ConnectionIndicator } from '@/components/common/ConnectionIndicator';
import { LastUpdated } from '@/components/common/LastUpdated';
import { ModeBadge } from '@/components/common/ModeBadge';
import { StatusBadge } from '@/components/common/StatusBadge';
import { DataTableColumnHeader } from '@/components/data-display/table/DataTableColumnHeader';
import { DataTableRowActions } from '@/components/data-display/table/DataTableRowActions';
import { Checkbox } from '@/components/ui/checkbox';
import { CONNECTION_STATUS } from '@/constants/connectionStatus';
import { evaluateFanControlEligibility } from '@/features/fans/utils/fanControlPolicy';
import { formatMeasurement } from '@/utils/formatMeasurement';

/**
 * Column definitions for FanTable reusing shared status and formatting components.
 */
export function createFanTableColumns({
  canControl = false,
  selectedFanIds = [],
  commands = [],
  permissions = [],
  barnRunningCountMap = new Map(),
  onToggleSelect,
  onViewDetails,
  onQuickStart,
  onQuickStop,
}) {
  const selectedSet = new Set(selectedFanIds);

  const columns = [
    ...(canControl
      ? [
          {
            id: 'select',
            header: '',
            enableHiding: false,
            cell: ({ row }) => (
              <Checkbox
                checked={selectedSet.has(row.original.fan.id)}
                onCheckedChange={() => onToggleSelect?.(row.original.fan.id)}
                aria-label={`Chọn quạt ${row.original.fan.name}`}
              />
            ),
          },
        ]
      : []),
    {
      id: 'code',
      accessorFn: (row) => row.fan.code,
      header: ({ column }) => <DataTableColumnHeader column={column} title="Mã thiết bị" />,
      cell: ({ row }) => (
        <Link
          to={`/fans/${row.original.fan.id}`}
          className="font-mono-tech text-brand-primary font-medium hover:underline"
        >
          {row.original.fan.code}
        </Link>
      ),
    },
    {
      id: 'name',
      accessorFn: (row) => row.fan.name,
      header: ({ column }) => <DataTableColumnHeader column={column} title="Tên thiết bị" />,
      cell: ({ row }) => <span className="font-medium">{row.original.fan.name}</span>,
    },
    {
      id: 'barn',
      accessorFn: (row) => row.barn?.name || row.fan.barnId,
      header: ({ column }) => <DataTableColumnHeader column={column} title="Chuồng nuôi" />,
    },
    {
      id: 'status',
      accessorFn: (row) => row.telemetry?.actualOperatingState || 'unknown',
      header: 'Trạng thái',
      cell: ({ row }) => (
        <StatusBadge status={row.original.telemetry?.actualOperatingState || 'unknown'} size="sm" />
      ),
    },
    {
      id: 'connection',
      accessorFn: (row) => row.telemetry?.connectionStatus || 'unknown',
      header: 'Kết nối',
      cell: ({ row }) => (
        <ConnectionIndicator
          status={row.original.telemetry?.connectionStatus || 'unknown'}
          size="sm"
        />
      ),
    },
    {
      id: 'mode',
      accessorFn: (row) => row.telemetry?.actualMode || 'UNKNOWN',
      header: 'Chế độ',
      cell: ({ row }) => (
        <ModeBadge mode={row.original.telemetry?.actualMode || 'UNKNOWN'} size="sm" />
      ),
    },
    {
      id: 'speed',
      accessorFn: (row) => row.telemetry?.actualSpeed ?? -1,
      header: ({ column }) => <DataTableColumnHeader column={column} title="Tốc độ" />,
      cell: ({ row }) => {
        const isOnline = row.original.telemetry?.connectionStatus === CONNECTION_STATUS.ONLINE;
        const { displayText } = formatMeasurement(
          isOnline ? row.original.telemetry?.actualSpeed : null,
          '%',
          { precision: 0 }
        );
        return <span className="font-mono-tech">{displayText}</span>;
      },
    },
    {
      id: 'power',
      accessorFn: (row) => row.telemetry?.power ?? -1,
      header: ({ column }) => <DataTableColumnHeader column={column} title="Công suất" />,
      cell: ({ row }) => {
        const isOnline = row.original.telemetry?.connectionStatus === CONNECTION_STATUS.ONLINE;
        const { displayText } = formatMeasurement(
          isOnline && row.original.fan.capabilities?.supportsPowerMeasurement
            ? row.original.telemetry?.power
            : null,
          'kW',
          { precision: 2 }
        );
        return <span className="font-mono-tech">{displayText}</span>;
      },
    },
    {
      id: 'timestamp',
      accessorFn: (row) => row.telemetry?.timestamp || '',
      header: ({ column }) => <DataTableColumnHeader column={column} title="Cập nhật lần cuối" />,
      cell: ({ row }) => (
        <LastUpdated timestamp={row.original.telemetry?.timestamp} showLabel={false} />
      ),
    },
    {
      id: 'actions',
      header: 'Thao tác',
      enableHiding: false,
      cell: ({ row }) => {
        const policy = evaluateFanControlEligibility({
          fan: row.original.fan,
          telemetry: row.original.telemetry,
          commands,
          permissions,
          barnRunningCount: barnRunningCountMap.get(row.original.fan.barnId) || 0,
        });

        const actions = [
          {
            label: 'Xem chi tiết',
            onClick: (original) => onViewDetails?.(original.fan),
          },
        ];

        if (policy.canStart) {
          actions.push({
            label: 'Khởi động nhanh',
            onClick: (original) => onQuickStart?.(original),
          });
        }
        if (policy.canStop) {
          actions.push({
            label: 'Dừng nhanh',
            onClick: (original) => onQuickStop?.(original),
          });
        }

        return <DataTableRowActions row={row} actions={actions} />;
      },
    },
  ];

  return columns;
}
