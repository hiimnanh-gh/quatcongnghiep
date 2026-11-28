import { FlaskConical, Plus, RefreshCw, Warehouse } from 'lucide-react';
import { LastUpdated } from '@/components/common/LastUpdated';
import { PageHeader } from '@/components/common/PageHeader';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { envConfig } from '@/config/envConfig';

/**
 * Header for BarnsPage with simulation indicator, last valid update, refresh, and authorized create action.
 */
export function BarnsHeader({
  lastValidTimestamp,
  isRefreshing = false,
  canManageBarns = false,
  onRefresh,
  onCreateClick,
}) {
  const isMockMode = envConfig.VITE_USE_MOCK_DATA;

  return (
    <PageHeader
      icon={<Warehouse className="h-5 w-5" />}
      title="Quản lý chuồng nuôi"
      description="Theo dõi danh sách chuồng nuôi, trạng thái kết nối, vi khí hậu và thông tin vận hành từng khu vực."
      secondaryActions={
        <div className="flex flex-wrap items-center gap-2">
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
            leadingIcon={
              <RefreshCw className={isRefreshing ? 'h-4 w-4 animate-spin' : 'h-4 w-4'} />
            }
          >
            {isRefreshing ? 'Đang làm mới' : 'Làm mới'}
          </Button>
          {canManageBarns && (
            <Button
              type="button"
              size="sm"
              onClick={onCreateClick}
              leadingIcon={<Plus className="h-4 w-4" />}
            >
              Thêm chuồng nuôi
            </Button>
          )}
        </div>
      }
    />
  );
}
