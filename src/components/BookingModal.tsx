import {
  AlertTriangle,
  BedDouble,
  Calendar,
  CheckCircle2,
  MessageCircle,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react'
import { useState } from 'react'
import { useToca } from '../context/TocaContext'
import {
  buildWhatsAppUrl,
  calculateUnitNightlyPrice,
  checkUnitRangeAvailability,
  formatBRL,
} from '../data/tocaData'
import type { AccommodationUnitId, BookingPrefill, Reservation } from '../types'

const CATEGORIES: Reservation['category'][] = [
  'Hostel',
  'Chalé',
  'Camping',
  'Wild Camping',
  'Day Use',
  'Atividade / Expedição',
  'Cesta de Café',
  'Mountain Bakery / Evento',
  'Transfer',
]

function defaultUnitForCategory(cat: Reservation['category']): AccommodationUnitId | undefined {
  if (cat === 'Hostel') return 'gralha-azul'
  if (cat === 'Chalé') return 'chale-toca'
  if (cat === 'Camping') return 'camping'
  if (cat === 'Wild Camping') return 'wild-camping'
  if (cat === 'Day Use') return 'day-use'
  return undefined
}

export function BookingModal() {
  const { bookingModalOpen, bookingPrefill, closeBookingModal } = useToca()
  if (!bookingModalOpen) return null
  const formKey = `${bookingPrefill?.category ?? 'Hostel'}-${bookingPrefill?.unitId ?? 'none'}-${bookingPrefill?.serviceName ?? 'default'}-${bookingPrefill?.estimatedPrice ?? 115}`
  return (
    <BookingModalForm
      key={formKey}
      bookingPrefill={bookingPrefill}
      closeBookingModal={closeBookingModal}
    />
  )
}

function BookingModalForm({
  bookingPrefill,
  closeBookingModal,
}: {
  bookingPrefill: BookingPrefill | null
  closeBookingModal: () => void
}) {
  const {
    addReservation,
    reservations,
    accommodations,
    availabilityBlocks,
    apiConnected,
    navigate,
    notify,
  } = useToca()
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const initialCat = bookingPrefill?.category ?? 'Hostel'
  const initialUnitId = bookingPrefill?.unitId ?? defaultUnitForCategory(initialCat)
  const initialUnit = accommodations.find((u) => u.id === initialUnitId)

  const [guestName, setGuestName] = useState('')
  const [guestPhone, setGuestPhone] = useState('')
  const [guestEmail, setGuestEmail] = useState('')
  const [guestDocument, setGuestDocument] = useState('')
  const [tentsCount, setTentsCount] = useState(1)
  const [vehicleInfo, setVehicleInfo] = useState('')
  const [category, setCategory] = useState<Reservation['category']>(initialCat)
  const [selectedUnitId, setSelectedUnitId] = useState<AccommodationUnitId | ''>(
    initialUnitId ?? ''
  )
  const [serviceName, setServiceName] = useState(
    bookingPrefill?.serviceName ?? initialUnit?.name ?? 'Ninho da Gralha-Azul'
  )
  const [checkIn, setCheckIn] = useState('2026-12-20')
  const [checkOut, setCheckOut] = useState('2026-12-22')
  const [guests, setGuests] = useState(initialUnit ? Math.min(2, initialUnit.maxGuests) : 2)
  const [unitPrice, setUnitPrice] = useState(bookingPrefill?.estimatedPrice ?? 115)
  const [addPicnicBasket, setAddPicnicBasket] = useState(false)
  const [paymentMethod, setPaymentMethod] = useState<Reservation['paymentMethod']>('Pix')
  const [payDepositNow, setPayDepositNow] = useState(false)
  const [notes, setNotes] = useState(bookingPrefill?.notes ?? '')
  const [confirmed, setConfirmed] = useState<Reservation | null>(null)

  const activeUnit = selectedUnitId
    ? accommodations.find((u) => u.id === selectedUnitId)
    : undefined

  const isCampingCategory = category === 'Camping' || category === 'Wild Camping'

  const isAccommodationCategory = ['Hostel', 'Camping', 'Chalé', 'Wild Camping', 'Day Use'].includes(
    category
  )
  const isPerNightStay = ['Hostel', 'Camping', 'Chalé', 'Wild Camping'].includes(category)

  const maxAllowedGuests = activeUnit ? activeUnit.maxGuests : 30
  const safeGuests = Math.max(1, Math.min(guests, maxAllowedGuests))

  const nights =
    isPerNightStay && checkOut && checkIn && new Date(checkOut) > new Date(checkIn)
      ? Math.max(
          1,
          Math.round((new Date(checkOut).getTime() - new Date(checkIn).getTime()) / 86400000)
        )
      : 1

  const nightlyPrice = activeUnit ? calculateUnitNightlyPrice(activeUnit, safeGuests) : unitPrice

  const baseTotal = activeUnit
    ? isPerNightStay
      ? nightlyPrice * nights
      : nightlyPrice
    : category === 'Mountain Bakery / Evento' || category === 'Transfer'
      ? unitPrice
      : unitPrice * safeGuests

  const finalTotal = baseTotal + (addPicnicBasket ? 175 : 0)
  const depositAmount = Math.round(finalTotal * 0.5)

  // Use public PostgreSQL occupancy blocks when API is active (so non-admin guests see REAL availability without leaking PII)
  const occupancySource: Reservation[] = apiConnected
    ? availabilityBlocks.map((b, i) => ({
        id: `occ-${i}`,
        createdAt: b.checkIn,
        guestName: '',
        guestPhone: '',
        guestEmail: '',
        category: 'Hostel',
        unitId: b.unitId,
        serviceName: '',
        checkIn: b.checkIn,
        checkOut: b.checkOut,
        guests: b.guests,
        totalAmount: 0,
        paidAmount: 0,
        status: 'Confirmada',
        paymentStatus: 'Aguardando Sinal',
        paymentMethod: 'Pix',
      }))
    : reservations

  const availability = activeUnit
    ? checkUnitRangeAvailability(
        occupancySource,
        activeUnit,
        checkIn,
        isPerNightStay ? checkOut : undefined,
        safeGuests
      )
    : { available: true, remainingSpots: 99, conflictingDates: [] }

  const handleCategoryChange = (cat: Reservation['category']) => {
    setCategory(cat)
    const defUnit = defaultUnitForCategory(cat)
    if (defUnit) {
      const unitObj = accommodations.find((u) => u.id === defUnit)
      setSelectedUnitId(defUnit)
      if (unitObj) {
        setServiceName(unitObj.name)
        setGuests((g) => Math.min(g, unitObj.maxGuests))
        setUnitPrice(unitObj.basePrice)
      }
    } else {
      setSelectedUnitId('')
      setServiceName(cat)
    }
  }

  const handleUnitChange = (uid: AccommodationUnitId) => {
    setSelectedUnitId(uid)
    const unitObj = accommodations.find((u) => u.id === uid)
    if (unitObj) {
      setCategory(unitObj.reservationCategory)
      setServiceName(unitObj.name)
      setGuests((g) => Math.min(g, unitObj.maxGuests))
      setUnitPrice(unitObj.basePrice)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!availability.available || submitting) return
    setSubmitError(null)
    setSubmitting(true)

    const extraLabel =
      activeUnit?.id === 'chale-toca' && safeGuests > 3
        ? ` (R$ 500 base + ${safeGuests - 3}x R$ 100 extra)`
        : ''

    const fullService = `${activeUnit ? activeUnit.name : serviceName}${extraLabel}${
      addPicnicBasket ? ' + Cesta de Café 2 (10 itens + Tapete)' : ''
    }`

    try {
      const created = await addReservation({
        guestName: guestName.trim() || 'Visitante da Serra',
        guestPhone: guestPhone.trim() || '(54) 99999-0000',
        guestEmail: guestEmail.trim() || 'contato@visitante.com',
        guestDocument: guestDocument.trim(),
        category,
        unitId: activeUnit?.id,
        serviceName: fullService,
        checkIn,
        checkOut: isPerNightStay ? checkOut : undefined,
        guests: safeGuests,
        tentsCount: isCampingCategory ? tentsCount : 0,
        vehicleInfo: vehicleInfo.trim(),
        picnicMatStatus: addPicnicBasket ? 'Reservado' : 'Nenhum',
        totalAmount: finalTotal,
        paidAmount: payDepositNow ? depositAmount : 0,
        status: payDepositNow ? 'Confirmada' : 'Pendente',
        paymentStatus: payDepositNow ? 'Sinal 50% Pago' : 'Aguardando Sinal',
        paymentMethod,
        notes,
      })
      setConfirmed(created)
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Erro ao registrar reserva.'
      setSubmitError(msg)
      notify(msg, 'error')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F1813]/75 p-4 backdrop-blur-sm">
      <div className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-[#FBF9F5] shadow-2xl ring-1 ring-[#17231C]/15">
        <button
          type="button"
          onClick={closeBookingModal}
          className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-[#EDE6D8] text-[#17231C] transition hover:bg-[#DDD3C0]"
          aria-label="Fechar"
        >
          <X className="h-4 w-4" />
        </button>

        {confirmed ? (
          <div className="space-y-6 p-7 sm:p-9">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#3F5A45]/15 px-3.5 py-1.5 text-xs font-semibold text-[#2F4738]">
              <CheckCircle2 className="h-4 w-4" />
              Registrado no Banco de Reservas • Código {confirmed.id}
            </div>
            <div>
              <h3 className="font-editorial text-3xl font-bold text-[#17231C]">
                Reserva registrada no calendário!
              </h3>
              <p className="mt-2 text-sm text-[#1C1917]/75">
                A acomodação já foi bloqueada no <strong>Mapa de Ocupação</strong> do Banco de
                Reservas para evitar conflitos nas mesmas datas. Envie o resumo no WhatsApp para
                agilizar sua confirmação.
              </p>
            </div>

            <div className="grid gap-3 rounded-2xl border border-[#17231C]/10 bg-[#F6F2EA] p-5 text-sm sm:grid-cols-2">
              <div>
                <span className="text-xs text-[#1C1917]/55">Hóspede</span>
                <p className="font-semibold text-[#17231C]">{confirmed.guestName}</p>
              </div>
              <div>
                <span className="text-xs text-[#1C1917]/55">Acomodação / Experiência</span>
                <p className="font-semibold text-[#17231C]">{confirmed.serviceName}</p>
              </div>
              <div>
                <span className="text-xs text-[#1C1917]/55">Período / Pessoas</span>
                <p className="font-semibold text-[#17231C]">
                  {confirmed.checkIn}
                  {confirmed.checkOut ? ` → ${confirmed.checkOut}` : ''} • {confirmed.guests}{' '}
                  pessoa(s)
                </p>
              </div>
              <div>
                <span className="text-xs text-[#1C1917]/55">Valor Estimado</span>
                <p className="font-mono text-base font-bold text-[#A6651D]">
                  {formatBRL(confirmed.totalAmount)} ({confirmed.paymentStatus})
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <a
                href={buildWhatsAppUrl(
                  `Olá Toca da Onça! Acabei de registrar a reserva *${confirmed.id}* pelo site:\n• Nome: ${confirmed.guestName}\n• Acomodação/Serviço: ${confirmed.serviceName}\n• Data: ${confirmed.checkIn}${confirmed.checkOut ? ` a ${confirmed.checkOut}` : ''}\n• Pessoas: ${confirmed.guests}\n• Total estimado: ${formatBRL(confirmed.totalAmount)}\n• Obs: ${confirmed.notes || 'Sem observações'}`
                )}
                target="_blank"
                rel="noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#3F5A45] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#2F4738]"
              >
                <MessageCircle className="h-4 w-4" />
                Confirmar no WhatsApp
              </a>
              <button
                type="button"
                onClick={() => {
                  closeBookingModal()
                  navigate('gestao')
                }}
                className="rounded-xl border border-[#17231C]/20 bg-white px-4 py-3 text-sm font-semibold text-[#17231C] transition hover:bg-[#EDE6D8]"
              >
                Ver Mapa de Ocupação
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5 p-6 sm:p-8">
            <div>
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#C47D2B]">
                Reserva Direta • Controle por Quarto &amp; Leito
              </span>
              <h3 className="font-editorial mt-1 text-2xl font-bold text-[#17231C] sm:text-3xl">
                Garanta sua experiência na montanha
              </h3>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#17231C]">Categoria</label>
                <select
                  value={category}
                  onChange={(e) => handleCategoryChange(e.target.value as Reservation['category'])}
                  className="w-full rounded-xl border border-[#17231C]/15 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#C47D2B]"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              {isAccommodationCategory ? (
                <div>
                  <label className="mb-1 flex items-center gap-1 text-xs font-semibold text-[#17231C]">
                    <BedDouble className="h-3.5 w-3.5 text-[#C47D2B]" />
                    Quarto / Unidade
                  </label>
                  <select
                    value={selectedUnitId}
                    onChange={(e) => handleUnitChange(e.target.value as AccommodationUnitId)}
                    className="w-full rounded-xl border border-[#17231C]/15 bg-white px-3.5 py-2.5 text-sm font-medium outline-none focus:border-[#C47D2B]"
                  >
                    {accommodations.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name} — {u.bedsLabel}
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#17231C]">
                    Serviço / Roteiro
                  </label>
                  <input
                    type="text"
                    required
                    value={serviceName}
                    onChange={(e) => setServiceName(e.target.value)}
                    className="w-full rounded-xl border border-[#17231C]/15 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#C47D2B]"
                  />
                </div>
              )}
            </div>

            {/* Active Unit Specs & Chalé Tiered Rule Info */}
            {activeUnit && (
              <div className="rounded-2xl border border-[#17231C]/10 bg-[#F6F2EA] p-3.5 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-[#17231C]">
                    {activeUnit.name} • {activeUnit.bedsLabel}
                  </span>
                  <span className="rounded-full bg-[#17231C] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#DDA04B]">
                    Máx. {activeUnit.maxGuests} pessoa(s)
                  </span>
                </div>
                {activeUnit.id === 'chale-toca' && (
                  <p className="mt-1.5 text-[11px] text-[#A6651D]">
                    <strong>Tarifa Chalé:</strong> até 3 pessoas = R$ 500,00/diária • passando de 3
                    pessoas, + R$ 100,00/pessoa a mais (4p = R$ 600 • 5p = R$ 700).
                  </p>
                )}
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 flex items-center gap-1 text-xs font-semibold text-[#17231C]">
                  <Calendar className="h-3.5 w-3.5 text-[#C47D2B]" />
                  {isPerNightStay ? 'Check-in' : 'Data desejada'}
                </label>
                <input
                  type="date"
                  required
                  value={checkIn}
                  onChange={(e) => setCheckIn(e.target.value)}
                  className="w-full rounded-xl border border-[#17231C]/15 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#C47D2B]"
                />
              </div>
              {isPerNightStay && (
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#17231C]">
                    Check-out
                  </label>
                  <input
                    type="date"
                    value={checkOut}
                    min={checkIn}
                    onChange={(e) => setCheckOut(e.target.value)}
                    className="w-full rounded-xl border border-[#17231C]/15 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#C47D2B]"
                  />
                </div>
              )}
              <div>
                <label className="mb-1 flex items-center gap-1 text-xs font-semibold text-[#17231C]">
                  <Users className="h-3.5 w-3.5 text-[#C47D2B]" />
                  Pessoas {activeUnit ? `(máx. ${activeUnit.maxGuests})` : ''}
                </label>
                <div className="flex items-center justify-between rounded-xl border border-[#17231C]/15 bg-white px-2 py-1.5">
                  <button
                    type="button"
                    onClick={() => setGuests((g) => Math.max(1, g - 1))}
                    className="h-7 w-7 rounded-lg bg-[#EDE6D8] font-bold text-[#17231C]"
                  >
                    −
                  </button>
                  <span className="font-mono text-sm font-semibold">{safeGuests}</span>
                  <button
                    type="button"
                    onClick={() => setGuests((g) => Math.min(maxAllowedGuests, g + 1))}
                    className="h-7 w-7 rounded-lg bg-[#EDE6D8] font-bold text-[#17231C]"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            {/* Live Availability / Anti-Overbooking Alert */}
            {activeUnit && (
              <div
                className={`flex items-start gap-2.5 rounded-2xl border p-3.5 text-xs ${
                  availability.available
                    ? 'border-[#3F5A45]/25 bg-[#3F5A45]/10 text-[#2F4738]'
                    : 'border-red-300 bg-red-50 text-red-900'
                }`}
              >
                {availability.available ? (
                  <>
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#3F5A45]" />
                    <span>
                      <strong>Disponível nestas datas!</strong>{' '}
                      {activeUnit.exclusiveUnit
                        ? `${activeUnit.name} livre para reserva exclusiva.`
                        : `Restam ${availability.remainingSpots} vaga(s)/leito(s) livre(s) em ${activeUnit.name}.`}
                    </span>
                  </>
                ) : (
                  <>
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                    <span>
                      <strong>Indisponível em {availability.conflictingDates.join(', ')}:</strong>{' '}
                      {activeUnit.exclusiveUnit
                        ? `${activeUnit.name} já possui reserva neste período. Escolha outra data ou outro quarto (ex.: Refúgio da Curucaca ou Quarto Lobo-Guará).`
                        : `Restam apenas ${availability.remainingSpots} leito(s) neste quarto nas datas escolhidas.`}
                    </span>
                  </>
                )}
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#17231C]">Seu nome</label>
                <input
                  type="text"
                  required
                  placeholder="Ex.: Ana Paula"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  className="w-full rounded-xl border border-[#17231C]/15 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#C47D2B]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#17231C]">WhatsApp</label>
                <input
                  type="tel"
                  required
                  placeholder="(54) 99999-9999"
                  value={guestPhone}
                  onChange={(e) => setGuestPhone(e.target.value)}
                  className="w-full rounded-xl border border-[#17231C]/15 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#C47D2B]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#17231C]">E-mail</label>
                <input
                  type="email"
                  placeholder="voce@email.com"
                  value={guestEmail}
                  onChange={(e) => setGuestEmail(e.target.value)}
                  className="w-full rounded-xl border border-[#17231C]/15 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#C47D2B]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#17231C]">
                  CPF / Documento (p/ check-in)
                </label>
                <input
                  type="text"
                  placeholder="000.000.000-00 (opcional)"
                  value={guestDocument}
                  onChange={(e) => setGuestDocument(e.target.value)}
                  className="w-full rounded-xl border border-[#17231C]/15 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#C47D2B]"
                />
              </div>
            </div>

            {/* Camping / Overland specific details */}
            {isCampingCategory && (
              <div className="grid gap-4 rounded-2xl border border-[#3F5A45]/25 bg-[#3F5A45]/8 p-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#17231C]">
                    Nº de barracas
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={tentsCount}
                    onChange={(e) => setTentsCount(Math.max(1, Number(e.target.value)))}
                    className="w-full rounded-xl border border-[#17231C]/15 bg-white px-3 py-2 text-sm outline-none focus:border-[#C47D2B]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#17231C]">
                    Veículo / Overland / Barraca de Teto / Placa
                  </label>
                  <input
                    type="text"
                    placeholder="Ex.: Hilux 4x4 barraca de teto / Carro passeio"
                    value={vehicleInfo}
                    onChange={(e) => setVehicleInfo(e.target.value)}
                    className="w-full rounded-xl border border-[#17231C]/15 bg-white px-3 py-2 text-sm outline-none focus:border-[#C47D2B]"
                  />
                </div>
              </div>
            )}

            <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-[#C47D2B]/30 bg-[#F9EEDB]/60 p-3.5">
              <input
                type="checkbox"
                checked={addPicnicBasket}
                onChange={(e) => setAddPicnicBasket(e.target.checked)}
                className="mt-1 h-4 w-4 accent-[#C47D2B]"
              />
              <div className="text-xs">
                <span className="font-semibold text-[#17231C]">
                  Adicionar Cesta de Café Clássica (10 itens) + Empréstimo de Tapete p/ Piquenique no
                  Cânion
                </span>
                <p className="text-[#1C1917]/70">
                  + {formatBRL(175)} • Pães artesanais, bolos, geleias e mel da borda.
                </p>
              </div>
            </label>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#17231C]">
                  Forma de pagamento
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) =>
                    setPaymentMethod(e.target.value as Reservation['paymentMethod'])
                  }
                  className="w-full rounded-xl border border-[#17231C]/15 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#C47D2B]"
                >
                  <option value="Pix">Pix (sinal 50%)</option>
                  <option value="Cartão">Cartão de Crédito</option>
                  <option value="Transferência">Transferência Bancária</option>
                  <option value="No Local">Combinar / No Local</option>
                </select>
              </div>
              <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-[#17231C]/10 bg-white px-3.5 py-2.5 text-xs">
                <input
                  type="checkbox"
                  checked={payDepositNow}
                  onChange={(e) => setPayDepositNow(e.target.checked)}
                  className="h-4 w-4 accent-[#3F5A45]"
                />
                <span>Simular sinal de 50% já pago ({formatBRL(depositAmount)}) no Financeiro</span>
              </label>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#17231C]">
                Observações (idade da criança, chegada, restrições, 4x4...)
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Conte detalhes para deixarmos o quarto pronto para você..."
                className="w-full rounded-xl border border-[#17231C]/15 bg-white px-3.5 py-2 text-sm outline-none focus:border-[#C47D2B]"
              />
            </div>

            {submitError && (
              <div className="rounded-xl border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-900">
                {submitError}
              </div>
            )}

            <div className="flex flex-col items-start justify-between gap-4 rounded-2xl bg-[#17231C] p-5 text-[#F6F2EA] sm:flex-row sm:items-center">
              <div>
                <div className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[#DDA04B]">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  {isPerNightStay
                    ? `${formatBRL(nightlyPrice)}/diária × ${nights} diária${nights > 1 ? 's' : ''}`
                    : 'Total estimado'}
                </div>
                <p className="font-editorial text-2xl font-bold">{formatBRL(finalTotal)}</p>
                <p className="text-[11px] text-[#EDE6D8]/70">
                  Sinal de confirmação: {formatBRL(depositAmount)}
                </p>
              </div>
              <button
                type="submit"
                disabled={!availability.available || submitting}
                className="w-full rounded-xl bg-[#C47D2B] px-6 py-3 text-sm font-semibold text-white shadow transition hover:bg-[#DDA04B] hover:text-[#17231C] disabled:cursor-not-allowed disabled:opacity-45 sm:w-auto"
              >
                {submitting
                  ? 'Salvando...'
                  : availability.available
                    ? 'Confirmar Pré-Reserva'
                    : 'Data Indisponível'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
