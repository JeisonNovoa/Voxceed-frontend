import { create } from 'zustand'
import type { User } from '../types'

interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  setAuth: (user: User, token: string) => void
  logout: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: localStorage.getItem('voxceed_token'),
  isAuthenticated: !!localStorage.getItem('voxceed_token'),

  setAuth: (user, token) => {
    localStorage.setItem('voxceed_token', token)
    set({ user, token, isAuthenticated: true })
  },

  logout: () => {
    localStorage.removeItem('voxceed_token')
    set({ user: null, token: null, isAuthenticated: false })
  },
}))
