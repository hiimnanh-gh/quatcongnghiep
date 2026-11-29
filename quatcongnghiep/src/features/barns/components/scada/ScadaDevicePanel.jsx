import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Fan, Thermometer, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ConnectionIndicator } from '@/components/common/ConnectionIndicator';
import { LastUpdated } from '@/components/common/LastUpdated';
import { ModeBadge } from '@/components/common/ModeBadge';
import { StatusBadge } from '@/components/common/StatusBadge';
import { CardContainer } from '@/components/data-display/CardContainer';
import { DescriptionList } from '@/components/data-display/DescriptionList';
import { MetricValue } from '@/components/data-display/MetricValue';
import { EmptyState } from '@/components/feedback/EmptyState';
import { Button } from '@/components/ui/button';
import { IconButton } from '@/components/ui/icon-button';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { QUERY_STALE_TIMES } from '@/config/queryClient';
import { queryKeys } from '@/config/queryKeys';
import { CONNECTION_STATUS } from '@/constants/connectionStatus';
import { DEVICE_STATUS } from '@/constants/deviceStatus';
import { PERMISSIONS } from '@/constants/permissions';
import { SENSOR_QUALITY, SENSOR_TYPE } from '@/constants/sensorType';
import { usePermissions } from '@/features/auth/hooks/usePermissions';
import { FanControlPanel } from '@/features/fans/components/control/FanControlPanel';
import { fanService } from '@/features/fans/services/fanService';
import { useMediaQuery } from '@/hooks/useMediaQuery';

const SENSOR_TYPE_LABELS = Object.freeze({
  [SENSOR_TYPE.TEMPERATURE]: 'Nhiệt độ',
  [SENSOR_TYPE.HUMIDITY]: 'Độ ẩm',
  [SENSOR_TYPE.AMMONIA]: 'Khí NH₃',
  [SENSOR_TYPE.CO2]: 'Khí CO₂',
  [SENSOR_TYPE.DIFFERENTIAL_PRESSURE]: 'Chênh áp',
  [SENSOR_TYPE.AIR_VELOCITY]: 'Tốc độ gió',
});

const QUALITY_LABELS = Object.freeze({
  [SENSOR_QUALITY.VALID]: 'Hợp lệ',
  [SENSOR_QUALITY.STALE]: 'Dữ liệu cũ',
  [SENSOR_QUALITY.INVALID]: 'Không hợp lệ',
  [SENSOR_QUALITY.MISSING]: 'Thiếu dữ liệu',
});

function FanPanelBody({ node, barnRunningCount = 0 }) {
  const { deviceId, fan, telemetry } = node;
  const { can } = usePermissions();
  const canControl = can(PERMISSIONS.CONTROL_FANS);
  const commandsQuery = useQuery({
    queryKey: queryKeys.fans.commands(deviceId),
    queryFn: ({ signal }) => fanService.getFanCommands(deviceId, { signal }),
    enabled: Boolean(deviceId) && canControl,
    staleTime: QUERY_STALE_TIMES.LIVE_TELEMETRY,
  });

  const capabilities = fan?.capabilities || {};
  const isOnline = telemetry?.connectionStatus === CONNECTION_STATUS.ONLINE;

  const items = [
    { label: 'Mã thiết bị', value: fan?.code || deviceId, technical: true },
    {
      label: 'Trạng thái vận hành',
      value: <StatusBadge status={telemetry?.actualOperatingState || 'unknown'} size="sm" />,
    },
    {
      label: 'Kết nối',
      value: <ConnectionIndicator status={telemetry?.connectionStatus || 'unknown'} size="sm" />,
    },
    {
      label: 'Chế độ thực tế',
      value: <ModeBadge mode={telemetry?.actualMode || 'UNKNOWN'} size="sm" />,
    },
    {
      label: 'Tốc độ xác nhận',
      value:
        isOnline && typeof telemetry?.actualSpeed === 'number' ? (
          <MetricValue value={telemetry.actualSpeed} unit="%" precision={0} size="sm" />
        ) : (
          '—'
        ),
    },
    ...(capabilities.supportsRpmMeasurement
      ? [
          {
            label: 'Tốc độ quay (RPM)',
            value: isOnline && typeof telemetry?.rpm === 'number' ? telemetry.rpm : null,
            unit: 'vòng/phút',
            technical: true,
          },
        ]
      : []),
    ...(capabilities.supportsPowerMeasurement
      ? [
          {
            label: 'Công suất hiện tại',
            value: isOnline && typeof telemetry?.power === 'number' ? telemetry.power : null,
            unit: 'kW',
            technical: true,
          },
        ]
      : []),
    ...(capabilities.supportsMotorTemperature
      ? [
          {
            label: 'Nhiệt độ động cơ',
            value:
              isOnline && typeof telemetry?.motorTemperature === 'number'
                ? telemetry.motorTemperature
                : null,
            unit: '°C',
            technical: true,
          },
        ]
      : []),
    ...(telemetry?.faultCode
      ? [{ label: 'Mã lỗi', value: telemetry.faultCode, technical: true }]
      : []),
    {
      label: 'Telemetry hợp lệ cuối',
      value: <LastUpdated timestamp={telemetry?.timestamp} showLabel={false} />,
    },
  ];

  return (
    <div className="space-y-4">
      <DescriptionList items={items} />
      {canControl && fan && (
        <FanControlPanel
          fan={fan}
          telemetry={telemetry}
          commands={commandsQuery.data || []}
          barnRunningCount={barnRunningCount}
          compact
        />
      )}
      <Button asChild variant="outline" size="sm" className="w-full">
        <Link to={`/fans/${deviceId}`} className="inline-flex items-center justify-center gap-1.5">
          <span>Xem chi tiết quạt</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </Button>
    </div>
  );
}

