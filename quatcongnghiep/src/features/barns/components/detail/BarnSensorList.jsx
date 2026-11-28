import { useMemo } from 'react';
import { ConnectionIndicator } from '@/components/common/ConnectionIndicator';
import { LastUpdated } from '@/components/common/LastUpdated';
import { DataTable } from '@/components/data-display/table/DataTable';
import { DataTableColumnHeader } from '@/components/data-display/table/DataTableColumnHeader';
import { Badge } from '@/components/ui/badge';
import { CONNECTION_STATUS } from '@/constants/connectionStatus';
import { SENSOR_QUALITY, SENSOR_TYPE } from '@/constants/sensorType';
import { formatMeasurement } from '@/utils/formatMeasurement';

const SENSOR_TYPE_LABELS = Object.freeze({
  [SENSOR_TYPE.TEMPERATURE]: 'Nhiệt độ',
  [SENSOR_TYPE.HUMIDITY]: 'Độ ẩm',
  [SENSOR_TYPE.AMMONIA]: 'Khí NH₃',
  [SENSOR_TYPE.CO2]: 'Khí CO₂',
  [SENSOR_TYPE.DIFFERENTIAL_PRESSURE]: 'Chênh áp',
  [SENSOR_TYPE.AIR_VELOCITY]: 'Tốc độ gió',
});

const QUALITY_BADGE = Object.freeze({
  [SENSOR_QUALITY.VALID]: { label: 'Hợp lệ', variant: 'success' },
  [SENSOR_QUALITY.STALE]: { label: 'Dữ liệu cũ', variant: 'warning' },
  [SENSOR_QUALITY.INVALID]: { label: 'Không hợp lệ', variant: 'destructive' },
  [SENSOR_QUALITY.MISSING]: { label: 'Thiếu dữ liệu', variant: 'neutral' },
});

/**
 * List of environmental sensors belonging to the current barn.
 */
export function BarnSensorList({
  sensors = [],
  readingMap,
  loading = false,
  isError = false,
  onRetry,
}) {
  const rows = useMemo(
    () =>
      sensors.map((sensor) => ({
        sensor,
        reading: readingMap?.get(sensor.id) || null,
      })),
    [sensors, readingMap]
  );

  const columns = useMemo(
    () => [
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
      },
      {
        id: 'type',
        accessorFn: (row) =>
          SENSOR_TYPE_LABELS[row.original.sensor.type] || row.original.sensor.type,
        header: 'Thông số',
      },
      {
        id: 'value',
        accessorFn: (row) => row.reading?.value ?? -Infinity,
        header: 'Giá trị hiện tại',
        cell: ({ row }) => {
          const { sensor, reading } = row.original;
          const isValid =
            sensor.connectionStatus === CONNECTION_STATUS.ONLINE &&
            reading?.quality === SENSOR_QUALITY.VALID;
          const { displayText } = formatMeasurement(isValid ? reading.value : null, sensor.unit, {
            precision: 1,
          });
          return <span className="font-mono-tech font-semibold">{displayText}</span>;
        },
      },
      {
        id: 'quality',
        accessorFn: (row) => row.reading?.quality || 'missing',
        header: 'Chất lượng đo',
        cell: ({ row }) => {
          const q = QUALITY_BADGE[row.original.reading?.quality] || QUALITY_BADGE.missing;
          return (
            <Badge variant={q.variant} className="px-2 py-0.5 text-[11px]">
              {q.label}
            </Badge>
          );
        },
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
        id: 'timestamp',
        accessorFn: (row) => row.reading?.timestamp || '',
        header: 'Cập nhật cuối',
        cell: ({ row }) => (
          <LastUpdated timestamp={row.original.reading?.timestamp} showLabel={false} />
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
      error={isError ? 'Không thể tải danh sách cảm biến của chuồng này.' : null}
      onRetry={onRetry}
      searchPlaceholder="Tìm cảm biến..."
      initialPageSize={10}
    />
  );
}
