import { Cpu, HelpCircle, Radio, SlidersHorizontal } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { OPERATING_MODE_CONFIG } from '@/constants/presentationStatus';
import { cn } from '@/utils/cnUtility';

const MODE_ICONS = {
  AUTO: Cpu,
  REMOTE: Radio,
  LOCAL: SlidersHorizontal,
  UNKNOWN: HelpCircle,
};

/**
 * Read-only operating mode badge (AUTO, REMOTE, LOCAL, UNKNOWN).
 * @param {object} props
 * @param {'AUTO'|'REMOTE'|'LOCAL'|'UNKNOWN'} [props.mode]
 * @param {boolean} [props.showIcon]
 * @param {boolean} [props.showDescription]
 * @param {'sm'|'default'} [props.size]
 * @param {string} [props.className]
 */
export function ModeBadge({
  mode = 'UNKNOWN',
  showIcon = true,
  showDescription = false,
  size = 'default',
  className,
}) {
  const key = typeof mode === 'string' ? mode.toUpperCase() : 'UNKNOWN';
  const config = OPERATING_MODE_CONFIG[key] || OPERATING_MODE_CONFIG.UNKNOWN;
  const Icon = MODE_ICONS[config.id] || HelpCircle;

  const badge = (
    <Badge
      variant={config.badgeVariant}
      className={cn(size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-0.5 text-xs', className)}
    >
      {showIcon && <Icon aria-hidden="true" />}
      <span>{config.label}</span>
    </Badge>
  );

  if (!showDescription) {
    return badge;
  }

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>{badge}</TooltipTrigger>
        <TooltipContent>{config.description}</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
