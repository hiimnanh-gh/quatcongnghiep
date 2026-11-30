import { useContext } from 'react';
import { RealtimeContext } from '@/app/providers/realtimeContext';
import { getRealtimeClient } from '@/services/realtime/realtimeClient';

/**
 * Access the shared realtime client context.
 */
export function useRealtime() {
  const ctx = useContext(RealtimeContext);
  if (ctx) return ctx;

  const fallbackClient = getRealtimeClient();
  return {
    client: fallbackClient,
    reconnect: () => fallbackClient.reconnect(),
    subscribe: (eventTypes, handler) => fallbackClient.subscribe(eventTypes, handler),
  };
}
