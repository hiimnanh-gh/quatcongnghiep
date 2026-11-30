import { BrowserRouter } from 'react-router-dom';
import { QueryProvider } from '@/app/providers/QueryProvider';
import { ThemeProvider } from '@/app/providers/ThemeProvider';
import { ErrorBoundary } from '@/components/feedback/ErrorBoundary';
import { ToastProvider } from '@/components/feedback/ToastProvider';
import { TooltipProvider } from '@/components/ui/tooltip';

/**
 * Root application providers: ErrorBoundary, Theme, TanStack Query, Toast, Tooltip, and Router.
 * @param {{ children: import('react').ReactNode }} props
 */
export function AppProviders({ children }) {
  return (
    <ErrorBoundary onReset={() => window.location.reload()}>
      <ThemeProvider>
        <QueryProvider>
          <ToastProvider>
            <TooltipProvider delayDuration={200}>
              <BrowserRouter>{children}</BrowserRouter>
            </TooltipProvider>
          </ToastProvider>
        </QueryProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
