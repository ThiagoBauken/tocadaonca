import { CheckCircle2, Plus, Receipt, Trash2, X } from 'lucide-react'
import { useState } from 'react'
import { useToca } from '../../context/TocaContext'
import { formatBRL } from '../../data/tocaData'
import type { Reservation } from '../../types'

const QUICK_PEGUE_E_PAGUE = [
  { label: 'Pizza 4 Sabores (Grande)', price: 78 },
  { label: 'Pizza Individual', price: 44 },
  { label: 'Pão de Queijo (6 un)', price: 22 },
  { label: 'Quiche (Alho-Poró / Calabresa)', price: 26 },
  { label: 'Bolo Caseiro (fatia)', price: 18 },
  { label: 'Pão Sourdough / Focaccia', price: 34 },
  { label: 'Geleia Artesanal 240g', price: 29 },
  { label: 'Mel Bracatinga 500g', price: 68 },
  { label: 'Cesta Café 2 (10 itens)', price: 175 },
  { label: 'Vinho de Altitude', price: 115 },
  { label: 'Espumante Brut', price: 135 },
]

export function ComandaDrawer({
  reservation,
  onClose,
}: {
  reservation: Reservation
  onClose: () => void
}) {
  const { addReservationItem, deleteReservationItem, registerReservationPayment } = useToca()
  const [desc, setDesc] = useState('')
  const [qty, setQty] = useState('1')
  const [unitPrice, setUnitPrice] = useState('')
  const [payMethod, setPayMethod] = useState<'Pix' | 'Cartão' | 'Dinheiro'>('Pix')
  const [busy, setBusy] = useState(false)

  const items = reservation.items ?? []
  const itemsTotal = items.reduce((acc, i) => acc + i.quantity * i.unitPrice, 0)
  const remaining = Math.max(0, reservation.totalAmount - reservation.paidAmount)

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    const price = Number(unitPrice)
    if (!desc.trim() || !price || price <= 0) return
    setBusy(true)
    try {
      await addReservationItem(reservation.id, {
        description: desc.trim(),
        quantity: Math.max(1, Number(qty) || 1),
        unitPrice: price,
      })
      setDesc('')
      setQty('1')
      setUnitPrice('')
    } finally {
      setBusy(false)
    }
  }

  const handleQuickAdd = async (label: string, price: number) => {
    setBusy(true)
    try {
      await addReservationItem(reservation.id, {
        description: label,
        quantity: 1,
        unitPrice: price,
      })
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-[#0F1813]/70 backdrop-blur-sm">
      <div className="flex h-full w-full max-w-lg flex-col bg-[#FBF9F5] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#17231C]/10 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <Receipt className="h-5 w-5 text-[#C47D2B]" />
            <div>
              <h3 className="font-editorial text-lg font-bold text-[#17231C]">
                Comanda — {reservation.guestName}
              </h3>
              <p className="font-mono text-[11px] text-[#55765C]">
                {reservation.id} • {reservation.serviceName}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#EDE6D8] text-[#17231C]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          {/* Quick Pegue e Pague buttons */}
          <div>
            <p className="mb-2 font-mono text-[10px] font-bold uppercase tracking-wider text-[#55765C]">
              Atalho Rápido — Pegue e Pague / Bakery / Mel
            </p>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_PEGUE_E_PAGUE.map((q) => (
                <button
                  key={q.label}
                  type="button"
                  disabled={busy}
                  onClick={() => handleQuickAdd(q.label, q.price)}
                  className="rounded-xl border border-[#17231C]/12 bg-white px-2.5 py-1.5 text-[11px] font-medium text-[#17231C] transition hover:border-[#C47D2B] hover:bg-[#F9EEDB] disabled:opacity-50"
                >
                  + {q.label} <strong className="font-mono text-[#A6651D]">{formatBRL(q.price)}</strong>
                </button>
              ))}
            </div>
          </div>

          {/* Custom consumption form */}
          <form
            onSubmit={handleAdd}
            className="space-y-2.5 rounded-2xl border border-[#17231C]/10 bg-[#F6F2EA] p-4"
          >
            <p className="text-xs font-bold text-[#17231C]">Lançar item personalizado na comanda</p>
            <input
              type="text"
              required
              placeholder="Ex.: 2 cervejas artesanais / Aluguel saco de dormir"
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              className="w-full rounded-xl border border-[#17231C]/15 bg-white px-3 py-2 text-xs outline-none focus:border-[#C47D2B]"
            />
            <div className="grid grid-cols-3 gap-2">
              <input
                type="number"
                min={1}
                value={qty}
                onChange={(e) => setQty(e.target.value)}
                placeholder="Qtd"
                className="rounded-xl border border-[#17231C]/15 bg-white px-3 py-2 text-xs outline-none"
              />
              <input
                type="number"
                required
                min={1}
                step="0.01"
                value={unitPrice}
                onChange={(e) => setUnitPrice(e.target.value)}
                placeholder="Valor unit. (R$)"
                className="rounded-xl border border-[#17231C]/15 bg-white px-3 py-2 text-xs outline-none"
              />
              <button
                type="submit"
                disabled={busy}
                className="inline-flex items-center justify-center gap-1 rounded-xl bg-[#17231C] px-3 py-2 text-xs font-semibold text-white hover:bg-[#C47D2B] disabled:opacity-50"
              >
                <Plus className="h-3.5 w-3.5" />
                Lançar
              </button>
            </div>
          </form>

          {/* Items list */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#55765C]">
                Consumos lançados ({items.length})
              </p>
              <span className="font-mono text-xs font-bold text-[#17231C]">
                Subtotal consumos: {formatBRL(itemsTotal)}
              </span>
            </div>

            {items.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-[#17231C]/15 bg-white p-5 text-center text-xs text-[#1C1917]/55">
                Nenhum consumo extra lançado nesta hospedagem ainda.
              </p>
            ) : (
              <div className="space-y-2">
                {items.map((it) => (
                  <div
                    key={it.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[#17231C]/10 bg-white px-3.5 py-2.5"
                  >
                    <div>
                      <p className="text-xs font-semibold text-[#17231C]">
                        <span className="font-mono text-[#A6651D]">{it.quantity}×</span>{' '}
                        {it.description}
                      </p>
                      <p className="font-mono text-[10px] text-[#55765C]">
                        {formatBRL(it.unitPrice)} cada
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[#17231C]">
                        {formatBRL(it.quantity * it.unitPrice)}
                      </span>
                      <button
                        type="button"
                        onClick={() => deleteReservationItem(reservation.id, it.id)}
                        className="text-[#1C1917]/40 hover:text-red-600"
                        title="Remover consumo"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer Settlement */}
        <div className="space-y-3 border-t border-[#17231C]/10 bg-[#17231C] p-5 text-[#F6F2EA]">
          <div className="grid grid-cols-3 gap-2 text-center font-mono text-xs">
            <div className="rounded-xl bg-white/8 p-2">
              <span className="block text-[10px] text-[#EDE6D8]/65">Total Geral</span>
              <strong>{formatBRL(reservation.totalAmount)}</strong>
            </div>
            <div className="rounded-xl bg-white/8 p-2">
              <span className="block text-[10px] text-[#86B892]">Já Pago</span>
              <strong>{formatBRL(reservation.paidAmount)}</strong>
            </div>
            <div className="rounded-xl bg-[#C47D2B]/25 p-2">
              <span className="block text-[10px] text-[#DDA04B]">Saldo Aberto</span>
              <strong className="text-[#DDA04B]">{formatBRL(remaining)}</strong>
            </div>
          </div>

          {remaining > 0 && (
            <div className="flex gap-2">
              <select
                value={payMethod}
                onChange={(e) => setPayMethod(e.target.value as 'Pix' | 'Cartão' | 'Dinheiro')}
                className="rounded-xl border border-white/15 bg-white/10 px-3 py-2.5 text-xs text-white outline-none"
              >
                <option value="Pix" className="text-[#17231C]">Pix</option>
                <option value="Cartão" className="text-[#17231C]">Cartão</option>
                <option value="Dinheiro" className="text-[#17231C]">Dinheiro</option>
              </select>
              <button
                type="button"
                onClick={() => registerReservationPayment(reservation.id, remaining, payMethod)}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#3F5A45] py-2.5 text-xs font-semibold text-white transition hover:bg-[#55765C]"
              >
                <CheckCircle2 className="h-4 w-4" />
                Quitar Saldo ({formatBRL(remaining)}) no Financeiro
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
