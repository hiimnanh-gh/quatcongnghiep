import { useCallback, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

const VIEW_MODE_KEY = 'agrivent-fans-view-mode';

function readViewMode() {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const saved = window.localStorage.getItem(VIEW_MODE_KEY);
      if (saved === 'grid' || saved === 'table') return saved;
    }
  } catch {
    // Ignore storage errors.
  }
  return 'grid';
}

/**
 * Synchronize fan list filters with URL search parameters and persist view mode.
 */
export function useFanFilters() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [viewMode, setViewModeState] = useState(readViewMode);

  const filters = useMemo(
    () => ({
      search: searchParams.get('q') || '',
      barnId: searchParams.get('barn') || '',
      status: searchParams.get('status') || '',
      connection: searchParams.get('connection') || '',
      mode: searchParams.get('mode') || '',
      capability: searchParams.get('capability') || '',
      sortBy: searchParams.get('sort') || 'name_asc',
    }),
    [searchParams]
  );

  const setFilter = useCallback(
    (key, value) => {
      const paramMap = {
        search: 'q',
        barnId: 'barn',
        status: 'status',
        connection: 'connection',
        mode: 'mode',
        capability: 'capability',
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
        window.localStorage.setItem(VIEW_MODE_KEY, resolved);
      }
    } catch {
      // Ignore storage errors.
    }
  }, []);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.search.trim()) count += 1;
    if (filters.barnId) count += 1;
    if (filters.status) count += 1;
    if (filters.connection) count += 1;
    if (filters.mode) count += 1;
    if (filters.capability) count += 1;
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
