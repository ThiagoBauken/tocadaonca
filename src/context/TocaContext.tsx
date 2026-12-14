import React, { createContext, useCallback, useContext, useEffect, useState } from 'react'
import {
  INITIAL_BLOG_POSTS,
  INITIAL_EVENTS,
  INITIAL_FINANCIAL_ENTRIES,
  INITIAL_RESERVATIONS,
} from '../data/tocaData'
import { type AdminUser, type PublicOccupancyBlock, tocaApi } from '../lib/api'
import type {
  BlogPost,
  BookingPrefill,
  CartItem,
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
  loginAdmin: (email: string, password: string) => Promise<void>
  logoutAdmin: () => void
  refreshAdminData: () => Promise<void>
  availabilityBlocks: PublicOccupancyBlock[]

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

  // Reservations & Finance (PostgreSQL live + fallback)
  reservations: Reservation[]
  addReservation: (res: Omit<Reservation, 'id' | 'createdAt'>) => Promise<Reservation>
  updateReservationStatus: (id: string, status: ReservationStatus) => Promise<void>
  registerReservationPayment: (
    id: string,
    amount: number,
    method: FinancialEntry['method']
  ) => Promise<void>
  deleteReservation: (id: string) => Promise<void>

  financialEntries: FinancialEntry[]
  addFinancialEntry: (entry: Omit<FinancialEntry, 'id'>) => Promise<void>
  deleteFinancialEntry: (id: string) => Promise<void>

  // Events CMS
  events: TocaEvent[]
  addEvent: (evt: Omit<TocaEvent, 'id'>) => Promise<void>
  deleteEvent: (id: string) => Promise<void>

  // Blog CMS
  blogPosts: BlogPost[]
  addBlogPost: (post: Omit<BlogPost, 'id'>) => Promise<void>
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

export function TocaProvider({ children }: { children: React.ReactNode }) {
  const [activePage, setActivePage] = useState<PageId>(() => {
    const hash = window.location.hash.replace('#', '') as PageId
    const valid: PageId[] = [
      'inicio',
      'hospedagens',
      'atividades',
      'cardapio',
      'bakery',
      'mel',
      'loja',
      'eventos',
      'blog',
      'contato',
      'gestao',
    ]
    return valid.includes(hash) ? hash : 'inicio'
  })

  const [apiConnected, setApiConnected] = useState(false)
  const [adminToken, setAdminToken] = useState<string | null>(() =>
    localStorage.getItem('toca_admin_token_v1')
  )
  const [adminUser, setAdminUser] = useState<AdminUser | null>(null)
  const [availabilityBlocks, setAvailabilityBlocks] = useState<PublicOccupancyBlock[]>([])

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
    const [resList, finList] = await Promise.all([
      tocaApi.getAdminReservations(token),
      tocaApi.getAdminFinancial(token),
    ])
    setReservations(resList)
    setFinancialEntries(finList)
  }, [])

  // Hydrate from real PostgreSQL API on mount
  useEffect(() => {
    let cancelled = false
    async function bootstrap() {
      try {
        await tocaApi.health()
        if (cancelled) return
        setApiConnected(true)

        const [evts, posts, avail] = await Promise.all([
          tocaApi.getEvents(),
          tocaApi.getBlog(),
          tocaApi.getAvailability(),
        ])
        if (cancelled) return
        setEvents(evts)
        setBlogPosts(posts)
        setAvailabilityBlocks(avail)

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
      localStorage.setItem('toca_reservations_v2', JSON.stringify(reservations))
    }
  }, [reservations, apiConnected])

  useEffect(() => {
    if (!apiConnected) {
      localStorage.setItem('toca_financial_v1', JSON.stringify(financialEntries))
    }
  }, [financialEntries, apiConnected])

  useEffect(() => {
    if (!apiConnected) {
      localStorage.setItem('toca_events_v1', JSON.stringify(events))
    }
  }, [events, apiConnected])

  useEffect(() => {
    if (!apiConnected) {
      localStorage.setItem('toca_blog_v1', JSON.stringify(blogPosts))
    }
  }, [blogPosts, apiConnected])

  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash.replace('#', '') as PageId
      if (hash) setActivePage(hash)
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  const navigate = (page: PageId) => {
    setActivePage(page)
    window.history.replaceState(null, '', `#${page}`)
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
      const [evts, posts, avail] = await Promise.all([
        tocaApi.getEvents(),
        tocaApi.getBlog(),
        tocaApi.getAvailability(),
      ])
      setEvents(evts)
      setBlogPosts(posts)
      setAvailabilityBlocks(avail)
    }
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
    if (qty <= 0) {
      setCart((prev) => prev.filter((i) => i.id !== id))
    } else {
      setCart((prev) => prev.map((i) => (i.id === id ? { ...i, quantity: qty } : i)))
    }
  }

  const removeFromCart = (id: string) => {
    setCart((prev) => prev.filter((i) => i.id !== id))
  }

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

  const addReservation = async (res: Omit<Reservation, 'id' | 'createdAt'>): Promise<Reservation> => {
    if (apiConnected) {
      const created = await tocaApi.createReservation(res)
      const avail = await tocaApi.getAvailability()
      setAvailabilityBlocks(avail)
      if (adminToken) {
        await loadAdminBundle(adminToken)
      }
      notify(`Reserva ${created.id} salva no PostgreSQL!`)
      return created
    }

    const num = 2607 + reservations.length
    const today = new Date().toISOString().slice(0, 10)
    const created: Reservation = {
      ...res,
      id: `RES-${num}`,
      createdAt: today,
    }
    setReservations((prev) => [created, ...prev])
    if (created.paidAmount > 0) {
      setFinancialEntries((prev) => [
        {
          id: `FIN-${Date.now()}`,
          date: today,
          type: 'Entrada',
          category: created.category,
          description: `Pagamento ${created.id} — ${created.guestName} (${created.serviceName})`,
          amount: created.paidAmount,
          method: created.paymentMethod === 'No Local' ? 'Dinheiro' : created.paymentMethod,
          reservationId: created.id,
        },
        ...prev,
      ])
    }
    notify(`Reserva ${created.id} registrada no Banco de Reservas!`)
    return created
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
    notify(`Status da reserva ${id} atualizado para "${status}".`, 'info')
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
    notify(`Lançamento de ${entry.type.toLowerCase()} salvo no financeiro.`)
  }

  const deleteFinancialEntry = async (id: string) => {
    if (apiConnected && adminToken) {
      await tocaApi.deleteFinancialEntry(adminToken, id)
      setFinancialEntries((prev) => prev.filter((f) => f.id !== id))
      notify('Lançamento financeiro excluído.', 'info')
      return
    }
    setFinancialEntries((prev) => prev.filter((f) => f.id !== id))
    notify('Lançamento financeiro excluído.', 'info')
  }

  const addEvent = async (evt: Omit<TocaEvent, 'id'>) => {
    if (apiConnected && adminToken) {
      const created = await tocaApi.createEvent(adminToken, evt)
      setEvents((prev) => [created, ...prev])
      notify(`Evento "${created.title}" publicado no PostgreSQL!`)
      return
    }
    setEvents((prev) => [{ ...evt, id: `evt-${Date.now()}` }, ...prev])
    notify(`Evento "${evt.title}" publicado na Programação!`)
  }

  const deleteEvent = async (id: string) => {
    if (apiConnected && adminToken) {
      await tocaApi.deleteEvent(adminToken, id)
      setEvents((prev) => prev.filter((e) => e.id !== id))
      notify('Evento removido da programação.', 'info')
      return
    }
    setEvents((prev) => prev.filter((e) => e.id !== id))
    notify('Evento removido da programação.', 'info')
  }

  const addBlogPost = async (post: Omit<BlogPost, 'id'>) => {
    if (apiConnected && adminToken) {
      const created = await tocaApi.createBlogPost(adminToken, post)
      setBlogPosts((prev) => [created, ...prev])
      notify(`Post "${created.title}" publicado no PostgreSQL!`)
      return
    }
    setBlogPosts((prev) => [{ ...post, id: `blog-${Date.now()}` }, ...prev])
    notify(`Post "${post.title}" publicado no Blog!`)
  }

  const deleteBlogPost = async (id: string) => {
    if (apiConnected && adminToken) {
      await tocaApi.deleteBlogPost(adminToken, id)
      setBlogPosts((prev) => prev.filter((b) => b.id !== id))
      notify('Artigo removido do Blog.', 'info')
      return
    }
    setBlogPosts((prev) => prev.filter((b) => b.id !== id))
    notify('Artigo removido do Blog.', 'info')
  }

  return (
    <TocaContext.Provider
      value={{
        activePage,
        navigate,
        apiConnected,
        adminUser,
        adminToken,
        loginAdmin,
        logoutAdmin,
        refreshAdminData,
        availabilityBlocks,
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
        updateReservationStatus,
        registerReservationPayment,
        deleteReservation,
        financialEntries,
        addFinancialEntry,
        deleteFinancialEntry,
        events,
        addEvent,
        deleteEvent,
        blogPosts,
        addBlogPost,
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
