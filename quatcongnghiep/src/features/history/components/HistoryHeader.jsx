import { Download, FlaskConical, History, RefreshCw } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { envConfig } from '@/config/envConfig';

/**
 * Header for HistoryPage with simulation badge, refresh, and authorized CSV export.
 */
export function HistoryHeader({
  isRefreshing = false,
  onRefresh,
  canExport = false,
  onExportClick,
}) {
  const isMockMode = envConfig.VITE_USE_MOCK_DATA;

  return (
    <PageHeader
      icon={<History className="h-5 w-5" />}
      title="Lịch sử vận hành"
      description="Theo dõi vòng đời lệnh điều khiển, lịch sử tự động hóa mô phỏng và nhật ký kiểm toán hệ thống (chỉ đọc)."
      secondaryActions={
        isMockMode ? (
          <Badge variant="info" className="gap-1.5 px-2.5 py-1 text-xs">
            <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Chế độ mô phỏng</span>
          </Badge>
        ) : null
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
              Xuất CSV
            </Button>
          )}
        </div>
      }
    />
  );
}

