import { Outlet } from 'react-router-dom';
import { Brand } from '@/components/common/branding/Brand';

/**
 * Minimal layout for system utility and error pages.
 */
export function MinimalLayout({ children }) {
  return (
    <div className="bg-bg-canvas text-text-primary flex min-h-screen flex-col p-4 sm:p-6">
      <header className="mb-6">
        <Brand size="sm" showTagline={false} />
      </header>
      <main className="mx-auto flex w-full max-w-3xl flex-1 items-center justify-center">
        {children || <Outlet />}
      </main>
    </div>
  );
}
