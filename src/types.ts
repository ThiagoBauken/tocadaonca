export type PageId =
  | 'inicio'
  | 'hospedagens'
  | 'atividades'
  | 'cardapio'
  | 'bakery'
  | 'mel'
  | 'loja'
  | 'eventos'
  | 'blog'
  | 'contato'
  | 'gestao'

export type StayCategory = 'hostel' | 'camping' | 'chale' | 'wild-camping' | 'day-use'

export type AccommodationUnitId =
  | 'leao-baio'
  | 'gralha-azul'
  | 'curucaca'
  | 'lobo-guara'
  | 'chale-toca'
  | 'camping'
  | 'wild-camping'
  | 'day-use'

export interface AccommodationUnit {
  id: AccommodationUnitId
  category: StayCategory
  reservationCategory: Reservation['category']
  name: string
  faunaTag: string
  bedsLabel: string
  maxGuests: number
  pricingMode: 'per-person' | 'tiered-chale' | 'flat-room'
  basePrice: number
  baseIncludedGuests?: number
  extraGuestPrice?: number
  exclusiveUnit: boolean // true = entire room/chalet blocked when booked; false = shared beds/spots up to maxGuests
  description: string
  highlights: string[]
  image: string
}

export interface StayOption {
  id: StayCategory
  title: string
  subtitle: string
  badge: string
  priceFrom: number
  unit: string
  capacity: string
  altitude: string
  description: string
  highlights: string[]
  image: string
}

export type ActivityCategory =
  | 'trilhas'
  | 'travessias'
  | 'full-day'
  | '4x4'
  | 'cavalgada'
  | 'rapel'
  | 'escalada'

export interface ActivityItem {
  id: string
  category: ActivityCategory
  categoryLabel: string
  name: string
  subtitle: string
  duration: string
  difficulty: 'Leve' | 'Moderada' | 'Intensa' | 'Expedição'
  distance?: string
  price: number
  priceLabel: string
  includes: string[]
  description: string
  highlight?: string
  image: string
}

export interface ClimbingCroqui {
  id: string
  sector: string
  routeName: string
  grade: string
  heightMeters: number
  rockType: string
  style: string
  gear: string
  approach: string
  status: 'Aberta' | 'Nova Via' | 'Tradicional'
  notes: string
}

export type MenuCategory = 'Pizza' | 'Bolos' | 'Quiches' | 'Pão de Queijo' | 'Geleias' | 'Pães & Focaccia'

export interface MenuItem {
  id: string
  category: MenuCategory
  name: string
  flavors?: string[]
  description: string
  price: number
  tag?: string
  weight?: string
}

export interface BasketTier {
  id: 'cesta-1' | 'cesta-2' | 'cesta-3'
  name: string
  maxItems: number
  serves: string
  basePrice: number
  description: string
}

export interface BasketCatalogItem {
  id: string
  name: string
  group: 'Pães & Focaccia' | 'Bolos & Quiches' | 'Geleias, Mel & Queijos' | 'Salgados & Frutas' | 'Bebidas Quentes & Sucos'
  unitLabel: string
}

export interface BasketAddon {
  id: string
  name: string
  type: 'Vinho' | 'Espumante'
  origin: string
  price: number
  notes: string
}

export interface ShopProduct {
  id: string
  brand: 'Loja da Toca' | 'Mountain Bakery' | 'Mel da Borda dos Cânions'
  name: string
  subtitle: string
  price: number
  unit: string
  badge?: string
  description: string
  image: string
}

export interface CartItem {
  id: string
  name: string
  brand: string
  price: number
  quantity: number
  meta?: string
}

export interface TocaEvent {
  id: string
  title: string
  date: string
  time: string
  category: 'Expedição' | 'Gastronomia' | 'Escalada & Vertical' | 'Cultura & Luau' | 'Workshop'
  spotsTotal: number
  spotsLeft: number
  price: string
  location: string
  description: string
  featured?: boolean
  image: string
}

export interface BlogPost {
  id: string
  title: string
  date: string
  author: string
  category: 'Diário de Cânion' | 'Vlog' | 'Mountain Bakery' | 'Apicultura & Mel' | 'Dicas da Serra'
  readTime: string
  excerpt: string
  content: string
  image: string
  videoUrl?: string
  gallery?: string[]
}

export type ReservationStatus = 'Pendente' | 'Confirmada' | 'Check-in' | 'Concluída' | 'Cancelada'
export type PaymentStatus = 'Aguardando Sinal' | 'Sinal 50% Pago' | 'Quitado'
export type PicnicMatStatus = 'Nenhum' | 'Reservado' | 'Emprestado' | 'Devolvido'

export interface ReservationItem {
  id: string
  reservationId: string
  description: string
  quantity: number
  unitPrice: number
  createdAt?: string
}

export interface DateBlock {
  id: string
  unitId: AccommodationUnitId
  startDate: string
  endDate: string
  reason: string
}

export interface Reservation {
  id: string
  createdAt: string
  guestName: string
  guestPhone: string
  guestEmail: string
  guestDocument?: string
  category:
    | 'Hostel'
    | 'Camping'
    | 'Chalé'
    | 'Wild Camping'
    | 'Day Use'
    | 'Atividade / Expedição'
    | 'Cesta de Café'
    | 'Mountain Bakery / Evento'
    | 'Loja / Mel'
    | 'Transfer'
  unitId?: AccommodationUnitId
  serviceName: string
  checkIn: string
  checkOut?: string
  guests: number
  tentsCount?: number
  vehicleInfo?: string
  picnicMatStatus?: PicnicMatStatus
  totalAmount: number
  paidAmount: number
  status: ReservationStatus
  paymentStatus: PaymentStatus
  paymentMethod: 'Pix' | 'Cartão' | 'Transferência' | 'No Local'
  notes?: string
  items?: ReservationItem[]
}

export interface FinancialEntry {
  id: string
  date: string
  type: 'Entrada' | 'Saída'
  category: string
  description: string
  amount: number
  method: 'Pix' | 'Cartão' | 'Dinheiro' | 'Transferência'
  reservationId?: string
}

export interface BookingPrefill {
  category?: Reservation['category']
  unitId?: AccommodationUnitId
  serviceName?: string
  estimatedPrice?: number
  notes?: string
}
