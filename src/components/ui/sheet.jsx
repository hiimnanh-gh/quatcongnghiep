import * as DialogPrimitive from '@radix-ui/react-dialog';
import { cva } from 'class-variance-authority';
import { X } from 'lucide-react';
import { cn } from '@/utils/cnUtility';

export const Sheet = DialogPrimitive.Root;
export const SheetTrigger = DialogPrimitive.Trigger;
export const SheetClose = DialogPrimitive.Close;

const sheetVariants = cva(
  'fixed z-50 flex flex-col gap-4 border-border-default bg-bg-elevated text-text-primary p-6 shadow-[var(--shadow-dialog)] overflow-y-auto transition-transform duration-[var(--transition-standard)]',
  {
    variants: {
      side: {
        top: 'inset-x-0 top-0 max-h-[85vh] border-b',
        bottom: 'inset-x-0 bottom-0 max-h-[85vh] border-t',
        left: 'inset-y-0 left-0 h-full w-3/4 max-w-sm border-r',
        right: 'inset-y-0 right-0 h-full w-3/4 max-w-md border-l',
      },
    },
    defaultVariants: {
      side: 'right',
    },
  }
);

export function SheetOverlay({ className, ...props }) {
  return (
    <DialogPrimitive.Overlay
      className={cn('fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-[1px]', className)}
      {...props}
    />
  );
}

export function SheetContent({ side = 'right', className, children, ...props }) {
  return (
    <DialogPrimitive.Portal>
      <SheetOverlay />
      <DialogPrimitive.Content className={cn(sheetVariants({ side }), className)} {...props}>
        {children}
        <DialogPrimitive.Close
          aria-label="Đóng ngăn kéo"
          className="text-text-muted hover:bg-bg-hover hover:text-text-primary absolute top-4 right-4 inline-flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] transition-colors"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </DialogPrimitive.Close>
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}

export function SheetHeader({ className, ...props }) {
  return <div className={cn('flex flex-col gap-1.5 pr-8 text-left', className)} {...props} />;
}

export function SheetFooter({ className, ...props }) {
  return (
    <div
      className={cn(
        'mt-auto flex flex-col-reverse gap-2 pt-4 sm:flex-row sm:justify-end',
        className
      )}
      {...props}
    />
  );
}

export function SheetTitle({ className, ...props }) {
  return (
    <DialogPrimitive.Title
      className={cn('text-section-title text-text-primary', className)}
      {...props}
    />
  );
}

export function SheetDescription({ className, ...props }) {
  return (
    <DialogPrimitive.Description
      className={cn('text-text-secondary text-sm leading-relaxed', className)}
      {...props}
    />
  );
}
