import { useState } from 'react';
import { ArrowLeft, CheckCircle2, History } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { ROUTE_PATHS } from '@/app/router/routeConfig';
import { PageHeader } from '@/components/common/PageHeader';
import { CardSkeleton } from '@/components/feedback/CardSkeleton';
import { ErrorState } from '@/components/feedback/ErrorState';
import { Button } from '@/components/ui/button';
import { ALERT_STATUS } from '@/constants/alertStatus';
import { PERMISSIONS } from '@/constants/permissions';
import { AcknowledgeAlertDialog } from '@/features/alerts/components/AcknowledgeAlertDialog';
import { AlertDetailPanel } from '@/features/alerts/components/AlertDetailPanel';
import { AlertSeverityBadge } from '@/features/alerts/components/AlertSeverityBadge';
import { AlertStatusBadge } from '@/features/alerts/components/AlertStatusBadge';
import { AlertTimeline } from '@/features/alerts/components/AlertTimeline';
import { useAcknowledgeAlert } from '@/features/alerts/hooks/useAcknowledgeAlert';
import { useAlertDetail } from '@/features/alerts/hooks/useAlertDetail';
import { usePermissions } from '@/features/auth/hooks/usePermissions';
import { useBarnDetail } from '@/features/barns/hooks/useBarnDetail';
import { useAuthStore } from '@/stores/authStore';

/**
 * Alert Detail page (/alerts/:alertId).
 */
export function AlertDetailPage() {
  const { alertId } = useParams();
  const currentUser = useAuthStore((s) => s.user);
  const { can } = usePermissions();
  const canAcknowledge = can(PERMISSIONS.ACKNOWLEDGE_ALERTS);
  const [ackOpen, setAckOpen] = useState(false);

  const alertQuery = useAlertDetail(alertId);
  const alert = alertQuery.data || null;
  const barnQuery = useBarnDetail(alert?.barnId, { enabled: Boolean(alert?.barnId) });
  const { acknowledgeAlert, isPending } = useAcknowledgeAlert();

  if (alertQuery.isLoading && !alert) {
    return <CardSkeleton lines={5} />;
  }

  if (alertQuery.isError || !alert) {
    return (
      <div className="space-y-4">
        <Button asChild variant="ghost" size="sm" className="-ml-2">
          <Link to={ROUTE_PATHS.ALERTS} className="inline-flex items-center gap-1.5">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Quay lại danh sách cảnh báo</span>
          </Link>
        </Button>
        <ErrorState
          title="Không tìm thấy thông tin cảnh báo"
          description={alertQuery.error?.message || `Không tìm thấy cảnh báo "${alertId || ''}".`}
          onRetry={alertQuery.refetch}
        />
      </div>
    );
  }

  const isUnacknowledged = alert.status === ALERT_STATUS.ACTIVE;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button asChild variant="ghost" size="sm" className="-ml-2">
          <Link to={ROUTE_PATHS.ALERTS} className="inline-flex items-center gap-1.5">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Quay lại danh sách cảnh báo</span>
          </Link>
        </Button>

        <Button asChild variant="outline" size="sm">
          <Link
            to={`${ROUTE_PATHS.HISTORY}?q=${encodeURIComponent(alert.deviceId || alert.id)}`}
            className="inline-flex items-center gap-1.5"
          >
            <History className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Xem lịch sử liên quan</span>
          </Link>
        </Button>
      </div>

      <PageHeader
        title={alert.title}
        description={`Mã cảnh báo: ${alert.id}`}
        secondaryActions={
          <div className="flex flex-wrap items-center gap-2">
            <AlertSeverityBadge severity={alert.severity} />
            <AlertStatusBadge status={alert.status} />
          </div>
        }
        actions={
          canAcknowledge && isUnacknowledged ? (
            <Button
              type="button"
              size="sm"
              onClick={() => setAckOpen(true)}
              leadingIcon={<CheckCircle2 className="h-4 w-4" />}
            >
              Xác nhận tiếp nhận
            </Button>
          ) : null
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <AlertDetailPanel alert={alert} barn={barnQuery.data || null} />
        <AlertTimeline timeline={alert.timeline || []} />
      </div>

      <AcknowledgeAlertDialog
        open={ackOpen}
        onOpenChange={setAckOpen}
        targetLabel={`${alert.id} — ${alert.title}`}
        actorName={currentUser?.fullName}
        isPending={isPending}
        onConfirm={async (note) => {
          await acknowledgeAlert({
            alertId: alert.id,
            note,
            actorName: currentUser?.fullName,
          });
          setAckOpen(false);
        }}
      />
    </div>
  );
}

export default AlertDetailPage;
