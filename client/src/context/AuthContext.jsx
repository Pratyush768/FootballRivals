import { createContext, useContext, useState, useCallback } from 'react'
import { api } from '../lib/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('user')) } catch { return null }
  })
  const [token, setToken] = useState(() => localStorage.getItem('accessToken'))

  const saveSession = (data) => {
    setUser(data.user)
    setToken(data.accessToken)
    localStorage.setItem('user', JSON.stringify(data.user))
    localStorage.setItem('accessToken', data.accessToken)
  }

  const login = useCallback(async (email, password) => {
    const data = await api.post('/auth/login', { email, password })
    saveSession(data)
    return data
  }, [])

  const register = useCallback(async (username, email, password) => {
    const data = await api.post('/auth/register', { username, email, password })
    saveSession(data)
    return data
  }, [])

  const logout = useCallback(() => {
    setUser(null)
    setToken(null)
    localStorage.removeItem('user')
    localStorage.removeItem('accessToken')
    api.post('/auth/logout').catch(() => {}) // clear httpOnly cookie
  }, [])

  return (
    <AuthContext.Provider value={{ user, token, login, register, logout, isAuth: !!user }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
