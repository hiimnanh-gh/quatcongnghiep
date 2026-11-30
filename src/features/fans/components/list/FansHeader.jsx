import { Fan, FlaskConical, RefreshCw } from 'lucide-react';
import { LastUpdated } from '@/components/common/LastUpdated';
import { PageHeader } from '@/components/common/PageHeader';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { envConfig } from '@/config/envConfig';

/**
 * Header for FansPage with simulation indicator, last valid update, and manual refresh.
 */
export function FansHeader({ lastValidTimestamp, isRefreshing = false, onRefresh }) {
  const isMockMode = envConfig.VITE_USE_MOCK_DATA;

  return (
    <PageHeader
      icon={<Fan className="h-5 w-5" />}
      title="Quản lý quạt thông gió"
      description="Giám sát trạng thái xác nhận, thông số vận hành và điều khiển mô phỏng an toàn cho từng quạt."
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
