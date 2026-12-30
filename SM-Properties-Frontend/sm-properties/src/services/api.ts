const API_BASE = (import.meta.env.VITE_API_URL || '').trim().replace(/\/$/, '')

export class ApiError extends Error {
  status: number
  details?: unknown

  constructor(status: number, message: string, details?: unknown) {
    super(message)
    this.status = status
    this.details = details
  }
}

export function apiUrl(path: string): string {
  const normalized = path.startsWith('/') ? path : `/${path}`
  return `${API_BASE}${normalized}`
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const isFormData = options.body instanceof FormData
  const headers = new Headers(options.headers)
  if (!isFormData && options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  let res: Response
  try {
    res = await fetch(apiUrl(path), {
      ...options,
      headers,
      credentials: 'include',
    })
  } catch {
    throw new ApiError(
      0,
      'Unable to connect to the backend API server. Make sure the backend server is running on port 5000.'
    )
  }

  const contentType = res.headers.get('content-type') || ''
  const isJson = contentType.includes('application/json')
  const payload = isJson ? await res.json().catch(() => null) : null

  if (!res.ok) {
    const message =
      (payload && typeof payload.message === 'string' && payload.message) ||
      (res.status === 404 && !isJson
        ? 'API endpoint not found. Ensure the backend server is running and the Vite /api proxy is active.'
        : `Request failed (${res.status})`)
    throw new ApiError(res.status, message, payload?.errors || payload?.details)
  }

  if (!isJson || payload === null) {
    throw new ApiError(
      502,
      'Unexpected non-JSON response from API. Ensure the backend server is running and the Vite /api proxy is configured.'
    )
  }

  return payload as T
}
