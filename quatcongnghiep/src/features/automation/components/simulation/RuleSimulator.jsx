import { SimulationInputs } from '@/features/automation/components/simulation/SimulationInputs';
import { SimulationResult } from '@/features/automation/components/simulation/SimulationResult';
import { SimulationTimeline } from '@/features/automation/components/simulation/SimulationTimeline';
import { useRuleSimulation } from '@/features/automation/hooks/useRuleSimulation';

/**
 * Interactive dry-run rule simulation workspace.
 */
export function RuleSimulator({ barns = [], rules = [], fans = [], stages = [] }) {
  const simulation = useRuleSimulation({ barns, rules, fans, stages });

  return (
    <div className="space-y-6">
      <SimulationInputs simulation={simulation} barns={barns} />
      <SimulationResult result={simulation.result} />
      <SimulationTimeline timeline={simulation.timeline} rule={simulation.timelineRule} />
    </div>
  );
}
