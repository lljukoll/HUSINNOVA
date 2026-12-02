import api from '@/lib/axios';
import type { AuthResponse, LoginCredentials, RegisterPayload, User } from '@/types/auth.types';

export const authService = {
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const { data } = await api.post<AuthResponse>('/v1/auth/login', credentials);
    return data;
  },

  async register(payload: RegisterPayload): Promise<AuthResponse> {
    const { data } = await api.post<AuthResponse>('/v1/auth/register', payload);
    return data;
  },

  async logout(): Promise<void> {
    await api.post('/v1/auth/logout');
  },

  async me(): Promise<{ user: User }> {
    const { data } = await api.get<{ user: User }>('/v1/auth/me');
    return data;
  },

  async forgotPassword(institutional_email: string): Promise<{ message: string }> {
    const { data } = await api.post<{ message: string }>('/v1/auth/forgot-password', { institutional_email });
    return data;
  },

  async resetPassword(payload: {
    token: string;
    institutional_email: string;
    password: string;
    password_confirmation: string;
  }): Promise<{ message: string }> {
    const { data } = await api.post<{ message: string }>('/v1/auth/reset-password', payload);
    return data;
  },

  async acceptDataPolicy(): Promise<{ message: string; user: User }> {
    const { data } = await api.post<{ message: string; user: User }>('/v1/auth/accept-data-policy');
    return data;
  },
};
