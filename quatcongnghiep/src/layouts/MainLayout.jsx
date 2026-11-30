import { useMemo } from 'react';
import { Outlet } from 'react-router-dom';
import { AppShell } from '@/components/layout/AppShell';
import { CONNECTION_STATUS } from '@/constants/connectionStatus';
import { useFarms } from '@/features/barns/hooks/useFarms';
import { useGateways } from '@/hooks/useGateways';
import { useRealtimeConnection } from '@/hooks/useRealtimeConnection';
import { useAuthStore } from '@/stores/authStore';
import { useFarmStore } from '@/stores/farmStore';

/**
 * Primary application layout wrapping AppShell around route Outlet or children.
 */
export function MainLayout({ children, ...shellProps }) {
  const { status: realtimeStatus, lastEventAt } = useRealtimeConnection();
  const { data: gateways = [] } = useGateways();
  const { data: farms = [] } = useFarms();
  const selectedFarmId = useFarmStore((state) => state.selectedFarmId);
  const setSelectedFarmId = useFarmStore((state) => state.setSelectedFarmId);
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  const gatewayStatus = useMemo(() => {
    if (!gateways || gateways.length === 0) return 'unknown';
    const onlineCount = gateways.filter(
      (gw) => gw.connectionStatus === CONNECTION_STATUS.ONLINE
    ).length;
    if (onlineCount === gateways.length) return 'connected';
    if (onlineCount === 0) return 'disconnected';
    return 'reconnecting';
  }, [gateways]);

  const resolvedFarmId = selectedFarmId || farms[0]?.id || '';

  return (
    <AppShell
      farms={farms}
      selectedFarmId={resolvedFarmId}
      onFarmChange={setSelectedFarmId}
      connectionStatus={realtimeStatus}
      gatewayStatus={gatewayStatus}
      lastSeen={lastEventAt}
      notifications={isAuthenticated ? null : []}
      user={user}
      {...shellProps}
    >
      {children || <Outlet />}
    </AppShell>
  );
}
