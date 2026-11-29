import { Eye } from 'lucide-react';
import { ConnectionIndicator } from '@/components/common/ConnectionIndicator';
import { LastUpdated } from '@/components/common/LastUpdated';
import { DataTableColumnHeader } from '@/components/data-display/table/DataTableColumnHeader';
import { Button } from '@/components/ui/button';
import { SensorHealthIndicator } from '@/features/environment/components/SensorHealthIndicator';
import {
  formatSensorReadingValue,
  getSensorTypeLabel,
} from '@/features/environment/utils/sensorFormatters';

/**
 * Build DataTable column definitions for environmental sensors.
 */
export function createSensorTableColumns({ onSelectSensor }) {
  return [
    {
      id: 'id',
      accessorFn: (row) => row.sensor.id,
      header: ({ column }) => <DataTableColumnHeader column={column} title="Mã cảm biến" />,
      cell: ({ row }) => (
        <span className="font-mono-tech font-medium">{row.original.sensor.id}</span>
      ),
    },
    {
      id: 'name',
      accessorFn: (row) => row.sensor.name,
      header: ({ column }) => <DataTableColumnHeader column={column} title="Tên cảm biến" />,
      cell: ({ row }) => (
        <div>
          <p className="font-medium">{row.original.sensor.name}</p>
          <p className="text-text-muted text-xs">{row.original.sensor.location}</p>
        </div>
      ),
    },
    {
      id: 'type',
      accessorFn: (row) => getSensorTypeLabel(row.sensor.type),
      header: ({ column }) => <DataTableColumnHeader column={column} title="Loại cảm biến" />,
    },
    {
      id: 'barn',
      accessorFn: (row) => row.barn?.name || row.sensor.barnId,
      header: ({ column }) => <DataTableColumnHeader column={column} title="Chuồng nuôi" />,
    },
    {
      id: 'value',
      accessorFn: (row) => row.measurement.currentValue ?? -Infinity,
      header: ({ column }) => <DataTableColumnHeader column={column} title="Giá trị hiện tại" />,
      cell: ({ row }) => {
        const { sensor, measurement } = row.original;
        const { formattedValue } = formatSensorReadingValue(
          measurement.isCurrentValid ? measurement.currentValue : null,
          sensor.type,
          sensor.unit
        );
        return <span className="font-mono-tech font-semibold">{formattedValue}</span>;
      },
    },
    {
      id: 'unit',
      accessorFn: (row) => row.sensor.unit,
      header: 'Đơn vị',
      cell: ({ row }) => <span className="font-mono-tech text-xs">{row.original.sensor.unit}</span>,
    },
    {
      id: 'connection',
      accessorFn: (row) => row.sensor.connectionStatus,
      header: 'Kết nối',
      cell: ({ row }) => (
        <ConnectionIndicator status={row.original.sensor.connectionStatus} size="sm" />
      ),
    },
    {
      id: 'quality',
      accessorFn: (row) => row.measurement.effectiveQuality,
      header: 'Chất lượng dữ liệu',
      cell: ({ row }) => (
        <SensorHealthIndicator
          measurement={row.original.measurement}
          calibrationStatus={row.original.sensor.calibrationStatus}
        />
      ),
    },
    {
      id: 'timestamp',
      accessorFn: (row) => row.reading?.timestamp || '',
      header: 'Cập nhật lần cuối',
      cell: ({ row }) => (
        <LastUpdated timestamp={row.original.reading?.timestamp} showLabel={false} />
      ),
    },
    {
      id: 'actions',
      header: 'Thao tác',
      enableSorting: false,
      cell: ({ row }) => (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => onSelectSensor?.(row.original.sensor.id)}
          leadingIcon={<Eye className="h-3.5 w-3.5" />}
        >
          Chi tiết
        </Button>
      ),
    },
  ];
}
