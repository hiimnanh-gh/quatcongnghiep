import { RefreshCw } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { CardContainer } from '@/components/data-display/CardContainer';
import { ErrorState } from '@/components/feedback/ErrorState';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useAlerts } from '@/features/alerts/hooks/useAlerts';
import { useBarns } from '@/features/barns/hooks/useBarns';
import { useFarms } from '@/features/barns/hooks/useFarms';
import { useSensorReadings } from '@/features/environment/hooks/useSensorReadings';
import { useFans } from '@/features/fans/hooks/useFans';
import { useFarmStore } from '@/stores/farmStore';

/**
 * Development-only preview verifying service layer + TanStack Query + Zustand + Zod integration.
 */
export function DataIntegrationPreview() {
  const selectedFarmId = useFarmStore((state) => state.selectedFarmId);
  const setSelectedFarmId = useFarmStore((state) => state.setSelectedFarmId);

  const farmsQuery = useFarms();
  const barnsQuery = useBarns({ farmId: selectedFarmId || undefined });
  const fansQuery = useFans();
  const readingsQuery = useSensorReadings();
  const alertsQuery = useAlerts();

  const hasError =
    farmsQuery.error ||
    barnsQuery.error ||
    fansQuery.error ||
    readingsQuery.error ||
    alertsQuery.error;

  const refetchAll = () => {
    farmsQuery.refetch();
    barnsQuery.refetch();
    fansQuery.refetch();
    readingsQuery.refetch();
    alertsQuery.refetch();
  };

  return (
    <main className="mx-auto max-w-5xl space-y-6 p-4 md:p-6">
      <PageHeader
        title="Kiểm tra tích hợp dữ liệu (Dev)"
        description="Xác minh Service Layer, TanStack Query, Zustand và Zod schema validation."
        actions={
          <Button
            variant="outline"
            onClick={refetchAll}
            leadingIcon={<RefreshCw className="h-4 w-4" />}
          >
            Tải lại tất cả
          </Button>
        }
      />

      {hasError && <ErrorState message={hasError.message} onRetry={refetchAll} />}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <CardContainer title="Trang trại" loading={farmsQuery.isLoading}>
          <p className="font-technical text-lg font-bold">{farmsQuery.data?.length ?? 0}</p>
          {farmsQuery.data?.[0] && (
            <button
              type="button"
              onClick={() => setSelectedFarmId(farmsQuery.data[0].id)}
              className="text-brand-primary mt-1 text-xs hover:underline"
            >
              Đang chọn: {selectedFarmId || 'Chưa chọn'}
            </button>
          )}
        </CardContainer>

        <CardContainer title="Chuồng nuôi" loading={barnsQuery.isLoading}>
          <p className="font-technical text-lg font-bold">{barnsQuery.data?.length ?? 0}</p>
        </CardContainer>

        <CardContainer title="Quạt thông gió" loading={fansQuery.isLoading}>
          <p className="font-technical text-lg font-bold">{fansQuery.data?.length ?? 0}</p>
        </CardContainer>

        <CardContainer title="Số đo cảm biến" loading={readingsQuery.isLoading}>
          <p className="font-technical text-lg font-bold">{readingsQuery.data?.length ?? 0}</p>
        </CardContainer>

        <CardContainer
          title="Cảnh báo"
          loading={alertsQuery.isLoading}
          actions={<Badge variant="warning">Dữ liệu mô phỏng</Badge>}
        >
          <p className="font-technical text-lg font-bold">{alertsQuery.data?.length ?? 0}</p>
        </CardContainer>
      </div>
    </main>
  );
}
