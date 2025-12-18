import React, { createContext, useContext, useEffect, useState } from 'react'

type AuthContextType = {
  user: string | null
  login: (username: string) => void
  logout: () => void
  isAuthenticated: boolean
}

const AuthConstant = {
    USER : 'user',
}
const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<string | null>(() => {
    try {
      return localStorage.getItem(AuthConstant.USER)
    } catch {
      return null
    }
  })

  useEffect(() => {
    try {
      if (user) localStorage.setItem(AuthConstant.USER, user)
      else localStorage.removeItem(AuthConstant.USER)
    } catch {
      // ignore
    }
  }, [user])

  const login = (username: string) => setUser(username)
  const logout = () => setUser(null)

  const value: AuthContextType = {
    user,
    login,
    logout,
    //isAuthenticated: !!user,
    isAuthenticated: true,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider')
  return ctx
}
