import { AutomationExecutionHistory } from '@/features/automation/components/history/AutomationExecutionHistory';

/**
 * Reuse AutomationExecutionHistory for HistoryPage Automation tab.
 */
export function AutomationHistoryTable({
  executions = [],
  barns = [],
  loading = false,
  isError = false,
  onRetry,
}) {
  return (
    <AutomationExecutionHistory
      executions={executions}
      barns={barns}
      loading={loading}
      isError={isError}
      onRetry={onRetry}
    />
  );
}

