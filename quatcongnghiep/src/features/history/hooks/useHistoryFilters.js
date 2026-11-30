import { useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { HISTORY_TABS } from '@/features/history/constants/historyTabs';

const VALID_TABS = new Set(HISTORY_TABS.map((t) => t.value));

/**
 * URL-synchronized filter state for HistoryPage.
 */
export function useHistoryFilters() {
  const [searchParams, setSearchParams] = useSearchParams();

  const rawTab = searchParams.get('tab') || 'all';
  const activeTab = VALID_TABS.has(rawTab) ? rawTab : 'all';
  const barnId = searchParams.get('barnId') || '';
  const deviceId = searchParams.get('deviceId') || '';
  const eventType = searchParams.get('eventType') || '';
  const actorId = searchParams.get('actorId') || '';
  const commandStatus = searchParams.get('status') || '';
  const from = searchParams.get('from') || '';
  const to = searchParams.get('to') || '';
  const search = searchParams.get('q') || '';

  const updateParam = useCallback(
    (key, value) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (!value) next.delete(key);
          else next.set(key, value);
          return next;
        },
        { replace: true }
      );
    },
    [setSearchParams]
  );

  const setDateRange = useCallback(
    (range) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (range?.from) next.set('from', range.from);
          else next.delete('from');
          if (range?.to) next.set('to', range.to);
          else next.delete('to');
          return next;
        },
        { replace: true }
      );
    },
    [setSearchParams]
  );

  const clearFilters = useCallback(() => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        ['barnId', 'deviceId', 'eventType', 'actorId', 'status', 'from', 'to', 'q'].forEach((k) =>
          next.delete(k)
        );
        return next;
      },
      { replace: true }
    );
  }, [setSearchParams]);

  return {
    activeTab,
    barnId,
    deviceId,
    eventType,
    actorId,
    commandStatus,
    dateRange: { from, to },
    search,
    setActiveTab: (v) => updateParam('tab', v === 'all' ? '' : v),
    setBarnId: (v) => updateParam('barnId', v),
    setDeviceId: (v) => updateParam('deviceId', v),
    setEventType: (v) => updateParam('eventType', v),
    setActorId: (v) => updateParam('actorId', v),
    setCommandStatus: (v) => updateParam('status', v),
    setDateRange,
    setSearch: (v) => updateParam('q', v),
    clearFilters,
    hasActiveFilters: Boolean(
      barnId || deviceId || eventType || actorId || commandStatus || from || to || search
    ),
  };
}

