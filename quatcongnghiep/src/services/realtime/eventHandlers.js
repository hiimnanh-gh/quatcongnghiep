import { queryKeys } from '@/config/queryKeys';
import { REALTIME_EVENT_TYPE } from '@/schemas/realtimeEvent.schema';

const MAX_SEEN_EVENT_IDS = 500;
const MAX_LIVE_HISTORY_POINTS = 120;
const ENERGY_SUMMARY_THROTTLE_MS = 5000;

function upsertByKey(list, item, keyField) {
  if (!Array.isArray(list)) return list;
  const idx = list.findIndex((entry) => entry[keyField] === item[keyField]);
  if (idx === -1) return list;
  const next = [...list];
  next[idx] = { ...next[idx], ...item };
  return next;
}

/**
 * Create targeted TanStack Query cache handlers with deduplication and out-of-order protection.
 * @param {import('@tanstack/react-query').QueryClient} queryClient
 */
export function createEventHandlers(queryClient) {
  const seenEventIds = [];
  const seenSet = new Set();
  const latestOrderMap = new Map(); // `${eventType}:${entityId}` -> { timestampMs, sequence }
  let lastEnergySummaryInvalidationAt = 0;

  const isDuplicate = (eventId) => seenSet.has(eventId);

  const markSeen = (eventId) => {
    seenSet.add(eventId);
    seenEventIds.push(eventId);
    if (seenEventIds.length > MAX_SEEN_EVENT_IDS) {
      const evicted = seenEventIds.shift();
      if (evicted) seenSet.delete(evicted);
    }
  };

  const isOutOfOrder = (event) => {
    const key = `${event.eventType}:${event.entityId}`;
    const prev = latestOrderMap.get(key);
    const nextMs = Date.parse(event.timestamp);
    if (Number.isNaN(nextMs)) return true;

    if (!prev) {
      latestOrderMap.set(key, {
        timestampMs: nextMs,
        sequence: event.sequence ?? null,
      });
      return false;
    }

    if (
      typeof event.sequence === 'number' &&
      typeof prev.sequence === 'number' &&
      event.sequence < prev.sequence
    ) {
      return true;
    }

    if (nextMs < prev.timestampMs) {
      return true;
    }

    latestOrderMap.set(key, {
      timestampMs: nextMs,
      sequence: event.sequence ?? prev.sequence,
    });
    return false;
  };

  const handleEvent = (event) => {
    if (!queryClient || !event) return { accepted: false, reason: 'INVALID' };
    if (isDuplicate(event.eventId)) return { accepted: false, reason: 'DUPLICATE' };
    if (isOutOfOrder(event)) return { accepted: false, reason: 'OUT_OF_ORDER' };

    markSeen(event.eventId);
    const payload = event.payload || {};

    switch (event.eventType) {
      case REALTIME_EVENT_TYPE.SENSOR_READING_UPDATED: {
        queryClient.setQueriesData({ queryKey: queryKeys.sensors.readings() }, (old) =>
          upsertByKey(old, payload, 'sensorId')
        );
        // Update ONLY the dedicated live rolling-window cache; never mutate historical range caches
        queryClient.setQueryData(queryKeys.sensors.liveHistory(event.entityId), (old) => {
          const base = Array.isArray(old) ? old : [];
          const nextPoint = {
            timestamp: event.timestamp,
            value: payload.isValid === false ? null : payload.value,
            isValid: payload.isValid ?? true,
          };
          const merged = [...base, nextPoint];
          return merged.length > MAX_LIVE_HISTORY_POINTS
            ? merged.slice(merged.length - MAX_LIVE_HISTORY_POINTS)
            : merged;
        });
        break;
      }

      case REALTIME_EVENT_TYPE.FAN_TELEMETRY_UPDATED:
      case REALTIME_EVENT_TYPE.FAN_STATUS_CHANGED: {
        queryClient.setQueriesData({ queryKey: ['fans', 'telemetry'] }, (old) =>
          upsertByKey(old, payload, 'fanId')
        );
        if (event.eventType === REALTIME_EVENT_TYPE.FAN_STATUS_CHANGED && payload.barnId) {
          queryClient.invalidateQueries({ queryKey: queryKeys.barns.detail(payload.barnId) });
        }
        break;
      }

      case REALTIME_EVENT_TYPE.GATEWAY_STATUS_CHANGED: {
        queryClient.setQueryData(queryKeys.gateways.all, (old) =>
          upsertByKey(old, payload, 'id')
        );
        queryClient.setQueryData(queryKeys.gateways.detail(event.entityId), (old) =>
          old ? { ...old, ...payload } : old
        );
        break;
      }

      case REALTIME_EVENT_TYPE.COMMAND_STATUS_CHANGED: {
        queryClient.setQueryData(queryKeys.commands.detail(event.entityId), (old) =>
          old ? { ...old, ...payload } : payload
        );
        if (payload.fanId) {
          queryClient.invalidateQueries({ queryKey: queryKeys.fans.commands(payload.fanId) });
        }
        queryClient.invalidateQueries({ queryKey: ['history', 'commands'] });
        break;
      }

      case REALTIME_EVENT_TYPE.ALERT_CREATED: {
        queryClient.setQueriesData({ queryKey: ['alerts', 'list'] }, (old) => {
          if (!Array.isArray(old)) return old;
          if (old.some((a) => a.id === payload.id)) return old;
          return [payload, ...old];
        });
        queryClient.invalidateQueries({ queryKey: queryKeys.alerts.all });
        break;
      }

      case REALTIME_EVENT_TYPE.ALERT_UPDATED: {
        queryClient.setQueriesData({ queryKey: ['alerts', 'list'] }, (old) =>
          upsertByKey(old, payload, 'id')
        );
        queryClient.setQueryData(queryKeys.alerts.detail(event.entityId), (old) =>
          old ? { ...old, ...payload } : old
        );
        break;
      }

      case REALTIME_EVENT_TYPE.ENERGY_READING_UPDATED: {
        const now = Date.now();
        if (now - lastEnergySummaryInvalidationAt >= ENERGY_SUMMARY_THROTTLE_MS) {
          lastEnergySummaryInvalidationAt = now;
          if (payload.barnId) {
            queryClient.invalidateQueries({ queryKey: queryKeys.energy.summary(payload.barnId) });
          }
          queryClient.invalidateQueries({ queryKey: queryKeys.energy.summary('all') });
        }
        break;
      }

      case REALTIME_EVENT_TYPE.AUTOMATION_EXECUTION_UPDATED: {
        queryClient.invalidateQueries({ queryKey: queryKeys.automation.executions() });
        break;
      }

      default:
        return { accepted: false, reason: 'UNSUPPORTED' };
    }

    return { accepted: true, reason: null };
  };

  const reset = () => {
    seenEventIds.length = 0;
    seenSet.clear();
    latestOrderMap.clear();
    lastEnergySummaryInvalidationAt = 0;
  };

  return {
    handleEvent,
    reset,
  };
}
