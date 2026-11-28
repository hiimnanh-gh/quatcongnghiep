import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/utils/cnUtility';

/**
 * Single navigation item inside SidebarNavigation, with collapsed tooltip support.
 * @param {object} props
 * @param {object} props.item
 * @param {boolean} [props.active]
 * @param {boolean} [props.collapsed]
 * @param {() => void} [props.onSelect]
 */
export function SidebarNavItem({ item, active = false, collapsed = false, onSelect }) {
  const Icon = item.icon;

  const linkNode = (
    <Link
      to={item.path}
      onClick={() => onSelect?.(item)}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'transition-interactive flex h-10 items-center gap-3 rounded-[var(--radius-md)] px-3 text-sm font-medium',
        collapsed && 'justify-center px-2',
        active
          ? 'bg-brand-primary-subtle text-brand-primary font-semibold'
          : 'text-text-secondary hover:bg-bg-hover hover:text-text-primary'
      )}
    >
      <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
      {!collapsed && <span className="min-w-0 flex-1 truncate">{item.label}</span>}
      {!collapsed && typeof item.notificationCount === 'number' && item.notificationCount > 0 && (
        <Badge variant="destructive" className="px-1.5 py-0 text-[11px]">
          {item.notificationCount}
        </Badge>
      )}
    </Link>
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
