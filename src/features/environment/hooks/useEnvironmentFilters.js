import { useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';

const VIEW_MODE_STORAGE_KEY = 'agrivent-environment-view-mode';

function readStoredViewMode() {
  try {
    const saved = window.localStorage.getItem(VIEW_MODE_STORAGE_KEY);
    return saved === 'table' ? 'table' : 'grid';
  } catch {
    return 'grid';
  }
}

/**
 * URL-synchronized filter state for EnvironmentPage.
 */
export function useEnvironmentFilters() {
  const [searchParams, setSearchParams] = useSearchParams();

  const barnId = searchParams.get('barnId') || '';
  const type = searchParams.get('type') || '';
  const quality = searchParams.get('quality') || '';
  const connectionStatus = searchParams.get('connection') || '';
  const search = searchParams.get('q') || '';
  const sortBy = searchParams.get('sort') || 'id_asc';
  const viewMode = searchParams.get('view') || readStoredViewMode();

  const updateParam = useCallback(
    (key, value) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (!value) {
            next.delete(key);
          } else {
            next.set(key, value);
          }
          return next;
        },
        { replace: true }
      );
    },
    [setSearchParams]
  );

  const setViewMode = useCallback(
    (mode) => {
      try {
        window.localStorage.setItem(VIEW_MODE_STORAGE_KEY, mode);
      } catch {
        // Ignore storage errors
      }
      updateParam('view', mode);
    },
    [updateParam]
  );

  const clearFilters = useCallback(() => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        ['barnId', 'type', 'quality', 'connection', 'q', 'sort'].forEach((k) => next.delete(k));
        return next;
      },
      { replace: true }
    );
  }, [setSearchParams]);

  return {
    barnId,
    type,
    quality,
    connectionStatus,
    search,
    sortBy,
    viewMode,
    setBarnId: (v) => updateParam('barnId', v),
    setType: (v) => updateParam('type', v),
    setQuality: (v) => updateParam('quality', v),
    setConnectionStatus: (v) => updateParam('connection', v),
    setSearch: (v) => updateParam('q', v),
    setSortBy: (v) => updateParam('sort', v === 'id_asc' ? '' : v),
    setViewMode,
    clearFilters,
    hasActiveFilters: Boolean(barnId || type || quality || connectionStatus || search),
  };
}
