import { Header } from '@/components/layout/header/Header';
import { MainContent } from '@/components/layout/MainContent';
import { MobileSidebar } from '@/components/layout/mobile/MobileSidebar';
import { Sidebar } from '@/components/layout/sidebar/Sidebar';

/**
 * Core application shell composing desktop Sidebar, mobile drawer, sticky Header, and MainContent.
 */
export function AppShell({
  children,
  breadcrumbs,
  farms = [],
  selectedFarmId = '',
  onFarmChange,
  connectionStatus = 'disconnected',
  gatewayStatus,
  gatewaySummary,
  lastSeen,
  notifications = [],
  user,
}) {
  const resolvedGatewayStatus = gatewayStatus || connectionStatus;

  return (
    <div className="bg-bg-canvas text-text-primary flex min-h-screen w-full">
      <Sidebar gatewayStatus={resolvedGatewayStatus} gatewaySummary={gatewaySummary} />
      <MobileSidebar gatewayStatus={resolvedGatewayStatus} gatewaySummary={gatewaySummary} />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          breadcrumbs={breadcrumbs}
          farms={farms}
          selectedFarmId={selectedFarmId}
          onFarmChange={onFarmChange}
          connectionStatus={connectionStatus}
          lastSeen={lastSeen}
          notifications={notifications}
          user={user}
        />
        <MainContent>{children}</MainContent>
      </div>
    </div>
  );
}
