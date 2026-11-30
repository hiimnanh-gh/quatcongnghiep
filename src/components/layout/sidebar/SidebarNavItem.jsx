import { NavLink } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/utils/cnUtility';

/**
 * Single navigation item inside SidebarNavigation using React Router NavLink.
 * Keeps parent item highlighted on nested detail routes (e.g. /fans/FAN-A01).
 */
export function SidebarNavItem({ item, collapsed = false, onSelect }) {
  const Icon = item.icon;

  const linkNode = (
    <NavLink
      to={item.path}
      end={false}
      onClick={() => onSelect?.(item)}
      className={({ isActive }) =>
        cn(
          'transition-interactive flex h-10 items-center gap-3 rounded-[var(--radius-md)] px-3 text-sm font-medium',
          collapsed && 'justify-center px-2',
          isActive
            ? 'bg-brand-primary-subtle text-brand-primary font-semibold'
            : 'text-text-secondary hover:bg-bg-hover hover:text-text-primary'
        )
      }
    >
      <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
      {!collapsed && <span className="min-w-0 flex-1 truncate">{item.label}</span>}
      {!collapsed && typeof item.notificationCount === 'number' && item.notificationCount > 0 && (
        <Badge variant="destructive" className="px-1.5 py-0 text-[11px]">
          {item.notificationCount}
        </Badge>
      )}
    </NavLink>
  );

  if (!collapsed) {
    return linkNode;
  }

  return (
    <TooltipProvider delayDuration={150}>
      <Tooltip>
        <TooltipTrigger asChild>{linkNode}</TooltipTrigger>
        <TooltipContent side="right">{item.label}</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
