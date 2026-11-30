import { FlaskConical, LayoutDashboard, MapPin, RefreshCw } from 'lucide-react';
import { LastUpdated } from '@/components/common/LastUpdated';
import { PageHeader } from '@/components/common/PageHeader';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { envConfig } from '@/config/envConfig';

/**
 * Dashboard header displaying title, selected farm, last valid update, simulation indicator, and refresh action.
 */
export function DashboardHeader({
  selectedFarm,
  lastValidTimestamp,
  isRefreshing = false,
  onRefresh,
}) {
  const isMockMode = envConfig.VITE_USE_MOCK_DATA;

  return (
    <PageHeader
      icon={<LayoutDashboard className="h-5 w-5" />}
      title="Tổng quan trang trại"
      description="Giám sát hệ thống thông gió và môi trường chăn nuôi"
      secondaryActions={
        <div className="flex flex-wrap items-center gap-2">
          {selectedFarm && (
            <Badge variant="outline" className="gap-1.5 px-2.5 py-1 text-xs">
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{selectedFarm.name}</span>
            </Badge>
          )}
          {isMockMode && (
            <Badge variant="info" className="gap-1.5 px-2.5 py-1 text-xs">
              <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Chế độ mô phỏng</span>
            </Badge>
          )}
          <LastUpdated timestamp={lastValidTimestamp} label="Dữ liệu hợp lệ cuối" />
        </div>
      }
      actions={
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
      }
    />
  );
}
