import { envConfig } from '@/config/envConfig';
import { getSimulationEngine } from '@/mocks/simulation/simulationEngine';

/**
 * Mock realtime adapter backed by the centralized simulation engine.
 */
export function createMockRealtimeClient() {
  const engine = getSimulationEngine();
  let status = 'disconnected';
  let unsubscribeEngine = null;
  const eventListeners = new Set();
  const statusListeners = new Set();

  const emitStatus = (nextStatus, meta = {}) => {
    status = nextStatus;
    statusListeners.forEach((listener) => {
      try {
        listener(nextStatus, meta);
      } catch {
        // Ignore listener error
      }
    });
  };

  const connect = () => {
    if (!envConfig.VITE_USE_MOCK_DATA) {
      emitStatus('disconnected', { reason: 'REAL_API_MODE' });
      return false;
    }

    if (unsubscribeEngine) {
      return true;
    }

    emitStatus('connecting');
    unsubscribeEngine = engine.subscribe((event) => {
      eventListeners.forEach((listener) => {
        try {
          listener(event);
        } catch {
          // Isolate listener error
        }
      });
    });

    engine.start();
    emitStatus('connected', { reconnectAttempt: 0 });
    return true;
  };

  const disconnect = () => {
    if (unsubscribeEngine) {
      unsubscribeEngine();
      unsubscribeEngine = null;
    }
    engine.pause();
    emitStatus('disconnected', { reconnectAttempt: 0 });
  };

  const reconnect = () => {
    disconnect();
    return connect();
  };

  return {
    mode: 'mock',
    connect,
    disconnect,
    reconnect,
    getStatus: () => status,
    onEvent(listener) {
      eventListeners.add(listener);
      return () => eventListeners.delete(listener);
    },
    onStatusChange(listener) {
      statusListeners.add(listener);
      return () => statusListeners.delete(listener);
    },
  };
}
