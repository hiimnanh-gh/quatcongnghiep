import { createEventDispatcher } from '@/services/realtime/eventDispatcher';
import { createEventHandlers } from '@/services/realtime/eventHandlers';
import { createRealtimeAdapter } from '@/services/realtime/realtimeAdapter';
import { createSubscriptionRegistry } from '@/services/realtime/realtimeSubscriptions';
import { useRealtimeStore } from '@/stores/realtimeStore';

function createRealtimeClient() {
  const subscriptionRegistry = createSubscriptionRegistry();
  const dispatcher = createEventDispatcher({ subscriptionRegistry });
  let adapter = null;
  let unsubEvent = null;
  let unsubStatus = null;
  let activeConnections = 0;

  const ensureAdapter = () => {
    if (!adapter) {
      adapter = createRealtimeAdapter();
      unsubEvent = adapter.onEvent((rawEvent) => {
        dispatcher.dispatch(rawEvent);
      });
      unsubStatus = adapter.onStatusChange((nextStatus, meta = {}) => {
        useRealtimeStore.getState().setConnectionState({
          connectionStatus: nextStatus,
          transportMode: adapter?.mode || 'idle',
          reconnectAttempt: meta.reconnectAttempt ?? 0,
          lastError: meta.error ?? null,
        });
      });
    }
    return adapter;
  };

  return {
    setQueryClient(queryClient) {
      dispatcher.setHandlers(queryClient ? createEventHandlers(queryClient) : null);
    },

    connect() {
      activeConnections += 1;
      const current = ensureAdapter();
      return current.connect();
    },

    disconnect({ force = false } = {}) {
      activeConnections = force ? 0 : Math.max(0, activeConnections - 1);
      if (activeConnections > 0 && !force) return;

      adapter?.disconnect();
      useRealtimeStore.getState().setConnectionState({
        connectionStatus: 'disconnected',
        reconnectAttempt: 0,
      });
    },

    reconnect() {
      dispatcher.reset();
      const current = ensureAdapter();
      return current.reconnect();
    },

    dispatchRawEvent(rawEvent) {
      return dispatcher.dispatch(rawEvent);
    },

    subscribe(eventTypes, handler) {
      return subscriptionRegistry.subscribe(eventTypes, handler);
    },

    getStatus() {
      return adapter ? adapter.getStatus() : 'disconnected';
    },

    getMode() {
      return adapter ? adapter.mode : 'idle';
    },

    destroy() {
      activeConnections = 0;
      unsubEvent?.();
      unsubStatus?.();
      unsubEvent = null;
      unsubStatus = null;
      adapter?.disconnect();
      adapter = null;
      dispatcher.reset();
      subscriptionRegistry.clear();
    },
  };
}

let singletonClient = null;

/**
 * Return the single shared realtime client instance for the application.
 */
export function getRealtimeClient() {
  if (!singletonClient) {
    singletonClient = createRealtimeClient();
  }
  return singletonClient;
}
