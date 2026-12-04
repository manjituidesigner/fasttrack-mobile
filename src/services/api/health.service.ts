import { apiClient } from './client';
import type { ApiResponse } from '../../types/common';

export interface HealthStatus {
  status: 'ok';
  service: string;
  version: string;
  uptimeSeconds: number;
  timestamp: string;
}

export const healthService = {
  async checkHealth(): Promise<ApiResponse<HealthStatus>> {
    const response = await apiClient.get<ApiResponse<HealthStatus>>('/api/mobile/v1/health');
    return response.data;
  },
};
