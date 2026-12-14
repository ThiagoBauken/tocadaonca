import {
  ArrowDownCircle,
  ArrowUpCircle,
  BedDouble,
  BookOpen,
  Calendar,
  CheckCircle2,
  Database,
  Download,
  LayoutDashboard,
  Lock,
  LogOut,
  MessageCircle,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  Wallet,
} from 'lucide-react'
import { useState } from 'react'
import { useToca } from '../context/TocaContext'
import {
  ACCOMMODATION_UNITS,
  buildWhatsAppUrl,
  formatBRL,
  getUnitOccupiedGuestsOnDate,
} from '../data/tocaData'
import type {
  BlogPost,
  FinancialEntry,
  Reservation,
  ReservationStatus,
  TocaEvent,
} from '../types'

type AdminTab = 'reservas' | 'financeiro' | 'eventos' | 'blog'

const GALLERY_PRESETS = [
  { label: 'Cânions ao Amanhecer', url: '/images/hero-canyon.jpg' },
  { label: 'Abrigo de Montanha', url: '/images/abrigo-montanha.jpg' },
  { label: 'Chalés & Camping', url: '/images/hospedagens.jpg' },
  { label: 'Trekking nas Bordas', url: '/images/trekking.jpg' },
  { label: 'Mountain Bakery', url: '/images/mountain-bakery.jpg' },
  { label: 'Cesta no Cânion', url: '/images/cesta-piquenique.jpg' },
  { label: 'Mel da Borda', url: '/images/mel-canions.jpg' },
  { label: 'Expedição 4x4', url: '/images/overland-4x4.jpg' },
]

