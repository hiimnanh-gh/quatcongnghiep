import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { ToastContext } from '@/components/feedback/toastContext';
import { cn } from '@/utils/cnUtility';

const VARIANT_CONFIG = {
  success: {
    Icon: CheckCircle2,
    classes:
      'border-[var(--status-running-border)] bg-[var(--status-running-bg)] text-[var(--status-running-fg)]',
  },
  error: {
    Icon: XCircle,
    classes:
      'border-[var(--status-fault-border)] bg-[var(--status-fault-bg)] text-[var(--status-fault-fg)]',
  },
  warning: {
    Icon: AlertTriangle,
    classes:
      'border-[var(--status-warning-border)] bg-[var(--status-warning-bg)] text-[var(--status-warning-fg)]',
  },
  info: {
    Icon: Info,
    classes:
      'border-[var(--status-starting-border)] bg-[var(--status-starting-bg)] text-[var(--status-starting-fg)]',
  },
};

/**
 * Application-wide toast notification provider.
 * @param {{ children: import('react').ReactNode }} props
 */
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timersRef = useRef(new Map());

  const dismiss = useCallback((id) => {
    const timer = timersRef.current.get(id);
    if (timer) {
      window.clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
      timers.clear();
    };
  }, []);

  const toast = useCallback(
    ({ title, description, variant = 'info', duration = 4000 }) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { id, title, description, variant }]);

      if (duration > 0) {
        const timer = window.setTimeout(() => {
          dismiss(id);
        }, duration);
        timersRef.current.set(id, timer);
      }
      return id;
    },
    [dismiss]
  );

  const contextValue = useMemo(
    () => ({
      toast,
      success: (title, description) => toast({ title, description, variant: 'success' }),
      error: (title, description) => toast({ title, description, variant: 'error' }),
      warning: (title, description) => toast({ title, description, variant: 'warning' }),
      info: (title, description) => toast({ title, description, variant: 'info' }),
      dismiss,
    }),
    [toast, dismiss]
  );

  return (
    <ToastContext.Provider value={contextValue}>
      {children}
      <div
        aria-live="polite"
        aria-label="Thông báo"
        className="pointer-events-none fixed right-4 bottom-4 z-50 flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2"
      >
        {toasts.map((item) => {
          const config = VARIANT_CONFIG[item.variant] || VARIANT_CONFIG.info;
          const Icon = config.Icon;
          return (
            <div
              key={item.id}
              role="status"
              className={cn(
                'pointer-events-auto flex items-start gap-3 rounded-[var(--radius-md)] border p-3.5 shadow-[var(--shadow-dropdown)]',
                config.classes
              )}
            >
              <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <div className="min-w-0 flex-1 space-y-0.5">
                <p className="text-text-primary text-sm font-semibold">{item.title}</p>
                {item.description && (
                  <p className="text-text-secondary text-xs leading-relaxed">{item.description}</p>
                )}
              </div>
              <button
                type="button"
                aria-label="Đóng thông báo"
                onClick={() => dismiss(item.id)}
                className="text-text-muted hover:text-text-primary rounded p-0.5 transition-colors"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}
