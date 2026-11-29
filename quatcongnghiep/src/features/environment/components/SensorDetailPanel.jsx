import { ArrowRight, Thermometer, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ConnectionIndicator } from '@/components/common/ConnectionIndicator';
import { LastUpdated } from '@/components/common/LastUpdated';
import { StatusBadge } from '@/components/common/StatusBadge';
import { CardContainer } from '@/components/data-display/CardContainer';
import { DescriptionList } from '@/components/data-display/DescriptionList';
import { MetricValue } from '@/components/data-display/MetricValue';
import { EmptyState } from '@/components/feedback/EmptyState';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { IconButton } from '@/components/ui/icon-button';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { EnvironmentThresholdIndicator } from '@/features/environment/components/EnvironmentThresholdIndicator';
import { SensorHealthIndicator } from '@/features/environment/components/SensorHealthIndicator';
import { SensorHistoryChart } from '@/features/environment/components/SensorHistoryChart';
import { useSensorDetail } from '@/features/environment/hooks/useSensorDetail';
import {
  evaluateThresholdStatus,
  getCalibrationMeta,
} from '@/features/environment/utils/measurementQuality';
import {
  getSensorTypeLabel,
  getSensorTypeMeta,
} from '@/features/environment/utils/sensorFormatters';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { formatDateTime } from '@/utils/formatDateTime';
import { formatNumber } from '@/utils/formatNumber';

/**
 * Shared inner body for SensorDetailPanel, reused across EnvironmentPage and SCADA.
 */
function SensorDetailBody({ sensor, reading, barn, threshold, relatedAlerts = [], measurement }) {
  const meta = getSensorTypeMeta(sensor?.type);
  const calMeta = getCalibrationMeta(sensor?.calibrationStatus);
  const thresholdEval = evaluateThresholdStatus(
    measurement?.isCurrentValid ? measurement.currentValue : null,
    threshold
  );

  const items = [
    { label: 'Mã cảm biến', value: sensor.id, technical: true },
    { label: 'Loại cảm biến', value: getSensorTypeLabel(sensor.type) },
    {
      label: 'Chuồng nuôi',
      value: barn ? (
        <Link to={`/barns/${barn.id}`} className="text-brand-primary font-medium hover:underline">
          {barn.name} ({barn.code})
        </Link>
      ) : (
        sensor.barnId
      ),
    },
    { label: 'Vị trí lắp đặt', value: sensor.location || '—' },
    {
      label: 'Giá trị hiện tại',
      value: (
        <MetricValue
          value={measurement.isCurrentValid ? measurement.currentValue : null}
          unit={sensor.unit}
          precision={meta.precision}
          size="sm"
        />
      ),
    },
    ...(measurement.isStale && measurement.lastKnownValue !== null
      ? [
          {
            label: 'Giá trị cũ cuối',
            value: `${formatNumber(measurement.lastKnownValue, { precision: meta.precision })} ${sensor.unit} (${formatDateTime(measurement.lastKnownTimestamp)})`,
            technical: true,
          },
        ]
      : []),
    {
      label: 'Kết nối',
      value: <ConnectionIndicator status={sensor.connectionStatus} size="sm" />,
    },
    {
      label: 'Chất lượng & Hiệu chuẩn',
      value: (
        <SensorHealthIndicator
          measurement={measurement}
          calibrationStatus={sensor.calibrationStatus}
        />
      ),
    },
    {
      label: 'Trạng thái hiệu chuẩn',
      value: calMeta.label,
    },
    {
      label: 'Cập nhật cuối',
      value: <LastUpdated timestamp={reading?.timestamp} showLabel={false} />,
    },
  ];

  return (
    <div className="space-y-4">
      <DescriptionList items={items} />

      <div className="border-border-default bg-bg-muted/20 rounded-[var(--radius-md)] border p-3">
        <p className="text-text-secondary mb-1.5 text-xs font-medium">Cấu hình ngưỡng môi trường</p>
        <EnvironmentThresholdIndicator
          threshold={threshold}
          thresholdEval={thresholdEval}
          scopeStatus={threshold ? 'configured' : 'unconfigured'}
        />
      </div>

      <SensorHistoryChart sensor={sensor} threshold={threshold} height={210} />

      <div className="space-y-2">
        <p className="text-text-secondary text-xs font-medium">
          Cảnh báo liên quan ({relatedAlerts.length})
        </p>
        {relatedAlerts.length === 0 ? (
          <p className="text-text-muted text-xs">Không có cảnh báo liên quan đến cảm biến này.</p>
        ) : (
          <ul className="space-y-1.5">
            {relatedAlerts.slice(0, 3).map((alert) => (
              <li key={alert.id}>
                <Link
                  to={`/alerts/${alert.id}`}
                  className="border-border-default hover:bg-bg-muted/60 transition-interactive flex items-center justify-between gap-2 rounded-[var(--radius-md)] border px-3 py-2 text-xs"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <StatusBadge status={alert.severity} size="sm" />
                    <span className="truncate font-medium">{alert.title}</span>
                  </div>
                  <Badge variant="neutral" className="shrink-0 text-[10px]">
                    {alert.status}
                  </Badge>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>

      {barn && (
        <Button asChild variant="outline" size="sm" className="w-full">
          <Link
            to={`/barns/${barn.id}`}
            className="inline-flex items-center justify-center gap-1.5"
          >
            <span>Đi tới chi tiết {barn.name}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </Button>
      )}
    </div>
  );
}

/**
 * Reusable sensor detail panel (Sheet on mobile, CardContainer on desktop, or embedded inside SCADA).
 */
export function SensorDetailPanel({
  sensorId,
  onClose,
  variant = 'responsive',
}) {
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const detail = useSensorDetail(sensorId, { enabled: Boolean(sensorId) });

  const body = !sensorId ? (
    <EmptyState
      title="Chưa chọn cảm biến"
      description="Chọn một cảm biến từ danh sách hoặc bảng để xem chi tiết thông số và lịch sử."
    />
  ) : detail.isLoading || !detail.sensor ? (
    <EmptyState
      title="Đang tải thông tin cảm biến..."
      description="Vui lòng chờ trong giây lát."
    />
  ) : (
    <SensorDetailBody
      sensor={detail.sensor}
      reading={detail.reading}
      barn={detail.barn}
      threshold={detail.threshold}
      relatedAlerts={detail.relatedAlerts}
      measurement={detail.measurement}
    />
  );

  if (variant === 'embedded') {
    return body;
  }

  const title = detail.sensor?.name || sensorId || 'Chi tiết cảm biến';

  if (!isDesktop) {
    return (
      <Sheet
        open={Boolean(sensorId)}
        onOpenChange={(open) => {
          if (!open) onClose?.();
        }}
      >
        <SheetContent side="bottom" className="max-h-[85vh] overflow-y-auto">
          <SheetHeader>
            <SheetTitle>{title}</SheetTitle>
          </SheetHeader>
          <div className="mt-3">{body}</div>
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <CardContainer
      title={title}
      description="Thông tin chi tiết cảm biến và lịch sử đo (chỉ đọc)"
      icon={<Thermometer className="h-4 w-4" />}
      actions={
        sensorId ? (
          <IconButton
            ariaLabel="Đóng chi tiết cảm biến"
            onClick={onClose}
            className="h-7 w-7 min-h-0 min-w-0"
          >
            <X className="h-4 w-4" />
          </IconButton>
        ) : null
      }
    >
      {body}
    </CardContainer>
  );
}
