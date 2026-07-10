import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react"
import { api, ApiError } from "@/lib/api"

interface User {
  id: string
  email: string
  display_name: string
  is_platform_admin: boolean
  is_active: boolean
  locale: string
  created_at: string
}

interface AuthContextValue {
  user: User | null
  isLoading: boolean
  login: (email: string, password: string) => Promise<void>
  register: (email: string, password: string, displayName: string) => Promise<void>
  logout: () => void
  isAuthenticated: boolean
}

const AuthContext = createContext<AuthContextValue | null>(null)

function getStoredToken(): string | null {
  return localStorage.getItem("auth_token")
}

function setStoredToken(token: string | null) {
  if (token) {
    localStorage.setItem("auth_token", token)
  } else {
    localStorage.removeItem("auth_token")
  }
}

function setStoredRefreshToken(token: string | null) {
  if (token) {
    localStorage.setItem("refresh_token", token)
  } else {
    localStorage.removeItem("refresh_token")
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const fetchUser = useCallback(async () => {
    const token = getStoredToken()
    if (!token) {
      setIsLoading(false)
      return
    }
    try {
      const data = await api.get<User>("/auth/me")
      setUser(data)
    } catch {
      setStoredToken(null)
      setStoredRefreshToken(null)
      setUser(null)
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchUser()
  }, [fetchUser])

  const login = useCallback(async (email: string, password: string) => {
    const data = await api.post<{ access_token: string; refresh_token: string }>("/auth/login", {
      email,
      password,
    })
    setStoredToken(data.access_token)
    setStoredRefreshToken(data.refresh_token)
    const userData = await api.get<User>("/auth/me")
    setUser(userData)
  }, [])

  const register = useCallback(
    async (email: string, password: string, displayName: string) => {
      const data = await api.post<{ access_token: string; refresh_token: string }>("/auth/register", {
        email,
        password,
        display_name: displayName,
      })
      setStoredToken(data.access_token)
      setStoredRefreshToken(data.refresh_token)
      const userData = await api.get<User>("/auth/me")
      setUser(userData)
    },
    [],
  )

  const logout = useCallback(() => {
    setStoredToken(null)
    setStoredRefreshToken(null)
    setUser(null)
  }, [])

  const value = useMemo(
    () => ({
      user,
      isLoading,
      login,
      register,
      logout,
      isAuthenticated: !!user,
    }),
    [user, isLoading, login, register, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}

export { ApiError }
export type { User }
