import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ROUTE_PATHS } from '@/app/router/routeConfig';
import { ErrorState } from '@/components/feedback/ErrorState';
import { StaleDataBanner } from '@/components/feedback/StaleDataBanner';
import { Button } from '@/components/ui/button';
import { PERMISSIONS } from '@/constants/permissions';
import { usePermissions } from '@/features/auth/hooks/usePermissions';
import { BarnSkeleton } from '@/features/barns/components/BarnSkeleton';
import { EditBarnDialog } from '@/features/barns/components/EditBarnDialog';
import { BarnDetailHeader } from '@/features/barns/components/detail/BarnDetailHeader';
import { BarnDetailMetrics } from '@/features/barns/components/detail/BarnDetailMetrics';
import { BarnDetailTabs } from '@/features/barns/components/detail/BarnDetailTabs';
import { BARN_DETAIL_TABS } from '@/features/barns/constants/barnDetailTabs';
import { useBarnDetailData } from '@/features/barns/hooks/useBarnDetail';
import { useBarns } from '@/features/barns/hooks/useBarns';
import { useGateways } from '@/hooks/useGateways';

const VALID_TAB_VALUES = new Set(BARN_DETAIL_TABS.map((t) => t.value));

/**
 * Barn Detail page with KPIs, interactive 2D SCADA schematic, and URL-synced tabs.
 */
export function BarnDetailPage() {
  const { barnId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const rawTab = searchParams.get('tab') || 'overview';
  const activeTab = VALID_TAB_VALUES.has(rawTab) ? rawTab : 'overview';

  const { can } = usePermissions();
  const canManageBarns = can(PERMISSIONS.MANAGE_DEVICES);

  const detail = useBarnDetailData(barnId, activeTab);
  const allBarnsQuery = useBarns({}, { enabled: canManageBarns });
  const allGatewaysQuery = useGateways({ enabled: canManageBarns });
  const [editOpen, setEditOpen] = useState(false);

  const handleTabChange = (nextTab) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (nextTab === 'overview') {
          next.delete('tab');
        } else {
          next.set('tab', nextTab);
        }
        return next;
      },
      { replace: true }
    );
  };

  if (detail.isInitialLoading) {
    return <BarnSkeleton />;
  }

  if (detail.barnQuery.isError || !detail.barn) {
    return (
      <div className="space-y-4">
        <Button asChild variant="ghost" size="sm" className="-ml-2">
          <Link to={ROUTE_PATHS.BARNS} className="inline-flex items-center gap-1.5">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Quay lại danh sách chuồng</span>
          </Link>
        </Button>

        <ErrorState
          title="Không tìm thấy thông tin chuồng nuôi"
          description={
            detail.barnQuery.error?.message ||
            `Không tìm thấy chuồng nuôi với mã "${barnId || ''}".`
          }
          onRetry={detail.barnQuery.refetch}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <BarnDetailHeader
        barn={detail.barn}
        gateway={detail.gateway}
        lastValidTimestamp={detail.lastValidTimestamp}
        isRefreshing={detail.isRefreshing}
        canManageBarns={canManageBarns}
        onRefresh={detail.refetchAll}
        onEditClick={() => setEditOpen(true)}
      />

      {detail.hasStaleData && (
        <StaleDataBanner
          lastValidAt={detail.lastValidTimestamp}
          message="Một số thiết bị hoặc cảm biến trong chuồng đang ngoại tuyến hoặc dữ liệu đã cũ."
          onRefresh={detail.refetchAll}
        />
      )}

      <BarnDetailMetrics
        kpis={detail.kpis}
        loading={detail.isInitialLoading}
        energyError={detail.energyQuery.isError}
      />

      <BarnDetailTabs activeTab={activeTab} onTabChange={handleTabChange} detail={detail} />

      {canManageBarns && (
        <EditBarnDialog
          barn={detail.barn}
          open={editOpen}
          onOpenChange={setEditOpen}
          existingBarns={allBarnsQuery.data || []}
          gateways={allGatewaysQuery.data || []}
        />
      )}
    </div>
  );
}

export default BarnDetailPage;
