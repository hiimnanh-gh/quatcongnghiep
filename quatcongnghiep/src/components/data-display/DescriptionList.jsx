import { cn } from '@/utils/cnUtility';

/**
 * Semantic description list (<dl>) for structured technical and equipment details.
 * @param {object} props
 * @param {Array<{ key?: string, label: string, value: import('react').ReactNode, unit?: string, technical?: boolean }>} props.items
 * @param {1|2} [props.columns]
 * @param {'stacked'|'horizontal'} [props.variant]
 * @param {string} [props.className]
 */
export function DescriptionList({ items = [], columns = 1, variant = 'horizontal', className }) {
  return (
    <dl
      className={cn(
        'divide-border-default grid',
        columns === 2 ? 'grid-cols-1 gap-x-8 md:grid-cols-2' : 'grid-cols-1 divide-y',
        className
      )}
    >
      {items.map((item, index) => {
        const isMissing = item.value === null || item.value === undefined || item.value === '';
        return (
          <div
            key={item.key || `${item.label}-${index}`}
            className={cn(
              'py-2.5',
              variant === 'horizontal'
                ? 'flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-4'
                : 'space-y-1',
              columns === 2 && 'border-border-default border-b'
            )}
          >
            <dt className="text-text-secondary text-sm">{item.label}</dt>
            <dd
              className={cn(
                'text-sm font-medium break-words',
                isMissing ? 'text-text-muted' : 'text-text-primary',
                item.technical && 'font-technical'
              )}
            >
              {isMissing ? '—' : item.value}
              {!isMissing && item.unit ? ` ${item.unit}` : ''}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
