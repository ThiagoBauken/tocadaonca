import {
  Calendar,
  Compass,
  LayoutDashboard,
  Menu,
  Mountain,
  ShoppingBag,
  X,
} from 'lucide-react'
import { useState } from 'react'
import { useToca } from '../context/TocaContext'
import { ROUTE_SEO } from '../seo/routeMeta'
import type { PageId } from '../types'

interface NavItem {
  id: PageId
  label: string
  short?: string
}

const PRIMARY_NAV: NavItem[] = [
  { id: 'inicio', label: 'Início' },
  { id: 'hospedagens', label: 'Abrigo & Hospedagens', short: 'Hospedagens' },
  { id: 'atividades', label: 'Atividades & Cânions', short: 'Atividades' },
  { id: 'cardapio', label: 'Cardápio & Cesta', short: 'Cardápio' },
  { id: 'bakery', label: 'Mountain Bakery', short: 'Bakery' },
  { id: 'mel', label: 'Mel da Borda', short: 'Mel' },
  { id: 'loja', label: 'Loja da Toca', short: 'Loja' },
  { id: 'eventos', label: 'Eventos' },
  { id: 'blog', label: 'Blog & YouTube', short: 'Blog' },
  { id: 'contato', label: 'Contato' },
]

export function Navbar() {
  const { activePage, navigate, cartCount, setCartOpen, openBookingModal, reservations, apiConnected, adminUser } = useToca()
  const [mobileOpen, setMobileOpen] = useState(false)

  const pendingCount =
    !apiConnected || adminUser ? reservations.filter((r) => r.status === 'Pendente').length : 0

  const go = (page: PageId) => {
    navigate(page)
    setMobileOpen(false)
  }

  return (
    <header className="sticky top-0 z-40 border-b border-[#17231C]/10 bg-[#F6F2EA]/92 backdrop-blur-md">
      {/* Top telemetry bar inspired by mountain refuges / Torres del Paine */}
      <div className="bg-[#17231C] text-[#EDE6D8]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-1.5 text-[11px] sm:px-6">
          <div className="flex items-center gap-3 font-mono tracking-wide text-[#EDE6D8]/80">
            <span className="inline-flex items-center gap-1.5 text-[#DDA04B]">
              <Mountain className="h-3.5 w-3.5" />
              1.280m ALT
            </span>
            <span className="hidden sm:inline">•</span>
            <span className="hidden sm:inline">SÃO JOSÉ DOS AUSENTES — RS</span>
            <span className="hidden md:inline">•</span>
            <span className="hidden md:inline">CAMPOS DE CIMA DA SERRA</span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => go('eventos')}
              className="hidden items-center gap-1 text-[#EDE6D8]/85 transition hover:text-[#DDA04B] sm:inline-flex"
            >
              <Calendar className="h-3 w-3" />
              Programação
            </button>
            <span className="hidden text-[#EDE6D8]/30 sm:inline">|</span>
            <button
              type="button"
              onClick={() => go('gestao')}
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-medium transition ${
                activePage === 'gestao'
                  ? 'bg-[#C47D2B] text-[#17231C]'
                  : 'bg-white/10 text-[#F6F2EA] hover:bg-white/20'
              }`}
              title="Banco de Reservas, Financeiro, Eventos e Blog"
            >
              <LayoutDashboard className="h-3 w-3" />
              <span>Gestão &amp; Reservas</span>
              {pendingCount > 0 && (
                <span className="rounded-full bg-[#DDA04B] px-1.5 text-[10px] font-bold text-[#17231C]">
                  {pendingCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Main Nav */}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault()
            go('inicio')
          }}
          className="group flex items-center gap-2.5 text-left"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#17231C] text-[#DDA04B] shadow-sm transition group-hover:scale-105">
            <Compass className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <span className="font-editorial block text-lg font-bold tracking-tight text-[#17231C]">
              Toca da Onça
            </span>
            <span className="font-mono block text-[10px] uppercase tracking-[0.18em] text-[#55765C]">
              Abrigo de Montanha
            </span>
          </div>
        </a>

        {/* Desktop links (semantic <a> tags for full Googlebot crawlability!) */}
        <nav aria-label="Navegação principal" className="hidden items-center gap-0.5 xl:flex">
          {PRIMARY_NAV.map((item) => {
            const active = activePage === item.id
            return (
              <a
                key={item.id}
                href={ROUTE_SEO[item.id].path}
                onClick={(e) => {
                  e.preventDefault()
                  go(item.id)
                }}
                className={`rounded-lg px-2.5 py-1.5 text-[13px] font-medium transition ${
                  active
                    ? 'bg-[#17231C] text-[#F6F2EA]'
                    : 'text-[#1C1917]/80 hover:bg-[#EDE6D8] hover:text-[#17231C]'
                }`}
              >
                {item.short ?? item.label}
              </a>
            )
          })}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#17231C]/15 bg-[#FBF9F5] text-[#17231C] transition hover:border-[#C47D2B] hover:text-[#A6651D]"
            aria-label="Abrir sacola de compras"
          >
            <ShoppingBag className="h-4 w-4" />
            {cartCount > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#C47D2B] px-1 text-[11px] font-bold text-white shadow">
                {cartCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => openBookingModal()}
            className="hidden rounded-xl bg-[#C47D2B] px-4 py-2.5 text-xs font-semibold tracking-wide text-white shadow-sm transition hover:bg-[#A6651D] sm:inline-flex"
          >
            Reservar Agora
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#17231C]/15 bg-[#FBF9F5] text-[#17231C] xl:hidden"
            aria-label="Menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile / Tablet Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#17231C]/10 bg-[#FBF9F5] px-4 py-4 shadow-lg xl:hidden">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {PRIMARY_NAV.map((item) => {
              const active = activePage === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => go(item.id)}
                  className={`rounded-xl px-3 py-2.5 text-left text-sm font-medium transition ${
                    active
                      ? 'bg-[#17231C] text-[#F6F2EA]'
                      : 'bg-[#EDE6D8]/60 text-[#1C1917] hover:bg-[#EDE6D8]'
                  }`}
                >
                  {item.label}
                </button>
              )
            })}
            <button
              type="button"
              onClick={() => go('gestao')}
              className={`rounded-xl px-3 py-2.5 text-left text-sm font-semibold transition ${
                activePage === 'gestao'
                  ? 'bg-[#C47D2B] text-white'
                  : 'border border-[#C47D2B]/40 bg-[#F9EEDB] text-[#17231C]'
              }`}
            >
              Banco de Reservas &amp; Financeiro
            </button>
          </div>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false)
              openBookingModal()
            }}
            className="mt-3 w-full rounded-xl bg-[#C47D2B] py-3 text-sm font-semibold text-white shadow-sm"
          >
            Reservar Hospedagem ou Experiência
          </button>
        </div>
      )}
    </header>
  )
}
