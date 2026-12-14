import type {
  AccommodationUnitId,
  BlogPost,
  FinancialEntry,
  Reservation,
  ReservationStatus,
  TocaEvent,
} from '../types'

export interface PublicOccupancyBlock {
  unitId: AccommodationUnitId
  checkIn: string
  checkOut?: string
  guests: number
}

export interface AdminUser {
  id: number
  email: string
  name: string
}

async function request<T>(
  url: string,
  options: RequestInit = {},
  token?: string | null
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  const res = await fetch(url, { ...options, headers })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const err = new Error(data.error || `Erro HTTP ${res.status}`) as Error & { status?: number }
    err.status = res.status
    throw err
  }
  return data as T
}

export const tocaApi = {
  health: () => request<{ ok: boolean; database: string; time: string }>('/api/health'),
  getAvailability: () => request<PublicOccupancyBlock[]>('/api/availability'),
  getEvents: () => request<TocaEvent[]>('/api/events'),
  getBlog: () => request<BlogPost[]>('/api/blog'),
  createReservation: (payload: Omit<Reservation, 'id' | 'createdAt'>) =>
    request<Reservation>('/api/reservations', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Admin auth
  login: (email: string, password: string) =>
    request<{ token: string; admin: AdminUser }>('/api/admin/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  me: (token: string) => request<{ admin: AdminUser }>('/api/admin/me', {}, token),

  // Admin resources
  getAdminReservations: (token: string) =>
    request<Reservation[]>('/api/admin/reservations', {}, token),
  updateReservationStatus: (token: string, id: string, status: ReservationStatus) =>
    request<Reservation>(
      `/api/admin/reservations/${encodeURIComponent(id)}/status`,
      { method: 'PATCH', body: JSON.stringify({ status }) },
      token
    ),
  registerPayment: (
    token: string,
    id: string,
    amount: number,
    method: FinancialEntry['method']
  ) =>
    request<{ reservation: Reservation; financialEntry: FinancialEntry }>(
      `/api/admin/reservations/${encodeURIComponent(id)}/payment`,
      { method: 'POST', body: JSON.stringify({ amount, method }) },
      token
    ),
  deleteReservation: (token: string, id: string) =>
    request<{ ok: boolean }>(
      `/api/admin/reservations/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      token
    ),

  getAdminFinancial: (token: string) =>
    request<FinancialEntry[]>('/api/admin/financial', {}, token),
  createFinancialEntry: (token: string, entry: Omit<FinancialEntry, 'id'>) =>
    request<FinancialEntry>(
      '/api/admin/financial',
      { method: 'POST', body: JSON.stringify(entry) },
      token
    ),
  deleteFinancialEntry: (token: string, id: string) =>
    request<{ ok: boolean }>(
      `/api/admin/financial/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      token
    ),

  createEvent: (token: string, evt: Omit<TocaEvent, 'id'>) =>
    request<TocaEvent>(
      '/api/admin/events',
      { method: 'POST', body: JSON.stringify(evt) },
      token
    ),
  deleteEvent: (token: string, id: string) =>
    request<{ ok: boolean }>(
      `/api/admin/events/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      token
    ),

  createBlogPost: (token: string, post: Omit<BlogPost, 'id'>) =>
    request<BlogPost>(
      '/api/admin/blog',
      { method: 'POST', body: JSON.stringify(post) },
      token
    ),
  deleteBlogPost: (token: string, id: string) =>
    request<{ ok: boolean }>(
      `/api/admin/blog/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      token
    ),
}
