import { cn } from '@/utils/cnUtility';

/**
 * Reusable section heading with optional icon, description, and action area.
 * @param {object} props
 * @param {string} props.title
 * @param {string} [props.description]
 * @param {import('react').ReactNode} [props.icon]
 * @param {import('react').ReactNode} [props.actions]
 * @param {'h2'|'h3'|'h4'} [props.as]
 * @param {string} [props.className]
 */
export function SectionHeader({
  title,
  description,
  icon,
  actions,
  as: HeadingTag = 'h2',
  className,
}) {
  return (
    <div
      className={cn(
        'flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between',
        className
      )}
    >
      <div className="flex min-w-0 items-start gap-2.5">
        {icon && <span className="text-brand-primary mt-0.5 shrink-0">{icon}</span>}
        <div className="min-w-0 space-y-0.5">
          <HeadingTag className="text-section-title text-text-primary">{title}</HeadingTag>
          {description && <p className="text-text-secondary text-sm">{description}</p>}
        </div>
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
