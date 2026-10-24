import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { api, refreshSession, setAccessToken, setSessionReady } from '../lib/api'

const AuthContext = createContext(null)

function readUser() {
  try { return JSON.parse(localStorage.getItem('user')) } catch { return null }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readUser)
  const [token, setToken] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const revision = useRef(0)

  const updateUser = useCallback(nextUser => {
    setUser(nextUser)
    try {
      if (nextUser) localStorage.setItem('user', JSON.stringify(nextUser))
      else localStorage.removeItem('user')
    } catch { /* ignore storage errors */ }
  }, [])

  const saveSession = useCallback(data => {
    revision.current += 1
    updateUser(data.user)
    setAccessToken(data.accessToken)
    setToken(data.accessToken)
  }, [updateUser])

  useEffect(() => {
    let active = true
    const startingRevision = revision.current
    const onSessionUpdated = event => updateUser(event.detail)
    const onSessionExpired = () => {
      revision.current += 1
      setAccessToken(null)
      setToken(null)
      updateUser(null)
    }

    window.addEventListener('dreamxi:session-updated', onSessionUpdated)
    window.addEventListener('dreamxi:session-expired', onSessionExpired)
    try { localStorage.removeItem('accessToken') } catch { /* ignore storage errors */ }

    const bootstrap = refreshSession()
      .then(data => {
        if (active && revision.current === startingRevision) saveSession(data)
      })
      .catch(() => {
        if (active && revision.current === startingRevision) {
          setAccessToken(null)
          setToken(null)
          updateUser(null)
        }
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })
    setSessionReady(bootstrap)

    return () => {
      active = false
      window.removeEventListener('dreamxi:session-updated', onSessionUpdated)
      window.removeEventListener('dreamxi:session-expired', onSessionExpired)
    }
  }, [saveSession, updateUser])

  const login = useCallback(async (email, password) => {
    const data = await api.post('/auth/login', { email, password })
    saveSession(data)
    return data
  }, [saveSession])

  const register = useCallback(async (username, email, password) => {
    const data = await api.post('/auth/register', { username, email, password })
    saveSession(data)
    return data
  }, [saveSession])

  const logout = useCallback(() => {
    revision.current += 1
    updateUser(null)
    setToken(null)
    setAccessToken(null)
    api.post('/auth/logout').catch(() => {})
  }, [updateUser])

  return (
    <AuthContext.Provider value={{ user, token, login, register, logout, updateUser, isLoading, isAuth: !!user && !!token }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
