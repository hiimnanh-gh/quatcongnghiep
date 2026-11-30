import { ResponsiveContainer } from 'recharts';
import { ChartEmptyState } from '@/components/charts/ChartEmptyState';
import { ChartLoadingState } from '@/components/charts/ChartLoadingState';
import { CardContainer } from '@/components/data-display/CardContainer';

/**
 * Shared responsive container for Recharts visualizations with loading, empty, and accessible states.
 * @param {object} props
 * @param {string} [props.title]
 * @param {string} [props.description]
 * @param {import('react').ReactNode} [props.actions]
 * @param {boolean} [props.loading]
 * @param {boolean} [props.isEmpty]
 * @param {number} [props.height]
 * @param {string} [props.ariaLabel]
 * @param {import('react').ReactNode} [props.footer]
 * @param {import('react').ReactNode} props.children
 * @param {string} [props.className]
 */
export function ChartContainer({
  title,
  description,
  actions,
  loading = false,
  isEmpty = false,
  height = 280,
  ariaLabel,
  footer,
  children,
  className,
}) {
  return (
    <CardContainer
      title={title}
      description={description}
      actions={actions}
      footer={footer}
      className={className}
    >
      {loading ? (
        <ChartLoadingState height={height} />
      ) : isEmpty ? (
        <ChartEmptyState />
      ) : (
        <div role="img" aria-label={ariaLabel || title || 'Biểu đồ dữ liệu'} style={{ height }}>
          <ResponsiveContainer width="100%" height="100%">
            {children}
          </ResponsiveContainer>
        </div>
      )}
    </CardContainer>
  );
}
