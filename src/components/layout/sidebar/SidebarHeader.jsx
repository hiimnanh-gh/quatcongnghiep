import { Link } from 'react-router-dom';
import { Brand } from '@/components/common/branding/Brand';
import { cn } from '@/utils/cnUtility';

/**
 * Top branding area of the Sidebar.
 * @param {object} props
 * @param {boolean} [props.collapsed]
 */
export function SidebarHeader({ collapsed = false }) {
  return (
    <div
      className={cn(
        'border-border-default flex h-[var(--header-height)] shrink-0 items-center border-b px-4',
        collapsed && 'justify-center px-2'
      )}
    >
      <Link
        to="/"
        aria-label="AgriVent — Trang chủ"
        className="flex min-w-0 items-center rounded-[var(--radius-sm)] focus-visible:outline-none"
      >
        <Brand compact={collapsed} size="default" />
      </Link>
    </div>
  );
}
