import axios from 'axios';
import { envConfig } from '@/config/envConfig';
import { normalizeApiError } from '@/services/api/apiError';

/**
 * Centralized Axios HTTP client configured for AgriVent IoT.
 * Supports request timeout, JSON payloads, cancellation (signal), and normalized errors.
 */
export const httpClient = axios.create({
  baseURL: envConfig.VITE_API_BASE_URL,
  timeout: 15000,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

httpClient.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(normalizeApiError(error))
);
