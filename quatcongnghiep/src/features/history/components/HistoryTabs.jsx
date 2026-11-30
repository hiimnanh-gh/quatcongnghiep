import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ActivityTimeline } from '@/features/history/components/ActivityTimeline';
import { AuditLogTable } from '@/features/history/components/AuditLogTable';
import { AutomationHistoryTable } from '@/features/history/components/AutomationHistoryTable';
import { CommandHistoryTable } from '@/features/history/components/CommandHistoryTable';
import { HISTORY_TABS } from '@/features/history/constants/historyTabs';

/**
 * URL-synchronized tabs for HistoryPage.
 */
export function HistoryTabs({
  activeTab,
  onTabChange,
  unifiedEvents,
  commands,
  executions,
  auditLogs,
  barns,
  userMap,
  loading,
  commandsError,
  auditError,
  automationError,
  onRetryCommands,
  onRetryAudit,
  onRetryAutomation,
  onSelectEvent,
  onSelectCommand,
  onSelectAudit,
}) {
  return (
    <Tabs value={activeTab} onValueChange={onTabChange}>
      <TabsList aria-label="Phân mục lịch sử vận hành" className="w-full justify-start overflow-x-auto">
        {HISTORY_TABS.map((tab) => (
          <TabsTrigger key={tab.value} value={tab.value}>
            {tab.label}
          </TabsTrigger>
        ))}
      </TabsList>

      <TabsContent value="all">
        <ActivityTimeline
          events={unifiedEvents}
          loading={loading}
          onSelectEvent={onSelectEvent}
        />
      </TabsContent>

      <TabsContent value="commands">
        <CommandHistoryTable
          commands={commands}
          userMap={userMap}
          loading={loading}
          isError={commandsError}
          onRetry={onRetryCommands}
          onSelectCommand={onSelectCommand}
        />
      </TabsContent>

      <TabsContent value="automation">
        <AutomationHistoryTable
          executions={executions}
          barns={barns}
          loading={loading}
          isError={automationError}
          onRetry={onRetryAutomation}
        />
      </TabsContent>

      <TabsContent value="audit">
        <AuditLogTable
          auditLogs={auditLogs}
          loading={loading}
          isError={auditError}
          onRetry={onRetryAudit}
          onSelectLog={onSelectAudit}
        />
      </TabsContent>
    </Tabs>
  );
}

