import { SidebarNavItem } from '@/components/layout/sidebar/SidebarNavItem';
import { cn } from '@/utils/cnUtility';

/**
 * Navigation group inside SidebarNavigation.
 */
export function SidebarNavGroup({ group, collapsed = false, onSelect }) {
  return (
    <div className="space-y-1">
      {!collapsed && (
        <p className="text-text-muted px-3 pb-1 text-[11px] font-semibold tracking-wider uppercase">
          {group.label}
        </p>
      )}
      <div
        className={cn(
          'space-y-1',
          collapsed && 'border-border-default border-t pt-2 first:border-t-0 first:pt-0'
        )}
      >
        {group.items.map((item) => (
          <SidebarNavItem key={item.id} item={item} collapsed={collapsed} onSelect={onSelect} />
        ))}
      </div>
    </div>
  );
}
