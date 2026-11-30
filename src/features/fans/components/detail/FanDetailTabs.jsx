import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CommandHistory } from '@/features/fans/components/control/CommandHistory';
import { FanControlPanel } from '@/features/fans/components/control/FanControlPanel';
import { FanFaultInformation } from '@/features/fans/components/detail/FanFaultInformation';
import { FanOperatingHistory } from '@/features/fans/components/detail/FanOperatingHistory';
import { FanTechnicalInformation } from '@/features/fans/components/detail/FanTechnicalInformation';
import { FanTelemetryChart } from '@/features/fans/components/detail/FanTelemetryChart';
import { FanVisualization } from '@/features/fans/components/detail/FanVisualization';
import { FAN_DETAIL_TABS } from '@/features/fans/constants/fanDetailTabs';

/**
 * URL-synchronized tabs for FanDetailPage.
 */
export function FanDetailTabs({
  activeTab,
  onTabChange,
  fan,
  barn,
  telemetry,
  commands,
  commandsLoading,
  commandsError,
  onRetryCommands,
  history,
  historyLoading,
  historyError,
  onRetryHistory,
  timeRange,
  onTimeRangeChange,
  barnRunningCount,
}) {
  return (
    <Tabs value={activeTab} onValueChange={onTabChange}>
      <TabsList
        aria-label="Phân mục chi tiết quạt"
        className="w-full justify-start overflow-x-auto"
      >
        {FAN_DETAIL_TABS.map((tab) => (
          <TabsTrigger key={tab.value} value={tab.value}>
            {tab.label}
          </TabsTrigger>
        ))}
      </TabsList>

      <TabsContent value="control">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-5">
            <FanVisualization fan={fan} telemetry={telemetry} />
          </div>
          <div className="min-w-0 lg:col-span-7">
            <FanControlPanel
              fan={fan}
              telemetry={telemetry}
              commands={commands}
              barnRunningCount={barnRunningCount}
            />
          </div>
        </div>
      </TabsContent>

      <TabsContent value="history">
        <div className="space-y-5">
          <FanTelemetryChart
            fan={fan}
            history={history}
            timeRange={timeRange}
            onTimeRangeChange={onTimeRangeChange}
            loading={historyLoading}
            isError={historyError}
            onRetry={onRetryHistory}
          />
          <FanOperatingHistory history={history} loading={historyLoading} />
        </div>
      </TabsContent>

      <TabsContent value="commands">
        <CommandHistory
          commands={commands}
          loading={commandsLoading}
          isError={commandsError}
          onRetry={onRetryCommands}
        />
      </TabsContent>

      <TabsContent value="specs">
        <div className="space-y-5">
          <FanTechnicalInformation fan={fan} barn={barn} />
          <FanFaultInformation telemetry={telemetry} history={history} />
        </div>
      </TabsContent>
    </Tabs>
  );
}
