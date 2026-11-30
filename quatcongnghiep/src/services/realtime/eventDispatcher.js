import { validateRealtimeEvent } from '@/schemas/realtimeEvent.schema';
import { useRealtimeStore } from '@/stores/realtimeStore';

/**
 * Validate, deduplicate, and dispatch incoming realtime events to cache handlers and subscribers.
 */
export function createEventDispatcher({ subscriptionRegistry, onEventAccepted }) {
  let handlers = null;

  return {
    setHandlers(nextHandlers) {
      handlers = nextHandlers;
    },

    dispatch(rawEvent) {
      const parsed = validateRealtimeEvent(rawEvent);
      if (!parsed.success) {
        return { accepted: false, reason: 'MALFORMED_EVENT', error: parsed.error };
      }

      const event = parsed.data;
      let result = { accepted: true, reason: null };

      if (handlers) {
        result = handlers.handleEvent(event);
      }

      if (!result.accepted) {
        return result;
      }

      useRealtimeStore.getState().recordEventReceived(event.timestamp);
      subscriptionRegistry?.notify(event);
      onEventAccepted?.(event);

      return { accepted: true, event };
    },

    reset() {
      handlers?.reset();
    },
  };
}
