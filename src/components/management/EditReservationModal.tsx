import { Calculator, Save, X } from 'lucide-react'
import { useState } from 'react'
import { useToca } from '../../context/TocaContext'
import { calculateUnitNightlyPrice, formatBRL } from '../../data/tocaData'
import type { AccommodationUnitId, PicnicMatStatus, Reservation, ReservationStatus } from '../../types'

export function EditReservationModal({
  reservation,
  onClose,
}: {
  reservation: Reservation
  onClose: () => void
}) {
  const { accommodations, updateReservation, notify } = useToca()

  const [guestName, setGuestName] = useState(reservation.guestName)
  const [guestPhone, setGuestPhone] = useState(reservation.guestPhone)
  const [guestEmail, setGuestEmail] = useState(reservation.guestEmail)
  const [guestDocument, setGuestDocument] = useState(reservation.guestDocument ?? '')
  const [unitId, setUnitId] = useState<AccommodationUnitId | ''>(reservation.unitId ?? '')
  const [serviceName, setServiceName] = useState(reservation.serviceName)
  const [checkIn, setCheckIn] = useState(reservation.checkIn)
  const [checkOut, setCheckOut] = useState(reservation.checkOut ?? '')
  const [guests, setGuests] = useState(reservation.guests)
  const [tentsCount, setTentsCount] = useState(reservation.tentsCount ?? 0)
  const [vehicleInfo, setVehicleInfo] = useState(reservation.vehicleInfo ?? '')
  const [picnicMatStatus, setPicnicMatStatus] = useState<PicnicMatStatus>(
    reservation.picnicMatStatus ?? 'Nenhum'
  )
  const [totalAmount, setTotalAmount] = useState(String(reservation.totalAmount))
  const [status, setStatus] = useState<ReservationStatus>(reservation.status)
  const [notes, setNotes] = useState(reservation.notes ?? '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const selectedUnit = unitId ? accommodations.find((u) => u.id === unitId) : undefined

  const handleRecalc = () => {
    if (!selectedUnit) return
    const nights =
      checkOut && checkIn && new Date(checkOut) > new Date(checkIn)
        ? Math.max(
            1,
            Math.round((new Date(checkOut).getTime() - new Date(checkIn).getTime()) / 86400000)
          )
        : 1
    const nightly = calculateUnitNightlyPrice(selectedUnit, guests)
    const itemsSum = (reservation.items ?? []).reduce(
      (acc, i) => acc + i.quantity * i.unitPrice,
      0
    )
    const total =
      selectedUnit.id === 'day-use' ? nightly + itemsSum : nightly * nights + itemsSum
    setTotalAmount(String(total))
    notify(
      `Recalculado: ${formatBRL(nightly)}/dia × ${nights} + ${formatBRL(itemsSum)} comanda = ${formatBRL(total)}`,
      'info'
    )
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSaving(true)
    try {
      await updateReservation(reservation.id, {
        guestName,
        guestPhone,
        guestEmail,
        guestDocument,
        unitId: unitId || undefined,
        category: selectedUnit ? selectedUnit.reservationCategory : reservation.category,
        serviceName,
        checkIn,
        checkOut: checkOut || undefined,
        guests: Math.max(1, guests),
        tentsCount: Math.max(0, tentsCount),
        vehicleInfo,
        picnicMatStatus,
        totalAmount: Math.max(0, Number(totalAmount) || 0),
        status,
        notes,
      })
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao atualizar reserva.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F1813]/75 p-4 backdrop-blur-sm">
      <div className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-[#FBF9F5] p-6 shadow-2xl sm:p-8">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-[#EDE6D8] text-[#17231C]"
        >
          <X className="h-4 w-4" />
        </button>

        <span className="font-mono text-[11px] uppercase tracking-widest text-[#C47D2B]">
          Editar Reserva • {reservation.id}
        </span>
        <h2 className="font-editorial mt-1 text-2xl font-bold text-[#17231C]">
          Ajustar hospedagem, camping e check-in
        </h2>

        {error && (
          <div className="mt-4 rounded-xl border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-900">
            {error}
          </div>
        )}

        <form onSubmit={handleSave} className="mt-5 space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#17231C]">Hóspede</label>
              <input
                type="text"
                required
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                className="w-full rounded-xl border border-[#17231C]/15 bg-white px-3 py-2 text-xs outline-none focus:border-[#C47D2B]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#17231C]">WhatsApp</label>
              <input
                type="tel"
                value={guestPhone}
                onChange={(e) => setGuestPhone(e.target.value)}
                className="w-full rounded-xl border border-[#17231C]/15 bg-white px-3 py-2 text-xs outline-none focus:border-[#C47D2B]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#17231C]">E-mail</label>
              <input
                type="email"
                value={guestEmail}
                onChange={(e) => setGuestEmail(e.target.value)}
                className="w-full rounded-xl border border-[#17231C]/15 bg-white px-3 py-2 text-xs outline-none focus:border-[#C47D2B]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#17231C]">
                CPF / Documento (Check-in)
              </label>
              <input
                type="text"
                placeholder="000.000.000-00"
                value={guestDocument}
                onChange={(e) => setGuestDocument(e.target.value)}
                className="w-full rounded-xl border border-[#17231C]/15 bg-white px-3 py-2 text-xs outline-none focus:border-[#C47D2B]"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#17231C]">
                Quarto / Unidade vinculada
              </label>
              <select
                value={unitId}
                onChange={(e) => {
                  const val = e.target.value as AccommodationUnitId | ''
                  setUnitId(val)
                  const found = accommodations.find((u) => u.id === val)
                  if (found) setServiceName(found.name)
                }}
                className="w-full rounded-xl border border-[#17231C]/15 bg-white px-3 py-2 text-xs outline-none focus:border-[#C47D2B]"
              >
                <option value="">Sem unidade física (Serviço / Evento / Loja)</option>
                {accommodations.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name} (máx. {u.maxGuests}p)
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#17231C]">
                Descrição do serviço
              </label>
              <input
                type="text"
                required
                value={serviceName}
                onChange={(e) => setServiceName(e.target.value)}
                className="w-full rounded-xl border border-[#17231C]/15 bg-white px-3 py-2 text-xs outline-none focus:border-[#C47D2B]"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#17231C]">Check-in</label>
              <input
                type="date"
                required
                value={checkIn}
                onChange={(e) => setCheckIn(e.target.value)}
                className="w-full rounded-xl border border-[#17231C]/15 bg-white px-3 py-2 text-xs outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#17231C]">Check-out</label>
              <input
                type="date"
                value={checkOut}
                onChange={(e) => setCheckOut(e.target.value)}
                className="w-full rounded-xl border border-[#17231C]/15 bg-white px-3 py-2 text-xs outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#17231C]">Pessoas</label>
              <input
                type="number"
                min={1}
                max={30}
                value={guests}
                onChange={(e) => setGuests(Number(e.target.value))}
                className="w-full rounded-xl border border-[#17231C]/15 bg-white px-3 py-2 text-xs outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#17231C]">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as ReservationStatus)}
                className="w-full rounded-xl border border-[#17231C]/15 bg-white px-3 py-2 text-xs outline-none"
              >
                <option value="Pendente">Pendente</option>
                <option value="Confirmada">Confirmada</option>
                <option value="Check-in">Check-in</option>
                <option value="Concluída">Concluída</option>
                <option value="Cancelada">Cancelada</option>
              </select>
            </div>
          </div>

          {/* Camping & Piquenique specific controls */}
          <div className="grid gap-3 rounded-2xl border border-[#3F5A45]/20 bg-[#3F5A45]/8 p-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#17231C]">
                Nº de barracas (Camping)
              </label>
              <input
                type="number"
                min={0}
                max={15}
                value={tentsCount}
                onChange={(e) => setTentsCount(Number(e.target.value))}
                className="w-full rounded-xl border border-[#17231C]/15 bg-white px-3 py-2 text-xs outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#17231C]">
                Veículo / Overland / Placa
              </label>
              <input
                type="text"
                placeholder="Ex.: Hilux 4x4 • ABC-1D23"
                value={vehicleInfo}
                onChange={(e) => setVehicleInfo(e.target.value)}
                className="w-full rounded-xl border border-[#17231C]/15 bg-white px-3 py-2 text-xs outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#17231C]">
                Tapete de Piquenique
              </label>
              <select
                value={picnicMatStatus}
                onChange={(e) => setPicnicMatStatus(e.target.value as PicnicMatStatus)}
                className="w-full rounded-xl border border-[#17231C]/15 bg-white px-3 py-2 text-xs outline-none"
              >
                <option value="Nenhum">Não solicitado</option>
                <option value="Reservado">Reservado (aguardando retirada)</option>
                <option value="Emprestado">Emprestado no cânion</option>
                <option value="Devolvido">Devolvido OK</option>
              </select>
            </div>
          </div>

          <div className="grid items-end gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#17231C]">
                Valor total da reserva + comanda (R$)
              </label>
              <input
                type="number"
                min={0}
                step="0.01"
                value={totalAmount}
                onChange={(e) => setTotalAmount(e.target.value)}
                className="w-full rounded-xl border border-[#17231C]/15 bg-white px-3 py-2 font-mono text-sm font-bold outline-none focus:border-[#C47D2B]"
              />
            </div>
            {selectedUnit && (
              <button
                type="button"
                onClick={handleRecalc}
                className="inline-flex h-[38px] items-center justify-center gap-1.5 rounded-xl border border-[#C47D2B]/40 bg-[#F9EEDB] px-3 text-xs font-semibold text-[#A6651D] hover:bg-[#C47D2B] hover:text-white"
              >
                <Calculator className="h-3.5 w-3.5" />
                Recalcular tarifa pela unidade
              </button>
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#17231C]">Observações</label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded-xl border border-[#17231C]/15 bg-white px-3 py-2 text-xs outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[#17231C]/15 bg-white px-4 py-2.5 text-xs font-semibold text-[#17231C]"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#17231C] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#C47D2B] disabled:opacity-50"
            >
              <Save className="h-3.5 w-3.5" />
              {saving ? 'Salvando...' : 'Salvar Alterações'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
