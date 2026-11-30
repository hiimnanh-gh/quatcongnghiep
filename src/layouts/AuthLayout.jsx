import { Outlet } from 'react-router-dom';

/**
 * Clean authentication layout without application navigation.
 */
export function AuthLayout({ children }) {
  return (
    <div className="bg-bg-canvas text-text-primary flex min-h-screen flex-col justify-center p-4 sm:p-6">
      <main className="mx-auto flex w-full max-w-5xl items-center justify-center">
        {children || <Outlet />}
      </main>
    </div>
  );
}
