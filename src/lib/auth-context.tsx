'use client'

import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react'
import { User } from './api'

interface AuthState {
  user: User | null
  accessToken: string | null
  refreshToken: string | null
  loading: boolean
}

interface AuthContextType extends AuthState {
  login: (accessToken: string, refreshToken: string, user: User) => void
  logout: () => Promise<void>
  updateUser: (user: User) => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

const API_BASE = process.env.NEXT_PUBLIC_API_URL || '/api'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    accessToken: null,
    refreshToken: null,
    loading: true,
  })

  // Restore session from localStorage on mount
  useEffect(() => {
    const accessToken = localStorage.getItem('accessToken')
    const refreshToken = localStorage.getItem('refreshToken')
    const savedUser = localStorage.getItem('user')

    if (accessToken && savedUser) {
      setState({
        user: JSON.parse(savedUser),
        accessToken,
        refreshToken,
        loading: false,
      })
      // Verify token is still valid by fetching /auth/me
      fetchCurrentUser(accessToken, refreshToken)
    } else {
      setState(prev => ({ ...prev, loading: false }))
    }
  }, [])

  const fetchCurrentUser = async (token: string, refresh: string | null) => {
    try {
      let res = await fetch(`${API_BASE}/auth/me`, {
        headers: { Authorization: `Bearer ${token}` },
      })

      // Token expired — try refresh
      if (res.status === 401 && refresh) {
        const refreshRes = await fetch(`${API_BASE}/auth/refresh`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refreshToken: refresh }),
        })

        if (refreshRes.ok) {
          const data = await refreshRes.json()
          localStorage.setItem('accessToken', data.accessToken)
          localStorage.setItem('refreshToken', data.refreshToken)

          // Retry with new token
          res = await fetch(`${API_BASE}/auth/me`, {
            headers: { Authorization: `Bearer ${data.accessToken}` },
          })

          if (res.ok) {
            const userData = await res.json()
            localStorage.setItem('user', JSON.stringify(userData.user))
            setState({
              user: userData.user,
              accessToken: data.accessToken,
              refreshToken: data.refreshToken,
              loading: false,
            })
            return
          }
        }

        // Refresh failed — clear session
        clearSession()
        return
      }

      if (res.ok) {
        const data = await res.json()
        localStorage.setItem('user', JSON.stringify(data.user))
        setState(prev => ({ ...prev, user: data.user, loading: false }))
      } else {
        clearSession()
      }
    } catch {
      // Network error — keep existing session
      setState(prev => ({ ...prev, loading: false }))
    }
  }

  const clearSession = () => {
    localStorage.removeItem('accessToken')
    localStorage.removeItem('refreshToken')
    localStorage.removeItem('user')
    setState({ user: null, accessToken: null, refreshToken: null, loading: false })
  }

  const login = useCallback((accessToken: string, refreshToken: string, user: User) => {
    localStorage.setItem('accessToken', accessToken)
    localStorage.setItem('refreshToken', refreshToken)
    localStorage.setItem('user', JSON.stringify(user))
    setState({ user, accessToken, refreshToken, loading: false })
  }, [])

  const logout = useCallback(async () => {
    const token = localStorage.getItem('accessToken')
    const refresh = localStorage.getItem('refreshToken')
    try {
      await fetch(`${API_BASE}/auth/logout`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ refreshToken: refresh }),
      })
    } catch {
      // Ignore logout errors
    }
    clearSession()
  }, [])

  const updateUser = useCallback((user: User) => {
    localStorage.setItem('user', JSON.stringify(user))
    setState(prev => ({ ...prev, user }))
  }, [])

  return (
    <AuthContext.Provider value={{ ...state, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
