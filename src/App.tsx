import { CheckCircle2, MessageCircle } from 'lucide-react'
import { Suspense, lazy } from 'react'
import { BookingModal } from './components/BookingModal'
import { CartDrawer } from './components/CartDrawer'
import { Footer } from './components/Footer'
import { Navbar } from './components/Navbar'
import { TocaProvider, useToca } from './context/TocaContext'
import { buildWhatsAppUrl } from './data/tocaData'
import { HomePage } from './pages/HomePage'

const StaysPage = lazy(() => import('./pages/StaysPage').then((m) => ({ default: m.StaysPage })))
const ActivitiesPage = lazy(() =>
  import('./pages/ActivitiesPage').then((m) => ({ default: m.ActivitiesPage }))
)
const MenuAndBasketPage = lazy(() =>
  import('./pages/MenuAndBasketPage').then((m) => ({ default: m.MenuAndBasketPage }))
)
const MountainBakeryPage = lazy(() =>
  import('./pages/MountainBakeryPage').then((m) => ({ default: m.MountainBakeryPage }))
)
const HoneyPage = lazy(() => import('./pages/HoneyPage').then((m) => ({ default: m.HoneyPage })))
const ShopPage = lazy(() => import('./pages/ShopPage').then((m) => ({ default: m.ShopPage })))
const EventsPage = lazy(() =>
  import('./pages/EventsPage').then((m) => ({ default: m.EventsPage }))
)
const BlogPage = lazy(() => import('./pages/BlogPage').then((m) => ({ default: m.BlogPage })))
const ContactPage = lazy(() =>
  import('./pages/ContactPage').then((m) => ({ default: m.ContactPage }))
)
const ManagementPage = lazy(() =>
  import('./pages/ManagementPage').then((m) => ({ default: m.ManagementPage }))
)

function PageLoader() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center bg-[#F6F2EA]">
      <div className="flex flex-col items-center gap-3 text-center">
        <div className="h-9 w-9 animate-spin rounded-full border-2 border-[#17231C]/15 border-t-[#C47D2B]" />
        <span className="font-mono text-xs uppercase tracking-widest text-[#55765C]">
          Carregando Toca da Onça...
        </span>
      </div>
    </div>
  )
}

function AppShell() {
  const { activePage, toasts } = useToca()

  const renderPage = () => {
    switch (activePage) {
      case 'inicio':
        return <HomePage />
      case 'hospedagens':
        return <StaysPage />
      case 'atividades':
        return <ActivitiesPage />
      case 'cardapio':
        return <MenuAndBasketPage />
      case 'bakery':
        return <MountainBakeryPage />
      case 'mel':
        return <HoneyPage />
      case 'loja':
        return <ShopPage />
      case 'eventos':
        return <EventsPage />
      case 'blog':
        return <BlogPage />
      case 'contato':
        return <ContactPage />
      case 'gestao':
        return <ManagementPage />
      default:
        return <HomePage />
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F6F2EA] text-[#1C1917]">
      <Navbar />
      <main className="flex-1">
        <Suspense fallback={<PageLoader />}>{renderPage()}</Suspense>
      </main>
      <Footer />

      <CartDrawer />
      <BookingModal />

      {/* Floating WhatsApp Concierge Pill */}
      <a
        href={buildWhatsAppUrl('Olá equipe da Toca da Onça! Vim pelo site e gostaria de conversar.')}
        target="_blank"
        rel="noreferrer"
        className="fixed bottom-5 right-5 z-30 inline-flex items-center gap-2 rounded-full bg-[#3F5A45] px-4 py-3 text-xs font-semibold text-white shadow-xl ring-2 ring-[#F6F2EA] transition hover:scale-105 hover:bg-[#2F4738]"
        aria-label="Falar no WhatsApp com a Toca da Onça"
      >
        <MessageCircle className="h-4 w-4" />
        <span className="hidden sm:inline">WhatsApp da Toca</span>
      </a>

      {/* Toast Notifications */}
      <div className="pointer-events-none fixed bottom-20 right-5 z-50 flex flex-col gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className="pointer-events-auto flex items-center gap-2 rounded-2xl bg-[#17231C] px-4 py-3 text-xs font-medium text-[#F6F2EA] shadow-2xl ring-1 ring-[#DDA04B]/40"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#DDA04B]" />
            <span>{t.text}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function App() {
  return (
    <TocaProvider>
      <AppShell />
    </TocaProvider>
  )
}
