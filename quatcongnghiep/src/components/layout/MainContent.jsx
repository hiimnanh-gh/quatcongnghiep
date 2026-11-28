import { cn } from '@/utils/cnUtility';

/**
 * Responsive main content wrapper with consistent design-system padding.
 * @param {{ children: import('react').ReactNode, className?: string }} props
 */
export function MainContent({ children, className }) {
  return (
    <main
      className={cn(
        'min-w-0 flex-1 p-[var(--content-padding-mobile)] md:p-[var(--content-padding-tablet)] lg:p-[var(--content-padding-desktop)]',
        className
      )}
    >
      <div className="mx-auto w-full max-w-[1600px]">{children}</div>
    </main>
  );
}
