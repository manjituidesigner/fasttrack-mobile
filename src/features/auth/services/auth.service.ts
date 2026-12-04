import { apiClient } from '../../../services/api/client';
import type { ApiResponse } from '../../../types/common';
import type {
  CaptchaData,
  CheckUserData,
  LoginRequest,
  LoginResponseData,
  MeResponseData,
  SendOtpData,
} from '../types/auth.types';

export const authService = {
  async getCaptcha(): Promise<ApiResponse<CaptchaData>> {
    const response = await apiClient.get<ApiResponse<CaptchaData>>(
      '/api/mobile/v1/auth/captcha'
    );
    return response.data;
  },

  async checkUser(userName: string): Promise<ApiResponse<CheckUserData>> {
    const response = await apiClient.post<ApiResponse<CheckUserData>>(
      '/api/mobile/v1/auth/check-user',
      { userName }
    );
    return response.data;
  },

  async sendOtp(userName: string): Promise<ApiResponse<SendOtpData>> {
    const response = await apiClient.post<ApiResponse<SendOtpData>>(
      '/api/mobile/v1/auth/send-otp',
      { userName }
    );
    return response.data;
  },

  async login(payload: LoginRequest): Promise<ApiResponse<LoginResponseData>> {
    const response = await apiClient.post<ApiResponse<LoginResponseData>>(
      '/api/mobile/v1/auth/login',
      payload
    );
    return response.data;
  },

  async getMe(): Promise<ApiResponse<MeResponseData>> {
    const response = await apiClient.get<ApiResponse<MeResponseData>>(
      '/api/mobile/v1/auth/me'
    );
    return response.data;
  },

  async refresh(): Promise<ApiResponse<LoginResponseData>> {
    const response = await apiClient.post<ApiResponse<LoginResponseData>>(
      '/api/mobile/v1/auth/refresh'
    );
    return response.data;
  },

  async logout(): Promise<ApiResponse<{ loggedOut: boolean }>> {
    const response = await apiClient.post<ApiResponse<{ loggedOut: boolean }>>(
      '/api/mobile/v1/auth/logout'
    );
    return response.data;
  },

  async changePassword(payload: {
    currentPassword: string;
    newPassword: string;
  }): Promise<ApiResponse<{ updated: boolean }>> {
    const response = await apiClient.post<ApiResponse<{ updated: boolean }>>(
      '/api/mobile/v1/auth/change-password',
      payload
    );
    return response.data;
  },
};
