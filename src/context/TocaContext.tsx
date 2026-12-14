import React, { createContext, useContext, useEffect, useState } from 'react'
import {
  INITIAL_BLOG_POSTS,
  INITIAL_EVENTS,
  INITIAL_FINANCIAL_ENTRIES,
  INITIAL_RESERVATIONS,
} from '../data/tocaData'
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
  tone?: 'success' | 'info'
}

interface TocaContextValue {
  activePage: PageId
  navigate: (page: PageId) => void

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

  // Reservations & Finance (live + persisted)
  reservations: Reservation[]
  addReservation: (res: Omit<Reservation, 'id' | 'createdAt'>) => Reservation
  updateReservationStatus: (id: string, status: ReservationStatus) => void
  registerReservationPayment: (id: string, amount: number, method: FinancialEntry['method']) => void
  deleteReservation: (id: string) => void

  financialEntries: FinancialEntry[]
  addFinancialEntry: (entry: Omit<FinancialEntry, 'id'>) => void
  deleteFinancialEntry: (id: string) => void

  // Events CMS
  events: TocaEvent[]
  addEvent: (evt: Omit<TocaEvent, 'id'>) => void
  deleteEvent: (id: string) => void

  // Blog CMS
  blogPosts: BlogPost[]
  addBlogPost: (post: Omit<BlogPost, 'id'>) => void
  deleteBlogPost: (id: string) => void

  // Toast
  toasts: ToastMessage[]
  notify: (text: string, tone?: 'success' | 'info') => void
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
  const [events, setEvents] = useState<TocaEvent[]>(() => loadStorage('toca_events_v1', INITIAL_EVENTS))
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>(() =>
    loadStorage('toca_blog_v1', INITIAL_BLOG_POSTS)
  )
  const [toasts, setToasts] = useState<ToastMessage[]>([])

  useEffect(() => {
    localStorage.setItem('toca_cart_v1', JSON.stringify(cart))
  }, [cart])

  useEffect(() => {
    localStorage.setItem('toca_reservations_v2', JSON.stringify(reservations))
  }, [reservations])

  useEffect(() => {
    localStorage.setItem('toca_financial_v1', JSON.stringify(financialEntries))
  }, [financialEntries])

  useEffect(() => {
    localStorage.setItem('toca_events_v1', JSON.stringify(events))
  }, [events])

  useEffect(() => {
    localStorage.setItem('toca_blog_v1', JSON.stringify(blogPosts))
  }, [blogPosts])

  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash.replace('#', '') as PageId
      if (hash) setActivePage(hash)
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  const notify = (text: string, tone: 'success' | 'info' = 'success') => {
    const id = Date.now() + Math.random()
    setToasts((prev) => [...prev, { id, text, tone }])
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, 3600)
  }

  const navigate = (page: PageId) => {
    setActivePage(page)
    window.history.replaceState(null, '', `#${page}`)
    window.scrollTo({ top: 0, behavior: 'smooth' })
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

  const addReservation = (res: Omit<Reservation, 'id' | 'createdAt'>): Reservation => {
    const num = 2606 + reservations.length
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

  const updateReservationStatus = (id: string, status: ReservationStatus) => {
    setReservations((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)))
    notify(`Status da reserva ${id} atualizado para "${status}".`, 'info')
  }

  const registerReservationPayment = (
    id: string,
    amount: number,
    method: FinancialEntry['method']
  ) => {
    const target = reservations.find((r) => r.id === id)
    if (!target || amount <= 0) return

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

  const deleteReservation = (id: string) => {
    setReservations((prev) => prev.filter((r) => r.id !== id))
    notify(`Reserva ${id} removida.`, 'info')
  }

  const addFinancialEntry = (entry: Omit<FinancialEntry, 'id'>) => {
    setFinancialEntries((prev) => [{ ...entry, id: `FIN-${Date.now()}` }, ...prev])
    notify(`Lançamento de ${entry.type.toLowerCase()} salvo no financeiro.`)
  }

  const deleteFinancialEntry = (id: string) => {
    setFinancialEntries((prev) => prev.filter((f) => f.id !== id))
    notify('Lançamento financeiro excluído.', 'info')
  }

  const addEvent = (evt: Omit<TocaEvent, 'id'>) => {
    setEvents((prev) => [{ ...evt, id: `evt-${Date.now()}` }, ...prev])
    notify(`Evento "${evt.title}" publicado na Programação!`)
  }

  const deleteEvent = (id: string) => {
    setEvents((prev) => prev.filter((e) => e.id !== id))
    notify('Evento removido da programação.', 'info')
  }

  const addBlogPost = (post: Omit<BlogPost, 'id'>) => {
    setBlogPosts((prev) => [{ ...post, id: `blog-${Date.now()}` }, ...prev])
    notify(`Post "${post.title}" publicado no Blog!`)
  }

  const deleteBlogPost = (id: string) => {
    setBlogPosts((prev) => prev.filter((b) => b.id !== id))
    notify('Artigo removido do Blog.', 'info')
  }

  return (
    <TocaContext.Provider
      value={{
        activePage,
        navigate,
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
