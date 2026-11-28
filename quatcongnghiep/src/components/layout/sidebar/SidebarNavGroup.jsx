import { SidebarNavItem } from '@/components/layout/sidebar/SidebarNavItem';
import { cn } from '@/utils/cnUtility';

/**
 * Navigation group inside SidebarNavigation.
 * @param {object} props
 * @param {object} props.group
 * @param {string} props.activePath
 * @param {boolean} [props.collapsed]
 * @param {() => void} [props.onSelect]
 */
export function SidebarNavGroup({ group, activePath, collapsed = false, onSelect }) {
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
        {group.items.map((item) => {
          const isActive =
            activePath === item.path ||
            (activePath === '/' && item.id === 'dashboard') ||
            activePath.startsWith(`${item.path}/`);
          return (
            <SidebarNavItem
              key={item.id}
              item={item}
              active={isActive}
              collapsed={collapsed}
              onSelect={onSelect}
            />
          );
        })}
      </div>
    </div>
  );
}
