import React, { createContext, useCallback, useContext, useEffect, useState } from 'react'
import {
  ACCOMMODATION_UNITS,
  INITIAL_BLOG_POSTS,
  INITIAL_EVENTS,
  INITIAL_FINANCIAL_ENTRIES,
  INITIAL_RESERVATIONS,
} from '../data/tocaData'
import {
  type AdminUser,
  type PublicOccupancyBlock,
  type ServerAccommodation,
  tocaApi,
} from '../lib/api'
import { ROUTE_SEO, SITE_URL, resolvePageFromLocation } from '../seo/routeMeta'
import type {
  AccommodationUnit,
  AccommodationUnitId,
  BlogPost,
  BookingPrefill,
  CartItem,
  DateBlock,
  FinancialEntry,
  PageId,
  Reservation,
  ReservationStatus,
  TocaEvent,
} from '../types'

interface ToastMessage {
  id: number
  text: string
  tone?: 'success' | 'info' | 'error'
}

interface TocaContextValue {
  activePage: PageId
  navigate: (page: PageId) => void

  // Backend & Admin Auth
  apiConnected: boolean
  adminUser: AdminUser | null
  adminToken: string | null
  adminUsers: AdminUser[]
  loginAdmin: (email: string, password: string) => Promise<void>
  logoutAdmin: () => void
  refreshAdminData: () => Promise<void>
  createAdminUser: (payload: { name: string; email: string; password: string }) => Promise<void>
  deleteAdminUser: (id: number) => Promise<void>
  changeAdminPassword: (currentPassword: string, newPassword: string) => Promise<void>

  // Live Accommodations, Availability & Date Blocks
  accommodations: AccommodationUnit[]
  updateAccommodationConfig: (
    id: AccommodationUnitId,
    patch: {
      maxGuests?: number
      basePrice?: number
      baseIncludedGuests?: number
      extraGuestPrice?: number
    }
  ) => Promise<void>
  availabilityBlocks: PublicOccupancyBlock[]
  dateBlocks: DateBlock[]
  addDateBlock: (block: Omit<DateBlock, 'id'>) => Promise<void>
  deleteDateBlock: (id: string) => Promise<void>

  // Cart
  cart: CartItem[]
  cartOpen: boolean
  setCartOpen: (open: boolean) => void
  addToCart: (item: Omit<CartItem, 'quantity'>, qty?: number) => void
  updateCartQty: (id: string, qty: number) => void
  removeFromCart: (id: string) => void
  clearCart: () => void
  cartCount: number
  cartTotal: number

  // Quick booking modal
  bookingModalOpen: boolean
  bookingPrefill: BookingPrefill | null
  openBookingModal: (prefill?: BookingPrefill) => void
  closeBookingModal: () => void

  // Reservations & Comanda (Pegue e Pague)
  reservations: Reservation[]
  addReservation: (res: Omit<Reservation, 'id' | 'createdAt'>) => Promise<Reservation>
  updateReservation: (id: string, patch: Partial<Reservation>) => Promise<Reservation>
  updateReservationStatus: (id: string, status: ReservationStatus) => Promise<void>
  addReservationItem: (
    reservationId: string,
    payload: { description: string; quantity: number; unitPrice: number }
  ) => Promise<void>
  deleteReservationItem: (reservationId: string, itemId: string) => Promise<void>
  registerReservationPayment: (
    id: string,
    amount: number,
    method: FinancialEntry['method']
  ) => Promise<void>
  deleteReservation: (id: string) => Promise<void>

  // Financial
  financialEntries: FinancialEntry[]
  addFinancialEntry: (entry: Omit<FinancialEntry, 'id'>) => Promise<void>
  deleteFinancialEntry: (id: string) => Promise<void>

  // Events CMS
  events: TocaEvent[]
  addEvent: (evt: Omit<TocaEvent, 'id'>) => Promise<void>
  updateEvent: (id: string, evt: Omit<TocaEvent, 'id'>) => Promise<void>
  deleteEvent: (id: string) => Promise<void>

