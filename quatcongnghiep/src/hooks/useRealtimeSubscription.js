import { useEffect, useRef } from 'react';
import { useRealtime } from '@/hooks/useRealtime';

/**
 * Subscribe to validated realtime events by eventType (or array of eventTypes).
 * Automatically cleans up on unmount without creating duplicate listeners.
 */
export function useRealtimeSubscription(eventTypes, handler, enabled = true) {
  const { subscribe } = useRealtime();
  const handlerRef = useRef(handler);

  useEffect(() => {
    handlerRef.current = handler;
  }, [handler]);

  const key = Array.isArray(eventTypes) ? eventTypes.join(',') : String(eventTypes || '*');

  useEffect(() => {
    if (!enabled) return undefined;
    const types = key.split(',').filter(Boolean);
    return subscribe(types.length > 0 ? types : '*', (event) => {
      handlerRef.current?.(event);
    });
  }, [enabled, key, subscribe]);
}
