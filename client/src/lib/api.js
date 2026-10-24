const BASE = import.meta.env.VITE_API_URL || '/api'
const AUTH_PATHS = new Set(['/auth/login', '/auth/register', '/auth/refresh', '/auth/logout'])

let accessToken = null
let sessionReady = Promise.resolve()
let refreshInFlight = null

export function setAccessToken(token) {
  accessToken = token || null
}

export function setSessionReady(promise) {
  sessionReady = Promise.resolve(promise).catch(() => {})
}

async function readResponse(response) {
  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    const error = new Error(data.message || `HTTP ${response.status}`)
    error.status = response.status
    throw error
  }
  return data
}

export async function refreshSession() {
  if (!refreshInFlight) {
    refreshInFlight = fetch(`${BASE}/auth/refresh`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
    })
      .then(readResponse)
      .then(data => {
        setAccessToken(data.accessToken)
        return data
      })
      .finally(() => { refreshInFlight = null })
  }
  return refreshInFlight
}

async function request(method, path, body, canRefresh = true) {
  if (!AUTH_PATHS.has(path)) await sessionReady

  const response = await fetch(`${BASE}${path}`, {
    method,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(accessToken && { Authorization: `Bearer ${accessToken}` }),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  })

  if (response.status === 401 && canRefresh && !AUTH_PATHS.has(path)) {
    try {
      const session = await refreshSession()
      window.dispatchEvent(new CustomEvent('dreamxi:session-updated', { detail: session.user }))
      return request(method, path, body, false)
    } catch {
      setAccessToken(null)
      window.dispatchEvent(new Event('dreamxi:session-expired'))
    }
  }

  return readResponse(response)
}

export const api = {
  get: path => request('GET', path),
  post: (path, body) => request('POST', path, body),
  put: (path, body) => request('PUT', path, body),
  delete: path => request('DELETE', path),
}
