import { SidebarFooter } from '@/components/layout/sidebar/SidebarFooter';
import { SidebarHeader } from '@/components/layout/sidebar/SidebarHeader';
import { SidebarNavigation } from '@/components/layout/sidebar/SidebarNavigation';
import { useUiStore } from '@/stores/uiStore';
import { cn } from '@/utils/cnUtility';

/**
 * Sticky full-height desktop Sidebar with persistent collapse state.
 */
export function Sidebar({ gatewayStatus = 'disconnected', gatewaySummary }) {
  const collapsed = useUiStore((state) => state.sidebarCollapsed);
  const toggleSidebar = useUiStore((state) => state.toggleSidebar);

  return (
    <aside
      aria-label="Thanh điều hướng bên"
      style={{
        width: collapsed ? 'var(--sidebar-width-collapsed)' : 'var(--sidebar-width-expanded)',
      }}
      className={cn(
        'border-border-default bg-bg-sidebar sticky top-0 hidden h-screen shrink-0 flex-col border-r transition-[width] duration-[var(--transition-standard)] lg:flex'
      )}
    >
      <SidebarHeader collapsed={collapsed} />
      <SidebarNavigation collapsed={collapsed} />
      <SidebarFooter
        collapsed={collapsed}
        onToggleCollapse={toggleSidebar}
        gatewayStatus={gatewayStatus}
        gatewaySummary={gatewaySummary}
      />
    </aside>
  );
}
