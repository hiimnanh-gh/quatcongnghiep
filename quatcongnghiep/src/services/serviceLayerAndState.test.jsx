import { render, screen } from '@testing-library/react';
import { AppProviders } from '@/app/providers/AppProviders';
import { DataIntegrationPreview } from '@/components/dev/DataIntegrationPreview';
import { parseEnvConfig } from '@/config/envConfig';
import { queryKeys } from '@/config/queryKeys';
import { resetMockRepository } from '@/mocks/mockRepository';
import { barnMockService } from '@/mocks/services/barnMockService';
import { historyMockService } from '@/mocks/services/historyMockService';
import { farmSchema } from '@/schemas/farm.schema';
import { AppApiError, normalizeApiError } from '@/services/api/apiError';
import { validateResponse } from '@/services/api/responseValidator';
import { selectService } from '@/services/serviceFactory';
import { useAuthStore } from '@/stores/authStore';
import { useFarmStore } from '@/stores/farmStore';

describe('Service Layer, State Management & Providers', () => {
  beforeEach(() => {
    resetMockRepository();
    useFarmStore.setState({ selectedFarmId: 'FARM-001' });
    useAuthStore.getState().clearSession();
  });

  it('validates environment config with Zod and defaults mock mode to true', () => {
    const devEnv = parseEnvConfig({});
    expect(devEnv.VITE_USE_MOCK_DATA).toBe(true);
    expect(devEnv.VITE_APP_NAME).toBe('AgriVent IoT');

    const prodEnv = parseEnvConfig({ VITE_USE_MOCK_DATA: 'false', VITE_APP_ENV: 'production' });
    expect(prodEnv.VITE_USE_MOCK_DATA).toBe(false);
    expect(prodEnv.VITE_APP_ENV).toBe('production');
  });

  it('normalizes network, timeout, cancellation, and HTTP errors', () => {
    expect(normalizeApiError({ code: 'ERR_CANCELED' }).isCanceled).toBe(true);
    expect(normalizeApiError({ code: 'ECONNABORTED' }).code).toBe('REQUEST_TIMEOUT');
    expect(normalizeApiError({ response: { status: 401, data: {} } }).code).toBe('UNAUTHORIZED');
    expect(normalizeApiError({ response: { status: 403, data: {} } }).code).toBe('FORBIDDEN');
    expect(normalizeApiError({ response: { status: 500, data: {} } }).code).toBe('SERVER_ERROR');
    expect(normalizeApiError({ request: {} }).code).toBe('NETWORK_ERROR');
  });

  it('validates API responses against Zod schemas and throws AppApiError on mismatch', () => {
    expect(() => validateResponse(farmSchema, { id: '' }, 'test')).toThrow(AppApiError);
  });

  it('supports mock lookups, filtering, pagination, and repository mutations', async () => {
    const barns = await barnMockService.getBarns({ search: 'Chuồng A' }, { delayMs: 0 });
    expect(barns).toHaveLength(1);
    expect(barns[0].id).toBe('BARN-A');

    await barnMockService.updateBarn('BARN-A', { animalCount: 510 }, { delayMs: 0 });
    const updated = await barnMockService.getBarnById('BARN-A', { delayMs: 0 });
    expect(updated.animalCount).toBe(510);

    resetMockRepository();
    const resetBarn = await barnMockService.getBarnById('BARN-A', { delayMs: 0 });
    expect(resetBarn.animalCount).toBe(480);

    const paged = await historyMockService.getAuditLogs({ page: 1, pageSize: 2 }, { delayMs: 0 });
    expect(paged.items).toHaveLength(2);
    expect(paged.pagination.totalItems).toBe(3);
  });

  it('switches between mock and real service implementations explicitly', () => {
    const mockObj = { kind: 'mock' };
    const realObj = { kind: 'real' };
    expect(selectService(mockObj, realObj, true)).toBe(mockObj);
    expect(selectService(mockObj, realObj, false)).toBe(realObj);
  });

  it('generates consistent queryKeys and updates Zustand stores', () => {
    expect(queryKeys.barns.detail('BARN-A')).toEqual(['barns', 'detail', 'BARN-A']);
    expect(queryKeys.fans.history('FAN-A01', '7d')).toEqual(['fans', 'history', 'FAN-A01', '7d']);

    useFarmStore.getState().setSelectedFarmId('FARM-002');
    expect(useFarmStore.getState().selectedFarmId).toBe('FARM-002');

    useAuthStore.getState().setSession({
      userSummary: { id: 'USR-001', fullName: 'Admin' },
      permissions: ['telemetry:view'],
    });
    expect(useAuthStore.getState().isAuthenticated).toBe(true);
  });

  it('renders DataIntegrationPreview inside AppProviders and loads mock data via TanStack Query', async () => {
    render(
      <AppProviders>
        <DataIntegrationPreview />
      </AppProviders>
    );

    expect(
      await screen.findByRole('heading', { name: 'Kiểm tra tích hợp dữ liệu (Dev)' })
    ).toBeInTheDocument();
    expect(await screen.findByText('Đang chọn: FARM-001')).toBeInTheDocument();
  });
});
