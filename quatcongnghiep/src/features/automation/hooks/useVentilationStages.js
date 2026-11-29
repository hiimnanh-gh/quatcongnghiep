import { useMemo } from 'react';
import {
  sortVentilationStages,
  validateVentilationStage,
} from '@/features/automation/utils/ventilationStageSelector';

/**
 * Derive validated ventilation stages scoped by barnId.
 */
export function useVentilationStages({ stages = [], fans = [], barnId = '' }) {
  return useMemo(() => {
    const scoped = barnId ? stages.filter((s) => s.barnId === barnId) : stages;
    return sortVentilationStages(scoped).map((stage) => ({
      stage,
      validation: validateVentilationStage(stage, fans),
    }));
  }, [stages, fans, barnId]);
}
