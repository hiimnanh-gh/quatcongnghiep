import { useEffect, useMemo } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { RealtimeContext } from '@/app/providers/realtimeContext';
import { queryKeys } from '@/config/queryKeys';
import { getRealtimeClient } from '@/services/realtime/realtimeClient';
import { useAuthStore } from '@/stores/authStore';
import { useRealtimeStore } from '@/stores/realtimeStore';

/**
 * Application-level RealtimeProvider managing the single shared realtime connection,
 * browser network listeners, freshness monitoring, and TanStack Query synchronization.
 */
export function RealtimeProvider({ children }) {
  const queryClient = useQueryClient();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const client = useMemo(() => getRealtimeClient(), []);

  useEffect(() => {
    client.setQueryClient(queryClient);
  }, [client, queryClient]);

  useEffect(() => {
    const handleOnline = () => {
      useRealtimeStore.getState().setBrowserOnline(true);
      if (isAuthenticated) {
        client.reconnect();
        queryClient.invalidateQueries({ queryKey: queryKeys.gateways.all });
        queryClient.invalidateQueries({ queryKey: queryKeys.alerts.all });
        queryClient.invalidateQueries({ queryKey: queryKeys.fans.telemetry() });
        queryClient.invalidateQueries({ queryKey: ['commands'] });
        queryClient.invalidateQueries({ queryKey: ['fans', 'commands'] });
      }
    };
    const handleOffline = () => {
      useRealtimeStore.getState().setBrowserOnline(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [client, isAuthenticated, queryClient]);

  useEffect(() => {
    if (!isAuthenticated) {
      client.disconnect({ force: true });
      useRealtimeStore.getState().resetRealtimeState();
      return undefined;
    }

    client.connect();
    return () => {
      client.disconnect();
    };
  }, [client, isAuthenticated]);

  useEffect(() => {
    if (!isAuthenticated) return undefined;

    const timerId = window.setInterval(() => {
      const { lastEventAt, connectionStatus } = useRealtimeStore.getState();
      if (!lastEventAt || connectionStatus !== 'connected') return;

      const settings = queryClient.getQueryData(queryKeys.settings.all);
      const staleThresholdMs = (settings?.staleThresholdSeconds ?? 120) * 1000;
      const elapsedMs = Date.now() - Date.parse(lastEventAt);
      if (Number.isFinite(elapsedMs)) {
        useRealtimeStore.getState().setStale(elapsedMs > staleThresholdMs);
      }
    }, 5000);

    return () => window.clearInterval(timerId);
  }, [isAuthenticated, queryClient]);

  const contextValue = useMemo(
    () => ({
      client,
      reconnect: () => client.reconnect(),
      subscribe: (eventTypes, handler) => client.subscribe(eventTypes, handler),
    }),
    [client]
  );

  return <RealtimeContext.Provider value={contextValue}>{children}</RealtimeContext.Provider>;
}
