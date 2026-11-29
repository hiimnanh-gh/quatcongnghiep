import { useMemo } from 'react';
import { doesScheduleCrossMidnight } from '@/features/automation/utils/scheduleEvaluator';

/**
 * Derive schedule items with midnight-crossing and conflict metadata.
 */
export function useSchedules({ schedules = [], stages = [], barns = [], barnId = '' }) {
  return useMemo(() => {
    const stageMap = new Map(stages.map((s) => [s.id, s]));
    const barnMap = new Map(barns.map((b) => [b.id, b]));
    const scoped = barnId ? schedules.filter((s) => s.barnId === barnId) : schedules;

    return scoped.map((schedule) => ({
      schedule,
      barn: barnMap.get(schedule.barnId) || null,
      stage: schedule.targetStageId ? stageMap.get(schedule.targetStageId) || null : null,
      crossesMidnight: doesScheduleCrossMidnight(schedule.startTime, schedule.endTime),
    }));
  }, [schedules, stages, barns, barnId]);
}
