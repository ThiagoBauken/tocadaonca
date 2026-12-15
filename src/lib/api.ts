import type {
  AccommodationUnitId,
  BlogPost,
  DateBlock,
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
  isDateBlock?: boolean
  reason?: string
}

export interface ServerAccommodation {
  id: AccommodationUnitId
  name: string
  category: string
  maxGuests: number
  exclusiveUnit: boolean
  pricingMode: 'per-person' | 'tiered-chale' | 'flat-room'
  basePrice: number
  baseIncludedGuests: number
  extraGuestPrice: number
}

export interface AdminUser {
  id: number
  email: string
  name: string
  created_at?: string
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
  getAccommodations: () => request<ServerAccommodation[]>('/api/accommodations'),
  getAvailability: () => request<PublicOccupancyBlock[]>('/api/availability'),
  getEvents: () => request<TocaEvent[]>('/api/events'),
  getBlog: () => request<BlogPost[]>('/api/blog'),
  createReservation: (payload: Omit<Reservation, 'id' | 'createdAt'>) =>
    request<Reservation>('/api/reservations', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Admin auth & team
  login: (email: string, password: string) =>
    request<{ token: string; admin: AdminUser }>('/api/admin/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  me: (token: string) => request<{ admin: AdminUser }>('/api/admin/me', {}, token),
  getAdminUsers: (token: string) => request<AdminUser[]>('/api/admin/users', {}, token),
  createAdminUser: (token: string, payload: { name: string; email: string; password: string }) =>
    request<AdminUser>(
      '/api/admin/users',
      { method: 'POST', body: JSON.stringify(payload) },
      token
    ),
  deleteAdminUser: (token: string, id: number) =>
    request<{ ok: boolean }>(`/api/admin/users/${id}`, { method: 'DELETE' }, token),
  changePassword: (token: string, currentPassword: string, newPassword: string) =>
    request<{ ok: boolean }>(
      '/api/admin/change-password',
      { method: 'POST', body: JSON.stringify({ currentPassword, newPassword }) },
      token
    ),

  // Admin reservations + Comanda (Pegue e Pague)
  getAdminReservations: (token: string) =>
    request<Reservation[]>('/api/admin/reservations', {}, token),
  updateReservation: (token: string, id: string, patch: Partial<Reservation>) =>
    request<Reservation>(
      `/api/admin/reservations/${encodeURIComponent(id)}`,
      { method: 'PUT', body: JSON.stringify(patch) },
      token
    ),
  updateReservationStatus: (token: string, id: string, status: ReservationStatus) =>
    request<Reservation>(
      `/api/admin/reservations/${encodeURIComponent(id)}/status`,
      { method: 'PATCH', body: JSON.stringify({ status }) },
      token
    ),
  addReservationItem: (
    token: string,
    reservationId: string,
    payload: { description: string; quantity: number; unitPrice: number }
  ) =>
    request<Reservation>(
      `/api/admin/reservations/${encodeURIComponent(reservationId)}/items`,
      { method: 'POST', body: JSON.stringify(payload) },
      token
    ),
  deleteReservationItem: (token: string, reservationId: string, itemId: string) =>
    request<Reservation>(
      `/api/admin/reservations/${encodeURIComponent(reservationId)}/items/${encodeURIComponent(itemId)}`,
      { method: 'DELETE' },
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

  // Admin accommodations & date blocks
  updateAccommodation: (
    token: string,
    id: AccommodationUnitId,
    patch: {
      maxGuests?: number
      basePrice?: number
      baseIncludedGuests?: number
      extraGuestPrice?: number
    }
  ) =>
    request<ServerAccommodation>(
      `/api/admin/accommodations/${encodeURIComponent(id)}`,
      { method: 'PATCH', body: JSON.stringify(patch) },
      token
    ),
  getDateBlocks: (token: string) => request<DateBlock[]>('/api/admin/date-blocks', {}, token),
  createDateBlock: (token: string, block: Omit<DateBlock, 'id'>) =>
    request<DateBlock>(
      '/api/admin/date-blocks',
      { method: 'POST', body: JSON.stringify(block) },
      token
    ),
  deleteDateBlock: (token: string, id: string) =>
    request<{ ok: boolean }>(
      `/api/admin/date-blocks/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      token
    ),

  // Admin financial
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

  // Admin events
  createEvent: (token: string, evt: Omit<TocaEvent, 'id'>) =>
    request<TocaEvent>(
      '/api/admin/events',
      { method: 'POST', body: JSON.stringify(evt) },
      token
    ),
  updateEvent: (token: string, id: string, evt: Omit<TocaEvent, 'id'>) =>
    request<TocaEvent>(
      `/api/admin/events/${encodeURIComponent(id)}`,
      { method: 'PUT', body: JSON.stringify(evt) },
      token
    ),
  deleteEvent: (token: string, id: string) =>
    request<{ ok: boolean }>(
      `/api/admin/events/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      token
    ),

  // Admin blog
  createBlogPost: (token: string, post: Omit<BlogPost, 'id'>) =>
    request<BlogPost>(
      '/api/admin/blog',
      { method: 'POST', body: JSON.stringify(post) },
      token
    ),
  updateBlogPost: (token: string, id: string, post: Omit<BlogPost, 'id'>) =>
    request<BlogPost>(
      `/api/admin/blog/${encodeURIComponent(id)}`,
      { method: 'PUT', body: JSON.stringify(post) },
      token
    ),
  deleteBlogPost: (token: string, id: string) =>
    request<{ ok: boolean }>(
      `/api/admin/blog/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      token
    ),
}
