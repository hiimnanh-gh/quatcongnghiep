import { FlaskConical, RefreshCw, Thermometer } from 'lucide-react';
import { LastUpdated } from '@/components/common/LastUpdated';
import { PageHeader } from '@/components/common/PageHeader';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { envConfig } from '@/config/envConfig';

/**
 * Header for EnvironmentPage with selected farm context, simulation indicator,
 * last valid data update, and manual refresh.
 */
export function EnvironmentHeader({
  farm,
  lastValidTimestamp,
  isRefreshing = false,
  onRefresh,
}) {
  const isMockMode = envConfig.VITE_USE_MOCK_DATA;

  return (
    <PageHeader
      icon={<Thermometer className="h-5 w-5" />}
      title="Giám sát môi trường"
      description={
        farm
          ? `Theo dõi thông số vi khí hậu và chất lượng cảm biến tại ${farm.name}.`
          : 'Theo dõi nhiệt độ, độ ẩm, khí độc và tình trạng cảm biến môi trường.'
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
