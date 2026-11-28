import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BarnActivityHistory } from '@/features/barns/components/detail/BarnActivityHistory';
import { BarnDeviceList } from '@/features/barns/components/detail/BarnDeviceList';
import { BarnEnergyOverview } from '@/features/barns/components/detail/BarnEnergyOverview';
import { BarnEnvironmentChart } from '@/features/barns/components/detail/BarnEnvironmentChart';
import { BarnInformation } from '@/features/barns/components/detail/BarnInformation';
import { BarnRecentAlerts } from '@/features/barns/components/detail/BarnRecentAlerts';
import { BarnSensorList } from '@/features/barns/components/detail/BarnSensorList';
import { BarnScada } from '@/features/barns/components/scada/BarnScada';

export const BARN_DETAIL_TABS = Object.freeze([
  { value: 'overview', label: 'Tổng quan' },
  { value: 'devices', label: 'Thiết bị' },
  { value: 'environment', label: 'Môi trường' },
  { value: 'energy', label: 'Điện năng' },
  { value: 'alerts', label: 'Cảnh báo' },
  { value: 'history', label: 'Lịch sử' },
  { value: 'info', label: 'Thông tin chuồng' },
]);

/**
 * URL-synchronized tabs for BarnDetailPage.
 */
export function BarnDetailTabs({ activeTab, onTabChange, detail }) {
  return (
    <Tabs value={activeTab} onValueChange={onTabChange}>
      <TabsList
        aria-label="Phân mục chi tiết chuồng nuôi"
        className="w-full justify-start overflow-x-auto"
      >
        {BARN_DETAIL_TABS.map((tab) => (
          <TabsTrigger key={tab.value} value={tab.value}>
            {tab.label}
          </TabsTrigger>
        ))}
      </TabsList>

      <TabsContent value="overview">
        <BarnScada
          layout={detail.layout}
          fans={detail.fans}
          fanTelemetry={detail.fanTelemetry}
          sensors={detail.sensors}
          sensorReadings={detail.sensorReadings}
          gateway={detail.gateway}
        />
      </TabsContent>

      <TabsContent value="devices">
        <BarnDeviceList
          fans={detail.fans}
          telemetryMap={detail.telemetryMap}
          loading={detail.fansQuery.isLoading && !detail.fansQuery.data}
          isError={detail.fansQuery.isError}
          onRetry={detail.fansQuery.refetch}
        />
      </TabsContent>

      <TabsContent value="environment">
        <div className="space-y-5">
          <BarnEnvironmentChart barn={detail.barn} sensors={detail.sensors} />
          <BarnSensorList
            sensors={detail.sensors}
            readingMap={detail.readingMap}
            loading={detail.sensorsQuery.isLoading && !detail.sensorsQuery.data}
            isError={detail.sensorsQuery.isError}
            onRetry={detail.sensorsQuery.refetch}
          />
        </div>
      </TabsContent>

      <TabsContent value="energy">
        <BarnEnergyOverview
          barnId={detail.barn?.id}
          hasPowerSupport={detail.kpis.hasPowerSupport}
          energySummary={detail.energySummary}
          summaryError={detail.energyQuery.isError}
          onRetrySummary={detail.energyQuery.refetch}
        />
      </TabsContent>

      <TabsContent value="alerts">
        <BarnRecentAlerts
          alerts={detail.alerts}
          loading={detail.alertsQuery.isLoading && !detail.alertsQuery.data}
          isError={detail.alertsQuery.isError}
          onRetry={detail.alertsQuery.refetch}
        />
      </TabsContent>

      <TabsContent value="history">
        <BarnActivityHistory
          activities={detail.barnAuditLogs}
          loading={detail.auditLogsQuery.isLoading && !detail.auditLogsQuery.data}
          isError={detail.auditLogsQuery.isError}
          onRetry={detail.auditLogsQuery.refetch}
        />
      </TabsContent>

      <TabsContent value="info">
        <BarnInformation barn={detail.barn} gateway={detail.gateway} />
      </TabsContent>
    </Tabs>
  );
}
