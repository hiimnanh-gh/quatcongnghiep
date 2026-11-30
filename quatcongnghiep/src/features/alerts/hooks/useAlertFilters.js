import { useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';

/**
 * URL-synchronized filter state for AlertsPage.
 */
export function useAlertFilters() {
  const [searchParams, setSearchParams] = useSearchParams();

  const barnId = searchParams.get('barnId') || '';
  const deviceId = searchParams.get('deviceId') || '';
  const severity = searchParams.get('severity') || '';
  const category = searchParams.get('category') || '';
  const status = searchParams.get('status') || '';
  const from = searchParams.get('from') || '';
  const to = searchParams.get('to') || '';
  const search = searchParams.get('q') || '';
  const viewMode = searchParams.get('view') || 'list';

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
        ['barnId', 'deviceId', 'severity', 'category', 'status', 'from', 'to', 'q'].forEach((k) =>
          next.delete(k)
        );
        return next;
      },
      { replace: true }
    );
  }, [setSearchParams]);

  return {
    barnId,
    deviceId,
    severity,
    category,
    status,
    dateRange: { from, to },
    search,
    viewMode,
    setBarnId: (v) => updateParam('barnId', v),
    setDeviceId: (v) => updateParam('deviceId', v),
    setSeverity: (v) => updateParam('severity', v),
    setCategory: (v) => updateParam('category', v),
    setStatus: (v) => updateParam('status', v),
    setDateRange,
    setSearch: (v) => updateParam('q', v),
    setViewMode: (v) => updateParam('view', v === 'list' ? '' : v),
    clearFilters,
    hasActiveFilters: Boolean(
      barnId || deviceId || severity || category || status || from || to || search
    ),
  };
}

