import { envConfig } from '@/config/envConfig';
import { computeReconnectDelay } from '@/services/realtime/reconnectPolicy';

/**
 * Reusable WebSocket client prepared for future backend integration.
 * Remains inactive in mock mode and does not invent auth or heartbeat protocols.
 */
export function createWebsocketClient(options = {}) {
  const {
    url = envConfig.VITE_WS_URL,
    maxReconnectDelayMs = 30_000,
    baseReconnectDelayMs = 1000,
    heartbeat = { enabled: false, intervalMs: 30_000, buildMessage: null },
  } = options;

  let socket = null;
  let status = 'disconnected';
  let intentionalClose = false;
  let reconnectAttempt = 0;
  let reconnectTimerId = null;
  let heartbeatTimerId = null;
  let heartbeatConfig = { ...heartbeat };

  const eventListeners = new Set();
  const statusListeners = new Set();

  const emitStatus = (nextStatus, meta = {}) => {
    status = nextStatus;
    statusListeners.forEach((listener) => {
      try {
        listener(nextStatus, meta);
      } catch {
        // Ignore status listener errors
      }
    });
  };

  const clearTimers = () => {
    if (reconnectTimerId !== null) {
      window.clearTimeout(reconnectTimerId);
      reconnectTimerId = null;
    }
    if (heartbeatTimerId !== null) {
      window.clearInterval(heartbeatTimerId);
      heartbeatTimerId = null;
    }
  };

  const startHeartbeat = () => {
    if (heartbeatTimerId !== null) {
      window.clearInterval(heartbeatTimerId);
      heartbeatTimerId = null;
    }
    if (!heartbeatConfig.enabled || typeof heartbeatConfig.buildMessage !== 'function') {
      return;
    }
    heartbeatTimerId = window.setInterval(() => {
      if (socket && socket.readyState === WebSocket.OPEN) {
        try {
          const msg = heartbeatConfig.buildMessage();
          if (msg !== undefined && msg !== null) {
            socket.send(typeof msg === 'string' ? msg : JSON.stringify(msg));
          }
        } catch {
          // Ignore heartbeat send error; socket close will handle reconnect
        }
      }
    }, heartbeatConfig.intervalMs || 30_000);
  };

  const scheduleReconnect = () => {
    if (intentionalClose || reconnectTimerId !== null) return;
    const delay = computeReconnectDelay(reconnectAttempt, {
      baseMs: baseReconnectDelayMs,
      maxMs: maxReconnectDelayMs,
    });
    reconnectAttempt += 1;
    emitStatus('reconnecting', { reconnectAttempt, delayMs: delay });

    reconnectTimerId = window.setTimeout(() => {
      reconnectTimerId = null;
      if (!intentionalClose) {
        connect();
      }
    }, delay);
  };

  const connect = () => {
    if (envConfig.VITE_USE_MOCK_DATA) {
      emitStatus('disconnected', { reason: 'MOCK_MODE_ACTIVE' });
      return false;
    }

    if (!url || typeof WebSocket === 'undefined') {
      emitStatus('disconnected', { reason: 'WS_UNAVAILABLE' });
      return false;
    }

    if (
      socket &&
      (socket.readyState === WebSocket.OPEN || socket.readyState === WebSocket.CONNECTING)
    ) {
      return true;
    }

    intentionalClose = false;
    clearTimers();
    emitStatus(reconnectAttempt > 0 ? 'reconnecting' : 'connecting', { reconnectAttempt });

    try {
      socket = new WebSocket(url);
    } catch (err) {
      emitStatus('disconnected', { error: err?.message || 'Không thể khởi tạo WebSocket.' });
      scheduleReconnect();
      return false;
    }

    socket.onopen = () => {
      reconnectAttempt = 0;
      emitStatus('connected', { reconnectAttempt: 0 });
      startHeartbeat();
    };

    socket.onmessage = (messageEvent) => {
      try {
        const parsed =
          typeof messageEvent.data === 'string' ? JSON.parse(messageEvent.data) : messageEvent.data;
        eventListeners.forEach((listener) => {
          try {
            listener(parsed);
          } catch {
            // Isolate listener error
          }
        });
      } catch {
        // Ignore unparseable JSON frames; dispatcher handles validation
      }
    };

    socket.onerror = () => {
      emitStatus('disconnected', { error: 'Lỗi kết nối WebSocket.' });
    };

    socket.onclose = () => {
      clearTimers();
      socket = null;
      if (intentionalClose) {
        emitStatus('disconnected', { reconnectAttempt: 0 });
        return;
      }
      scheduleReconnect();
    };

    return true;
  };

  const disconnect = () => {
    intentionalClose = true;
    reconnectAttempt = 0;
    clearTimers();
    if (socket) {
      try {
        socket.close(1000, 'Client disconnected');
      } catch {
        // Ignore close error
      }
      socket = null;
    }
    emitStatus('disconnected', { reconnectAttempt: 0 });
  };

  const reconnect = () => {
    disconnect();
    intentionalClose = false;
    return connect();
  };

  return {
    mode: 'websocket',
    connect,
    disconnect,
    reconnect,
    getStatus: () => status,
    setHeartbeatConfig(nextConfig = {}) {
      heartbeatConfig = { ...heartbeatConfig, ...nextConfig };
      if (status === 'connected') {
        startHeartbeat();
      }
    },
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
