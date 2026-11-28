import { cn } from '@/utils/cnUtility';

const COLUMN_CLASSES = {
  2: 'grid-cols-1 sm:grid-cols-2',
  3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
  4: 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-4',
  6: 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-6',
};

const GAP_CLASSES = {
  sm: 'gap-3',
  default: 'gap-4 md:gap-5',
  lg: 'gap-6',
};

/**
 * Responsive CSS Grid container for MetricCard components.
 * @param {object} props
 * @param {2|3|4|6} [props.columns]
 * @param {'sm'|'default'|'lg'} [props.gap]
 * @param {string} [props.className]
 * @param {import('react').ReactNode} props.children
 */
export function MetricGrid({ columns = 4, gap = 'default', className, children }) {
  return (
    <div
      className={cn(
        'grid',
        COLUMN_CLASSES[columns] || COLUMN_CLASSES[4],
        GAP_CLASSES[gap] || GAP_CLASSES.default,
        className
      )}
    >
      {children}
    </div>
  );
}
