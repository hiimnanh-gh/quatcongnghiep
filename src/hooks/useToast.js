import { useContext } from 'react';
import { ToastContext } from '@/components/feedback/toastContext';

/**
 * Trigger application-wide toast notifications.
 * @returns {{
 *   toast: (options: { title: string, description?: string, variant?: 'success'|'error'|'warning'|'info', duration?: number }) => string,
 *   success: (title: string, description?: string) => string,
 *   error: (title: string, description?: string) => string,
 *   warning: (title: string, description?: string) => string,
 *   info: (title: string, description?: string) => string,
 *   dismiss: (id: string) => void
 * }}
 */
export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}
