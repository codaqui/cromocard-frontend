import axios, { type InternalAxiosRequestConfig } from 'axios';

import { env } from '@/config/env';
import { accessTokenStore } from '@/lib/access-token';
import { toApiError } from '@/lib/api-error';
import type { ApiResponse, PaginatedResponse, PaginationMeta } from '@/types/api';

const HTTP_UNAUTHORIZED = 401;
const AUTH_ROUTES_PREFIX = '/auth/';

type SessionRefresher = () => Promise<boolean>;

interface RetriableRequestConfig extends InternalAxiosRequestConfig {
  retriedAfterRefresh?: boolean;
}

const noSession: SessionRefresher = () => Promise.resolve(false);
let refreshSession: SessionRefresher = noSession;
let refreshInFlight: Promise<boolean> | null = null;
const ignoreUnauthorized = () => undefined;
let notifyUnauthorized: () => void = ignoreUnauthorized;

export function onUnauthorized(listener: () => void): () => void {
  notifyUnauthorized = listener;
  return () => {
    notifyUnauthorized = ignoreUnauthorized;
  };
}

export function setSessionRefresher(refresher: SessionRefresher): () => void {
  refreshSession = refresher;
  return () => {
    refreshSession = noSession;
  };
}

const CROSS_TAB_REFRESH_LOCK = 'cromocard-session-refresh';

function refreshAcrossTabs(): Promise<boolean> {
  if (!('locks' in navigator)) return refreshSession();
  return navigator.locks.request(CROSS_TAB_REFRESH_LOCK, () => refreshSession());
}

export function refreshSessionOnce(): Promise<boolean> {
  refreshInFlight ??= refreshAcrossTabs().finally(() => {
    refreshInFlight = null;
  });
  return refreshInFlight;
}

export async function renewSessionOrSignOut(): Promise<boolean> {
  const renewed = await refreshSessionOnce().catch(() => false);
  if (!renewed) notifyUnauthorized();
  return renewed;
}

function retriableAfterRefresh(error: unknown): RetriableRequestConfig | undefined {
  if (!axios.isAxiosError(error) || error.response?.status !== HTTP_UNAUTHORIZED) return undefined;

  const config = error.config as RetriableRequestConfig | undefined;
  const isAuthRoute = config?.url?.startsWith(AUTH_ROUTES_PREFIX) ?? false;
  return config && !config.retriedAfterRefresh && !isAuthRoute ? config : undefined;
}

export const http = axios.create({
  baseURL: `${env.API_URL}/api/v1`,
  withCredentials: true,
});

http.interceptors.request.use((config) => {
  const token = accessTokenStore.get();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

async function retryAfterRefresh(config: RetriableRequestConfig, error: unknown) {
  config.retriedAfterRefresh = true;
  if (await renewSessionOrSignOut()) return http(config);

  return Promise.reject(toApiError(error));
}

async function parsedBlobBody(body: Blob): Promise<unknown> {
  try {
    return JSON.parse(await body.text()) as unknown;
  } catch {
    return body;
  }
}

async function withJsonErrorBody(error: unknown): Promise<unknown> {
  if (!axios.isAxiosError(error) || !(error.response?.data instanceof Blob)) return error;

  error.response.data = await parsedBlobBody(error.response.data);
  return error;
}

http.interceptors.response.use(undefined, async (error: unknown) => {
  const config = retriableAfterRefresh(error);
  if (config) return retryAfterRefresh(config, error);

  return Promise.reject(toApiError(await withJsonErrorBody(error)));
});

export const api = {
  async get<T>(url: string, params?: object): Promise<T> {
    const response = await http.get<ApiResponse<T>>(url, { params });
    return response.data.data;
  },

  async getPage<T, M extends PaginationMeta = PaginationMeta>(
    url: string,
    params?: object,
  ): Promise<PaginatedResponse<T, M>> {
    const response = await http.get<PaginatedResponse<T, M>>(url, { params });
    return response.data;
  },

  async getWithMeta<T, M>(url: string, params?: object): Promise<{ data: T; meta: M }> {
    const response = await http.get<{ data: T; meta: M }>(url, { params });
    return response.data;
  },

  async getBlob(url: string, params?: object): Promise<Blob> {
    const response = await http.get<Blob>(url, { params, responseType: 'blob' });
    return response.data;
  },

  async getFile(
    url: string,
    params?: object,
  ): Promise<{ blob: Blob; headers: Record<string, string | undefined> }> {
    const response = await http.get<Blob>(url, { params, responseType: 'blob' });
    return { blob: response.data, headers: response.headers as Record<string, string | undefined> };
  },

  async post<T>(url: string, body?: unknown): Promise<T> {
    const response = await http.post<ApiResponse<T>>(url, body);
    return response.data.data;
  },

  async postEmpty(url: string, body?: unknown): Promise<void> {
    await http.post(url, body);
  },

  async put<T>(url: string, body: unknown): Promise<T> {
    const response = await http.put<ApiResponse<T>>(url, body);
    return response.data.data;
  },

  async patch<T>(url: string, body: unknown): Promise<T> {
    const response = await http.patch<ApiResponse<T>>(url, body);
    return response.data.data;
  },

  async delete(url: string, body?: unknown): Promise<void> {
    await http.delete(url, { data: body });
  },
};
