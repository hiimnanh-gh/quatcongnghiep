import { Link } from 'react-router-dom';
import { LastUpdated } from '@/components/common/LastUpdated';
import { DataTableColumnHeader } from '@/components/data-display/table/DataTableColumnHeader';
import { Badge } from '@/components/ui/badge';
import {
  formatEnergyKwh,
  formatOperatingHours,
  formatPowerKw,
  formatVnd,
  getEnergyQualityMeta,
} from '@/features/energy/utils/energyFormatters';

/**
 * 10 required Vietnamese DataTable columns for EnergyDeviceTable.
 */
export function createEnergyTableColumns() {
  return [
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
      cell: ({ row }) => (
        <Link to={`/fans/${row.original.fan.id}`} className="font-medium hover:underline">
          {row.original.fan.name}
        </Link>
      ),
    },
    {
      id: 'barn',
      accessorFn: (row) => row.barn?.name || row.fan.barnId,
      header: ({ column }) => <DataTableColumnHeader column={column} title="Chuồng nuôi" />,
    },
    {
      id: 'ratedPower',
      accessorFn: (row) => row.ratedPowerKw ?? -Infinity,
      header: ({ column }) => <DataTableColumnHeader column={column} title="Công suất định mức" />,
      cell: ({ row }) => (
        <span className="font-mono-tech text-xs">{formatPowerKw(row.original.ratedPowerKw)}</span>
      ),
    },
    {
      id: 'currentPower',
      accessorFn: (row) => row.currentPowerKw ?? -Infinity,
      header: ({ column }) => <DataTableColumnHeader column={column} title="Công suất hiện tại" />,
      cell: ({ row }) => (
        <span className="font-mono-tech font-semibold">
          {formatPowerKw(row.original.currentPowerKw)}
        </span>
      ),
    },
    {
      id: 'energyKwh',
      accessorFn: (row) => row.energyKwh ?? -Infinity,
      header: ({ column }) => <DataTableColumnHeader column={column} title="Điện năng tiêu thụ" />,
      cell: ({ row }) => (
        <div className="flex items-center gap-1.5">
          <span className="font-mono-tech font-semibold">
            {formatEnergyKwh(row.original.energyKwh)}
          </span>
          {row.original.classification === 'measured' && (
            <Badge variant="info" className="px-1.5 py-0 text-[10px]">
              Đo
            </Badge>
          )}
        </div>
      ),
    },
    {
      id: 'operatingHours',
      accessorFn: (row) => row.operatingHours ?? -Infinity,
      header: ({ column }) => <DataTableColumnHeader column={column} title="Thời gian vận hành" />,
      cell: ({ row }) => (
        <span className="font-mono-tech text-xs">
          {formatOperatingHours(row.original.operatingHours)}
        </span>
      ),
    },
    {
      id: 'estimatedCost',
      accessorFn: (row) => row.estimatedCostVnd ?? -Infinity,
      header: ({ column }) => <DataTableColumnHeader column={column} title="Chi phí ước tính" />,
      cell: ({ row }) => (
        <span className="font-mono-tech text-xs">{formatVnd(row.original.estimatedCostVnd)}</span>
      ),
    },
    {
      id: 'quality',
      accessorFn: (row) => row.quality,
      header: 'Chất lượng dữ liệu',
      cell: ({ row }) => {
        const meta = getEnergyQualityMeta(row.original.quality);
        return (
          <Badge variant={meta.variant} className="px-2 py-0.5 text-[11px]">
            {meta.label}
          </Badge>
        );
      },
    },
    {
      id: 'timestamp',
      accessorFn: (row) => row.timestamp || '',
      header: 'Cập nhật lần cuối',
      cell: ({ row }) => <LastUpdated timestamp={row.original.timestamp} showLabel={false} />,
    },
  ];
}
