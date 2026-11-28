import { AppProviders } from '@/app/AppProviders';
import { AppRouter } from '@/app/AppRouter';

/**
 * Root application shell composing global providers and router.
 */
export function App() {
  return (
    <AppProviders>
      <AppRouter />
    </AppProviders>
  );
}

export default App;
