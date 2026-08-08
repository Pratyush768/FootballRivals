const BASE = import.meta.env.VITE_API_URL || '/api'

async function request(method, path, body) {
  const token = localStorage.getItem('accessToken')

  const res = await fetch(`${BASE}${path}`, {
    method,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body ? JSON.stringify(body) : undefined,
  })

  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    const error = new Error(err.message || `HTTP ${res.status}`)
    error.status = res.status
    throw error
  }

  return res.json()
}

export const api = {
  get:    path       => request('GET',    path),
  post:   (path, b)  => request('POST',   path, b),
  put:    (path, b)  => request('PUT',    path, b),
  delete: path       => request('DELETE', path),
}
