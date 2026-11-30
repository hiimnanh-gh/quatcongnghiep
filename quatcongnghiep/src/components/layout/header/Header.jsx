import { Breadcrumbs } from '@/components/layout/header/Breadcrumbs';
import { HeaderActions } from '@/components/layout/header/HeaderActions';
import { MobileMenuButton } from '@/components/layout/mobile/MobileMenuButton';
import { SidebarCollapseButton } from '@/components/layout/sidebar/SidebarCollapseButton';
import { useUiStore } from '@/stores/uiStore';
import { cn } from '@/utils/cnUtility';

/**
 * Sticky global application Header (~64px height).
 */
export function Header({
  breadcrumbs,
  farms = [],
  selectedFarmId = '',
  onFarmChange,
  connectionStatus = 'disconnected',
  lastSeen,
  notifications = [],
  user,
  className,
}) {
  const sidebarCollapsed = useUiStore((state) => state.sidebarCollapsed);
  const toggleSidebar = useUiStore((state) => state.toggleSidebar);

  return (
    <header
      className={cn(
        'border-border-default bg-bg-header sticky top-0 z-30 flex h-[var(--header-height)] w-full shrink-0 items-center justify-between gap-3 border-b px-4 md:px-5 lg:px-6',
        className
      )}
    >
      <div className="flex min-w-0 items-center gap-2 sm:gap-3">
        <MobileMenuButton className="lg:hidden" />
        <SidebarCollapseButton
          collapsed={sidebarCollapsed}
          onToggle={toggleSidebar}
          className="hidden lg:inline-flex"
        />
        <Breadcrumbs items={breadcrumbs} />
      </div>

      <HeaderActions
        farms={farms}
        selectedFarmId={selectedFarmId}
        onFarmChange={onFarmChange}
        connectionStatus={connectionStatus}
        lastSeen={lastSeen}
        notifications={notifications}
        user={user}
      />
    </header>
  );
}
