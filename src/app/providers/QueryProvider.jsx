import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from '@/config/queryClient';

/**
 * Application-wide TanStack Query provider.
 * @param {{ children: import('react').ReactNode }} props
 */
export function QueryProvider({ children }) {
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
