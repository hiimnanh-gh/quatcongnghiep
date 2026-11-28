import { ConnectionIndicator } from '@/components/common/ConnectionIndicator';
import { SidebarCollapseButton } from '@/components/layout/sidebar/SidebarCollapseButton';
import { Badge } from '@/components/ui/badge';
import { envConfig } from '@/config/envConfig';
import { cn } from '@/utils/cnUtility';

/**
 * Sidebar footer displaying Gateway connection indicator, data mode, version, and collapse control.
 */
export function SidebarFooter({
  collapsed = false,
  onToggleCollapse,
  gatewayStatus = 'disconnected',
  version = 'v0.1.0-dev',
}) {
  return (
    <div
      className={cn(
        'border-border-default shrink-0 border-t p-3',
        collapsed ? 'flex flex-col items-center gap-2' : 'space-y-2'
      )}
    >
      {!collapsed && envConfig.VITE_USE_MOCK_DATA && (
        <Badge variant="warning" className="w-full justify-center py-1 text-[11px]">
          Dữ liệu mô phỏng
        </Badge>
      )}

      <div
        className={cn(
          'bg-bg-muted flex items-center rounded-[var(--radius-md)] px-2.5 py-2',
          collapsed ? 'justify-center' : 'justify-between gap-2'
        )}
      >
        <ConnectionIndicator status={gatewayStatus} showLabel={!collapsed} size="sm" />
      </div>

      <div className={cn('flex items-center', collapsed ? 'justify-center' : 'justify-between')}>
        {!collapsed && (
          <span className="font-technical text-text-muted text-[11px]">Gateway • {version}</span>
        )}
        {onToggleCollapse && (
          <SidebarCollapseButton collapsed={collapsed} onToggle={onToggleCollapse} />
        )}
      </div>
    </div>
  );
}
