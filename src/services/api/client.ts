import axios, { type AxiosInstance, type InternalAxiosRequestConfig } from 'axios';
import { env } from '../../config/env';
import { tokenStorage } from '../storage/tokenStorage';
import { normalizeApiError } from './errorHandler';

let unauthorizedHandler: (() => void) | null = null;

export function setUnauthorizedHandler(handler: (() => void) | null): void {
  unauthorizedHandler = handler;
}

export function createApiClient(): AxiosInstance {
  const instance = axios.create({
    baseURL: env.apiBaseUrl,
    timeout: env.apiTimeoutMs,
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
  });

  instance.interceptors.request.use(async (config: InternalAxiosRequestConfig) => {
    const token = await tokenStorage.getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });

  instance.interceptors.response.use(
    (response) => response,
    async (error) => {
      const normalized = normalizeApiError(error);
      if (normalized.status === 401) {
        await tokenStorage.removeToken();
        unauthorizedHandler?.();
      }
      return Promise.reject(normalized);
    }
  );

  return instance;
}

export const apiClient = createApiClient();
