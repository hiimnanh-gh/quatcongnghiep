import { ArrowDown, ArrowUp, Minus } from 'lucide-react';
import { cn } from '@/utils/cnUtility';
import { formatNumber } from '@/utils/formatNumber';

const DIRECTION_ICONS = {
  up: ArrowUp,
  down: ArrowDown,
  unchanged: Minus,
};

const SENTIMENT_CLASSES = {
  positive: 'text-[var(--status-running-fg)]',
  negative: 'text-[var(--status-fault-fg)]',
  neutral: 'text-text-secondary',
};

/**
 * Trend indicator keeping direction (up/down/unchanged) independent of sentiment (positive/negative/neutral).
 * @param {object} props
 * @param {'up'|'down'|'unchanged'} [props.direction]
 * @param {number|string|null|undefined} [props.value]
 * @param {string} [props.unit]
 * @param {string} [props.comparisonLabel]
 * @param {'positive'|'negative'|'neutral'} [props.sentiment]
 * @param {boolean} [props.showIcon]
 * @param {string} [props.className]
 */
export function TrendIndicator({
  direction = 'unchanged',
  value,
  unit = '',
  comparisonLabel,
  sentiment = 'neutral',
  showIcon = true,
  className,
}) {
  const Icon = DIRECTION_ICONS[direction] || Minus;
  const formattedValue =
    value !== null && value !== undefined && value !== ''
      ? formatNumber(value, { fallback: '' })
      : '';

  return (
    <span
      className={cn(
        'inline-flex flex-wrap items-center gap-1 text-xs font-medium tabular-nums',
        SENTIMENT_CLASSES[sentiment] || SENTIMENT_CLASSES.neutral,
        className
      )}
    >
      {showIcon && <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
      {formattedValue && (
        <span>
          {formattedValue}
          {unit ? ` ${unit}` : ''}
        </span>
      )}
      {comparisonLabel && <span className="text-text-muted font-normal">{comparisonLabel}</span>}
    </span>
  );
}
