import { LayoutDashboard, RefreshCw } from 'lucide-react';
import { LastUpdated } from '@/components/common/LastUpdated';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/ui/button';

/**
 * Compact Dashboard header displaying title, latest measurement timestamp, and refresh action.
 * Farm selector and simulation mode badge live in the global Header/Sidebar to avoid duplication.
 */
export function DashboardHeader({
  lastValidTimestamp,
  isRefreshing = false,
  onRefresh,
}) {
  return (
    <PageHeader
      icon={<LayoutDashboard className="h-5 w-5" />}
      title="Tổng quan trang trại"
      description="Giám sát thông gió và môi trường chăn nuôi"
      secondaryActions={
        <LastUpdated timestamp={lastValidTimestamp} label="Đo lường mới nhất" />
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