  // Blog CMS
  blogPosts: BlogPost[]
  addBlogPost: (post: Omit<BlogPost, 'id'>) => Promise<void>
  updateBlogPost: (id: string, post: Omit<BlogPost, 'id'>) => Promise<void>
  deleteBlogPost: (id: string) => Promise<void>

  // Toast
  toasts: ToastMessage[]
  notify: (text: string, tone?: 'success' | 'info' | 'error') => void
}

const TocaContext = createContext<TocaContextValue | null>(null)

function loadStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

function mergeAccommodations(serverList: ServerAccommodation[]): AccommodationUnit[] {
  const byId = new Map(serverList.map((s) => [s.id, s]))
  return ACCOMMODATION_UNITS.map((base) => {
    const srv = byId.get(base.id)
    if (!srv) return base
    return {
      ...base,
      maxGuests: srv.maxGuests,
      basePrice: srv.basePrice,
      baseIncludedGuests: srv.baseIncludedGuests,
      extraGuestPrice: srv.extraGuestPrice,
    }
  })
}

export function TocaProvider({ children }: { children: React.ReactNode }) {
  const [activePage, setActivePage] = useState<PageId>(() => resolvePageFromLocation())

  const [apiConnected, setApiConnected] = useState(false)
  const [adminToken, setAdminToken] = useState<string | null>(() =>
    localStorage.getItem('toca_admin_token_v1')
  )
  const [adminUser, setAdminUser] = useState<AdminUser | null>(null)
  const [adminUsers, setAdminUsers] = useState<AdminUser[]>([])
  const [accommodations, setAccommodations] = useState<AccommodationUnit[]>(() =>
    loadStorage('toca_accommodations_v1', ACCOMMODATION_UNITS)
  )
  const [availabilityBlocks, setAvailabilityBlocks] = useState<PublicOccupancyBlock[]>([])
  const [dateBlocks, setDateBlocks] = useState<DateBlock[]>(() =>
    loadStorage('toca_date_blocks_v1', [])
  )

  const [cart, setCart] = useState<CartItem[]>(() => loadStorage('toca_cart_v1', []))
  const [cartOpen, setCartOpen] = useState(false)

  const [bookingModalOpen, setBookingModalOpen] = useState(false)
  const [bookingPrefill, setBookingPrefill] = useState<BookingPrefill | null>(null)

  const [reservations, setReservations] = useState<Reservation[]>(() =>
    loadStorage('toca_reservations_v2', INITIAL_RESERVATIONS)
  )
  const [financialEntries, setFinancialEntries] = useState<FinancialEntry[]>(() =>
    loadStorage('toca_financial_v1', INITIAL_FINANCIAL_ENTRIES)
  )
  const [events, setEvents] = useState<TocaEvent[]>(() =>
    loadStorage('toca_events_v1', INITIAL_EVENTS)
  )
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>(() =>
    loadStorage('toca_blog_v1', INITIAL_BLOG_POSTS)
  )
  const [toasts, setToasts] = useState<ToastMessage[]>([])

  const notify = useCallback((text: string, tone: 'success' | 'info' | 'error' = 'success') => {
    const id = Date.now() + Math.random()
    setToasts((prev) => [...prev, { id, text, tone }])
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, 3800)
  }, [])

  const loadAdminBundle = useCallback(async (token: string) => {
    const [resList, finList, blkList, usrList] = await Promise.all([
      tocaApi.getAdminReservations(token),
      tocaApi.getAdminFinancial(token),
      tocaApi.getDateBlocks(token),
      tocaApi.getAdminUsers(token),
    ])
    setReservations(resList)
    setFinancialEntries(finList)
    setDateBlocks(blkList)
    setAdminUsers(usrList)
  }, [])

  useEffect(() => {
    let cancelled = false
    async function bootstrap() {
      try {
        await tocaApi.health()
        if (cancelled) return
        setApiConnected(true)

        const [evts, posts, avail, accs] = await Promise.all([
          tocaApi.getEvents(),
          tocaApi.getBlog(),
          tocaApi.getAvailability(),
          tocaApi.getAccommodations(),
        ])
        if (cancelled) return
        setEvents(evts)
        setBlogPosts(posts)
        setAvailabilityBlocks(avail)
        setAccommodations(mergeAccommodations(accs))

        const storedToken = localStorage.getItem('toca_admin_token_v1')
        if (storedToken) {
          try {
            const { admin } = await tocaApi.me(storedToken)
            if (cancelled) return
            setAdminUser(admin)
            setAdminToken(storedToken)
            await loadAdminBundle(storedToken)
          } catch {
            localStorage.removeItem('toca_admin_token_v1')
            if (!cancelled) {
              setAdminToken(null)
              setAdminUser(null)
            }
          }
        }
      } catch {
        if (!cancelled) setApiConnected(false)
      }
    }
    bootstrap()
    return () => {
      cancelled = true
    }
  }, [loadAdminBundle])

  useEffect(() => {
    localStorage.setItem('toca_cart_v1', JSON.stringify(cart))
  }, [cart])

  useEffect(() => {
    if (!apiConnected) {
      localStorage.setItem('toca_accommodations_v1', JSON.stringify(accommodations))
      localStorage.setItem('toca_date_blocks_v1', JSON.stringify(dateBlocks))
      localStorage.setItem('toca_reservations_v2', JSON.stringify(reservations))
      localStorage.setItem('toca_financial_v1', JSON.stringify(financialEntries))
      localStorage.setItem('toca_events_v1', JSON.stringify(events))
      localStorage.setItem('toca_blog_v1', JSON.stringify(blogPosts))
    }
  }, [accommodations, dateBlocks, reservations, financialEntries, events, blogPosts, apiConnected])

  // Keep document SEO meta tags synchronized on client-side navigation
  useEffect(() => {
    const meta = ROUTE_SEO[activePage]
    if (!meta) return
    document.title = meta.title

    const setMeta = (selector: string, attr: string, value: string) => {
      const el = document.querySelector(selector)
      if (el) el.setAttribute(attr, value)
    }

    const canonicalUrl = `${SITE_URL}${meta.path === '/' ? '/' : meta.path}`
    setMeta('meta[name="description"]', 'content', meta.description)
    setMeta('meta[property="og:title"]', 'content', meta.title)
    setMeta('meta[property="og:description"]', 'content', meta.description)
    setMeta('meta[property="og:url"]', 'content', canonicalUrl)
    setMeta('meta[property="og:image"]', 'content', meta.ogImage)
    setMeta('meta[name="twitter:title"]', 'content', meta.title)
    setMeta('meta[name="twitter:description"]', 'content', meta.description)
    setMeta('meta[name="twitter:image"]', 'content', meta.ogImage)
    setMeta('link[rel="canonical"]', 'href', canonicalUrl)
    setMeta(
      'meta[name="robots"]',
      'content',
      meta.noindex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large'
    )
  }, [activePage])

  useEffect(() => {
    const syncFromUrl = () => setActivePage(resolvePageFromLocation())
    window.addEventListener('popstate', syncFromUrl)
    window.addEventListener('hashchange', syncFromUrl)
    return () => {
      window.removeEventListener('popstate', syncFromUrl)
      window.removeEventListener('hashchange', syncFromUrl)
    }
  }, [])

  const navigate = (page: PageId) => {
    setActivePage(page)
    const targetPath = ROUTE_SEO[page]?.path ?? '/'
    if (window.location.pathname !== targetPath || window.location.hash) {
      window.history.pushState(null, '', targetPath)
    }
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const loginAdmin = async (email: string, password: string) => {
    const { token, admin } = await tocaApi.login(email, password)
    localStorage.setItem('toca_admin_token_v1', token)
    setAdminToken(token)
    setAdminUser(admin)
    await loadAdminBundle(token)
    notify(`Bem-vinda, ${admin.name}! Painel conectado ao PostgreSQL.`)
  }

  const logoutAdmin = () => {
    localStorage.removeItem('toca_admin_token_v1')
    setAdminToken(null)
    setAdminUser(null)
    notify('Sessão administrativa encerrada.', 'info')
  }

  const refreshAdminData = async () => {
    if (apiConnected && adminToken) {
      await loadAdminBundle(adminToken)
      const [evts, posts, avail, accs] = await Promise.all([
        tocaApi.getEvents(),
        tocaApi.getBlog(),
        tocaApi.getAvailability(),
        tocaApi.getAccommodations(),
      ])
      setEvents(evts)
      setBlogPosts(posts)
      setAvailabilityBlocks(avail)
      setAccommodations(mergeAccommodations(accs))
      notify('Dados sincronizados com o PostgreSQL.', 'info')
    }
  }

  const createAdminUser = async (payload: { name: string; email: string; password: string }) => {
    if (apiConnected && adminToken) {
      const created = await tocaApi.createAdminUser(adminToken, payload)
      setAdminUsers((prev) => [...prev, created])
      notify(`Usuário "${created.name}" adicionado à equipe!`)
    }
  }

  const deleteAdminUser = async (id: number) => {
    if (apiConnected && adminToken) {
      await tocaApi.deleteAdminUser(adminToken, id)
      setAdminUsers((prev) => prev.filter((u) => u.id !== id))
      notify('Usuário removido da equipe.', 'info')
    }
  }

  const changeAdminPassword = async (currentPassword: string, newPassword: string) => {
    if (apiConnected && adminToken) {
      await tocaApi.changePassword(adminToken, currentPassword, newPassword)
      notify('Senha atualizada com segurança no PostgreSQL!')
    }
  }

  const updateAccommodationConfig = async (
    id: AccommodationUnitId,
    patch: {
      maxGuests?: number
      basePrice?: number
      baseIncludedGuests?: number
      extraGuestPrice?: number
    }
  ) => {
    if (apiConnected && adminToken) {
      const updated = await tocaApi.updateAccommodation(adminToken, id, patch)
      setAccommodations((prev) =>
        prev.map((a) =>
          a.id === id
            ? {
                ...a,
                maxGuests: updated.maxGuests,
                basePrice: updated.basePrice,
                baseIncludedGuests: updated.baseIncludedGuests,
                extraGuestPrice: updated.extraGuestPrice,
              }
            : a
        )
      )
      notify(`Tarifa/capacidade de "${updated.name}" salva no PostgreSQL!`)
      return
    }
    setAccommodations((prev) => prev.map((a) => (a.id === id ? { ...a, ...patch } : a)))
    notify('Tarifa e capacidade atualizadas!')
  }

  const addDateBlock = async (block: Omit<DateBlock, 'id'>) => {
    if (apiConnected && adminToken) {
      const created = await tocaApi.createDateBlock(adminToken, block)
      setDateBlocks((prev) => [...prev, created])
      const avail = await tocaApi.getAvailability()
      setAvailabilityBlocks(avail)
      notify('Datas bloqueadas no calendário e no site!')
      return
    }
    setDateBlocks((prev) => [...prev, { ...block, id: `BLK-${Date.now()}` }])
    notify('Bloqueio de datas salvo!')
  }

  const deleteDateBlock = async (id: string) => {
    if (apiConnected && adminToken) {
      await tocaApi.deleteDateBlock(adminToken, id)
      setDateBlocks((prev) => prev.filter((b) => b.id !== id))
      const avail = await tocaApi.getAvailability()
      setAvailabilityBlocks(avail)
      notify('Bloqueio de datas removido.', 'info')
      return
    }
    setDateBlocks((prev) => prev.filter((b) => b.id !== id))
    notify('Bloqueio removido.', 'info')
  }

  const addToCart = (item: Omit<CartItem, 'quantity'>, qty = 1) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === item.id)
      if (existing) {
        return prev.map((i) => (i.id === item.id ? { ...i, quantity: i.quantity + qty } : i))
      }
      return [...prev, { ...item, quantity: qty }]
    })
    notify(`"${item.name}" adicionado à sacola.`)
  }

  const updateCartQty = (id: string, qty: number) => {
    if (qty <= 0) setCart((prev) => prev.filter((i) => i.id !== id))
    else setCart((prev) => prev.map((i) => (i.id === id ? { ...i, quantity: qty } : i)))
  }

  const removeFromCart = (id: string) => setCart((prev) => prev.filter((i) => i.id !== id))
  const clearCart = () => setCart([])
  const cartCount = cart.reduce((acc, i) => acc + i.quantity, 0)
  const cartTotal = cart.reduce((acc, i) => acc + i.price * i.quantity, 0)

  const openBookingModal = (prefill?: BookingPrefill) => {
    setBookingPrefill(prefill ?? null)
    setBookingModalOpen(true)
  }

  const closeBookingModal = () => {
    setBookingModalOpen(false)
    setBookingPrefill(null)
  }

  const addReservation = async (
    res: Omit<Reservation, 'id' | 'createdAt'>
  ): Promise<Reservation> => {
    if (apiConnected) {
      const created = await tocaApi.createReservation(res)
      const avail = await tocaApi.getAvailability()
      setAvailabilityBlocks(avail)
      if (adminToken) await loadAdminBundle(adminToken)
      notify(`Reserva ${created.id} salva no PostgreSQL!`)
      return created
    }

    const num = 2607 + reservations.length
    const today = new Date().toISOString().slice(0, 10)
    const created: Reservation = { ...res, id: `RES-${num}`, createdAt: today, items: [] }
    setReservations((prev) => [created, ...prev])
    notify(`Reserva ${created.id} registrada!`)
    return created
  }

  const updateReservation = async (
    id: string,
    patch: Partial<Reservation>
  ): Promise<Reservation> => {
    if (apiConnected && adminToken) {
      const updated = await tocaApi.updateReservation(adminToken, id, patch)
      setReservations((prev) => prev.map((r) => (r.id === id ? updated : r)))
      const avail = await tocaApi.getAvailability()
      setAvailabilityBlocks(avail)
      notify(`Reserva ${id} atualizada no PostgreSQL!`)
      return updated
    }
    let updatedLocal: Reservation | null = null
    setReservations((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r
        updatedLocal = { ...r, ...patch }
        return updatedLocal
      })
    )
    notify(`Reserva ${id} atualizada!`)
    return updatedLocal!
  }

  const updateReservationStatus = async (id: string, status: ReservationStatus) => {
    if (apiConnected && adminToken) {
      const updated = await tocaApi.updateReservationStatus(adminToken, id, status)
      setReservations((prev) => prev.map((r) => (r.id === id ? updated : r)))
      const avail = await tocaApi.getAvailability()
      setAvailabilityBlocks(avail)
      notify(`Status da reserva ${id} atualizado para "${status}".`, 'info')
      return
    }
    setReservations((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)))
    notify(`Status atualizado para "${status}".`, 'info')
  }

  const addReservationItem = async (
    reservationId: string,
    payload: { description: string; quantity: number; unitPrice: number }
  ) => {
    if (apiConnected && adminToken) {
      const updated = await tocaApi.addReservationItem(adminToken, reservationId, payload)
      setReservations((prev) => prev.map((r) => (r.id === reservationId ? updated : r)))
      notify(`Consumo "${payload.description}" lançado na comanda ${reservationId}!`)
      return
    }
    setReservations((prev) =>
      prev.map((r) => {
        if (r.id !== reservationId) return r
        const item = { id: `ITM-${Date.now()}`, reservationId, ...payload }
        const newTotal = r.totalAmount + payload.quantity * payload.unitPrice
        return { ...r, totalAmount: newTotal, items: [...(r.items ?? []), item] }
      })
    )
    notify(`Consumo lançado na comanda ${reservationId}!`)
  }

  const deleteReservationItem = async (reservationId: string, itemId: string) => {
    if (apiConnected && adminToken) {
      const updated = await tocaApi.deleteReservationItem(adminToken, reservationId, itemId)
      setReservations((prev) => prev.map((r) => (r.id === reservationId ? updated : r)))
      notify('Item removido da comanda.', 'info')
      return
    }
    setReservations((prev) =>
      prev.map((r) => {
        if (r.id !== reservationId) return r
        const target = (r.items ?? []).find((i) => i.id === itemId)
        const delta = target ? target.quantity * target.unitPrice : 0
        return {
          ...r,
          totalAmount: Math.max(0, r.totalAmount - delta),
          items: (r.items ?? []).filter((i) => i.id !== itemId),
        }
      })
    )
    notify('Item removido da comanda.', 'info')
  }

  const registerReservationPayment = async (
    id: string,
    amount: number,
    method: FinancialEntry['method']
  ) => {
    if (amount <= 0) return
    if (apiConnected && adminToken) {
      const { reservation, financialEntry } = await tocaApi.registerPayment(
        adminToken,
        id,
        amount,
        method
      )
      setReservations((prev) => prev.map((r) => (r.id === id ? reservation : r)))
      setFinancialEntries((prev) => [financialEntry, ...prev])
      notify(`Recebimento gravado no PostgreSQL e vinculado à reserva ${id}.`)
      return
    }
    const target = reservations.find((r) => r.id === id)
    if (!target) return
    const newPaid = Math.min(target.totalAmount, target.paidAmount + amount)
    const newPaymentStatus =
      newPaid >= target.totalAmount
        ? 'Quitado'
        : newPaid > 0
          ? 'Sinal 50% Pago'
          : 'Aguardando Sinal'
    setReservations((prev) =>
      prev.map((r) =>
        r.id === id
          ? {
              ...r,
              paidAmount: newPaid,
              paymentStatus: newPaymentStatus,
              status: r.status === 'Pendente' ? 'Confirmada' : r.status,
            }
          : r
      )
    )
    setFinancialEntries((prev) => [
      {
        id: `FIN-${Date.now()}`,
        date: new Date().toISOString().slice(0, 10),
        type: 'Entrada',
        category: target.category,
        description: `Recebimento ${target.id} — ${target.guestName}`,
        amount,
        method,
        reservationId: target.id,
      },
      ...prev,
    ])
    notify(`Recebimento registrado no financeiro e vinculado à reserva ${id}.`)
  }

  const deleteReservation = async (id: string) => {
    if (apiConnected && adminToken) {
      await tocaApi.deleteReservation(adminToken, id)
      setReservations((prev) => prev.filter((r) => r.id !== id))
      const avail = await tocaApi.getAvailability()
      setAvailabilityBlocks(avail)
      notify(`Reserva ${id} removida do PostgreSQL.`, 'info')
      return
    }
    setReservations((prev) => prev.filter((r) => r.id !== id))
    notify(`Reserva ${id} removida.`, 'info')
  }

  const addFinancialEntry = async (entry: Omit<FinancialEntry, 'id'>) => {
    if (apiConnected && adminToken) {
      const created = await tocaApi.createFinancialEntry(adminToken, entry)
      setFinancialEntries((prev) => [created, ...prev])
      notify(`Lançamento de ${entry.type.toLowerCase()} salvo no PostgreSQL.`)
      return
    }
    setFinancialEntries((prev) => [{ ...entry, id: `FIN-${Date.now()}` }, ...prev])
    notify(`Lançamento salvo no financeiro.`)
  }

  const deleteFinancialEntry = async (id: string) => {
    if (apiConnected && adminToken) {
      await tocaApi.deleteFinancialEntry(adminToken, id)
      setFinancialEntries((prev) => prev.filter((f) => f.id !== id))
      notify('Lançamento financeiro excluído.', 'info')
      return
    }
    setFinancialEntries((prev) => prev.filter((f) => f.id !== id))
    notify('Lançamento excluído.', 'info')
  }

  const addEvent = async (evt: Omit<TocaEvent, 'id'>) => {
    if (apiConnected && adminToken) {
      const created = await tocaApi.createEvent(adminToken, evt)
      setEvents((prev) => [created, ...prev])
      notify(`Evento "${created.title}" publicado no PostgreSQL!`)
      return
    }
    setEvents((prev) => [{ ...evt, id: `evt-${Date.now()}` }, ...prev])
    notify(`Evento "${evt.title}" publicado!`)
  }

  const updateEvent = async (id: string, evt: Omit<TocaEvent, 'id'>) => {
    if (apiConnected && adminToken) {
      const updated = await tocaApi.updateEvent(adminToken, id, evt)
      setEvents((prev) => prev.map((e) => (e.id === id ? updated : e)))
      notify(`Evento "${updated.title}" atualizado no PostgreSQL!`)
      return
    }
    setEvents((prev) => prev.map((e) => (e.id === id ? { ...evt, id } : e)))
    notify('Evento atualizado!')
  }

  const deleteEvent = async (id: string) => {
    if (apiConnected && adminToken) {
      await tocaApi.deleteEvent(adminToken, id)
      setEvents((prev) => prev.filter((e) => e.id !== id))
      notify('Evento removido.', 'info')
      return
    }
    setEvents((prev) => prev.filter((e) => e.id !== id))
    notify('Evento removido.', 'info')
  }

  const addBlogPost = async (post: Omit<BlogPost, 'id'>) => {
    if (apiConnected && adminToken) {
      const created = await tocaApi.createBlogPost(adminToken, post)
      setBlogPosts((prev) => [created, ...prev])
      notify(`Post "${created.title}" publicado no PostgreSQL!`)
      return
    }
    setBlogPosts((prev) => [{ ...post, id: `blog-${Date.now()}` }, ...prev])
    notify(`Post "${post.title}" publicado!`)
  }

  const updateBlogPost = async (id: string, post: Omit<BlogPost, 'id'>) => {
    if (apiConnected && adminToken) {
      const updated = await tocaApi.updateBlogPost(adminToken, id, post)
      setBlogPosts((prev) => prev.map((b) => (b.id === id ? updated : b)))
      notify(`Post "${updated.title}" atualizado no PostgreSQL!`)
      return
    }
    setBlogPosts((prev) => prev.map((b) => (b.id === id ? { ...post, id } : b)))
    notify('Post atualizado!')
  }

  const deleteBlogPost = async (id: string) => {
    if (apiConnected && adminToken) {
      await tocaApi.deleteBlogPost(adminToken, id)
      setBlogPosts((prev) => prev.filter((b) => b.id !== id))
      notify('Artigo removido.', 'info')
      return
    }
    setBlogPosts((prev) => prev.filter((b) => b.id !== id))
    notify('Artigo removido.', 'info')
  }

  return (
    <TocaContext.Provider
      value={{
        activePage,
        navigate,
        apiConnected,
        adminUser,
        adminToken,
        adminUsers,
        loginAdmin,
        logoutAdmin,
        refreshAdminData,
        createAdminUser,
        deleteAdminUser,
        changeAdminPassword,
        accommodations,
        updateAccommodationConfig,
        availabilityBlocks,
        dateBlocks,
        addDateBlock,
        deleteDateBlock,
        cart,
        cartOpen,
        setCartOpen,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        cartCount,
        cartTotal,
        bookingModalOpen,
        bookingPrefill,
        openBookingModal,
        closeBookingModal,
        reservations,
        addReservation,
        updateReservation,
        updateReservationStatus,
        addReservationItem,
        deleteReservationItem,
        registerReservationPayment,
        deleteReservation,
        financialEntries,
        addFinancialEntry,
        deleteFinancialEntry,
        events,
        addEvent,
        updateEvent,
        deleteEvent,
        blogPosts,
        addBlogPost,
        updateBlogPost,
        deleteBlogPost,
        toasts,
        notify,
      }}
    >
      {children}
    </TocaContext.Provider>
  )
}

export function useToca() {
  const ctx = useContext(TocaContext)
  if (!ctx) throw new Error('useToca must be used inside TocaProvider')
  return ctx
}
