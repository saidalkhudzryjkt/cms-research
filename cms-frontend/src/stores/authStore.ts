import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { User } from '@/types'
import Cookies from 'js-cookie'

interface AuthStore {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  setAuth: (user: User, token: string) => void
  setUser: (user: User) => void
  logout: () => void
  isAdmin: () => boolean
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,

      setAuth: (user, token) => {
        Cookies.set('cms_token', token, { expires: 7, sameSite: 'strict' })
        set({ user, token, isAuthenticated: true })
      },

      setUser: (user) => {
        set({ user })
      },

      logout: () => {
        Cookies.remove('cms_token')
        set({ user: null, token: null, isAuthenticated: false })
      },

      isAdmin: () => get().user?.role === 'admin',
    }),
    {
      name: 'cms-auth',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
)
