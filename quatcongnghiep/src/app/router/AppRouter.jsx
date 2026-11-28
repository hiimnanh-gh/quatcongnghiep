import { Navigate, Route, Routes } from 'react-router-dom';
import { StartupPage } from '@/pages/StartupPage';

/**
 * Application route configuration.
 */
export function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<StartupPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
