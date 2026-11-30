import { ChevronRight } from 'lucide-react';
import { cn } from '@/utils/cnUtility';

/**
 * Standardized page header with optional breadcrumbs, icon, description, and action slots.
 * @param {object} props
 * @param {string} props.title
 * @param {string} [props.description]
 * @param {Array<{ label: string, href?: string }>|import('react').ReactNode} [props.breadcrumbs]
 * @param {import('react').ReactNode} [props.icon]
 * @param {import('react').ReactNode} [props.actions]
 * @param {import('react').ReactNode} [props.secondaryActions]
 * @param {import('react').ReactNode} [props.children]
 * @param {string} [props.className]
 */
export function PageHeader({
  title,
  description,
  breadcrumbs,
  icon,
  actions,
  secondaryActions,
  children,
  className,
}) {
  const renderBreadcrumbs = () => {
    if (!breadcrumbs) return null;
    if (!Array.isArray(breadcrumbs)) {
      return <div className="mb-2">{breadcrumbs}</div>;
    }
    if (breadcrumbs.length === 0) return null;

    return (
      <nav aria-label="Điều hướng phân cấp" className="mb-2">
        <ol className="text-text-muted flex flex-wrap items-center gap-1.5 text-xs">
          {breadcrumbs.map((crumb, index) => {
            const isLast = index === breadcrumbs.length - 1;
            return (
              <li key={`${crumb.label}-${index}`} className="inline-flex items-center gap-1.5">
                {index > 0 && <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />}
                {crumb.href && !isLast ? (
                  <a href={crumb.href} className="hover:text-text-primary transition-colors">
                    {crumb.label}
                  </a>
                ) : (
                  <span className={isLast ? 'text-text-secondary font-medium' : undefined}>
                    {crumb.label}
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    );
  };

  return (
    <header className={cn('space-y-3', className)}>
      {renderBreadcrumbs()}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          {icon && (
            <div className="border-border-default bg-bg-surface text-brand-primary mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-md)] border">
              {icon}
            </div>
          )}
          <div className="min-w-0 space-y-1">
            <h1 className="text-page-title text-text-primary break-words">{title}</h1>
            {description && (
              <p className="text-text-secondary text-sm leading-relaxed">{description}</p>
            )}
          </div>
        </div>

        {(secondaryActions || actions) && (
          <div className="flex shrink-0 flex-wrap items-center gap-2 sm:justify-end">
            {secondaryActions}
            {actions}
          </div>
        )}
      </div>
      {children}
    </header>
  );
}
