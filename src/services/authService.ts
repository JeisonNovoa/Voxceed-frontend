import api from './api'
import type { User } from '../types'

export interface LoginData { email: string; password: string }
export interface RegisterData { email: string; name: string; password: string }
export interface AuthResponse { access_token: string; token_type: string; user: User }

export const authService = {
  async register(data: RegisterData): Promise<AuthResponse> {
    const res = await api.post<AuthResponse>('/auth/register', data)
    return res.data
  },

  async login(data: LoginData): Promise<AuthResponse> {
    const res = await api.post<AuthResponse>('/auth/login', data)
    return res.data
  },

  async getMe(): Promise<User> {
    const res = await api.get<User>('/users/me')
    return res.data
  },

  // ── Google OAuth ────────────────────────────────────────────────
  async getGoogleAuthUrl(): Promise<string> {
    const res = await api.get<{ url: string }>('/auth/google/url')
    return res.data.url
  },

  async exchangeGoogleCode(code: string): Promise<AuthResponse> {
    const res = await api.post<AuthResponse>('/auth/google/callback', { code })
    return res.data
  },

  // ── Recuperación de contraseña ──────────────────────────────────
  async forgotPassword(email: string): Promise<{ message: string }> {
    const res = await api.post<{ message: string }>('/auth/forgot-password', { email })
    return res.data
  },

  async resetPassword(token: string, newPassword: string): Promise<{ message: string }> {
    const res = await api.post<{ message: string }>('/auth/reset-password', {
      token,
      new_password: newPassword,
    })
    return res.data
  },
}
