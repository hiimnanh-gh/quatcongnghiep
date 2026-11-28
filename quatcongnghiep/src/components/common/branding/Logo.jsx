import { cn } from '@/utils/cnUtility';

const SIZE_CLASSES = {
  sm: 'h-7 w-7',
  default: 'h-9 w-9',
  lg: 'h-11 w-11',
};

/**
 * Minimal AgriVent SVG logo combining a ventilation fan symbol with a clean IoT mark.
 * @param {object} props
 * @param {'sm'|'default'|'lg'} [props.size]
 * @param {string} [props.className]
 */
export function Logo({ size = 'default', className }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={cn('shrink-0', SIZE_CLASSES[size] || SIZE_CLASSES.default, className)}
    >
      <rect width="32" height="32" rx="8" fill="var(--brand-primary)" />
      <circle
        cx="16"
        cy="16"
        r="10"
        stroke="var(--brand-primary-foreground)"
        strokeOpacity="0.35"
        strokeWidth="1.5"
      />
      <path
        d="M16 16C16 11.5 19.2 8.2 22.5 9.8C24.5 10.8 23.2 14.5 16 16Z"
        fill="var(--brand-primary-foreground)"
      />
      <path
        d="M16 16C20.5 16 23.8 19.2 22.2 22.5C21.2 24.5 17.5 23.2 16 16Z"
        fill="var(--brand-primary-foreground)"
      />
      <path
        d="M16 16C16 20.5 12.8 23.8 9.5 22.2C7.5 21.2 8.8 17.5 16 16Z"
        fill="var(--brand-primary-foreground)"
      />
      <path
        d="M16 16C11.5 16 8.2 12.8 9.8 9.5C10.8 7.5 14.5 8.8 16 16Z"
        fill="var(--brand-primary-foreground)"
      />
      <circle
        cx="16"
        cy="16"
        r="2.4"
        fill="var(--brand-accent)"
        stroke="var(--brand-primary-foreground)"
        strokeWidth="1.2"
      />
    </svg>
  );
}
