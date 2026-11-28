import { FlaskConical, Router } from 'lucide-react';
import { LastUpdated } from '@/components/common/LastUpdated';
import { StatusBadge } from '@/components/common/StatusBadge';
import { CardContainer } from '@/components/data-display/CardContainer';
import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { Badge } from '@/components/ui/badge';
import { envConfig } from '@/config/envConfig';

/**
 * Gateway connection status overview sourced strictly from gatewayService.
 * Explicitly labels simulated gateways when VITE_USE_MOCK_DATA is enabled.
 */
export function GatewayOverview({ gatewayItems = [], loading = false, isError = false, onRetry }) {
  const isMockMode = envConfig.VITE_USE_MOCK_DATA;

  if (isError) {
    return (
      <ErrorState
        title="Không thể tải trạng thái gateway"
        description="Thông tin kết nối bộ điều khiển trung tâm tạm thời gián đoạn."
        onRetry={onRetry}
      />
    );
  }

  return (
    <CardContainer
      title="Bộ điều khiển trung tâm (Gateway)"
      description="Trạng thái kết nối theo nhịp tim dịch vụ"
      icon={<Router className="h-4 w-4" />}
      loading={loading}
      actions={
        isMockMode ? (
          <Badge variant="info" className="gap-1 px-2 py-0.5 text-[11px]">
            <FlaskConical className="h-3 w-3" aria-hidden="true" />
            <span>Dữ liệu mô phỏng</span>
          </Badge>
        ) : null
      }
    >
      {gatewayItems.length === 0 ? (
        <EmptyState
          title="Chưa có gateway trong phạm vi"
          description="Không tìm thấy bộ điều khiển trung tâm cho chuồng nuôi đang chọn."
        />
      ) : (
        <ul className="space-y-3">
          {gatewayItems.map(
            ({ gateway, barns, connectedFansCount, connectedSensorsCount, totalDevicesCount }) => (
              <li
                key={gateway.id}
                className="border-border-default bg-bg-muted/30 space-y-2 rounded-[var(--radius-md)] border p-3.5"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-text-primary text-sm font-semibold">
                        {gateway.name}
                      </span>
                      <span className="font-mono-tech text-text-muted text-xs">{gateway.id}</span>
                    </div>
                    <p className="text-text-secondary mt-0.5 text-xs">
                      Chuồng liên kết:{' '}
                      {barns.length > 0 ? barns.map((b) => b.name).join(', ') : 'Chưa gán'}
                    </p>
                  </div>

                  <StatusBadge status={gateway.connectionStatus} size="sm" />
                </div>

                <div className="text-text-muted flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span>
                    Thiết bị kết nối:{' '}
                    <span className="font-mono-tech text-text-primary font-medium">
                      {totalDevicesCount}
                    </span>{' '}
                    ({connectedFansCount} quạt, {connectedSensorsCount} cảm biến)
                  </span>
                  <LastUpdated timestamp={gateway.lastHeartbeat} label="Nhịp tim cuối" />
                </div>
              </li>
            )
          )}
        </ul>
      )}
    </CardContainer>
  );
}
