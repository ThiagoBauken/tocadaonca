import {
  ArrowRight,
  Calendar,
  Car,
  Check,
  ChevronDown,
  Clock,
  Compass,
  Map,
  Mountain,
  ShieldAlert,
  Sparkles,
  Users,
  X,
} from 'lucide-react'
import { useState } from 'react'
import { RouteTopoMap } from '../components/RouteTopoMap'
import { useToca } from '../context/TocaContext'
import { getExpeditionDetail } from '../data/expeditionDetails'
import {
  ACTIVITIES,
  CLIMBING_CROQUIS,
  TRANSFER_ROUTES,
  buildWhatsAppUrl,
  formatBRL,
} from '../data/tocaData'
import type { ActivityCategory, ActivityItem } from '../types'

const CATEGORY_TABS: { id: 'all' | ActivityCategory; label: string }[] = [
  { id: 'all', label: 'Todas (14)' },
  { id: 'trilhas', label: 'Trilhas' },
  { id: 'travessias', label: 'Travessias' },
  { id: 'full-day', label: 'Full Day Travessia' },
  { id: '4x4', label: '4x4' },
  { id: 'cavalgada', label: 'Cavalgada' },
  { id: 'rapel', label: 'Rapel' },
  { id: 'escalada', label: 'Escalada & Croquis' },
]