function SensorPanelBody({ node }) {
  const { deviceId, sensor, reading } = node;
  const isAvailable =
    sensor?.connectionStatus === CONNECTION_STATUS.ONLINE &&
    reading?.quality === SENSOR_QUALITY.VALID;

  const items = [
    { label: 'Mã cảm biến', value: deviceId, technical: true },
    { label: 'Loại cảm biến', value: SENSOR_TYPE_LABELS[sensor?.type] || sensor?.type || '—' },
    { label: 'Vị trí', value: sensor?.location || '—' },
    {
      label: 'Giá trị hiện tại',
      value: (
        <MetricValue
          value={isAvailable ? reading.value : null}
          unit={sensor?.unit || reading?.unit || ''}
          precision={1}
          size="sm"
        />
      ),
    },
    {
      label: 'Chất lượng đo',
      value: QUALITY_LABELS[reading?.quality] || 'Chưa xác định',
    },
    {
      label: 'Kết nối',
      value: <ConnectionIndicator status={sensor?.connectionStatus || 'unknown'} size="sm" />,
    },
    {
      label: 'Cập nhật cuối',
      value: <LastUpdated timestamp={reading?.timestamp} showLabel={false} />,
    },
  ];

  return <DescriptionList items={items} />;
}

/**
 * Read-only SCADA device inspection panel (side panel on desktop, Sheet drawer on mobile).
 */
export function ScadaDevicePanel({ selectedDevice, scada, onClose }) {
  const isDesktop = useMediaQuery('(min-width: 1024px)');

  const selectedFan =
    selectedDevice?.type === 'fan'
      ? scada.scadaFans.find((item) => item.deviceId === selectedDevice.id) || null
      : null;

  const selectedSensor =
    selectedDevice?.type === 'sensor'
      ? scada.scadaSensors.find((item) => item.deviceId === selectedDevice.id) || null
      : null;

  const title = selectedFan
    ? selectedFan.fan?.name || selectedFan.deviceId
    : selectedSensor
      ? selectedSensor.sensor?.name || selectedSensor.deviceId
      : 'Thông tin thiết bị';

  const icon = selectedFan ? (
    <Fan className="h-4 w-4" />
  ) : selectedSensor ? (
    <Thermometer className="h-4 w-4" />
  ) : null;

  const barnRunningCount = (scada.scadaFans || []).filter(
    (item) =>
      item.telemetry?.connectionStatus === CONNECTION_STATUS.ONLINE &&
      item.telemetry?.actualOperatingState === DEVICE_STATUS.RUNNING
  ).length;

  const content = selectedFan ? (
    <FanPanelBody node={selectedFan} barnRunningCount={barnRunningCount} />
  ) : selectedSensor ? (
    <SensorPanelBody node={selectedSensor} />
  ) : (
    <EmptyState
      title="Chưa chọn thiết bị"
      description="Nhấn vào một quạt hoặc cảm biến trên sơ đồ SCADA để xem chi tiết thông số."
    />
  );

  if (!isDesktop) {
    return (
      <Sheet
        open={Boolean(selectedFan || selectedSensor)}
        onOpenChange={(open) => {
          if (!open) onClose?.();
        }}
      >
        <SheetContent side="bottom" className="max-h-[80vh]">
          <SheetHeader>
            <SheetTitle>{title}</SheetTitle>
          </SheetHeader>
          <div className="mt-2">{content}</div>
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <CardContainer
      title={title}
      description="Thông số vận hành chỉ đọc (chế độ giám sát)"
      icon={icon}
      actions={
        selectedDevice ? (
          <IconButton
            ariaLabel="Đóng bảng thông tin"
            onClick={onClose}
            className="h-7 w-7 min-h-0 min-w-0"
          >
            <X className="h-4 w-4" />
          </IconButton>
        ) : null
      }
    >
      {content}
    </CardContainer>
  );
}
