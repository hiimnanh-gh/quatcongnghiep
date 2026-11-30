import { AlertTriangle, Download, FlaskConical, RefreshCw } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { envConfig } from '@/config/envConfig';

/**
 * Header for AlertsPage with simulation badge, refresh action, and CSV export.
 */
export function AlertsHeader({
  isRefreshing = false,
  onRefresh,
  canExport = false,
  onExportCsv,
}) {
  const isMockMode = envConfig.VITE_USE_MOCK_DATA;

  return (
    <PageHeader
      icon={<AlertTriangle className="h-5 w-5" />}
      title="Cảnh báo và sự cố"
      description="Theo dõi cảnh báo ngưỡng môi trường, sự cố thiết bị, mất kết nối và quy trình xác nhận."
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
              onClick={onExportCsv}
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

