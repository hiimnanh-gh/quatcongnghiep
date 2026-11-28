import { Navigate, Route, Routes } from 'react-router-dom';
import { DesignSystemPreview } from '@/pages/DesignSystemPreview';
import { ShellPreviewPage } from '@/pages/ShellPreviewPage';

/**
 * Application route configuration.
 */
export function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<ShellPreviewPage />} />
      {import.meta.env.DEV && (
        <Route path="/_dev/design-system" element={<DesignSystemPreview />} />
      )}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
