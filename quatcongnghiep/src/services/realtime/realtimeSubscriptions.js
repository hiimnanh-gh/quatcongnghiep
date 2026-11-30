/**
 * Centralized event subscription registry keyed by eventType (or '*' for all).
 */
export function createSubscriptionRegistry() {
  const listeners = new Map(); // eventType -> Set<fn>

  const subscribe = (eventTypes, handler) => {
    const types = Array.isArray(eventTypes) ? eventTypes : [eventTypes || '*'];
    types.forEach((type) => {
      if (!listeners.has(type)) {
        listeners.set(type, new Set());
      }
      listeners.get(type).add(handler);
    });

    return () => {
      types.forEach((type) => {
        const set = listeners.get(type);
        if (!set) return;
        set.delete(handler);
        if (set.size === 0) {
          listeners.delete(type);
        }
      });
    };
  };

  const notify = (event) => {
    const specific = listeners.get(event.eventType);
    if (specific) {
      specific.forEach((fn) => {
        try {
          fn(event);
        } catch {
          // Isolate listener errors
        }
      });
    }

    const wildcard = listeners.get('*');
    if (wildcard) {
      wildcard.forEach((fn) => {
        try {
          fn(event);
        } catch {
          // Isolate listener errors
        }
      });
    }
  };

  const clear = () => {
    listeners.clear();
  };

  return {
    subscribe,
    notify,
    clear,
  };
}
