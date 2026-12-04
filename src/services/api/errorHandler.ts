import axios, { type AxiosError } from 'axios';
import type { ApiError } from '../../types/common';

interface BackendErrorPayload {
  message?: string;
  msg?: string;
  code?: string;
  details?: Array<{ field?: string; message: string }>;
}

export function normalizeApiError(error: unknown): ApiError {
  if (axios.isAxiosError(error)) {
    const axiosErr = error as AxiosError<BackendErrorPayload>;
    const status = axiosErr.response?.status ?? 0;
    const data = axiosErr.response?.data;

    if (status === 0) {
      return {
        status: 0,
        code: 'NETWORK_ERROR',
        message: 'Unable to reach server. Please check your network connection.',
      };
    }

    return {
      status,
      code: data?.code ?? `HTTP_${status}`,
      message:
        data?.message ??
        data?.msg ??
        axiosErr.message ??
        'An unexpected server error occurred.',
      details: data?.details,
    };
  }

  if (error instanceof Error) {
    return {
      status: 0,
      code: 'UNKNOWN_ERROR',
      message: error.message,
    };
  }

  return {
    status: 0,
    code: 'UNKNOWN_ERROR',
    message: 'An unexpected error occurred.',
  };
}
