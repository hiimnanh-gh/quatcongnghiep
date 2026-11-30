import { PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { IconButton } from '@/components/ui/icon-button';
import { cn } from '@/utils/cnUtility';

/**
 * Toggle button for expanding or collapsing the desktop Sidebar.
 * @param {object} props
 * @param {boolean} props.collapsed
 * @param {() => void} props.onToggle
 * @param {string} [props.className]
 */
export function SidebarCollapseButton({ collapsed, onToggle, className }) {
  const label = collapsed ? 'Mở rộng thanh điều hướng' : 'Thu gọn thanh điều hướng';

  return (
    <IconButton
      ariaLabel={label}
      title={label}
      variant="ghost"
      onClick={onToggle}
      className={cn('h-9 w-9 min-h-0 min-w-0', className)}
    >
      {collapsed ? (
        <PanelLeftOpen className="h-4.5 w-4.5" />
      ) : (
        <PanelLeftClose className="h-4.5 w-4.5" />
      )}
    </IconButton>
  );
}
