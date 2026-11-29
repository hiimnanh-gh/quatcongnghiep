import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ErrorState } from '@/components/feedback/ErrorState';
import { PERMISSIONS } from '@/constants/permissions';
import { usePermissions } from '@/features/auth/hooks/usePermissions';
import { AutomationHeader } from '@/features/automation/components/AutomationHeader';
import { AutomationSummaryCards } from '@/features/automation/components/AutomationSummaryCards';
import { AutomationTabs } from '@/features/automation/components/AutomationTabs';
import { CreateRuleDialog } from '@/features/automation/components/rules/CreateRuleDialog';
import { EditRuleDialog } from '@/features/automation/components/rules/EditRuleDialog';
import { AUTOMATION_TABS } from '@/features/automation/constants/automationTabs';
import { useAutomationMutations } from '@/features/automation/hooks/useAutomationMutations';
import { useAutomationRules } from '@/features/automation/hooks/useAutomationRules';
import { useSchedules } from '@/features/automation/hooks/useSchedules';
import { useVentilationStages } from '@/features/automation/hooks/useVentilationStages';
import { useFarmStore } from '@/stores/farmStore';

const VALID_TABS = new Set(AUTOMATION_TABS.map((t) => t.value));

/**
 * Automation Rules, Ventilation Stages, Schedules, and Dry-Run Simulator page (/automation).
 */
export function AutomationPage() {
  const selectedFarmId = useFarmStore((s) => s.selectedFarmId);
  const { can } = usePermissions();
  const canManage = can(PERMISSIONS.MANAGE_AUTOMATION);

  const [searchParams, setSearchParams] = useSearchParams();
  const rawTab = searchParams.get('tab') || 'overview';
  const activeTab = VALID_TABS.has(rawTab) ? rawTab : 'overview';

  const [createOpen, setCreateOpen] = useState(false);
  const [editingRule, setEditingRule] = useState(null);

  const data = useAutomationRules({ farmId: selectedFarmId });
  const mutations = useAutomationMutations();

  const stageItems = useVentilationStages({
    stages: data.stages,
    fans: data.fans,
  });

  const scheduleItems = useSchedules({
    schedules: data.schedules,
    stages: data.stages,
    barns: data.barns,
  });

  const handleTabChange = (nextTab) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (nextTab === 'overview') next.delete('tab');
        else next.set('tab', nextTab);
        return next;
      },
      { replace: true }
    );
  };

  const handleToggleRule = async (rule, enabled) => {
    await mutations.updateRule({
      ruleId: rule.id,
      patch: { enabled, isDraft: !enabled },
    });
  };

  const handleDuplicateRule = async (rule) => {
    const { id: _id, updatedAt: _u, lastExecutedAt: _l, ...rest } = rule;
    await mutations.createRule({
      ...rest,
      name: `${rule.name} (Bản sao)`,
      enabled: false,
      isDraft: true,
    });
  };

  const handleDeleteRule = async (rule) => {
    await mutations.deleteRule(rule.id);
  };

  return (
    <div className="space-y-6">
      <AutomationHeader
        lastExecutionAt={data.summary.lastExecutionAt}
        isRefreshing={data.isRefreshing}
        onRefresh={data.refetchAll}
        canManage={canManage}
        onCreateRule={() => setCreateOpen(true)}
      />

      {data.automationQuery.isError && (
        <ErrorState
          title="Không thể tải cấu hình tự động hóa"
          onRetry={data.automationQuery.refetch}
        />
      )}

      <AutomationSummaryCards summary={data.summary} loading={data.isLoading} />

      <AutomationTabs
        activeTab={activeTab}
        onTabChange={handleTabChange}
        barns={data.barns}
        rules={data.rules}
        stages={data.stages}
        stageItems={stageItems}
        schedules={data.schedules}
        scheduleItems={scheduleItems}
        fans={data.fans}
        executions={data.executions}
        executionsLoading={data.executionsQuery.isLoading && !data.executionsQuery.data}
        executionsError={data.executionsQuery.isError}
        onRetryExecutions={data.executionsQuery.refetch}
        conflictReport={data.conflictReport}
        timezone="Asia/Ho_Chi_Minh"
        canManage={canManage}
        isMutating={mutations.isMutating}
        onToggleRule={handleToggleRule}
        onEditRule={setEditingRule}
        onDuplicateRule={handleDuplicateRule}
        onDeleteRule={handleDeleteRule}
        onSaveStage={mutations.saveStage}
        onSaveSchedule={mutations.saveSchedule}
        onDeleteSchedule={mutations.deleteSchedule}
      />

      <CreateRuleDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        barns={data.barns}
        fans={data.fans}
        sensors={data.sensors}
        stages={data.stages}
        existingRules={data.rules}
        isSubmitting={mutations.isMutating}
        onSubmit={async (ruleInput) => {
          await mutations.createRule(ruleInput);
          setCreateOpen(false);
        }}
      />

      <EditRuleDialog
        rule={editingRule}
        open={Boolean(editingRule)}
        onOpenChange={(open) => {
          if (!open) setEditingRule(null);
        }}
        barns={data.barns}
        fans={data.fans}
        sensors={data.sensors}
        stages={data.stages}
        existingRules={data.rules}
        isSubmitting={mutations.isMutating}
        onSubmit={async (ruleInput) => {
          if (!editingRule) return;
          await mutations.updateRule({ ruleId: editingRule.id, patch: ruleInput });
          setEditingRule(null);
        }}
      />
    </div>
  );
}

export default AutomationPage;
