import { useMemo } from 'react';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ConnectionIndicator } from '@/components/common/ConnectionIndicator';
import { LastUpdated } from '@/components/common/LastUpdated';
import { ModeBadge } from '@/components/common/ModeBadge';
import { StatusBadge } from '@/components/common/StatusBadge';
import { DataTable } from '@/components/data-display/table/DataTable';
import { DataTableColumnHeader } from '@/components/data-display/table/DataTableColumnHeader';
import { Button } from '@/components/ui/button';
import { CONNECTION_STATUS } from '@/constants/connectionStatus';
import { formatMeasurement } from '@/utils/formatMeasurement';

/**
 * Read-only list of fans belonging to the current barn, linking to /fans/:fanId.
 */
export function BarnDeviceList({
  fans = [],
  telemetryMap,
  loading = false,
  isError = false,
  onRetry,
}) {
  const rows = useMemo(
    () =>
      fans.map((fan) => ({
        fan,
        telemetry: telemetryMap?.get(fan.id) || null,
      })),
    [fans, telemetryMap]
  );

  const columns = useMemo(
    () => [
      {
        id: 'code',
        accessorFn: (row) => row.fan.code,
        header: ({ column }) => <DataTableColumnHeader column={column} title="Mã quạt" />,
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
        id: 'status',
        accessorFn: (row) => row.telemetry?.actualOperatingState || 'unknown',
        header: 'Trạng thái',
        cell: ({ row }) => (
          <StatusBadge
            status={row.original.telemetry?.actualOperatingState || 'unknown'}
            size="sm"
          />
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
        id: 'speed',
        accessorFn: (row) => row.telemetry?.actualSpeed ?? -1,
        header: 'Tốc độ',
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
        id: 'mode',
        accessorFn: (row) => row.telemetry?.actualMode || 'UNKNOWN',
        header: 'Chế độ',
        cell: ({ row }) => (
          <ModeBadge mode={row.original.telemetry?.actualMode || 'UNKNOWN'} size="sm" />
        ),
      },
      {
        id: 'timestamp',
        accessorFn: (row) => row.telemetry?.timestamp || '',
        header: 'Cập nhật cuối',
        cell: ({ row }) => (
          <LastUpdated timestamp={row.original.telemetry?.timestamp} showLabel={false} />
        ),
      },
      {
        id: 'actions',
        header: 'Chi tiết',
        cell: ({ row }) => (
          <Button asChild variant="ghost" size="sm">
            <Link to={`/fans/${row.original.fan.id}`} className="inline-flex items-center gap-1">
              <span>Xem quạt</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </Button>
        ),
      },
    ],
    []
  );

  return (
    <DataTable
      columns={columns}
      data={rows}
      loading={loading}
      error={isError ? 'Không thể tải danh sách quạt của chuồng này.' : null}
      onRetry={onRetry}
      searchPlaceholder="Tìm quạt theo mã hoặc tên..."
      initialPageSize={10}
    />
  );
}
