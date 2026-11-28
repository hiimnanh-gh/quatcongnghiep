import { useState } from 'react';
import { Check, Copy, X } from 'lucide-react';
import { IconButton } from '@/components/ui/icon-button';
import { cn } from '@/utils/cnUtility';

/**
 * Single label-value information row with optional engineering unit and clipboard copy.
 * @param {object} props
 * @param {string} props.label
 * @param {import('react').ReactNode} [props.value]
 * @param {string} [props.unit]
 * @param {import('react').ReactNode} [props.icon]
 * @param {boolean} [props.technical]
 * @param {boolean} [props.copyable]
 * @param {string} [props.valueClassName]
 * @param {string} [props.className]
 */
export function InfoRow({
  label,
  value,
  unit,
  icon,
  technical = false,
  copyable = false,
  valueClassName,
  className,
}) {
  const [copyState, setCopyState] = useState('idle');

  const isMissing = value === null || value === undefined || value === '';
  const displayValue = isMissing ? '—' : value;
  const copyText =
    !isMissing && (typeof value === 'string' || typeof value === 'number') ? String(value) : null;

  const handleCopy = async () => {
    if (!copyText) return;
    try {
      if (!navigator?.clipboard?.writeText) {
        setCopyState('error');
        return;
      }
      await navigator.clipboard.writeText(copyText);
      setCopyState('copied');
      window.setTimeout(() => setCopyState('idle'), 2000);
    } catch {
      setCopyState('error');
      window.setTimeout(() => setCopyState('idle'), 2000);
    }
  };

  return (
    <div
      className={cn(
        'flex flex-col gap-1 py-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4',
        className
      )}
    >
      <div className="text-text-secondary flex items-center gap-2 text-sm">
        {icon && <span className="text-text-muted shrink-0">{icon}</span>}
        <span>{label}</span>
      </div>

      <div className="flex min-w-0 items-center gap-2 sm:justify-end">
        <span
          className={cn(
            'text-sm font-medium break-words',
            isMissing ? 'text-text-muted' : 'text-text-primary',
            technical && 'font-technical',
            valueClassName
          )}
        >
          {displayValue}
          {!isMissing && unit ? ` ${unit}` : ''}
        </span>

        {copyable && copyText && (
          <IconButton
            ariaLabel={
              copyState === 'copied'
                ? `Đã sao chép ${label}`
                : copyState === 'error'
                  ? `Không thể sao chép ${label}`
                  : `Sao chép ${label}`
            }
            onClick={handleCopy}
            className="h-7 w-7 min-h-0 min-w-0"
          >
            {copyState === 'copied' ? (
              <Check className="text-status-running h-3.5 w-3.5" aria-hidden="true" />
            ) : copyState === 'error' ? (
              <X className="text-status-fault h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </IconButton>
        )}
      </div>
    </div>
  );
}
