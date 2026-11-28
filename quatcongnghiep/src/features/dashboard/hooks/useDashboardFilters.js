import { useCallback, useState } from 'react';
import { useFarmStore } from '@/stores/farmStore';

/**
 * Manage dashboard farm selection (shared Zustand store), barn filter, and historical time range.
 * @returns {object}
 */
export function useDashboardFilters() {
  const selectedFarmId = useFarmStore((state) => state.selectedFarmId);
  const setSelectedFarmId = useFarmStore((state) => state.setSelectedFarmId);
  const [selectedBarnId, setSelectedBarnId] = useState('');
  const [timeRange, setTimeRange] = useState('24h');

  const handleFarmChange = useCallback(
    (nextFarmId) => {
      setSelectedFarmId(nextFarmId);
      setSelectedBarnId('');
    },
    [setSelectedFarmId]
  );

  const resetFilters = useCallback(() => {
    setSelectedBarnId('');
    setTimeRange('24h');
  }, []);

  return {
    selectedFarmId,
    setSelectedFarmId: handleFarmChange,
    selectedBarnId,
    setSelectedBarnId,
    timeRange,
    setTimeRange,
    resetFilters,
  };
}
