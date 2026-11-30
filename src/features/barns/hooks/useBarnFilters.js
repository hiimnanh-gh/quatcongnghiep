import { useCallback, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

const VIEW_MODE_STORAGE_KEY = 'agrivent-barns-view-mode';

function readInitialViewMode() {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const saved = window.localStorage.getItem(VIEW_MODE_STORAGE_KEY);
      if (saved === 'grid' || saved === 'table') return saved;
    }
  } catch {
    // Ignore storage access errors.
  }
  return 'grid';
}

/**
 * Manage controlled barn filters synchronized with URL search parameters and persisted view mode.
 */
export function useBarnFilters() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [viewMode, setViewModeState] = useState(readInitialViewMode);

  const filters = useMemo(
    () => ({
      search: searchParams.get('q') || '',
      livestockType: searchParams.get('livestock') || '',
      connectionStatus: searchParams.get('connection') || '',
      operationalHealth: searchParams.get('health') || '',
      operationMode: searchParams.get('mode') || '',
      hasAlerts: searchParams.get('alerts') || '',
      sortBy: searchParams.get('sort') || 'name_asc',
    }),
    [searchParams]
  );

  const setFilter = useCallback(
    (key, value) => {
      const paramMap = {
        search: 'q',
        livestockType: 'livestock',
        connectionStatus: 'connection',
        operationalHealth: 'health',
        operationMode: 'mode',
        hasAlerts: 'alerts',
        sortBy: 'sort',
      };
      const paramKey = paramMap[key];
      if (!paramKey) return;

      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (!value || (key === 'sortBy' && value === 'name_asc')) {
            next.delete(paramKey);
          } else {
            next.set(paramKey, value);
          }
          return next;
        },
        { replace: true }
      );
    },
    [setSearchParams]
  );

  const clearFilters = useCallback(() => {
    setSearchParams(new URLSearchParams(), { replace: true });
  }, [setSearchParams]);

  const setViewMode = useCallback((nextMode) => {
    const resolved = nextMode === 'table' ? 'table' : 'grid';
    setViewModeState(resolved);
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(VIEW_MODE_STORAGE_KEY, resolved);
      }
    } catch {
      // Ignore storage access errors.
    }
  }, []);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.search.trim()) count += 1;
    if (filters.livestockType) count += 1;
    if (filters.connectionStatus) count += 1;
    if (filters.operationalHealth) count += 1;
    if (filters.operationMode) count += 1;
    if (filters.hasAlerts) count += 1;
    return count;
  }, [filters]);

  return {
    filters,
    setFilter,
    clearFilters,
    activeFilterCount,
    viewMode,
    setViewMode,
  };
}
