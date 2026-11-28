import { SidebarNavGroup } from '@/components/layout/sidebar/SidebarNavGroup';
import { NAVIGATION_GROUPS } from '@/config/navigation';

/**
 * Scrollable navigation list consuming centralized NAVIGATION_GROUPS.
 */
export function SidebarNavigation({ collapsed = false, onItemSelect }) {
  return (
    <nav aria-label="Điều hướng chính" className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
      {NAVIGATION_GROUPS.map((group) => (
        <SidebarNavGroup
          key={group.id}
          group={group}
          collapsed={collapsed}
          onSelect={onItemSelect}
        />
      ))}
    </nav>
  );
}
