import { FlaskConical, Plus, RefreshCw, Sliders } from 'lucide-react';
import { LastUpdated } from '@/components/common/LastUpdated';
import { PageHeader } from '@/components/common/PageHeader';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { envConfig } from '@/config/envConfig';

/**
 * Header for AutomationPage with simulation mode notice, last execution time, and Create Rule button.
 */
export function AutomationHeader({
  lastExecutionAt,
  isRefreshing = false,
  onRefresh,
  canManage = false,
  onCreateRule,
}) {
  const isMockMode = envConfig.VITE_USE_MOCK_DATA;

  return (
    <PageHeader
      icon={<Sliders className="h-5 w-5" />}
      title="Tự động hóa thông gió"
      description="Thiết lập quy tắc IF–THEN, cấp độ thông gió, lịch vận hành và kiểm thử mô phỏng an toàn."
      secondaryActions={
        <div className="flex flex-wrap items-center gap-2">
          {isMockMode && (
            <Badge variant="info" className="gap-1.5 px-2.5 py-1 text-xs">
              <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Chế độ mô phỏng (không điều khiển PLC thật)</span>
            </Badge>
          )}
          <LastUpdated timestamp={lastExecutionAt} label="Thực thi mô phỏng cuối" />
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
          {canManage && (
            <Button
              type="button"
              size="sm"
              onClick={onCreateRule}
              leadingIcon={<Plus className="h-4 w-4" />}
            >
              Tạo quy tắc
            </Button>
          )}
        </div>
      }
    />
  );
}
