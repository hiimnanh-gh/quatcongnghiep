import { useRealtime } from '@/hooks/useRealtime';
import { useRealtimeStore } from '@/stores/realtimeStore';

/**
 * Read live realtime connection metadata, browser online status, and reconnect control.
 */
export function useRealtimeConnection() {
  const { reconnect } = useRealtime();
  const connectionStatus = useRealtimeStore((state) => state.connectionStatus);
  const transportMode = useRealtimeStore((state) => state.transportMode);
  const browserOnline = useRealtimeStore((state) => state.browserOnline);
  const lastEventAt = useRealtimeStore((state) => state.lastEventAt);
  const reconnectAttempt = useRealtimeStore((state) => state.reconnectAttempt);
  const isStale = useRealtimeStore((state) => state.isStale);
  const lastError = useRealtimeStore((state) => state.lastError);

  let effectiveStatus = connectionStatus;
  if (!browserOnline) {
    effectiveStatus = 'disconnected';
  } else if (isStale && connectionStatus === 'connected') {
    effectiveStatus = 'stale';
  }

  return {
    status: effectiveStatus,
    rawConnectionStatus: connectionStatus,
    transportMode,
    browserOnline,
    lastEventAt,
    reconnectAttempt,
    isStale,
    lastError,
    reconnect,
  };
}
