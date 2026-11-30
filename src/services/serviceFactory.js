import { envConfig } from '@/config/envConfig';

/**
 * Select either the mock or real service implementation based on VITE_USE_MOCK_DATA.
 * Never silently falls back to mock data when real API mode is configured.
 * @template T
 * @param {T} mockImpl
 * @param {T} realImpl
 * @param {boolean} [useMock]
 * @returns {T}
 */
export function selectService(mockImpl, realImpl, useMock = envConfig.VITE_USE_MOCK_DATA) {
  return useMock ? mockImpl : realImpl;
}
