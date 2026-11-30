import { Download, FlaskConical, RefreshCw, Zap } from 'lucide-react';
import { LastUpdated } from '@/components/common/LastUpdated';
import { PageHeader } from '@/components/common/PageHeader';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { envConfig } from '@/config/envConfig';

/**
 * Header for EnergyPage with farm badge, simulation indicator, last update, refresh, and CSV export.
 */
export function EnergyHeader({
  farm,
  lastValidTimestamp,
  isRefreshing = false,
  onRefresh,
  canExport = false,
  onExportClick,
}) {
  const isMockMode = envConfig.VITE_USE_MOCK_DATA;

  return (
    <PageHeader
      icon={<Zap className="h-5 w-5" />}
      title="Giám sát điện năng"
      description={
        farm
          ? `Phân tích công suất tức thời (kW), điện năng tiêu thụ (kWh) và chi phí ước tính tại ${farm.name}.`
          : 'Phân tích công suất tiêu thụ và chi phí điện năng hệ thống quạt thông gió.'
      }
      secondaryActions={
        <div className="flex flex-wrap items-center gap-2">
          {farm && (
            <Badge variant="neutral" className="px-2.5 py-1 text-xs">
              Trang trại: {farm.name}
            </Badge>
          )}
          {isMockMode && (
            <Badge variant="info" className="gap-1.5 px-2.5 py-1 text-xs">
              <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Chế độ mô phỏng</span>
            </Badge>
          )}
          <LastUpdated timestamp={lastValidTimestamp} label="Cập nhật hợp lệ cuối" />
        </div>
      }
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onRefresh}
            disabled={isRefreshing}
            leadingIcon={<RefreshCw className={isRefreshing ? 'h-4 w-4 animate-spin' : 'h-4 w-4'} />}
          >
            {isRefreshing ? 'Đang làm mới' : 'Làm mới'}
          </Button>
          {canExport && (
            <Button
              type="button"
              size="sm"
              onClick={onExportClick}
              leadingIcon={<Download className="h-4 w-4" />}
            >
              Xuất báo cáo CSV
            </Button>
          )}
        </div>
      }
    />
  );
}
