import {
  ArrowDownCircle,
  ArrowUpCircle,
  Ban,
  BedDouble,
  BookOpen,
  Calendar,
  Car,
  CheckCircle2,
  Coffee,
  Database,
  Download,
  Edit3,
  KeyRound,
  LayoutDashboard,
  Lock,
  LogOut,
  MessageCircle,
  Plus,
  Receipt,
  RefreshCw,
  Save,
  Search,
  Settings,
  Sun,
  Tent,
  Trash2,
  UserPlus,
  Users,
  Wallet,
} from 'lucide-react'
import { useState } from 'react'
import { ComandaDrawer } from '../components/management/ComandaDrawer'
import { EditReservationModal } from '../components/management/EditReservationModal'
import { useToca } from '../context/TocaContext'
import { buildWhatsAppUrl, formatBRL, getUnitOccupiedGuestsOnDate } from '../data/tocaData'
import type {
  AccommodationUnit,
  AccommodationUnitId,
  BlogPost,
  FinancialEntry,
  PicnicMatStatus,
  Reservation,
  ReservationStatus,
  TocaEvent,
} from '../types'

type AdminTab = 'hoje' | 'reservas' | 'tarifas' | 'financeiro' | 'eventos' | 'blog' | 'equipe'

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
    adminUsers,
    loginAdmin,
    logoutAdmin,
    refreshAdminData,
    createAdminUser,
    deleteAdminUser,
    changeAdminPassword,
    accommodations,
    updateAccommodationConfig,
    dateBlocks,
    addDateBlock,
    deleteDateBlock,
    reservations,
    updateReservation,
    updateReservationStatus,
    registerReservationPayment,
    deleteReservation,
    openBookingModal,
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
    navigate,
    notify,
  } = useToca()

  // Login state
  const [loginEmail, setLoginEmail] = useState('livia@tocadaonca.com.br')
  const [loginPass, setLoginPass] = useState('')
  const [loginError, setLoginError] = useState<string | null>(null)
  const [loginBusy, setLoginBusy] = useState(false)

  // Tabs & modals
  const [tab, setTab] = useState<AdminTab>('hoje')
  const [opsDate, setOpsDate] = useState(() => new Date().toISOString().slice(0, 10))
  const [resSearch, setResSearch] = useState('')
  const [resStatusFilter, setResStatusFilter] = useState<'Todos' | ReservationStatus>('Todos')
  const [calendarStart, setCalendarStart] = useState('2026-12-15')
  const [editingReservation, setEditingReservation] = useState<Reservation | null>(null)
  const [comandaResId, setComandaResId] = useState<string | null>(null)

  // Tariffs & Date Blocks state
  const [tariffDrafts, setTariffDrafts] = useState<
    Record<string, { basePrice: string; maxGuests: string; extraGuestPrice: string }>
  >({})
  const [blockUnitId, setBlockUnitId] = useState<AccommodationUnitId>('chale-toca')
  const [blockStart, setBlockStart] = useState('2026-12-28')
  const [blockEnd, setBlockEnd] = useState('2026-12-29')
  const [blockReason, setBlockReason] = useState('Manutenção preventiva / limpeza')

  // Finance form
  const [finFilter, setFinFilter] = useState<'Todos' | 'Entrada' | 'Saída'>('Todos')
  const [finType, setFinType] = useState<'Entrada' | 'Saída'>('Entrada')
  const [finDate, setFinDate] = useState(() => new Date().toISOString().slice(0, 10))
  const [finCat, setFinCat] = useState('Hospedagens')
  const [finDesc, setFinDesc] = useState('')
  const [finAmount, setFinAmount] = useState('')
  const [finMethod, setFinMethod] = useState<FinancialEntry['method']>('Pix')

  // Event CMS form (Create + Edit!)
  const [editingEvtId, setEditingEvtId] = useState<string | null>(null)
  const [evtTitle, setEvtTitle] = useState('')
  const [evtDate, setEvtDate] = useState('2027-02-14')
  const [evtTime, setEvtTime] = useState('08:00')
  const [evtCat, setEvtCat] = useState<TocaEvent['category']>('Expedição')
  const [evtSpots, setEvtSpots] = useState('16')
  const [evtPrice, setEvtPrice] = useState('R$ 260 / pessoa')
  const [evtLoc, setEvtLoc] = useState('Base Toca da Onça')
  const [evtDesc, setEvtDesc] = useState('')
  const [evtImg, setEvtImg] = useState('/images/hero-canyon.jpg')

  // Blog CMS form (Create + Edit!)
  const [editingPostId, setEditingPostId] = useState<string | null>(null)
  const [postTitle, setPostTitle] = useState('')
  const [postCat, setPostCat] = useState<BlogPost['category']>('Diário de Cânion')
  const [postAuthor, setPostAuthor] = useState('Lívia — Toca da Onça')
  const [postExcerpt, setPostExcerpt] = useState('')
  const [postContent, setPostContent] = useState('')
  const [postImg, setPostImg] = useState('/images/trekking.jpg')
  const [postVideoUrl, setPostVideoUrl] = useState('')

  // Team & Password form
  const [currPass, setCurrPass] = useState('')
  const [newPass, setNewPass] = useState('')
  const [newTeamName, setNewTeamName] = useState('')
  const [newTeamEmail, setNewTeamEmail] = useState('')
  const [newTeamPass, setNewTeamPass] = useState('')

  const activeComandaRes = comandaResId
    ? reservations.find((r) => r.id === comandaResId) ?? null
    : null

  const occupancyDates = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(`${calendarStart}T12:00:00`)
    d.setDate(d.getDate() + i)
    return d.toISOString().slice(0, 10)
  })

  const isDateBlockedForUnit = (uid: AccommodationUnitId, dt: string) =>
    dateBlocks.find((b) => b.unitId === uid && dt >= b.startDate && dt <= b.endDate)

  // Daily Operations ("Hoje na Toca") computations
  const activeReservations = reservations.filter((r) => r.status !== 'Cancelada')
  const arrivingToday = activeReservations.filter((r) => r.checkIn === opsDate)
  const departingToday = activeReservations.filter(
    (r) => r.checkOut === opsDate && r.status !== 'Concluída'
  )
  const inHouseToday = activeReservations.filter((r) => {
    if (r.status === 'Check-in') return true
    if (r.checkOut && r.checkOut > r.checkIn) {
      return opsDate >= r.checkIn && opsDate < r.checkOut && r.status === 'Confirmada'
    }
    return r.checkIn === opsDate && r.status === 'Confirmada'
  })
  const dayUseToday = activeReservations.filter(
    (r) => r.unitId === 'day-use' && r.checkIn === opsDate
  )
  const bakeryOrdersToday = activeReservations.filter(
    (r) =>
      (r.category === 'Cesta de Café' ||
        r.category === 'Mountain Bakery / Evento' ||
        r.serviceName.toLowerCase().includes('cesta') ||
        (r.notes ?? '').toLowerCase().includes('cesta') ||
        (r.notes ?? '').toLowerCase().includes('pizza')) &&
      r.checkIn >= opsDate
  )
  const picnicMatsActive = activeReservations.filter(
    (r) => r.picnicMatStatus === 'Reservado' || r.picnicMatStatus === 'Emprestado'
  )

  // Financial & Portfolio metrics
  const totalPortfolio = activeReservations.reduce((acc, r) => acc + r.totalAmount, 0)
  const totalReceivable = activeReservations.reduce(
    (acc, r) => acc + Math.max(0, r.totalAmount - r.paidAmount),
    0
  )
  const totalIn = financialEntries
    .filter((f) => f.type === 'Entrada')
    .reduce((acc, f) => acc + f.amount, 0)
  const totalOut = financialEntries
    .filter((f) => f.type === 'Saída')
    .reduce((acc, f) => acc + f.amount, 0)
  const netBalance = totalIn - totalOut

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
      r.category.toLowerCase().includes(q) ||
      (r.vehicleInfo ?? '').toLowerCase().includes(q) ||
      (r.guestDocument ?? '').toLowerCase().includes(q)
    return matchStatus && matchQ
  })

  const filteredFin =
    finFilter === 'Todos' ? financialEntries : financialEntries.filter((f) => f.type === finFilter)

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

  const getTariffDraft = (u: AccommodationUnit) =>
    tariffDrafts[u.id] ?? {
      basePrice: String(u.basePrice),
      maxGuests: String(u.maxGuests),
      extraGuestPrice: String(u.extraGuestPrice ?? 0),
    }

  const handleSaveTariff = async (u: AccommodationUnit) => {
    const d = getTariffDraft(u)
    await updateAccommodationConfig(u.id, {
      basePrice: Math.max(0, Number(d.basePrice) || u.basePrice),
      maxGuests: Math.max(1, Number(d.maxGuests) || u.maxGuests),
      extraGuestPrice:
        u.pricingMode === 'tiered-chale'
          ? Math.max(0, Number(d.extraGuestPrice) || 0)
          : undefined,
    })
  }

  const handleCreateDateBlock = async (e: React.FormEvent) => {
    e.preventDefault()
    await addDateBlock({
      unitId: blockUnitId,
      startDate: blockStart,
      endDate: blockEnd >= blockStart ? blockEnd : blockStart,
      reason: blockReason.trim() || 'Bloqueio interno',
    })
  }

  const handleAddFin = async (e: React.FormEvent) => {
    e.preventDefault()
    const val = Number(finAmount)
    if (!val || val <= 0) return
    await addFinancialEntry({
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

  const handleSubmitEvent = async (e: React.FormEvent) => {
    e.preventDefault()
    const spots = Math.max(1, Number(evtSpots) || 12)
    const payload: Omit<TocaEvent, 'id'> = {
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
    }
    if (editingEvtId) {
      await updateEvent(editingEvtId, payload)
      setEditingEvtId(null)
    } else {
      await addEvent(payload)
    }
    setEvtTitle('')
    setEvtDesc('')
  }

  const startEditEvent = (ev: TocaEvent) => {
    setEditingEvtId(ev.id)
    setEvtTitle(ev.title)
    setEvtDate(ev.date)
    setEvtTime(ev.time)
    setEvtCat(ev.category)
    setEvtSpots(String(ev.spotsTotal))
    setEvtPrice(ev.price)
    setEvtLoc(ev.location)
    setEvtDesc(ev.description)
    setEvtImg(ev.image)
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

  const handleSubmitPost = async (e: React.FormEvent) => {
    e.preventDefault()
    const payload: Omit<BlogPost, 'id'> = {
      title: postTitle.trim(),
      date: new Date().toISOString().slice(0, 10),
      author: postAuthor.trim() || 'Lívia — Toca da Onça',
      category: postCat,
      readTime: postVideoUrl ? 'Vídeo / Vlog' : '4 min de leitura',
      excerpt: postExcerpt.trim() || postContent.slice(0, 140),
      content: postContent.trim(),
      image: postImg,
      videoUrl: postVideoUrl.trim() || undefined,
    }
    if (editingPostId) {
      await updateBlogPost(editingPostId, payload)
      setEditingPostId(null)
    } else {
      await addBlogPost(payload)
    }
    setPostTitle('')
    setPostExcerpt('')
    setPostContent('')
    setPostVideoUrl('')
  }

  const startEditPost = (post: BlogPost) => {
    setEditingPostId(post.id)
    setPostTitle(post.title)
    setPostCat(post.category)
    setPostAuthor(post.author)
    setPostExcerpt(post.excerpt)
    setPostContent(post.content)
    setPostImg(post.image)
    setPostVideoUrl(post.videoUrl ?? '')
  }

  const handleChangePass = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await changeAdminPassword(currPass, newPass)
      setCurrPass('')
      setNewPass('')
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Erro ao alterar senha.', 'error')
    }
  }

  const handleAddTeamMember = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await createAdminUser({ name: newTeamName, email: newTeamEmail, password: newTeamPass })
      setNewTeamName('')
      setNewTeamEmail('')
      setNewTeamPass('')
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Erro ao adicionar usuário.', 'error')
    }
  }

  const statusBadgeColor = (status: ReservationStatus) => {
    if (status === 'Confirmada') return 'bg-[#3F5A45]/15 text-[#2F4738]'
    if (status === 'Check-in') return 'bg-sky-100 text-sky-900'
    if (status === 'Concluída') return 'bg-emerald-100 text-emerald-900'
    if (status === 'Cancelada') return 'bg-red-100 text-red-800'
    return 'bg-[#F9EEDB] text-[#A6651D]'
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
            Entre com o acesso administrativo para gerenciar <strong>Operação do Dia</strong>,{' '}
            <strong>Banco de Reservas &amp; Comandas</strong>, <strong>Tarifas &amp; Bloqueios</strong>,{' '}
            <strong>Financeiro</strong>, <strong>Eventos</strong> e <strong>Blog</strong>.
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
      <section className="topo-bg bg-[#17231C] py-10 text-[#F6F2EA]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.2em] text-[#DDA04B]">
                  <LayoutDashboard className="h-3.5 w-3.5" />
                  Gestão Completa • {adminUser ? adminUser.name : 'Modo Demonstração'}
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
                Central do Abrigo, Camping, Comandas &amp; Financeiro
              </h1>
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
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sair
                </button>
              )}
            </div>
          </div>

          {/* 7 Operational Tabs */}
          <div className="mt-6 flex flex-wrap gap-2">
            {[
              { id: 'hoje', label: 'Hoje na Toca', icon: Sun },
              { id: 'reservas', label: `Reservas & Mapa (${reservations.length})`, icon: Calendar },
              { id: 'tarifas', label: 'Acomodações, Tarifas & Bloqueios', icon: Settings },
              { id: 'financeiro', label: 'Financeiro & Caixa', icon: Wallet },
              { id: 'eventos', label: `Eventos (${events.length})`, icon: Calendar },
              { id: 'blog', label: `Blog & Vlogs (${blogPosts.length})`, icon: BookOpen },
              { id: 'equipe', label: 'Equipe & Senha', icon: KeyRound },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id as AdminTab)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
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
        {/* ============================================================
            TAB 1: HOJE NA TOCA (OPERAÇÃO DIÁRIA DO CAMPING E ABRIGO)
            ============================================================ */}
        {tab === 'hoje' && (
          <div className="space-y-6">
            <div className="flex flex-col justify-between gap-3 rounded-2xl border border-[#17231C]/10 bg-[#FBF9F5] p-4 sm:flex-row sm:items-center">
              <div>
                <h2 className="font-editorial text-2xl font-bold text-[#17231C]">
                  Painel Operacional do Dia
                </h2>
                <p className="text-xs text-[#1C1917]/65">
                  Acompanhe chegadas, hospedados no abrigo/camping, saídas, cestas da Mountain Bakery e tapetes emprestados.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <label className="text-xs font-semibold text-[#17231C]">Data de referência:</label>
                <input
                  type="date"
                  value={opsDate}
                  onChange={(e) => setOpsDate(e.target.value)}
                  className="rounded-xl border border-[#17231C]/15 bg-white px-3 py-1.5 font-mono text-xs outline-none focus:border-[#C47D2B]"
                />
              </div>
            </div>

            {/* Operational KPI Cards */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <div className="rounded-2xl border border-[#17231C]/10 bg-[#FBF9F5] p-4">
                <span className="font-mono text-[10px] uppercase text-[#55765C]">Chegadas do dia</span>
                <p className="font-editorial mt-1 text-3xl font-bold text-[#17231C]">
                  {arrivingToday.length}
                </p>
                <p className="text-[11px] text-[#1C1917]/60">
                  {arrivingToday.reduce((a, r) => a + r.guests, 0)} hóspede(s)
                </p>
              </div>
              <div className="rounded-2xl border border-[#3F5A45]/25 bg-[#3F5A45]/10 p-4">
                <span className="font-mono text-[10px] uppercase text-[#2F4738]">Na Toca agora</span>
                <p className="font-editorial mt-1 text-3xl font-bold text-[#2F4738]">
                  {inHouseToday.length}
                </p>
                <p className="text-[11px] text-[#2F4738]/75">
                  {inHouseToday.reduce((a, r) => a + r.guests, 0)} pessoa(s) hospedadas
                </p>
              </div>
              <div className="rounded-2xl border border-[#17231C]/10 bg-[#FBF9F5] p-4">
                <span className="font-mono text-[10px] uppercase text-[#A6651D]">Saídas (Check-out)</span>
                <p className="font-editorial mt-1 text-3xl font-bold text-[#A6651D]">
                  {departingToday.length}
                </p>
                <p className="text-[11px] text-[#1C1917]/60">Acertar comanda / limpeza</p>
              </div>
              <div className="rounded-2xl border border-[#17231C]/10 bg-[#FBF9F5] p-4">
                <span className="font-mono text-[10px] uppercase text-[#55765C]">Day Use hoje</span>
                <p className="font-editorial mt-1 text-3xl font-bold text-[#17231C]">
                  {dayUseToday.reduce((a, r) => a + r.guests, 0)}
                </p>
                <p className="text-[11px] text-[#1C1917]/60">visitante(s) no dia</p>
              </div>
              <div className="rounded-2xl bg-[#17231C] p-4 text-[#F6F2EA]">
                <span className="font-mono text-[10px] uppercase text-[#DDA04B]">Tapetes / Cestas</span>
                <p className="font-editorial mt-1 text-3xl font-bold text-[#DDA04B]">
                  {picnicMatsActive.length}
                </p>
                <p className="text-[11px] text-[#EDE6D8]/70">
                  {bakeryOrdersToday.length} pedido(s) Bakery/Cesta
                </p>
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-12">
              {/* Chegadas & In-House */}
              <div className="space-y-4 rounded-3xl border border-[#17231C]/10 bg-[#FBF9F5] p-6 lg:col-span-7">
                <h3 className="font-editorial text-xl font-bold text-[#17231C]">
                  Hóspedes em Check-in &amp; Chegadas ({inHouseToday.length + arrivingToday.length})
                </h3>
                {[...inHouseToday, ...arrivingToday.filter((a) => !inHouseToday.some((i) => i.id === a.id))].length === 0 ? (
                  <p className="rounded-2xl bg-[#F6F2EA] p-6 text-center text-xs text-[#1C1917]/60">
                    Nenhuma chegada ou hospedagem ativa para {opsDate.split('-').reverse().join('/')}.
                    Altere a data acima (ex.: <strong>2026-12-18</strong> ou <strong>2026-12-15</strong>) para ver as reservas cadastradas!
                  </p>
                ) : (
                  <div className="space-y-3">
                    {[
                      ...inHouseToday,
                      ...arrivingToday.filter((a) => !inHouseToday.some((i) => i.id === a.id)),
                    ].map((r) => {
                      const rem = Math.max(0, r.totalAmount - r.paidAmount)
                      return (
                        <div
                          key={r.id}
                          className="rounded-2xl border border-[#17231C]/10 bg-white p-4"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-mono text-xs font-bold">{r.id}</span>
                                <span
                                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${statusBadgeColor(r.status)}`}
                                >
                                  {r.status}
                                </span>
                                <span className="font-mono text-[11px] text-[#55765C]">
                                  {r.checkIn} {r.checkOut ? `→ ${r.checkOut}` : ''} • {r.guests}p
                                </span>
                              </div>
                              <p className="mt-1 font-bold text-[#17231C]">
                                {r.guestName} —{' '}
                                <span className="font-medium text-[#A6651D]">{r.serviceName}</span>
                              </p>
                              {(r.tentsCount || r.vehicleInfo || r.guestDocument) && (
                                <p className="mt-1 flex flex-wrap gap-3 text-[11px] text-[#55765C]">
                                  {r.tentsCount ? (
                                    <span className="inline-flex items-center gap-1">
                                      <Tent className="h-3 w-3" /> {r.tentsCount} barraca(s)
                                    </span>
                                  ) : null}
                                  {r.vehicleInfo && (
                                    <span className="inline-flex items-center gap-1">
                                      <Car className="h-3 w-3" /> {r.vehicleInfo}
                                    </span>
                                  )}
                                  {r.guestDocument && <span>Doc: {r.guestDocument}</span>}
                                </p>
                              )}
                            </div>

                            <div className="flex flex-wrap gap-1.5">
                              {r.status !== 'Check-in' && r.status !== 'Concluída' && (
                                <button
                                  type="button"
                                  onClick={() => updateReservationStatus(r.id, 'Check-in')}
                                  className="rounded-lg bg-sky-700 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-sky-800"
                                >
                                  Fazer Check-in
                                </button>
                              )}
                              {r.status === 'Check-in' && (
                                <button
                                  type="button"
                                  onClick={() => updateReservationStatus(r.id, 'Concluída')}
                                  className="rounded-lg bg-emerald-700 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-emerald-800"
                                >
                                  Check-out
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => setComandaResId(r.id)}
                                className="inline-flex items-center gap-1 rounded-lg bg-[#F9EEDB] px-3 py-1.5 text-[11px] font-semibold text-[#A6651D] hover:bg-[#C47D2B] hover:text-white"
                              >
                                <Receipt className="h-3.5 w-3.5" />
                                Comanda ({r.items?.length ?? 0})
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingReservation(r)}
                                className="rounded-lg border border-[#17231C]/15 px-2.5 py-1.5 text-[11px] font-semibold text-[#17231C]"
                              >
                                Editar
                              </button>
                            </div>
                          </div>
                          {rem > 0 && (
                            <p className="mt-2 font-mono text-[11px] text-[#8D3F26]">
                              Saldo em aberto: <strong>{formatBRL(rem)}</strong>
                            </p>
                          )}
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>

              {/* Right Column: Mountain Bakery Queue + Controle de Tapetes */}
              <div className="space-y-6 lg:col-span-5">
                <div className="rounded-3xl border border-[#C47D2B]/25 bg-[#FBF9F5] p-6">
                  <div className="flex items-center gap-2 font-mono text-[11px] font-bold uppercase text-[#A6651D]">
                    <Coffee className="h-4 w-4" />
                    Forno Mountain Bakery • Próximas Cestas &amp; Eventos
                  </div>
                  <div className="mt-4 space-y-2.5">
                    {bakeryOrdersToday.length === 0 ? (
                      <p className="text-xs text-[#1C1917]/60">
                        Sem encomendas de cesta/mesa gastronômica a partir de {opsDate}.
                      </p>
                    ) : (
                      bakeryOrdersToday.slice(0, 6).map((r) => (
                        <div
                          key={r.id}
                          className="rounded-2xl bg-[#F9EEDB]/60 p-3.5 text-xs"
                        >
                          <div className="flex justify-between font-mono text-[10px] text-[#A6651D]">
                            <span>{r.checkIn}</span>
                            <span>{r.guests} pessoa(s)</span>
                          </div>
                          <p className="mt-0.5 font-bold text-[#17231C]">{r.guestName}</p>
                          <p className="text-[#1C1917]/80">{r.serviceName}</p>
                          {r.notes && <p className="mt-1 text-[11px] text-[#55765C]">{r.notes}</p>}
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Controle de Empréstimo de Tapetes de Piquenique */}
                <div className="rounded-3xl border border-[#17231C]/10 bg-[#17231C] p-6 text-[#F6F2EA]">
                  <h3 className="font-editorial text-xl font-bold text-[#DDA04B]">
                    Controle de Tapetes de Piquenique
                  </h3>
                  <p className="mt-1 text-xs text-[#EDE6D8]/75">
                    Acompanhe os tapetes emprestados como cortesia para o cânion.
                  </p>
                  <div className="mt-4 space-y-2.5">
                    {picnicMatsActive.length === 0 ? (
                      <p className="rounded-xl bg-white/8 p-3.5 text-xs text-[#EDE6D8]/70">
                        Todos os tapetes estão no abrigo no momento!
                      </p>
                    ) : (
                      picnicMatsActive.map((r) => (
                        <div
                          key={r.id}
                          className="flex items-center justify-between gap-2 rounded-xl bg-white/8 p-3 text-xs"
                        >
                          <div>
                            <p className="font-bold">{r.guestName}</p>
                            <p className="font-mono text-[10px] text-[#DDA04B]">
                              {r.checkIn} • Status: {r.picnicMatStatus}
                            </p>
                          </div>
                          <select
                            value={r.picnicMatStatus ?? 'Reservado'}
                            onChange={(e) =>
                              updateReservation(r.id, {
                                picnicMatStatus: e.target.value as PicnicMatStatus,
                              })
                            }
                            className="rounded-lg bg-[#223429] px-2.5 py-1.5 text-[11px] font-semibold text-white outline-none"
                          >
                            <option value="Reservado">Reservado</option>
                            <option value="Emprestado">Emprestado</option>
                            <option value="Devolvido">Devolvido OK</option>
                          </select>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================
            TAB 2: BANCO DE RESERVAS & MAPA DE OCUPAÇÃO (TODAS AS 8 UNIDADES)
            ============================================================ */}
        {tab === 'reservas' && (
          <div className="space-y-6">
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
                <p className="mt-1 text-[11px] text-[#EDE6D8]/70">Inclui comandas Pegue e Pague</p>
              </div>
            </div>

            {/* 7-Day Occupancy Grid (ALL 8 Units including Day Use + Date Blocks!) */}
            <div className="rounded-3xl border border-[#17231C]/12 bg-[#FBF9F5] p-5 shadow-xs sm:p-6">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-widest text-[#C47D2B]">
                    <BedDouble className="h-3.5 w-3.5" />
                    Mapa de Ocupação — Quartos, Chalé, Camping &amp; Day Use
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
                <table className="w-full min-w-[700px] border-separate border-spacing-1.5 text-left text-xs">
                  <thead>
                    <tr>
                      <th className="w-56 px-2 py-1 font-mono text-[10px] uppercase text-[#55765C]">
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
                    {accommodations.map((unit) => (
                      <tr key={unit.id}>
                        <td className="rounded-xl bg-[#F6F2EA] px-3 py-2">
                          <p className="font-bold text-[#17231C]">{unit.name}</p>
                          <p className="font-mono text-[10px] text-[#55765C]">
                            {unit.exclusiveUnit
                              ? `Privativo • máx ${unit.maxGuests}p`
                              : `Vagas: ${unit.maxGuests}/dia`}
                          </p>
                        </td>
                        {occupancyDates.map((dt) => {
                          const blk = isDateBlockedForUnit(unit.id, dt)
                          const used = getUnitOccupiedGuestsOnDate(reservations, unit.id, dt)
                          const isFull =
                            Boolean(blk) ||
                            (unit.exclusiveUnit ? used > 0 : used >= unit.maxGuests)
                          const isPartial =
                            !blk && !unit.exclusiveUnit && used > 0 && used < unit.maxGuests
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
                                  blk
                                    ? `Bloqueado: ${blk.reason}`
                                    : isFull
                                      ? `${unit.name} ocupado em ${dt}`
                                      : `Clique para reservar ${unit.name} em ${dt}`
                                }
                                className={`flex h-12 w-full flex-col items-center justify-center rounded-xl font-mono text-[10px] font-bold transition ${
                                  blk
                                    ? 'cursor-not-allowed bg-[#17231C]/80 text-[#DDA04B]'
                                    : isFull
                                      ? 'cursor-not-allowed bg-[#8D3F26]/18 text-[#8D3F26]'
                                      : isPartial
                                        ? 'bg-[#F9EEDB] text-[#A6651D] hover:bg-[#DDA04B]/35'
                                        : 'bg-[#3F5A45]/12 text-[#2F4738] hover:bg-[#3F5A45] hover:text-white'
                                }`}
                              >
                                {blk
                                  ? 'BLOQ.'
                                  : isFull
                                    ? unit.exclusiveUnit
                                      ? 'OCUPADO'
                                      : 'LOTADO'
                                    : isPartial
                                      ? `${used}/${unit.maxGuests}`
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
              <div className="relative w-full md:w-80">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#1C1917]/40" />
                <input
                  type="text"
                  value={resSearch}
                  onChange={(e) => setResSearch(e.target.value)}
                  placeholder="Buscar hóspede, CPF, placa, quarto, código..."
                  className="w-full rounded-xl border border-[#17231C]/15 bg-white py-2 pl-9 pr-3 text-xs outline-none focus:border-[#C47D2B]"
                />
              </div>
            </div>

            {/* Reservations List with Edit + Comanda + Camping Info */}
            <div className="space-y-3">
              {filteredReservations.map((res: Reservation) => {
                const remaining = Math.max(0, res.totalAmount - res.paidAmount)
                const itemsCount = res.items?.length ?? 0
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
                          {res.picnicMatStatus && res.picnicMatStatus !== 'Nenhum' && (
                            <span className="rounded-full bg-[#F9EEDB] px-2 py-0.5 text-[10px] font-semibold text-[#A6651D]">
                              Tapete: {res.picnicMatStatus}
                            </span>
                          )}
                        </div>

                        <h3 className="font-editorial text-xl font-bold text-[#17231C]">
                          {res.guestName} —{' '}
                          <span className="font-sans text-sm font-semibold text-[#A6651D]">
                            {res.serviceName}
                          </span>
                        </h3>

                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#1C1917]/65">
                          <span>Tel: {res.guestPhone}</span>
                          {res.guestDocument && <span>CPF/Doc: {res.guestDocument}</span>}
                          {res.tentsCount ? <span>Barracas: {res.tentsCount}</span> : null}
                          {res.vehicleInfo && <span>Veículo: {res.vehicleInfo}</span>}
                          {res.notes && <span>Obs: {res.notes}</span>}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <div className="rounded-xl bg-[#F6F2EA] px-3.5 py-2 text-right">
                          <p className="font-mono text-xs font-bold text-[#17231C]">
                            Total: {formatBRL(res.totalAmount)}
                          </p>
                          <p className="font-mono text-[11px] text-[#3F5A45]">
                            Pago: {formatBRL(res.paidAmount)} ({res.paymentStatus})
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => setComandaResId(res.id)}
                          className="inline-flex items-center gap-1 rounded-xl border border-[#C47D2B]/40 bg-[#F9EEDB] px-3 py-2 text-xs font-semibold text-[#A6651D] hover:bg-[#C47D2B] hover:text-white"
                          title="Lançar consumos do Pegue e Pague na comanda"
                        >
                          <Receipt className="h-3.5 w-3.5" />
                          Comanda{itemsCount > 0 ? ` (${itemsCount})` : ''}
                        </button>

                        <button
                          type="button"
                          onClick={() => setEditingReservation(res)}
                          className="inline-flex items-center gap-1 rounded-xl border border-[#17231C]/15 bg-white px-3 py-2 text-xs font-semibold text-[#17231C] hover:bg-[#EDE6D8]"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          Editar
                        </button>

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
                            {res.paidAmount === 0 ? 'Sinal 50%' : 'Quitar'}
                          </button>
                        )}

                        <a
                          href={buildWhatsAppUrl(
                            `Olá ${res.guestName}! Aqui é a equipe da Toca da Onça falando sobre sua reserva ${res.id} (${res.serviceName}).`
                          )}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#EDE6D8] text-[#2F4738] hover:bg-[#3F5A45] hover:text-white"
                          title="WhatsApp do hóspede"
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

        {/* ============================================================
            TAB 3: ACOMODAÇÕES, TARIFAS & BLOQUEIO DE DATAS
            ============================================================ */}
        {tab === 'tarifas' && (
          <div className="grid gap-8 lg:grid-cols-12">
            {/* Tariffs & Capacities Editor */}
            <div className="space-y-4 lg:col-span-7">
              <div>
                <h2 className="font-editorial text-2xl font-bold text-[#17231C]">
                  Tarifas &amp; Capacidade por Unidade
                </h2>
                <p className="text-xs text-[#1C1917]/70">
                  Alterou e salvou aqui? Atualiza na hora no PostgreSQL e em todo o site público (Hospedagens e Modal de Reserva).
                </p>
              </div>

              <div className="space-y-3">
                {accommodations.map((u) => {
                  const d = getTariffDraft(u)
                  return (
                    <div
                      key={u.id}
                      className="rounded-2xl border border-[#17231C]/12 bg-[#FBF9F5] p-4 shadow-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="font-mono text-[10px] uppercase text-[#55765C]">
                            {u.reservationCategory} • {u.bedsLabel}
                          </span>
                          <h3 className="font-editorial text-lg font-bold text-[#17231C]">
                            {u.name}
                          </h3>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleSaveTariff(u)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-[#17231C] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#C47D2B]"
                        >
                          <Save className="h-3.5 w-3.5" />
                          Salvar
                        </button>
                      </div>

                      <div className="mt-3 grid gap-3 sm:grid-cols-3">
                        <div>
                          <label className="mb-1 block text-[11px] font-semibold text-[#17231C]">
                            {u.pricingMode === 'tiered-chale'
                              ? 'Base até 3 pessoas (R$)'
                              : u.pricingMode === 'flat-room'
                                ? 'Diária quarto (R$)'
                                : 'Por pessoa (R$)'}
                          </label>
                          <input
                            type="number"
                            min={0}
                            value={d.basePrice}
                            onChange={(e) =>
                              setTariffDrafts((prev) => ({
                                ...prev,
                                [u.id]: { ...d, basePrice: e.target.value },
                              }))
                            }
                            className="w-full rounded-xl border border-[#17231C]/15 bg-white px-3 py-2 font-mono text-xs font-bold outline-none focus:border-[#C47D2B]"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-[11px] font-semibold text-[#17231C]">
                            Capacidade máx. (pessoas)
                          </label>
                          <input
                            type="number"
                            min={1}
                            value={d.maxGuests}
                            onChange={(e) =>
                              setTariffDrafts((prev) => ({
                                ...prev,
                                [u.id]: { ...d, maxGuests: e.target.value },
                              }))
                            }
                            className="w-full rounded-xl border border-[#17231C]/15 bg-white px-3 py-2 font-mono text-xs font-bold outline-none focus:border-[#C47D2B]"
                          />
                        </div>
                        {u.pricingMode === 'tiered-chale' && (
                          <div>
                            <label className="mb-1 block text-[11px] font-semibold text-[#A6651D]">
                              Extra acima de 3p (R$/p)
                            </label>
                            <input
                              type="number"
                              min={0}
                              value={d.extraGuestPrice}
                              onChange={(e) =>
                                setTariffDrafts((prev) => ({
                                  ...prev,
                                  [u.id]: { ...d, extraGuestPrice: e.target.value },
                                }))
                              }
                              className="w-full rounded-xl border border-[#C47D2B]/40 bg-[#F9EEDB]/40 px-3 py-2 font-mono text-xs font-bold outline-none"
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Date Blocks (Manutenção / Fechamento / Evento Privado) */}
            <div className="space-y-5 lg:col-span-5">
              <form
                onSubmit={handleCreateDateBlock}
                className="space-y-3.5 rounded-3xl border border-[#17231C]/12 bg-[#17231C] p-6 text-[#F6F2EA] shadow-xl"
              >
                <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[#DDA04B]">
                  <Ban className="h-4 w-4" />
                  Bloqueio de Datas
                </div>
                <h3 className="font-editorial text-2xl font-bold">
                  Bloquear quarto ou camping para manutenção / evento fechado
                </h3>
                <p className="text-xs text-[#EDE6D8]/75">
                  Datas bloqueadas travam automaticamente reservas públicas no site e aparecem como{' '}
                  <strong>BLOQ.</strong> no Mapa de Ocupação.
                </p>

                <select
                  value={blockUnitId}
                  onChange={(e) => setBlockUnitId(e.target.value as AccommodationUnitId)}
                  className="w-full rounded-xl border border-white/15 bg-[#223429] px-3 py-2.5 text-xs text-white outline-none"
                >
                  {accommodations.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name}
                    </option>
                  ))}
                </select>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="mb-1 block text-[11px] text-[#EDE6D8]/75">Início</label>
                    <input
                      type="date"
                      required
                      value={blockStart}
                      onChange={(e) => setBlockStart(e.target.value)}
                      className="w-full rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-xs text-white outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] text-[#EDE6D8]/75">Fim (inclusivo)</label>
                    <input
                      type="date"
                      required
                      min={blockStart}
                      value={blockEnd}
                      onChange={(e) => setBlockEnd(e.target.value)}
                      className="w-full rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-xs text-white outline-none"
                    />
                  </div>
                </div>

                <input
                  type="text"
                  required
                  placeholder="Motivo (ex.: Manutenção telhado / Retiro fechado)"
                  value={blockReason}
                  onChange={(e) => setBlockReason(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-white/10 px-3 py-2.5 text-xs text-white placeholder:text-white/50 outline-none"
                />

                <button
                  type="submit"
                  className="w-full rounded-xl bg-[#C47D2B] py-3 text-xs font-semibold text-white transition hover:bg-[#DDA04B] hover:text-[#17231C]"
                >
                  Criar Bloqueio de Datas
                </button>
              </form>

              <div className="rounded-3xl border border-[#17231C]/10 bg-[#FBF9F5] p-6">
                <h3 className="font-editorial text-xl font-bold text-[#17231C]">
                  Bloqueios Ativos ({dateBlocks.length})
                </h3>
                <div className="mt-3 space-y-2">
                  {dateBlocks.length === 0 ? (
                    <p className="text-xs text-[#1C1917]/60">
                      Nenhum bloqueio cadastrado — todas as unidades abertas para reserva.
                    </p>
                  ) : (
                    dateBlocks.map((b) => {
                      const unitName =
                        accommodations.find((u) => u.id === b.unitId)?.name ?? b.unitId
                      return (
                        <div
                          key={b.id}
                          className="flex items-center justify-between gap-2 rounded-xl border border-[#17231C]/10 bg-white px-3.5 py-2.5 text-xs"
                        >
                          <div>
                            <p className="font-bold text-[#17231C]">{unitName}</p>
                            <p className="font-mono text-[10px] text-[#8D3F26]">
                              {b.startDate} → {b.endDate} • {b.reason}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => deleteDateBlock(b.id)}
                            className="text-[#1C1917]/40 hover:text-red-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      )
                    })
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================
            TAB 4: FINANCEIRO
            ============================================================ */}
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
                <p className="font-mono text-[10px] uppercase text-[#55765C]">Previsão a Receber</p>
                <p className="font-editorial mt-1 text-2xl font-bold text-[#17231C]">
                  {formatBRL(totalReceivable)}
                </p>
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-12">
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

        {/* ============================================================
            TAB 5: EVENTOS & PROGRAMAÇÃO (CRIAR + EDITAR + EXCLUIR)
            ============================================================ */}
        {tab === 'eventos' && (
          <div className="grid gap-8 lg:grid-cols-12">
            <form
              onSubmit={handleSubmitEvent}
              className="space-y-3.5 rounded-3xl border border-[#17231C]/10 bg-[#FBF9F5] p-6 lg:col-span-5"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-editorial text-2xl font-bold text-[#17231C]">
                  {editingEvtId ? 'Editando Evento' : 'Publicar Novo Evento'}
                </h2>
                {editingEvtId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingEvtId(null)
                      setEvtTitle('')
                      setEvtDesc('')
                    }}
                    className="text-xs font-semibold text-[#8D3F26] hover:underline"
                  >
                    Cancelar edição
                  </button>
                )}
              </div>

              <input
                type="text"
                required
                placeholder="Título do evento"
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
              <select
                value={evtImg}
                onChange={(e) => setEvtImg(e.target.value)}
                className="w-full rounded-xl border border-[#17231C]/15 bg-white px-3 py-2 text-xs outline-none"
              >
                {GALLERY_PRESETS.map((g) => (
                  <option key={g.url} value={g.url}>
                    Capa: {g.label}
                  </option>
                ))}
              </select>
              <textarea
                rows={3}
                required
                placeholder="Descrição da programação..."
                value={evtDesc}
                onChange={(e) => setEvtDesc(e.target.value)}
                className="w-full rounded-xl border border-[#17231C]/15 bg-white px-3.5 py-2 text-xs outline-none"
              />
              <button
                type="submit"
                className="w-full rounded-xl bg-[#C47D2B] py-3 text-xs font-semibold text-white transition hover:bg-[#A6651D]"
              >
                {editingEvtId ? 'Salvar Alterações do Evento' : 'Publicar na Aba de Eventos'}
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
                    <img src={ev.image} alt={ev.title} className="h-14 w-14 rounded-xl object-cover" />
                    <div>
                      <span className="font-mono text-[10px] uppercase text-[#55765C]">
                        {ev.date} • {ev.time} • {ev.category}
                      </span>
                      <h4 className="text-sm font-bold text-[#17231C]">{ev.title}</h4>
                      <p className="text-xs text-[#1C1917]/65">{ev.price}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => startEditEvent(ev)}
                      className="rounded-xl p-2 text-[#17231C]/60 hover:bg-[#EDE6D8] hover:text-[#17231C]"
                      title="Editar evento"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteEvent(ev.id)}
                      className="rounded-xl p-2 text-[#1C1917]/40 hover:bg-red-50 hover:text-red-600"
                      title="Excluir evento"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ============================================================
            TAB 6: BLOG CMS (CRIAR + EDITAR + EXCLUIR)
            ============================================================ */}
        {tab === 'blog' && (
          <div className="grid gap-8 lg:grid-cols-12">
            <form
              onSubmit={handleSubmitPost}
              className="space-y-3.5 rounded-3xl border border-[#17231C]/10 bg-[#FBF9F5] p-6 lg:col-span-5"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-editorial text-2xl font-bold text-[#17231C]">
                  {editingPostId ? 'Editando Post / Vlog' : 'Publicar no Blog'}
                </h2>
                {editingPostId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingPostId(null)
                      setPostTitle('')
                      setPostExcerpt('')
                      setPostContent('')
                      setPostVideoUrl('')
                    }}
                    className="text-xs font-semibold text-[#8D3F26] hover:underline"
                  >
                    Cancelar edição
                  </button>
                )}
              </div>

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
                  Foto de capa (galeria ou upload)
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
                placeholder="Texto completo do post..."
                value={postContent}
                onChange={(e) => setPostContent(e.target.value)}
                className="w-full rounded-xl border border-[#17231C]/15 bg-white px-3.5 py-2 text-xs outline-none"
              />
              <button
                type="submit"
                className="w-full rounded-xl bg-[#17231C] py-3 text-xs font-semibold text-white transition hover:bg-[#C47D2B]"
              >
                {editingPostId ? 'Salvar Alterações do Post' : 'Publicar no Blog da Toca'}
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
                    <img src={post.image} alt={post.title} className="h-14 w-14 rounded-xl object-cover" />
                    <div>
                      <span className="font-mono text-[10px] uppercase text-[#55765C]">
                        {post.date} • {post.category} {post.videoUrl ? '• Com Vídeo/Vlog' : ''}
                      </span>
                      <h4 className="text-sm font-bold text-[#17231C]">{post.title}</h4>
                      <p className="text-xs text-[#1C1917]/65">{post.author}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => startEditPost(post)}
                      className="rounded-xl p-2 text-[#17231C]/60 hover:bg-[#EDE6D8] hover:text-[#17231C]"
                      title="Editar post"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteBlogPost(post.id)}
                      className="rounded-xl p-2 text-[#1C1917]/40 hover:bg-red-50 hover:text-red-600"
                      title="Excluir post"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ============================================================
            TAB 7: EQUIPE & SEGURANÇA (SENHA + USUÁRIOS DA TOCA)
            ============================================================ */}
        {tab === 'equipe' && (
          <div className="grid gap-8 lg:grid-cols-12">
            {/* Change own password */}
            <form
              onSubmit={handleChangePass}
              className="space-y-4 rounded-3xl border border-[#17231C]/10 bg-[#FBF9F5] p-6 lg:col-span-5"
            >
              <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase text-[#C47D2B]">
                <KeyRound className="h-4 w-4" />
                Alterar Minha Senha
              </div>
              <p className="text-xs text-[#1C1917]/70">
                Logada como <strong>{adminUser?.email ?? 'modo demonstração'}</strong>.
              </p>
              <input
                type="password"
                required
                placeholder="Senha atual"
                value={currPass}
                onChange={(e) => setCurrPass(e.target.value)}
                className="w-full rounded-xl border border-[#17231C]/15 bg-white px-3.5 py-2.5 text-xs outline-none focus:border-[#C47D2B]"
              />
              <input
                type="password"
                required
                minLength={6}
                placeholder="Nova senha (mín. 6 caracteres)"
                value={newPass}
                onChange={(e) => setNewPass(e.target.value)}
                className="w-full rounded-xl border border-[#17231C]/15 bg-white px-3.5 py-2.5 text-xs outline-none focus:border-[#C47D2B]"
              />
              <button
                type="submit"
                disabled={!apiConnected}
                className="w-full rounded-xl bg-[#17231C] py-3 text-xs font-semibold text-white transition hover:bg-[#C47D2B] disabled:opacity-45"
              >
                Atualizar Senha
              </button>
            </form>

            {/* Add & Manage Team Users */}
            <div className="space-y-5 lg:col-span-7">
              <form
                onSubmit={handleAddTeamMember}
                className="space-y-3 rounded-3xl border border-[#17231C]/10 bg-[#FBF9F5] p-6"
              >
                <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase text-[#3F5A45]">
                  <UserPlus className="h-4 w-4" />
                  Adicionar Acesso para a Equipe (Recepção / Sócios)
                </div>
                <div className="grid gap-3 sm:grid-cols-3">
                  <input
                    type="text"
                    required
                    placeholder="Nome"
                    value={newTeamName}
                    onChange={(e) => setNewTeamName(e.target.value)}
                    className="rounded-xl border border-[#17231C]/15 bg-white px-3 py-2 text-xs outline-none"
                  />
                  <input
                    type="email"
                    required
                    placeholder="E-mail"
                    value={newTeamEmail}
                    onChange={(e) => setNewTeamEmail(e.target.value)}
                    className="rounded-xl border border-[#17231C]/15 bg-white px-3 py-2 text-xs outline-none"
                  />
                  <input
                    type="password"
                    required
                    minLength={6}
                    placeholder="Senha inicial"
                    value={newTeamPass}
                    onChange={(e) => setNewTeamPass(e.target.value)}
                    className="rounded-xl border border-[#17231C]/15 bg-white px-3 py-2 text-xs outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={!apiConnected}
                  className="rounded-xl bg-[#3F5A45] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#2F4738] disabled:opacity-45"
                >
                  Cadastrar Usuário da Equipe
                </button>
              </form>

              <div className="rounded-3xl border border-[#17231C]/10 bg-[#FBF9F5] p-6">
                <div className="flex items-center gap-2 font-editorial text-xl font-bold text-[#17231C]">
                  <Users className="h-5 w-5 text-[#C47D2B]" />
                  Usuários com Acesso ao Painel ({adminUsers.length})
                </div>
                <div className="mt-4 space-y-2">
                  {adminUsers.map((u) => (
                    <div
                      key={u.id}
                      className="flex items-center justify-between rounded-xl border border-[#17231C]/10 bg-white px-4 py-3 text-xs"
                    >
                      <div>
                        <p className="font-bold text-[#17231C]">{u.name}</p>
                        <p className="font-mono text-[11px] text-[#55765C]">{u.email}</p>
                      </div>
                      {u.id !== adminUser?.id ? (
                        <button
                          type="button"
                          onClick={() => deleteAdminUser(u.id)}
                          className="text-[#1C1917]/40 hover:text-red-600"
                          title="Remover acesso"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      ) : (
                        <span className="rounded-full bg-[#3F5A45]/15 px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#2F4738]">
                          Você
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Edit Reservation Modal */}
      {editingReservation && (
        <EditReservationModal
          reservation={editingReservation}
          onClose={() => setEditingReservation(null)}
        />
      )}

      {/* Comanda (Pegue e Pague) Drawer */}
      {activeComandaRes && (
        <ComandaDrawer reservation={activeComandaRes} onClose={() => setComandaResId(null)} />
      )}
    </div>
  )
}