export function ManagementPage() {
  const {
    apiConnected,
    adminUser,
    loginAdmin,
    logoutAdmin,
    refreshAdminData,
    reservations,
    updateReservationStatus,
    registerReservationPayment,
    deleteReservation,
    openBookingModal,
    financialEntries,
    addFinancialEntry,
    deleteFinancialEntry,
    events,
    addEvent,
    deleteEvent,
    blogPosts,
    addBlogPost,
    deleteBlogPost,
    navigate,
    notify,
  } = useToca()

  const [loginEmail, setLoginEmail] = useState('livia@tocadaonca.com.br')
  const [loginPass, setLoginPass] = useState('')
  const [loginError, setLoginError] = useState<string | null>(null)
  const [loginBusy, setLoginBusy] = useState(false)

  const [tab, setTab] = useState<AdminTab>('reservas')
  const [resSearch, setResSearch] = useState('')
  const [resStatusFilter, setResStatusFilter] = useState<'Todos' | ReservationStatus>('Todos')
  const [calendarStart, setCalendarStart] = useState('2026-12-15')

  const occupancyDates = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(`${calendarStart}T12:00:00`)
    d.setDate(d.getDate() + i)
    return d.toISOString().slice(0, 10)
  })
  const roomUnits = ACCOMMODATION_UNITS.filter((u) => u.id !== 'day-use')

  // Finance form
  const [finFilter, setFinFilter] = useState<'Todos' | 'Entrada' | 'Saída'>('Todos')
  const [finType, setFinType] = useState<'Entrada' | 'Saída'>('Entrada')
  const [finDate, setFinDate] = useState(() => new Date().toISOString().slice(0, 10))
  const [finCat, setFinCat] = useState('Hospedagens')
  const [finDesc, setFinDesc] = useState('')
  const [finAmount, setFinAmount] = useState('')
  const [finMethod, setFinMethod] = useState<FinancialEntry['method']>('Pix')

  // Event CMS form
  const [evtTitle, setEvtTitle] = useState('')
  const [evtDate, setEvtDate] = useState('2027-02-14')
  const [evtTime, setEvtTime] = useState('08:00')
  const [evtCat, setEvtCat] = useState<TocaEvent['category']>('Expedição')
  const [evtSpots, setEvtSpots] = useState('16')
  const [evtPrice, setEvtPrice] = useState('R$ 260 / pessoa')
  const [evtLoc, setEvtLoc] = useState('Base Toca da Onça')
  const [evtDesc, setEvtDesc] = useState('')
  const [evtImg, setEvtImg] = useState('/images/hero-canyon.jpg')

  // Blog CMS form (Vídeos + Fotos + Vlogs)
  const [postTitle, setPostTitle] = useState('')
  const [postCat, setPostCat] = useState<BlogPost['category']>('Diário de Cânion')
  const [postAuthor, setPostAuthor] = useState('Lívia — Toca da Onça')
  const [postExcerpt, setPostExcerpt] = useState('')
  const [postContent, setPostContent] = useState('')
  const [postImg, setPostImg] = useState('/images/trekking.jpg')
  const [postVideoUrl, setPostVideoUrl] = useState('')

  // Computed metrics
  const totalPortfolio = reservations
    .filter((r) => r.status !== 'Cancelada')
    .reduce((acc, r) => acc + r.totalAmount, 0)
  const totalReceivable = reservations
    .filter((r) => r.status !== 'Cancelada')
    .reduce((acc, r) => acc + Math.max(0, r.totalAmount - r.paidAmount), 0)

  const totalIn = financialEntries
    .filter((f) => f.type === 'Entrada')
    .reduce((acc, f) => acc + f.amount, 0)
  const totalOut = financialEntries
    .filter((f) => f.type === 'Saída')
    .reduce((acc, f) => acc + f.amount, 0)
  const netBalance = totalIn - totalOut

  // Breakdown by category for visual bar chart
  const incomeByCategory = financialEntries
    .filter((f) => f.type === 'Entrada')
    .reduce<Record<string, number>>((acc, f) => {
      acc[f.category] = (acc[f.category] ?? 0) + f.amount
      return acc
    }, {})
  const maxIncomeCat = Math.max(1, ...Object.values(incomeByCategory))

  const filteredReservations = reservations.filter((r) => {
    const matchStatus = resStatusFilter === 'Todos' || r.status === resStatusFilter
    const q = resSearch.trim().toLowerCase()
    const matchQ =
      !q ||
      r.guestName.toLowerCase().includes(q) ||
      r.serviceName.toLowerCase().includes(q) ||
      r.id.toLowerCase().includes(q) ||
      r.category.toLowerCase().includes(q)
    return matchStatus && matchQ
  })

  const filteredFin =
    finFilter === 'Todos' ? financialEntries : financialEntries.filter((f) => f.type === finFilter)

  const handleAddFin = (e: React.FormEvent) => {
    e.preventDefault()
    const val = Number(finAmount)
    if (!val || val <= 0) return
    addFinancialEntry({
      date: finDate,
      type: finType,
      category: finCat,
      description: finDesc.trim() || `${finType} — ${finCat}`,
      amount: val,
      method: finMethod,
    })
    setFinDesc('')
    setFinAmount('')
  }

  const handleExportCsv = () => {
    const headers = ['ID', 'Data', 'Tipo', 'Categoria', 'Descrição', 'Forma', 'Valor']
    const rows = financialEntries.map((f) => [
      f.id,
      f.date,
      f.type,
      f.category,
      `"${f.description.replace(/"/g, '""')}"`,
      f.method,
      f.type === 'Saída' ? -f.amount : f.amount,
    ])
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n')
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `financeiro-toca-da-onca-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
    notify('Planilha CSV do Financeiro exportada!')
  }

  const handleAddEvent = (e: React.FormEvent) => {
    e.preventDefault()
    const spots = Math.max(1, Number(evtSpots) || 12)
    addEvent({
      title: evtTitle.trim(),
      date: evtDate,
      time: evtTime,
      category: evtCat,
      spotsTotal: spots,
      spotsLeft: spots,
      price: evtPrice.trim() || 'Sob consulta',
      location: evtLoc.trim() || 'Toca da Onça',
      description: evtDesc.trim(),
      image: evtImg,
    })
    setEvtTitle('')
    setEvtDesc('')
  }

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPostImg(reader.result)
        notify('Foto carregada para o post do Blog!')
      }
    }
    reader.readAsDataURL(file)
  }

  const handleAddPost = (e: React.FormEvent) => {
    e.preventDefault()
    addBlogPost({
      title: postTitle.trim(),
      date: new Date().toISOString().slice(0, 10),
      author: postAuthor.trim() || 'Lívia — Toca da Onça',
      category: postCat,
      readTime: postVideoUrl ? 'Vídeo / Vlog' : '4 min de leitura',
      excerpt: postExcerpt.trim() || postContent.slice(0, 140),
      content: postContent.trim(),
      image: postImg,
      videoUrl: postVideoUrl.trim() || undefined,
    })
    setPostTitle('')
    setPostExcerpt('')
    setPostContent('')
    setPostVideoUrl('')
  }

  const statusBadgeColor = (status: ReservationStatus) => {
    if (status === 'Confirmada') return 'bg-[#3F5A45]/15 text-[#2F4738]'
    if (status === 'Check-in') return 'bg-sky-100 text-sky-900'
    if (status === 'Concluída') return 'bg-emerald-100 text-emerald-900'
    if (status === 'Cancelada') return 'bg-red-100 text-red-800'
    return 'bg-[#F9EEDB] text-[#A6651D]'
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoginError(null)
    setLoginBusy(true)
    try {
      await loginAdmin(loginEmail, loginPass)
      setLoginPass('')
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'Falha no login.')
    } finally {
      setLoginBusy(false)
    }
  }

  if (apiConnected && !adminUser) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 sm:py-24">
        <form
          onSubmit={handleLogin}
          className="space-y-5 rounded-3xl border border-[#17231C]/15 bg-[#FBF9F5] p-7 shadow-xl sm:p-9"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#17231C] text-[#DDA04B]">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <span className="font-mono text-[10px] uppercase tracking-widest text-[#3F5A45]">
                PostgreSQL Conectado • Área Restrita
              </span>
              <h1 className="font-editorial text-2xl font-bold text-[#17231C]">
                Gestão Toca da Onça
              </h1>
            </div>
          </div>

          <p className="text-xs leading-relaxed text-[#1C1917]/75">
            Entre com o acesso administrativo para gerenciar o <strong>Banco de Reservas</strong>,{' '}
            <strong>Mapa de Ocupação</strong>, <strong>Financeiro</strong>,{' '}
            <strong>Programação de Eventos</strong> e <strong>Blog</strong>.
          </p>

          {loginError && (
            <div className="rounded-xl border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-800">
              {loginError}
            </div>
          )}

          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#17231C]">E-mail</label>
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                className="w-full rounded-xl border border-[#17231C]/15 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#C47D2B]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#17231C]">Senha</label>
              <input
                type="password"
                required
                placeholder="Digite a senha administrativa"
                value={loginPass}
                onChange={(e) => setLoginPass(e.target.value)}
                className="w-full rounded-xl border border-[#17231C]/15 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#C47D2B]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loginBusy}
            className="w-full rounded-xl bg-[#17231C] py-3 text-sm font-semibold text-[#F6F2EA] transition hover:bg-[#C47D2B] disabled:opacity-50"
          >
            {loginBusy ? 'Entrando...' : 'Acessar Painel de Gestão'}
          </button>
        </form>
      </div>
    )
  }

  return (
    <div className="pb-20">
      {/* Header */}
      <section className="topo-bg bg-[#17231C] py-12 text-[#F6F2EA]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.2em] text-[#DDA04B]">
                  <LayoutDashboard className="h-3.5 w-3.5" />
                  Área Administrativa • {adminUser ? adminUser.name : 'Modo Demonstração'}
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold ${
                    apiConnected
                      ? 'bg-[#3F5A45] text-[#F6F2EA]'
                      : 'bg-white/10 text-[#EDE6D8]/80'
                  }`}
                >
                  <Database className="h-3 w-3" />
                  {apiConnected ? 'PostgreSQL Ativo' : 'LocalStorage'}
                </span>
              </div>
              <h1 className="font-editorial mt-2 text-3xl font-bold sm:text-4xl">
                Banco de Reservas, Financeiro, Eventos &amp; Blog
              </h1>
              <p className="mt-1.5 max-w-2xl text-xs text-[#EDE6D8]/80 sm:text-sm">
                Todas as reservas feitas no site caem aqui em tempo real. Confirme pagamentos,
                acompanhe o fluxo de caixa, publique novos eventos na programação e adicione textos,
                fotos e vlogs ao Blog.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 self-start lg:self-auto">
              {apiConnected && (
                <button
                  type="button"
                  onClick={() => refreshAdminData()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3.5 py-2.5 text-xs font-semibold text-[#F6F2EA] hover:bg-white/20"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Sincronizar
                </button>
              )}
              <button
                type="button"
                onClick={() => openBookingModal()}
                className="inline-flex items-center gap-2 rounded-xl bg-[#C47D2B] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#DDA04B] hover:text-[#17231C]"
              >
                <Plus className="h-4 w-4" />
                Nova Reserva Manual
              </button>
              {adminUser && (
                <button
                  type="button"
                  onClick={logoutAdmin}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3.5 py-2.5 text-xs font-semibold text-[#EDE6D8] hover:bg-red-600/80 hover:text-white"
                  title="Encerrar sessão administrativa"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sair
                </button>
              )}
            </div>
          </div>

          {/* Admin Tabs */}
          <div className="mt-7 flex flex-wrap gap-2">
            {[
              { id: 'reservas', label: `Banco de Reservas (${reservations.length})`, icon: Calendar },
              { id: 'financeiro', label: 'Financeiro & Fluxo de Caixa', icon: Wallet },
              { id: 'eventos', label: `Eventos & Programação (${events.length})`, icon: Calendar },
              { id: 'blog', label: `Blog: Vídeos, Fotos & Vlogs (${blogPosts.length})`, icon: BookOpen },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id as AdminTab)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition ${
                  tab === t.id
                    ? 'bg-[#F6F2EA] text-[#17231C] shadow'
                    : 'bg-white/10 text-[#EDE6D8] hover:bg-white/20'
                }`}
              >
                <t.icon className="h-3.5 w-3.5" />
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6">
        {/* TAB 1: BANCO DE RESERVAS */}
        {tab === 'reservas' && (
          <div className="space-y-6">
            {/* KPIs */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-2xl border border-[#17231C]/10 bg-[#FBF9F5] p-5">
                <p className="font-mono text-[10px] uppercase text-[#55765C]">Total em Carteira</p>
                <p className="font-editorial mt-1 text-2xl font-bold text-[#17231C]">
                  {formatBRL(totalPortfolio)}
                </p>
                <p className="mt-1 text-[11px] text-[#1C1917]/60">
                  {reservations.length} reservas registradas
                </p>
              </div>
              <div className="rounded-2xl border border-[#17231C]/10 bg-[#FBF9F5] p-5">
                <p className="font-mono text-[10px] uppercase text-[#A6651D]">Pendentes de Sinal</p>
                <p className="font-editorial mt-1 text-2xl font-bold text-[#A6651D]">
                  {reservations.filter((r) => r.status === 'Pendente').length} reserva(s)
                </p>
                <p className="mt-1 text-[11px] text-[#1C1917]/60">Aguardando confirmação</p>
              </div>
              <div className="rounded-2xl border border-[#17231C]/10 bg-[#FBF9F5] p-5">
                <p className="font-mono text-[10px] uppercase text-[#3F5A45]">Confirmadas / Check-in</p>
                <p className="font-editorial mt-1 text-2xl font-bold text-[#2F4738]">
                  {reservations.filter((r) => ['Confirmada', 'Check-in'].includes(r.status)).length}{' '}
                  ativa(s)
                </p>
                <p className="mt-1 text-[11px] text-[#1C1917]/60">Prontas para receber</p>
              </div>
              <div className="rounded-2xl border border-[#17231C]/10 bg-[#17231C] p-5 text-[#F6F2EA]">
                <p className="font-mono text-[10px] uppercase text-[#DDA04B]">Saldo a Receber</p>
                <p className="font-editorial mt-1 text-2xl font-bold text-[#DDA04B]">
                  {formatBRL(totalReceivable)}
                </p>
                <p className="mt-1 text-[11px] text-[#EDE6D8]/70">
                  Sinais e quitações no check-in
                </p>
              </div>
            </div>

            {/* MAPA DE OCUPAÇÃO POR QUARTO / UNIDADE (7 DIAS — SEM OVERBOOKING) */}
            <div className="rounded-3xl border border-[#17231C]/12 bg-[#FBF9F5] p-5 shadow-xs sm:p-6">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-widest text-[#C47D2B]">
                    <BedDouble className="h-3.5 w-3.5" />
                    Mapa de Ocupação por Quarto &amp; Leito
                  </span>
                  <h2 className="font-editorial text-2xl font-bold text-[#17231C]">
                    Disponibilidade em tempo real (7 dias)
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  <label className="text-xs font-medium text-[#1C1917]/70">A partir de:</label>
                  <input
                    type="date"
                    value={calendarStart}
                    onChange={(e) => setCalendarStart(e.target.value)}
                    className="rounded-xl border border-[#17231C]/15 bg-white px-3 py-1.5 font-mono text-xs outline-none focus:border-[#C47D2B]"
                  />
                </div>
              </div>

              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[680px] border-separate border-spacing-1.5 text-left text-xs">
                  <thead>
                    <tr>
                      <th className="w-52 px-2 py-1 font-mono text-[10px] uppercase text-[#55765C]">
                        Quarto / Unidade
                      </th>
                      {occupancyDates.map((dt) => (
                        <th
                          key={dt}
                          className="rounded-lg bg-[#EDE6D8]/70 px-2 py-1.5 text-center font-mono text-[11px] font-bold text-[#17231C]"
                        >
                          {dt.slice(8, 10)}/{dt.slice(5, 7)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {roomUnits.map((unit) => (
                      <tr key={unit.id}>
                        <td className="rounded-xl bg-[#F6F2EA] px-3 py-2">
                          <p className="font-bold text-[#17231C]">{unit.name}</p>
                          <p className="font-mono text-[10px] text-[#55765C]">
                            {unit.exclusiveUnit
                              ? `Privativo • máx ${unit.maxGuests}p`
                              : `Compartilhado • ${unit.maxGuests} vagas`}
                          </p>
                        </td>
                        {occupancyDates.map((dt) => {
                          const used = getUnitOccupiedGuestsOnDate(reservations, unit.id, dt)
                          const isFull = unit.exclusiveUnit ? used > 0 : used >= unit.maxGuests
                          const isPartial = !unit.exclusiveUnit && used > 0 && used < unit.maxGuests
                          return (
                            <td key={dt} className="p-0">
                              <button
                                type="button"
                                onClick={() => {
                                  if (!isFull) {
                                    openBookingModal({
                                      category: unit.reservationCategory,
                                      unitId: unit.id,
                                      serviceName: unit.name,
                                      estimatedPrice: unit.basePrice,
                                      notes: `Reserva iniciada pelo Mapa de Ocupação (${dt}).`,
                                    })
                                  }
                                }}
                                title={
                                  isFull
                                    ? `${unit.name} ocupado em ${dt}`
                                    : `Clique para reservar ${unit.name} em ${dt}`
                                }
                                className={`flex h-12 w-full flex-col items-center justify-center rounded-xl font-mono text-[10px] font-bold transition ${
                                  isFull
                                    ? 'cursor-not-allowed bg-[#8D3F26]/18 text-[#8D3F26]'
                                    : isPartial
                                      ? 'bg-[#F9EEDB] text-[#A6651D] hover:bg-[#DDA04B]/35'
                                      : 'bg-[#3F5A45]/12 text-[#2F4738] hover:bg-[#3F5A45] hover:text-white'
                                }`}
                              >
                                {isFull
                                  ? unit.exclusiveUnit
                                    ? 'OCUPADO'
                                    : `LOTADO`
                                  : isPartial
                                    ? `${used}/${unit.maxGuests} leitos`
                                    : 'LIVRE'}
                              </button>
                            </td>
                          )
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Filter Bar */}
            <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
              <div className="flex flex-wrap gap-1.5">
                {(['Todos', 'Pendente', 'Confirmada', 'Check-in', 'Concluída', 'Cancelada'] as const).map(
                  (st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setResStatusFilter(st)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                        resStatusFilter === st
                          ? 'bg-[#17231C] text-white'
                          : 'border border-[#17231C]/15 bg-white text-[#1C1917]'
                      }`}
                    >
                      {st}
                    </button>
                  )
                )}
              </div>
              <div className="relative w-full md:w-72">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#1C1917]/40" />
                <input
                  type="text"
                  value={resSearch}
                  onChange={(e) => setResSearch(e.target.value)}
                  placeholder="Buscar hóspede, código, chalé..."
                  className="w-full rounded-xl border border-[#17231C]/15 bg-white py-2 pl-9 pr-3 text-xs outline-none focus:border-[#C47D2B]"
                />
              </div>
            </div>

            {/* Reservations List */}
            <div className="space-y-3">
              {filteredReservations.map((res: Reservation) => {
                const remaining = Math.max(0, res.totalAmount - res.paidAmount)
                return (
                  <div
                    key={res.id}
                    className="rounded-2xl border border-[#17231C]/12 bg-[#FBF9F5] p-5 shadow-xs"
                  >
                    <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-bold text-[#17231C]">
                            {res.id}
                          </span>
                          <span className="rounded-full bg-[#EDE6D8] px-2.5 py-0.5 text-[10px] font-semibold text-[#17231C]">
                            {res.category}
                          </span>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${statusBadgeColor(res.status)}`}
                          >
                            {res.status}
                          </span>
                          <span className="font-mono text-[11px] text-[#55765C]">
                            {res.checkIn}
                            {res.checkOut ? ` → ${res.checkOut}` : ''} • {res.guests} pessoa(s)
                          </span>
                        </div>
                        <h3 className="font-editorial text-xl font-bold text-[#17231C]">
                          {res.guestName} —{' '}
                          <span className="font-sans text-sm font-semibold text-[#A6651D]">
                            {res.serviceName}
                          </span>
                        </h3>
                        <p className="text-xs text-[#1C1917]/65">
                          Tel: {res.guestPhone} {res.notes ? `• Obs: ${res.notes}` : ''}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5">
                        <div className="rounded-xl bg-[#F6F2EA] px-3.5 py-2 text-right">
                          <p className="font-mono text-xs font-bold text-[#17231C]">
                            Total: {formatBRL(res.totalAmount)}
                          </p>
                          <p className="font-mono text-[11px] text-[#3F5A45]">
                            Pago: {formatBRL(res.paidAmount)} ({res.paymentStatus})
                          </p>
                        </div>

                        <select
                          value={res.status}
                          onChange={(e) =>
                            updateReservationStatus(res.id, e.target.value as ReservationStatus)
                          }
                          className="rounded-xl border border-[#17231C]/15 bg-white px-2.5 py-2 text-xs font-semibold outline-none"
                        >
                          <option value="Pendente">Pendente</option>
                          <option value="Confirmada">Confirmada</option>
                          <option value="Check-in">Check-in</option>
                          <option value="Concluída">Concluída</option>
                          <option value="Cancelada">Cancelada</option>
                        </select>

                        {remaining > 0 && res.status !== 'Cancelada' && (
                          <button
                            type="button"
                            onClick={() =>
                              registerReservationPayment(
                                res.id,
                                res.paidAmount === 0 ? Math.round(res.totalAmount * 0.5) : remaining,
                                'Pix'
                              )
                            }
                            className="inline-flex items-center gap-1 rounded-xl bg-[#3F5A45] px-3 py-2 text-xs font-semibold text-white hover:bg-[#2F4738]"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            {res.paidAmount === 0 ? 'Baixar Sinal 50%' : 'Quitar Saldo'}
                          </button>
                        )}

                        <a
                          href={buildWhatsAppUrl(
                            `Olá ${res.guestName}! Aqui é a equipe da Toca da Onça falando sobre sua reserva ${res.id} (${res.serviceName}).`
                          )}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#EDE6D8] text-[#2F4738] hover:bg-[#3F5A45] hover:text-white"
                          title="Enviar WhatsApp para o hóspede"
                        >
                          <MessageCircle className="h-4 w-4" />
                        </a>

                        <button
                          type="button"
                          onClick={() => deleteReservation(res.id)}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white text-[#1C1917]/40 ring-1 ring-[#17231C]/10 hover:text-red-600"
                          title="Excluir reserva"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* TAB 2: FINANCEIRO */}
        {tab === 'financeiro' && (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-2xl border border-[#3F5A45]/25 bg-[#FBF9F5] p-5">
                <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase text-[#3F5A45]">
                  <ArrowUpCircle className="h-3.5 w-3.5" />
                  Entradas Realizadas
                </p>
                <p className="font-editorial mt-1 text-2xl font-bold text-[#2F4738]">
                  {formatBRL(totalIn)}
                </p>
              </div>
              <div className="rounded-2xl border border-[#8D3F26]/20 bg-[#FBF9F5] p-5">
                <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase text-[#8D3F26]">
                  <ArrowDownCircle className="h-3.5 w-3.5" />
                  Saídas / Despesas
                </p>
                <p className="font-editorial mt-1 text-2xl font-bold text-[#8D3F26]">
                  {formatBRL(totalOut)}
                </p>
              </div>
              <div className="rounded-2xl bg-[#17231C] p-5 text-[#F6F2EA]">
                <p className="font-mono text-[10px] uppercase text-[#DDA04B]">Saldo Líquido</p>
                <p className="font-editorial mt-1 text-2xl font-bold text-[#DDA04B]">
                  {formatBRL(netBalance)}
                </p>
              </div>
              <div className="rounded-2xl border border-[#17231C]/10 bg-[#FBF9F5] p-5">
                <p className="font-mono text-[10px] uppercase text-[#55765C]">
                  Previsão a Receber
                </p>
                <p className="font-editorial mt-1 text-2xl font-bold text-[#17231C]">
                  {formatBRL(totalReceivable)}
                </p>
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-12">
              {/* Visual Revenue Breakdown + Add Entry Form */}
              <div className="space-y-6 lg:col-span-5">
                <div className="rounded-3xl border border-[#17231C]/10 bg-[#FBF9F5] p-6">
                  <h3 className="font-editorial text-xl font-bold text-[#17231C]">
                    Receitas por Frente de Negócio
                  </h3>
                  <div className="mt-4 space-y-3">
                    {Object.entries(incomeByCategory)
                      .sort((a, b) => b[1] - a[1])
                      .map(([catName, val]) => (
                        <div key={catName}>
                          <div className="mb-1 flex justify-between text-xs">
                            <span className="font-medium text-[#17231C]">{catName}</span>
                            <span className="font-mono font-bold text-[#3F5A45]">
                              {formatBRL(val)}
                            </span>
                          </div>
                          <div className="h-2.5 overflow-hidden rounded-full bg-[#EDE6D8]">
                            <div
                              className="h-full rounded-full bg-[#C47D2B]"
                              style={{ width: `${Math.round((val / maxIncomeCat) * 100)}%` }}
                            />
                          </div>
                        </div>
                      ))}
                  </div>
                </div>

                {/* New Entry Form */}
                <form
                  onSubmit={handleAddFin}
                  className="space-y-3 rounded-3xl border border-[#17231C]/10 bg-[#FBF9F5] p-6"
                >
                  <h3 className="font-editorial text-xl font-bold text-[#17231C]">
                    Novo Lançamento no Caixa
                  </h3>
                  <div className="grid grid-cols-2 gap-2">
                    {(['Entrada', 'Saída'] as const).map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setFinType(t)}
                        className={`rounded-xl py-2 text-xs font-bold transition ${
                          finType === t
                            ? t === 'Entrada'
                              ? 'bg-[#3F5A45] text-white'
                              : 'bg-[#8D3F26] text-white'
                            : 'bg-[#EDE6D8] text-[#1C1917]'
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <input
                      type="date"
                      value={finDate}
                      onChange={(e) => setFinDate(e.target.value)}
                      className="rounded-xl border border-[#17231C]/15 bg-white px-3 py-2 text-xs outline-none"
                    />
                    <input
                      type="number"
                      required
                      min={1}
                      step="0.01"
                      placeholder="Valor (R$)"
                      value={finAmount}
                      onChange={(e) => setFinAmount(e.target.value)}
                      className="rounded-xl border border-[#17231C]/15 bg-white px-3 py-2 text-xs outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <select
                      value={finCat}
                      onChange={(e) => setFinCat(e.target.value)}
                      className="rounded-xl border border-[#17231C]/15 bg-white px-3 py-2 text-xs outline-none"
                    >
                      <option>Hospedagens</option>
                      <option>Atividades &amp; Travessias</option>
                      <option>Mountain Bakery / Eventos</option>
                      <option>Mel da Borda dos Cânions</option>
                      <option>Pegue e Pague / Cestas</option>
                      <option>Insumos Mountain Bakery</option>
                      <option>Guias &amp; Logística 4x4</option>
                      <option>Manutenção Abrigo</option>
                    </select>
                    <select
                      value={finMethod}
                      onChange={(e) => setFinMethod(e.target.value as FinancialEntry['method'])}
                      className="rounded-xl border border-[#17231C]/15 bg-white px-3 py-2 text-xs outline-none"
                    >
                      <option value="Pix">Pix</option>
                      <option value="Cartão">Cartão</option>
                      <option value="Transferência">Transferência</option>
                      <option value="Dinheiro">Dinheiro</option>
                    </select>
                  </div>
                  <input
                    type="text"
                    required
                    placeholder="Descrição (ex.: Compra de farinha / Diária guia)"
                    value={finDesc}
                    onChange={(e) => setFinDesc(e.target.value)}
                    className="w-full rounded-xl border border-[#17231C]/15 bg-white px-3 py-2 text-xs outline-none"
                  />
                  <button
                    type="submit"
                    className="w-full rounded-xl bg-[#17231C] py-2.5 text-xs font-semibold text-white transition hover:bg-[#C47D2B]"
                  >
                    Salvar Lançamento
                  </button>
                </form>
              </div>

              {/* Cashflow Ledger */}
              <div className="rounded-3xl border border-[#17231C]/10 bg-[#FBF9F5] p-6 lg:col-span-7">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex gap-1.5">
                    {(['Todos', 'Entrada', 'Saída'] as const).map((f) => (
                      <button
                        key={f}
                        type="button"
                        onClick={() => setFinFilter(f)}
                        className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                          finFilter === f
                            ? 'bg-[#17231C] text-white'
                            : 'bg-[#EDE6D8] text-[#1C1917]'
                        }`}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={handleExportCsv}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#17231C]/20 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#17231C] hover:bg-[#EDE6D8]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Exportar CSV
                  </button>
                </div>

                <div className="mt-5 space-y-2.5">
                  {filteredFin.map((entry) => (
                    <div
                      key={entry.id}
                      className="flex items-center justify-between gap-3 rounded-2xl border border-[#17231C]/8 bg-white px-4 py-3"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 font-mono text-[10px]">
                          <span className="text-[#55765C]">{entry.date}</span>
                          <span className="rounded bg-[#EDE6D8] px-1.5 py-0.5 text-[#17231C]">
                            {entry.category}
                          </span>
                          <span className="text-[#1C1917]/50">{entry.method}</span>
                        </div>
                        <p className="mt-0.5 truncate text-xs font-semibold text-[#17231C]">
                          {entry.description}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2.5">
                        <span
                          className={`font-mono text-sm font-bold ${
                            entry.type === 'Entrada' ? 'text-[#2F4738]' : 'text-[#8D3F26]'
                          }`}
                        >
                          {entry.type === 'Entrada' ? '+' : '−'} {formatBRL(entry.amount)}
                        </span>
                        <button
                          type="button"
                          onClick={() => deleteFinancialEntry(entry.id)}
                          className="text-[#1C1917]/35 hover:text-red-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: EVENTOS & PROGRAMAÇÃO CMS */}
        {tab === 'eventos' && (
          <div className="grid gap-8 lg:grid-cols-12">
            <form
              onSubmit={handleAddEvent}
              className="space-y-3.5 rounded-3xl border border-[#17231C]/10 bg-[#FBF9F5] p-6 lg:col-span-5"
            >
              <h2 className="font-editorial text-2xl font-bold text-[#17231C]">
                Publicar Novo Evento na Programação
              </h2>
              <p className="text-xs text-[#1C1917]/65">
                O evento aparece na hora na aba pública <strong>Eventos</strong> e na Home.
              </p>

              <input
                type="text"
                required
                placeholder="Título do evento (ex.: Luau na Borda do Realengo)"
                value={evtTitle}
                onChange={(e) => setEvtTitle(e.target.value)}
                className="w-full rounded-xl border border-[#17231C]/15 bg-white px-3.5 py-2.5 text-xs outline-none focus:border-[#C47D2B]"
              />
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="date"
                  required
                  value={evtDate}
                  onChange={(e) => setEvtDate(e.target.value)}
                  className="rounded-xl border border-[#17231C]/15 bg-white px-3 py-2 text-xs outline-none"
                />
                <input
                  type="time"
                  value={evtTime}
                  onChange={(e) => setEvtTime(e.target.value)}
                  className="rounded-xl border border-[#17231C]/15 bg-white px-3 py-2 text-xs outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <select
                  value={evtCat}
                  onChange={(e) => setEvtCat(e.target.value as TocaEvent['category'])}
                  className="rounded-xl border border-[#17231C]/15 bg-white px-3 py-2 text-xs outline-none"
                >
                  <option value="Expedição">Expedição</option>
                  <option value="Gastronomia">Gastronomia</option>
                  <option value="Escalada & Vertical">Escalada &amp; Vertical</option>
                  <option value="Cultura & Luau">Cultura &amp; Luau</option>
                  <option value="Workshop">Workshop</option>
                </select>
                <input
                  type="number"
                  min={1}
                  placeholder="Vagas"
                  value={evtSpots}
                  onChange={(e) => setEvtSpots(e.target.value)}
                  className="rounded-xl border border-[#17231C]/15 bg-white px-3 py-2 text-xs outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="text"
                  placeholder="Valor (ex.: R$ 220)"
                  value={evtPrice}
                  onChange={(e) => setEvtPrice(e.target.value)}
                  className="rounded-xl border border-[#17231C]/15 bg-white px-3 py-2 text-xs outline-none"
                />
                <input
                  type="text"
                  placeholder="Local"
                  value={evtLoc}
                  onChange={(e) => setEvtLoc(e.target.value)}
                  className="rounded-xl border border-[#17231C]/15 bg-white px-3 py-2 text-xs outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-[#17231C]">
                  Foto de capa
                </label>
                <select
                  value={evtImg}
                  onChange={(e) => setEvtImg(e.target.value)}
                  className="w-full rounded-xl border border-[#17231C]/15 bg-white px-3 py-2 text-xs outline-none"
                >
                  {GALLERY_PRESETS.map((g) => (
                    <option key={g.url} value={g.url}>
                      {g.label}
                    </option>
                  ))}
                </select>
              </div>
              <textarea
                rows={3}
                required
                placeholder="Descrição da programação, o que está incluso e orientações..."
                value={evtDesc}
                onChange={(e) => setEvtDesc(e.target.value)}
                className="w-full rounded-xl border border-[#17231C]/15 bg-white px-3.5 py-2 text-xs outline-none"
              />
              <button
                type="submit"
                className="w-full rounded-xl bg-[#C47D2B] py-3 text-xs font-semibold text-white transition hover:bg-[#A6651D]"
              >
                Publicar na Aba de Eventos
              </button>
            </form>

            <div className="space-y-3 lg:col-span-7">
              <div className="flex items-center justify-between">
                <h3 className="font-editorial text-2xl font-bold text-[#17231C]">
                  Programação Publicada ({events.length})
                </h3>
                <button
                  type="button"
                  onClick={() => navigate('eventos')}
                  className="text-xs font-semibold text-[#A6651D] hover:underline"
                >
                  Ver página pública →
                </button>
              </div>
              {events.map((ev) => (
                <div
                  key={ev.id}
                  className="flex items-center justify-between gap-4 rounded-2xl border border-[#17231C]/10 bg-[#FBF9F5] p-4"
                >
                  <div className="flex items-center gap-3.5">
                    <img
                      src={ev.image}
                      alt={ev.title}
                      className="h-14 w-14 rounded-xl object-cover"
                    />
                    <div>
                      <span className="font-mono text-[10px] uppercase text-[#55765C]">
                        {ev.date} • {ev.time} • {ev.category}
                      </span>
                      <h4 className="text-sm font-bold text-[#17231C]">{ev.title}</h4>
                      <p className="text-xs text-[#1C1917]/65">{ev.price}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteEvent(ev.id)}
                    className="rounded-xl p-2 text-[#1C1917]/40 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: BLOG CMS (Vídeos + Fotos + Vlogs) */}
        {tab === 'blog' && (
          <div className="grid gap-8 lg:grid-cols-12">
            <form
              onSubmit={handleAddPost}
              className="space-y-3.5 rounded-3xl border border-[#17231C]/10 bg-[#FBF9F5] p-6 lg:col-span-5"
            >
              <h2 className="font-editorial text-2xl font-bold text-[#17231C]">
                Publicar no Blog (Vídeos + Fotos + Vlogs)
              </h2>
              <p className="text-xs text-[#1C1917]/65">
                Adicione relatos com foto do computador/celular e link de vídeo ou vlog do YouTube.
              </p>

              <input
                type="text"
                required
                placeholder="Título do artigo ou vlog"
                value={postTitle}
                onChange={(e) => setPostTitle(e.target.value)}
                className="w-full rounded-xl border border-[#17231C]/15 bg-white px-3.5 py-2.5 text-xs outline-none focus:border-[#C47D2B]"
              />
              <div className="grid grid-cols-2 gap-2.5">
                <select
                  value={postCat}
                  onChange={(e) => setPostCat(e.target.value as BlogPost['category'])}
                  className="rounded-xl border border-[#17231C]/15 bg-white px-3 py-2 text-xs outline-none"
                >
                  <option value="Diário de Cânion">Diário de Cânion</option>
                  <option value="Vlog">Vlog</option>
                  <option value="Mountain Bakery">Mountain Bakery</option>
                  <option value="Apicultura & Mel">Apicultura &amp; Mel</option>
                  <option value="Dicas da Serra">Dicas da Serra</option>
                </select>
                <input
                  type="text"
                  placeholder="Autor"
                  value={postAuthor}
                  onChange={(e) => setPostAuthor(e.target.value)}
                  className="rounded-xl border border-[#17231C]/15 bg-white px-3 py-2 text-xs outline-none"
                />
              </div>

              <div className="space-y-2 rounded-2xl bg-[#F6F2EA] p-3.5">
                <label className="block text-[11px] font-semibold text-[#17231C]">
                  Foto de capa (galeria ou envie sua foto)
                </label>
                <select
                  value={GALLERY_PRESETS.some((g) => g.url === postImg) ? postImg : ''}
                  onChange={(e) => e.target.value && setPostImg(e.target.value)}
                  className="w-full rounded-xl border border-[#17231C]/15 bg-white px-3 py-2 text-xs outline-none"
                >
                  <option value="">Escolher da galeria da Toca...</option>
                  {GALLERY_PRESETS.map((g) => (
                    <option key={g.url} value={g.url}>
                      {g.label}
                    </option>
                  ))}
                </select>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="block w-full text-[11px] text-[#1C1917]/70 file:mr-3 file:rounded-lg file:border-0 file:bg-[#17231C] file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white"
                />
              </div>

              <input
                type="url"
                placeholder="Link do Vídeo ou Vlog no YouTube (opcional)"
                value={postVideoUrl}
                onChange={(e) => setPostVideoUrl(e.target.value)}
                className="w-full rounded-xl border border-[#17231C]/15 bg-white px-3.5 py-2.5 text-xs outline-none focus:border-[#C47D2B]"
              />

              <input
                type="text"
                placeholder="Resumo curto para o card do Blog"
                value={postExcerpt}
                onChange={(e) => setPostExcerpt(e.target.value)}
                className="w-full rounded-xl border border-[#17231C]/15 bg-white px-3.5 py-2 text-xs outline-none"
              />

              <textarea
                rows={4}
                required
                placeholder="Escreva o texto completo do post..."
                value={postContent}
                onChange={(e) => setPostContent(e.target.value)}
                className="w-full rounded-xl border border-[#17231C]/15 bg-white px-3.5 py-2 text-xs outline-none"
              />

              <button
                type="submit"
                className="w-full rounded-xl bg-[#17231C] py-3 text-xs font-semibold text-white transition hover:bg-[#C47D2B]"
              >
                Publicar no Blog da Toca
              </button>
            </form>

            <div className="space-y-3 lg:col-span-7">
              <div className="flex items-center justify-between">
                <h3 className="font-editorial text-2xl font-bold text-[#17231C]">
                  Posts &amp; Vlogs Publicados ({blogPosts.length})
                </h3>
                <button
                  type="button"
                  onClick={() => navigate('blog')}
                  className="text-xs font-semibold text-[#A6651D] hover:underline"
                >
                  Ver Blog público →
                </button>
              </div>
              {blogPosts.map((post) => (
                <div
                  key={post.id}
                  className="flex items-center justify-between gap-4 rounded-2xl border border-[#17231C]/10 bg-[#FBF9F5] p-4"
                >
                  <div className="flex items-center gap-3.5">
                    <img
                      src={post.image}
                      alt={post.title}
                      className="h-14 w-14 rounded-xl object-cover"
                    />
                    <div>
                      <span className="font-mono text-[10px] uppercase text-[#55765C]">
                        {post.date} • {post.category} {post.videoUrl ? '• Com Vídeo/Vlog' : ''}
                      </span>
                      <h4 className="text-sm font-bold text-[#17231C]">{post.title}</h4>
                      <p className="text-xs text-[#1C1917]/65">{post.author}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteBlogPost(post.id)}
                    className="rounded-xl p-2 text-[#1C1917]/40 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
