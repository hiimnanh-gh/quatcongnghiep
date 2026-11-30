import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AutomationExecutionHistory } from '@/features/automation/components/history/AutomationExecutionHistory';
import { RuleConflictNotice } from '@/features/automation/components/rules/RuleConflictNotice';
import { RuleList } from '@/features/automation/components/rules/RuleList';
import { ScheduleList } from '@/features/automation/components/schedules/ScheduleList';
import { RuleSimulator } from '@/features/automation/components/simulation/RuleSimulator';
import { VentilationStageList } from '@/features/automation/components/stages/VentilationStageList';
import { AUTOMATION_TABS } from '@/features/automation/constants/automationTabs';

/**
 * URL-synchronized tabs for AutomationPage.
 */
export function AutomationTabs({
  activeTab,
  onTabChange,
  barns,
  rules,
  stages,
  stageItems,
  schedules,
  scheduleItems,
  fans,
  executions,
  executionsLoading,
  executionsError,
  onRetryExecutions,
  conflictReport,
  timezone,
  canManage,
  isMutating,
  onToggleRule,
  onEditRule,
  onDuplicateRule,
  onDeleteRule,
  onSaveStage,
  onSaveSchedule,
  onDeleteSchedule,
}) {
  return (
    <Tabs value={activeTab} onValueChange={onTabChange}>
      <TabsList aria-label="Phân mục tự động hóa" className="w-full justify-start overflow-x-auto">
        {AUTOMATION_TABS.map((tab) => (
          <TabsTrigger key={tab.value} value={tab.value}>
            {tab.label}
          </TabsTrigger>
        ))}
      </TabsList>

      <TabsContent value="overview" className="space-y-6">
        <RuleConflictNotice conflicts={conflictReport?.conflicts || []} />
        <RuleList
          rules={rules}
          barns={barns}
          stages={stages}
          conflictReport={conflictReport}
          canManage={canManage}
          isMutating={isMutating}
          onToggle={onToggleRule}
          onEdit={onEditRule}
          onDuplicate={onDuplicateRule}
          onDelete={onDeleteRule}
        />
      </TabsContent>

      <TabsContent value="rules" className="space-y-4">
        <RuleConflictNotice conflicts={conflictReport?.conflicts || []} />
        <RuleList
          rules={rules}
          barns={barns}
          stages={stages}
          conflictReport={conflictReport}
          canManage={canManage}
          isMutating={isMutating}
          onToggle={onToggleRule}
          onEdit={onEditRule}
          onDuplicate={onDuplicateRule}
          onDelete={onDeleteRule}
        />
      </TabsContent>

      <TabsContent value="stages">
        <VentilationStageList
          stageItems={stageItems}
          barns={barns}
          fans={fans}
          canManage={canManage}
          isMutating={isMutating}
          onSaveStage={onSaveStage}
        />
      </TabsContent>

      <TabsContent value="schedules">
        <ScheduleList
          scheduleItems={scheduleItems}
          schedules={schedules}
          barns={barns}
          fans={fans}
          stages={stages}
          timezone={timezone}
          canManage={canManage}
          isMutating={isMutating}
          onSaveSchedule={onSaveSchedule}
          onDeleteSchedule={onDeleteSchedule}
        />
      </TabsContent>

      <TabsContent value="simulation">
        <RuleSimulator barns={barns} rules={rules} fans={fans} stages={stages} />
      </TabsContent>

      <TabsContent value="history">
        <AutomationExecutionHistory
          executions={executions}
          barns={barns}
          loading={executionsLoading}
          isError={executionsError}
          onRetry={onRetryExecutions}
        />
      </TabsContent>
    </Tabs>
  );
}
