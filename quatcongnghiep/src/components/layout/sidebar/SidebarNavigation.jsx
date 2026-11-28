import { useLocation } from 'react-router-dom';
import { SidebarNavGroup } from '@/components/layout/sidebar/SidebarNavGroup';
import { NAVIGATION_GROUPS } from '@/config/navigation';

/**
 * Scrollable navigation list consuming centralized NAVIGATION_GROUPS.
 * @param {object} props
 * @param {boolean} [props.collapsed]
 * @param {() => void} [props.onItemSelect]
 */
export function SidebarNavigation({ collapsed = false, onItemSelect }) {
  const { pathname } = useLocation();

  return (
    <nav aria-label="Điều hướng chính" className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
      {NAVIGATION_GROUPS.map((group) => (
        <SidebarNavGroup
          key={group.id}
          group={group}
          activePath={pathname}
          collapsed={collapsed}
          onSelect={onItemSelect}
        />
      ))}
    </nav>
  );
}