export function ActivitiesPage() {
  const { addReservation, openBookingModal, notify } = useToca()
  const [activeCat, setActiveCat] = useState<'all' | ActivityCategory>('all')
  const [selectedActivity, setSelectedActivity] = useState<ActivityItem>(ACTIVITIES[3]) // Default: Travessia 3 Reinos in Patagonia showcase!
  const [expandedDay, setExpandedDay] = useState<number>(0)

  // Torres del Paine–style Sticky Booking Calculator state
  const [tripDate, setTripDate] = useState('2026-12-26')
  const [travelers, setTravelers] = useState(2)
  const [lodgingOption, setLodgingOption] = useState<'none' | 'hostel' | 'camping' | 'chale'>('hostel')
  const [includeBasket, setIncludeBasket] = useState(false)
  const [guestName, setGuestName] = useState('')
  const [guestPhone, setGuestPhone] = useState('')

  // Custom Adventure Form ("Contrate-nos para organizar sua aventura")
  const [customName, setCustomName] = useState('')
  const [customPhone, setCustomPhone] = useState('')
  const [customDates, setCustomDates] = useState('')
  const [customGroup, setCustomGroup] = useState('4')
  const [customInterests, setCustomInterests] = useState<string[]>(['Travessias', '4x4', 'Cesta no Cânion'])
  const [customMessage, setCustomMessage] = useState('')

  const visibleActivities =
    activeCat === 'all' ? ACTIVITIES : ACTIVITIES.filter((a) => a.category === activeCat)

  const detail = getExpeditionDetail(
    selectedActivity.id,
    selectedActivity.duration,
    selectedActivity.distance
  )

  const lodgingPrices = {
    none: 0,
    hostel: 115 * travelers,
    camping: 65 * travelers,
    chale: 500 + Math.max(0, Math.min(travelers, 5) - 3) * 100,
  }
  const isVehiclePrice = selectedActivity.id === '4x4-personalizado'
  const baseActivityPrice = isVehiclePrice ? selectedActivity.price : selectedActivity.price * travelers
  const estimatedTotal =
    baseActivityPrice + lodgingPrices[lodgingOption] + (includeBasket ? 175 : 0)

  const handleDirectExpeditionBook = async (e: React.FormEvent) => {
    e.preventDefault()
    const lodgingLabel =
      lodgingOption === 'none'
        ? 'Sem pernoite'
        : lodgingOption === 'hostel'
          ? 'Hostel'
          : lodgingOption === 'camping'
            ? 'Camping'
            : 'Chalé'

    try {
      const created = await addReservation({
        guestName: guestName.trim() || 'Aventureiro(a) Toca',
        guestPhone: guestPhone.trim() || '(54) 99999-0000',
        guestEmail: 'expedicao@visitante.com',
        category: 'Atividade / Expedição',
        serviceName: `${selectedActivity.name} (${lodgingLabel}${includeBasket ? ' + Cesta Café' : ''})`,
        checkIn: tripDate,
        guests: travelers,
        totalAmount: estimatedTotal,
        paidAmount: 0,
        status: 'Pendente',
        paymentStatus: 'Aguardando Sinal',
        paymentMethod: 'Pix',
        notes: `Reserva estilo expedição (${selectedActivity.categoryLabel}) • ${travelers} viajantes.`,
      })
      setGuestName('')
      setGuestPhone('')
      const waUrl = buildWhatsAppUrl(
        `Olá Toca da Onça! Fiz a pré-reserva *${created.id}* da expedição *${selectedActivity.name}* para ${travelers} pessoa(s) em ${tripDate} (Hospedagem: ${lodgingLabel}, Total estimado: ${formatBRL(estimatedTotal)}).`
      )
      window.open(waUrl, '_blank', 'noopener,noreferrer')
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Erro ao reservar expedição.', 'error')
    }
  }

  const toggleInterest = (tag: string) => {
    setCustomInterests((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    )
  }

  const handleCustomAdventureSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const created = await addReservation({
        guestName: customName.trim() || 'Consultoria Aventura',
        guestPhone: customPhone.trim() || '(54) 99999-0000',
        guestEmail: 'aventura@sobmedida.com',
        category: 'Atividade / Expedição',
        serviceName: `Roteiro Sob Medida: ${customInterests.join(', ')}`,
        checkIn: customDates || '2027-01-10',
        guests: Number(customGroup) || 2,
        totalAmount: 950,
        paidAmount: 0,
        status: 'Pendente',
        paymentStatus: 'Aguardando Sinal',
        paymentMethod: 'Pix',
        notes: customMessage || 'Solicitou consultoria completa "Contrate-nos para organizar sua aventura".',
      })
      notify(`Solicitação ${created.id} enviada para a equipe de expedições!`)
      setCustomName('')
      setCustomPhone('')
      setCustomMessage('')
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Erro ao enviar solicitação.', 'error')
    }
  }

  return (
    <div className="pb-20">
      {/* HERO */}
      <section className="relative overflow-hidden bg-[#0F1813] py-16 text-[#F6F2EA] sm:py-20">
        <img
          src="/images/trekking.jpg"
          alt="Travessias nos cânions de São José dos Ausentes"
          className="absolute inset-0 h-full w-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0F1813] via-[#0F1813]/65 to-[#0F1813]/40" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#DDA04B]">
            Atividades &amp; Expedições • Padrão Montanhismo
          </span>
          <h1 className="font-editorial mt-2 max-w-3xl text-4xl font-bold leading-tight sm:text-5xl">
            Trilhas, Travessias, 4x4, Cavalgada, Rapel &amp; Escalada
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#EDE6D8]/85 sm:text-base">
            Selecione qualquer roteiro abaixo para abrir o <strong>Guia Completo da Expedição</strong>{' '}
            com ficha técnica, itinerário dia a dia, matriz de inclusões e simulador de reserva com
            hospedagem no estilo dos grandes circuitos da Patagônia.
          </p>

          {/* Category Filter Pills */}
          <div className="mt-7 flex flex-wrap gap-2">
            {CATEGORY_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveCat(tab.id)
                  const first =
                    tab.id === 'all'
                      ? ACTIVITIES[3]
                      : ACTIVITIES.find((a) => a.category === tab.id)
                  if (first) {
                    setSelectedActivity(first)
                    setExpandedDay(0)
                  }
                }}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                  activeCat === tab.id
                    ? 'bg-[#C47D2B] text-white'
                    : 'bg-white/10 text-[#EDE6D8] hover:bg-white/20'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* CATALOG GRID */}
      <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visibleActivities.map((act) => {
            const isSelected = selectedActivity.id === act.id
            return (
              <article
                key={act.id}
                onClick={() => {
                  setSelectedActivity(act)
                  setExpandedDay(0)
                  document
                    .getElementById('expedition-showcase')
                    ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                }}
                className={`group cursor-pointer overflow-hidden rounded-2xl border transition ${
                  isSelected
                    ? 'border-[#C47D2B] bg-[#FBF9F5] shadow-lg ring-2 ring-[#C47D2B]/30'
                    : 'border-[#17231C]/10 bg-[#FBF9F5] hover:-translate-y-0.5 hover:shadow-md'
                }`}
              >
                <div className="relative h-36 overflow-hidden">
                  <img
                    src={act.image}
                    alt={act.name}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0F1813]/75 via-transparent to-transparent" />
                  <span className="absolute left-3 top-3 rounded-full bg-[#17231C]/85 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-[#DDA04B]">
                    {act.categoryLabel}
                  </span>
                  {act.highlight && (
                    <span className="absolute right-3 top-3 rounded-full bg-[#C47D2B] px-2 py-0.5 text-[10px] font-semibold text-white">
                      {act.highlight}
                    </span>
                  )}
                  <div className="absolute bottom-2 left-3 right-3 flex items-center justify-between font-mono text-[10px] text-[#F6F2EA]">
                    <span>{act.duration}</span>
                    <span>{act.difficulty}</span>
                  </div>
                </div>
                <div className="p-4">
                  <h3 className="font-editorial text-lg font-bold text-[#17231C]">{act.name}</h3>
                  <p className="mt-1 line-clamp-2 text-xs text-[#1C1917]/65">{act.subtitle}</p>
                  <div className="mt-3 flex items-center justify-between border-t border-[#17231C]/10 pt-2.5">
                    <span className="font-mono text-xs font-bold text-[#17231C]">
                      {act.priceLabel}
                    </span>
                    <span className="text-[11px] font-semibold text-[#A6651D]">
                      {isSelected ? 'Visualizando ↓' : 'Ver detalhes →'}
                    </span>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      </section>

      {/* TORRES DEL PAINE STYLE EXPEDITION DETAIL + STICKY BOOKING WIDGET */}
      <section id="expedition-showcase" className="mx-auto max-w-7xl px-4 pt-14 sm:px-6">
        <div className="rounded-3xl border border-[#17231C]/15 bg-[#FBF9F5] p-6 shadow-md sm:p-10">
          <div className="grid gap-10 lg:grid-cols-12">
            {/* Left 7 cols: Telemetry, Itinerary, Included/Not Included */}
            <div className="space-y-8 lg:col-span-7">
              <div>
                <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[#55765C]">
                  <span>Atividades</span>
                  <span>/</span>
                  <span>{selectedActivity.categoryLabel}</span>
                  <span>/</span>
                  <span className="text-[#C47D2B]">{selectedActivity.difficulty}</span>
                </div>
                <h2 className="font-editorial mt-2 text-3xl font-bold text-[#17231C] sm:text-4xl">
                  {selectedActivity.name}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#1C1917]/80">
                  {selectedActivity.description}
                </p>
              </div>

              {/* Topographic GPX Route Map (inspired by Torres del Paine tour map cards) */}
              <RouteTopoMap
                title={selectedActivity.name}
                category={selectedActivity.category}
                distance={selectedActivity.distance}
                elevationGain={detail.elevationGain}
                image={selectedActivity.image}
              />

              {/* At-a-Glance Telemetry Grid */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  { icon: Clock, label: 'Duração', val: selectedActivity.duration },
                  { icon: Map, label: 'Distância', val: selectedActivity.distance ?? 'Roteiro local' },
                  { icon: Mountain, label: 'Desnível', val: detail.elevationGain },
                  { icon: Users, label: 'Grupo', val: detail.groupSize },
                ].map((m) => (
                  <div
                    key={m.label}
                    className="rounded-2xl border border-[#17231C]/10 bg-[#F6F2EA] p-3.5"
                  >
                    <m.icon className="h-4 w-4 text-[#C47D2B]" />
                    <p className="mt-2 font-mono text-[10px] uppercase text-[#1C1917]/55">
                      {m.label}
                    </p>
                    <p className="mt-0.5 text-xs font-bold text-[#17231C]">{m.val}</p>
                  </div>
                ))}
              </div>

              {/* Day-by-Day Interactive Timeline Accordion */}
              <div>
                <h3 className="font-editorial text-2xl font-bold text-[#17231C]">
                  Itinerário Etapa por Etapa
                </h3>
                <div className="mt-4 space-y-3">
                  {detail.itinerary.map((day, idx) => {
                    const isOpen = expandedDay === idx
                    return (
                      <div
                        key={day.dayLabel}
                        className="overflow-hidden rounded-2xl border border-[#17231C]/12 bg-white"
                      >
                        <button
                          type="button"
                          onClick={() => setExpandedDay(isOpen ? -1 : idx)}
                          className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                        >
                          <div className="flex items-center gap-3">
                            <span className="rounded-lg bg-[#17231C] px-2.5 py-1 font-mono text-xs font-semibold text-[#DDA04B]">
                              {day.dayLabel}
                            </span>
                            <span className="text-sm font-bold text-[#17231C]">{day.title}</span>
                          </div>
                          <ChevronDown
                            className={`h-4 w-4 shrink-0 text-[#C47D2B] transition ${isOpen ? 'rotate-180' : ''}`}
                          />
                        </button>
                        {isOpen && (
                          <div className="space-y-3 border-t border-[#17231C]/10 bg-[#F6F2EA]/60 px-5 py-4 text-xs text-[#1C1917]/80">
                            <p className="leading-relaxed">{day.summary}</p>
                            <div className="grid gap-2 pt-1 font-mono text-[11px] sm:grid-cols-3">
                              <div className="rounded-xl bg-white p-2.5">
                                <span className="block text-[10px] text-[#55765C]">Trecho</span>
                                <strong>{day.distance} • {day.duration}</strong>
                              </div>
                              <div className="rounded-xl bg-white p-2.5">
                                <span className="block text-[10px] text-[#55765C]">Altitude</span>
                                <strong>{day.elevation}</strong>
                              </div>
                              <div className="rounded-xl bg-white p-2.5">
                                <span className="block text-[10px] text-[#55765C]">Base / Refúgio</span>
                                <strong>{day.lodging}</strong>
                              </div>
                            </div>
                            <p className="text-[11px] text-[#3F5A45]">
                              <strong>Alimentação:</strong> {day.meals}
                            </p>
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Matrix: Included vs Not Included */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-[#3F5A45]/25 bg-[#3F5A45]/8 p-5">
                  <h4 className="font-mono text-xs font-bold uppercase tracking-wider text-[#2F4738]">
                    O que está incluído
                  </h4>
                  <ul className="mt-3 space-y-2 text-xs text-[#1C1917]/85">
                    {selectedActivity.includes.map((inc) => (
                      <li key={inc} className="flex items-start gap-2">
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#3F5A45]" />
                        <span>{inc}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-2xl border border-[#8D3F26]/20 bg-[#8D3F26]/5 p-5">
                  <h4 className="font-mono text-xs font-bold uppercase tracking-wider text-[#8D3F26]">
                    Não incluído / Opcional
                  </h4>
                  <ul className="mt-3 space-y-2 text-xs text-[#1C1917]/80">
                    {detail.notIncluded.map((notInc) => (
                      <li key={notInc} className="flex items-start gap-2">
                        <X className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#8D3F26]" />
                        <span>{notInc}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* Right 5 cols: Sticky Patagonia Booking Engine */}
            <div className="lg:col-span-5">
              <form
                onSubmit={handleDirectExpeditionBook}
                className="sticky top-28 space-y-4 rounded-3xl bg-[#17231C] p-6 text-[#F6F2EA] shadow-xl"
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <div>
                    <span className="font-mono text-[10px] uppercase tracking-widest text-[#DDA04B]">
                      Simulador de Expedição
                    </span>
                    <p className="font-editorial text-2xl font-bold">{selectedActivity.priceLabel}</p>
                  </div>
                  <span className="rounded-full bg-[#3F5A45] px-2.5 py-1 font-mono text-[10px] font-semibold">
                    {detail.season.split(' ')[0]}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 flex items-center gap-1 text-[11px] text-[#EDE6D8]/80">
                      <Calendar className="h-3 w-3 text-[#DDA04B]" />
                      Data de início
                    </label>
                    <input
                      type="date"
                      required
                      value={tripDate}
                      onChange={(e) => setTripDate(e.target.value)}
                      className="w-full rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-xs text-white outline-none focus:border-[#DDA04B]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 flex items-center gap-1 text-[11px] text-[#EDE6D8]/80">
                      <Users className="h-3 w-3 text-[#DDA04B]" />
                      Viajantes
                    </label>
                    <div className="flex items-center justify-between rounded-xl border border-white/15 bg-white/10 px-2 py-1">
                      <button
                        type="button"
                        onClick={() => setTravelers((n) => Math.max(1, n - 1))}
                        className="h-7 w-7 rounded-lg bg-white/10 font-bold"
                      >
                        −
                      </button>
                      <span className="font-mono text-xs font-bold">{travelers}</span>
                      <button
                        type="button"
                        onClick={() => setTravelers((n) => Math.min(16, n + 1))}
                        className="h-7 w-7 rounded-lg bg-white/10 font-bold"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-[11px] text-[#EDE6D8]/80">
                    Combinar com hospedagem no Abrigo (1 diária)
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { id: 'none', label: 'Sem pernoite', sub: '+ R$ 0' },
                      { id: 'hostel', label: 'Hostel', sub: `+ ${formatBRL(115 * travelers)}` },
                      { id: 'camping', label: 'Camping', sub: `+ ${formatBRL(65 * travelers)}` },
                      { id: 'chale', label: 'Chalé (até 5p)', sub: `+ ${formatBRL(lodgingPrices.chale)}` },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          setLodgingOption(opt.id as 'none' | 'hostel' | 'camping' | 'chale')
                        }
                        className={`rounded-xl border p-2.5 text-left transition ${
                          lodgingOption === opt.id
                            ? 'border-[#DDA04B] bg-[#C47D2B]/25 text-white'
                            : 'border-white/10 bg-white/5 text-[#EDE6D8]/80 hover:bg-white/10'
                        }`}
                      >
                        <span className="block text-xs font-semibold">{opt.label}</span>
                        <span className="font-mono text-[10px] text-[#DDA04B]">{opt.sub}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-white/12 bg-white/5 p-3 text-xs">
                  <input
                    type="checkbox"
                    checked={includeBasket}
                    onChange={(e) => setIncludeBasket(e.target.checked)}
                    className="h-4 w-4 accent-[#C47D2B]"
                  />
                  <span>
                    + Cesta de Café Clássica (10 itens) + Tapete p/ Cânion{' '}
                    <strong className="text-[#DDA04B]">(+ R$ 175)</strong>
                  </span>
                </label>

                <div className="grid grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    required
                    placeholder="Seu nome"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    className="rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-xs text-white placeholder:text-white/50 outline-none focus:border-[#DDA04B]"
                  />
                  <input
                    type="tel"
                    required
                    placeholder="Seu WhatsApp"
                    value={guestPhone}
                    onChange={(e) => setGuestPhone(e.target.value)}
                    className="rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-xs text-white placeholder:text-white/50 outline-none focus:border-[#DDA04B]"
                  />
                </div>

                <div className="rounded-2xl bg-black/25 p-4">
                  <div className="flex items-center justify-between text-xs text-[#EDE6D8]/75">
                    <span>Total estimado da experiência</span>
                    <span className="font-mono text-lg font-bold text-[#DDA04B]">
                      {formatBRL(estimatedTotal)}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-[#EDE6D8]/60">
                    Sinal de confirmação (50%): {formatBRL(Math.round(estimatedTotal * 0.5))}
                  </p>
                </div>

                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#C47D2B] py-3.5 text-sm font-semibold text-white shadow-lg transition hover:bg-[#DDA04B] hover:text-[#17231C]"
                >
                  Reservar Expedição Agora
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* CROQUITECA DE ESCALADA & RAPEL */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6">
        <div className="rounded-3xl border border-[#17231C]/10 bg-[#EDE6D8]/70 p-6 sm:p-10">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#8D3F26]">
                Escalada em Basalto • Croquis Oficiais
              </span>
              <h2 className="font-editorial mt-1 text-3xl font-bold text-[#17231C]">
                Croquiteca da Toca da Onça
              </h2>
              <p className="mt-1 max-w-2xl text-sm text-[#1C1917]/75">
                Vias esportivas, tradicionais e novas linhas de rapel/escalada recém-abertas nos
                paredões de basalto de São José dos Ausentes.
              </p>
            </div>
            <div className="inline-flex items-center gap-2 rounded-xl bg-[#17231C] px-4 py-2 text-xs font-mono text-[#DDA04B]">
              <ShieldAlert className="h-4 w-4" />
              Capacete obrigatório • Consulte umidade da rocha
            </div>
          </div>

          <div className="mt-7 grid gap-4 md:grid-cols-2">
            {CLIMBING_CROQUIS.map((crq) => (
              <div
                key={crq.id}
                className="rounded-2xl border border-[#17231C]/12 bg-[#FBF9F5] p-5 shadow-xs"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="font-mono text-[10px] uppercase tracking-wider text-[#55765C]">
                      {crq.sector}
                    </span>
                    <h3 className="font-editorial text-xl font-bold text-[#17231C]">
                      {crq.routeName}
                    </h3>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span className="rounded-lg bg-[#17231C] px-2.5 py-1 font-mono text-xs font-bold text-[#DDA04B]">
                      {crq.grade}
                    </span>
                    <span className="rounded-full bg-[#3F5A45]/15 px-2 py-0.5 text-[10px] font-semibold text-[#2F4738]">
                      {crq.status}
                    </span>
                  </div>
                </div>

                {/* Mini visual basalt elevation line SVG */}
                <div className="my-3 flex items-center gap-4 rounded-xl bg-[#17231C]/5 px-3.5 py-2.5 font-mono text-[11px] text-[#17231C]">
                  <span>Altura: <strong>{crq.heightMeters}m</strong></span>
                  <span>•</span>
                  <span>Aprox.: <strong>{crq.approach}</strong></span>
                </div>

                <div className="space-y-1.5 text-xs text-[#1C1917]/80">
                  <p>
                    <strong>Estilo / Rocha:</strong> {crq.style} ({crq.rockType})
                  </p>
                  <p>
                    <strong>Equipamento:</strong> {crq.gear}
                  </p>
                  <p className="text-[#55765C]">
                    <strong>Nota do conquistador:</strong> {crq.notes}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TRANSFERS + CONTRATE-NOS PARA ORGANIZAR SUA AVENTURA */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Transfers */}
          <div className="rounded-3xl border border-[#17231C]/10 bg-[#FBF9F5] p-6 sm:p-8 lg:col-span-5">
            <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-widest text-[#C47D2B]">
              <Car className="h-4 w-4" />
              Logística &amp; Transfers
            </div>
            <h2 className="font-editorial mt-1 text-2xl font-bold text-[#17231C]">
              Transfers até a Toca da Onça
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[#1C1917]/75">
              Buscamos você nos aeroportos ou cidades vizinhas em veículos 4x4 ou vans privativas
              para chegar com total tranquilidade até os cânions.
            </p>

            <div className="mt-5 space-y-3">
              {TRANSFER_ROUTES.map((tr) => (
                <div
                  key={tr.origin}
                  className="rounded-2xl border border-[#17231C]/10 bg-[#F6F2EA] p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-bold text-[#17231C]">{tr.origin}</h3>
                    <span className="shrink-0 font-mono text-[11px] font-bold text-[#A6651D]">
                      {tr.priceFrom}
                    </span>
                  </div>
                  <p className="mt-1 font-mono text-[11px] text-[#55765C]">
                    {tr.distance} • {tr.vehicle}
                  </p>
                  <p className="mt-1 text-xs text-[#1C1917]/70">{tr.notes}</p>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() =>
                openBookingModal({
                  category: 'Transfer',
                  serviceName: 'Transfer Privativo até a Toca da Onça',
                  estimatedPrice: 680,
                })
              }
              className="mt-5 w-full rounded-xl bg-[#17231C] py-3 text-xs font-semibold text-white transition hover:bg-[#C47D2B]"
            >
              Solicitar Cotação de Transfer
            </button>
          </div>

          {/* Contrate-nos para organizar sua aventura */}
          <form
            onSubmit={handleCustomAdventureSubmit}
            className="topo-bg rounded-3xl bg-[#17231C] p-6 text-[#F6F2EA] shadow-xl sm:p-8 lg:col-span-7"
          >
            <div className="inline-flex items-center gap-2 rounded-full bg-[#C47D2B]/20 px-3 py-1 font-mono text-[11px] uppercase tracking-widest text-[#DDA04B]">
              <Sparkles className="h-3.5 w-3.5" />
              Curadoria Completa
            </div>
            <h2 className="font-editorial mt-3 text-3xl font-bold">
              Contrate-nos para organizar sua aventura
            </h2>
            <p className="mt-2 text-sm text-[#EDE6D8]/80">
              Quer um roteiro 100% fechado — combinando transfer do aeroporto, hospedagem,
              travessias guiadas, 4x4, escalada, cestas de café e mesas gastronômicas? Nossa equipe
              desenha tudo sob medida para casais, grupos de amigos ou expedições fotográficas.
            </p>

            <div className="mt-5">
              <p className="mb-2 text-xs font-semibold text-[#DDA04B]">
                O que você gostaria de incluir no roteiro?
              </p>
              <div className="flex flex-wrap gap-2">
                {[
                  'Hostel / Chalé',
                  'Camping / Wild Camping',
                  'Trilhas Guiadas',
                  'Travessias',
                  '4x4 nos Cânions',
                  'Cavalgada',
                  'Rapel / Escalada',
                  'Cesta no Cânion',
                  'Mesa Gastronômica',
                  'Transfer Aeroporto',
                ].map((tag) => {
                  const active = customInterests.includes(tag)
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => toggleInterest(tag)}
                      className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                        active
                          ? 'bg-[#C47D2B] text-white'
                          : 'bg-white/10 text-[#EDE6D8]/85 hover:bg-white/20'
                      }`}
                    >
                      {active ? '✓ ' : '+ '}
                      {tag}
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                required
                placeholder="Seu nome"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                className="rounded-xl border border-white/15 bg-white/10 px-3.5 py-2.5 text-sm text-white placeholder:text-white/50 outline-none focus:border-[#DDA04B]"
              />
              <input
                type="tel"
                required
                placeholder="WhatsApp com DDD"
                value={customPhone}
                onChange={(e) => setCustomPhone(e.target.value)}
                className="rounded-xl border border-white/15 bg-white/10 px-3.5 py-2.5 text-sm text-white placeholder:text-white/50 outline-none focus:border-[#DDA04B]"
              />
              <input
                type="date"
                value={customDates}
                onChange={(e) => setCustomDates(e.target.value)}
                className="rounded-xl border border-white/15 bg-white/10 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#DDA04B]"
              />
              <input
                type="number"
                min={1}
                max={40}
                placeholder="Nº de pessoas"
                value={customGroup}
                onChange={(e) => setCustomGroup(e.target.value)}
                className="rounded-xl border border-white/15 bg-white/10 px-3.5 py-2.5 text-sm text-white placeholder:text-white/50 outline-none focus:border-[#DDA04B]"
              />
            </div>

            <textarea
              rows={3}
              value={customMessage}
              onChange={(e) => setCustomMessage(e.target.value)}
              placeholder="Conte seu nível de experiência em trilhas, quantos dias pretende ficar e qualquer sonho especial para a viagem..."
              className="mt-3 w-full rounded-xl border border-white/15 bg-white/10 px-3.5 py-2.5 text-sm text-white placeholder:text-white/50 outline-none focus:border-[#DDA04B]"
            />

            <button
              type="submit"
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#DDA04B] px-6 py-3.5 text-sm font-bold text-[#17231C] transition hover:bg-[#C47D2B] hover:text-white"
            >
              <Compass className="h-4 w-4" />
              Enviar Pedido de Roteiro Personalizado
            </button>
          </form>
        </div>
      </section>
    </div>
  )
}
