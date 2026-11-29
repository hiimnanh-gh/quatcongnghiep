import { useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';

/**
 * URL-synchronized filter state for EnergyPage.
 */
export function useEnergyFilters() {
  const [searchParams, setSearchParams] = useSearchParams();

  const barnId = searchParams.get('barnId') || '';
  const fanId = searchParams.get('fanId') || '';
  const timeRange = searchParams.get('range') || '24h';
  const from = searchParams.get('from') || '2026-11-22';
  const to = searchParams.get('to') || '2026-11-29';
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

  const setCustomRange = useCallback(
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
        ['barnId', 'fanId', 'q', 'from', 'to'].forEach((k) => next.delete(k));
        next.delete('range');
        return next;
      },
      { replace: true }
    );
  }, [setSearchParams]);

  return {
    barnId,
    fanId,
    timeRange,
    customRange: { from, to },
    search,
    setBarnId: (v) => {
      updateParam('barnId', v);
      if (fanId) updateParam('fanId', '');
    },
    setFanId: (v) => updateParam('fanId', v),
    setTimeRange: (v) => updateParam('range', v === '24h' ? '' : v),
    setCustomRange,
    setSearch: (v) => updateParam('q', v),
    clearFilters,
    hasActiveFilters: Boolean(barnId || fanId || search || timeRange !== '24h'),
  };
}
