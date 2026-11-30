import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { CardContainer } from '@/components/data-display/CardContainer';
import { Badge } from '@/components/ui/badge';

/**
 * Transparent measurement coverage banner indicating unsupported/offline devices.
 */
export function EnergyDataAvailability({ kpis }) {
  const unsupportedCount = (kpis?.totalDeviceCount ?? 0) - (kpis?.supportedDeviceCount ?? 0);
  const unavailableSupported = (kpis?.supportedDeviceCount ?? 0) - (kpis?.validDeviceCount ?? 0);

  return (
    <CardContainer
      title="Độ phủ dữ liệu đo điện năng"
      description="Không tính thiết bị chưa hỗ trợ đo hoặc ngoại tuyến là tiêu thụ 0 kW"
      icon={
        kpis?.incompleteCoverage ? (
          <AlertTriangle className="text-[var(--status-warning-fg)] h-4 w-4" />
        ) : (
          <CheckCircle2 className="text-[var(--status-running-fg)] h-4 w-4" />
        )
      }
    >
      <div className="flex flex-wrap items-center gap-3 text-xs">
        <Badge variant="success">Đo hợp lệ: {kpis?.validDeviceCount ?? 0} thiết bị</Badge>
        <Badge variant="neutral">Không hỗ trợ đo công suất: {unsupportedCount} thiết bị</Badge>
        {unavailableSupported > 0 && (
          <Badge variant="warning">
            Có cảm biến nhưng mất/cũ dữ liệu: {unavailableSupported} thiết bị
          </Badge>
        )}
      </div>
    </CardContainer>
  );
}
