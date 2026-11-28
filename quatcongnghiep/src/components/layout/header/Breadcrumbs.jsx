import { ChevronRight } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { findNavigationItemByPath, NAVIGATION_GROUPS } from '@/config/navigation';
import { cn } from '@/utils/cnUtility';

/**
 * Global header breadcrumbs derived from centralized navigation config or explicit items.
 * @param {object} props
 * @param {Array<{ label: string, path?: string }>} [props.items]
 * @param {string} [props.className]
 */
export function Breadcrumbs({ items, className }) {
  const { pathname } = useLocation();

  const resolvedItems = (() => {
    if (Array.isArray(items) && items.length > 0) {
      return items;
    }
    const navItem = findNavigationItemByPath(pathname);
    if (!navItem) {
      return [{ label: 'AgriVent', path: '/' }, { label: 'Tổng quan' }];
    }
    const group = NAVIGATION_GROUPS.find((g) => g.id === navItem.group);
    return [
      { label: group ? group.label : 'AgriVent' },
      { label: navItem.label, path: navItem.path },
    ];
  })();

  return (
    <nav aria-label="Đường dẫn hiện tại" className={cn('min-w-0', className)}>
      <ol className="text-text-muted flex items-center gap-1.5 truncate text-xs sm:text-sm">
        {resolvedItems.map((item, idx) => {
          const isLast = idx === resolvedItems.length - 1;
          return (
            <li key={`${item.label}-${idx}`} className="inline-flex min-w-0 items-center gap-1.5">
              {idx > 0 && <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
              {item.path && !isLast ? (
                <Link to={item.path} className="hover:text-text-primary truncate transition-colors">
                  {item.label}
                </Link>
              ) : (
                <span
                  className={cn(
                    'truncate',
                    isLast ? 'text-text-primary font-semibold' : 'text-text-muted'
                  )}
                >
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
