import { MessageCircle, ShoppingBag, Trash2, X } from 'lucide-react'
import { useState } from 'react'
import { useToca } from '../context/TocaContext'
import { buildWhatsAppUrl, formatBRL } from '../data/tocaData'

export function CartDrawer() {
  const {
    cart,
    cartOpen,
    setCartOpen,
    updateCartQty,
    removeFromCart,
    clearCart,
    cartTotal,
    addReservation,
    navigate,
  } = useToca()

  const [customerName, setCustomerName] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [deliveryMode, setDeliveryMode] = useState<'retirar' | 'hospedagem' | 'envio'>('retirar')

  if (!cartOpen) return null

  const summaryText = cart
    .map((item) => `• ${item.quantity}x ${item.name}${item.meta ? ` (${item.meta})` : ''} — ${formatBRL(item.price * item.quantity)}`)
    .join('\n')

  const handleCheckout = async () => {
    if (cart.length === 0) return
    const deliveryLabel =
      deliveryMode === 'retirar'
        ? 'Retirada na Toca da Onça'
        : deliveryMode === 'hospedagem'
          ? 'Entregar no meu Chalé / Hostel / Camping'
          : 'Envio / Encomenda (combinar frete)'

    await addReservation({
      guestName: customerName.trim() || 'Pedido Loja / Cardápio',
      guestPhone: customerPhone.trim() || '(54) 99705-5661',
      guestEmail: 'pedido@tocadaonca.com.br',
      category: 'Loja / Mel',
      serviceName: `Pedido (${cart.length} itens): ${cart.map((c) => `${c.quantity}x ${c.name}`).join(', ')}`,
      checkIn: new Date().toISOString().slice(0, 10),
      guests: 1,
      totalAmount: cartTotal,
      paidAmount: 0,
      status: 'Pendente',
      paymentStatus: 'Aguardando Sinal',
      paymentMethod: 'Pix',
      notes: `${deliveryLabel}${cart.some((c) => c.meta) ? ' | ' + cart.filter((c) => c.meta).map((c) => c.meta).join(' ; ') : ''}`,
    })

    const url = buildWhatsAppUrl(
      `Olá Toca da Onça! Segue meu pedido pelo site:\n\n${summaryText}\n\n*Total: ${formatBRL(cartTotal)}*\nCliente: ${customerName || 'A informar'}\nModalidade: ${deliveryLabel}`
    )
    clearCart()
    setCartOpen(false)
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-[#0F1813]/65 backdrop-blur-sm">
      <div className="flex h-full w-full max-w-md flex-col bg-[#FBF9F5] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#17231C]/10 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#C47D2B]" />
            <div>
              <h3 className="font-editorial text-lg font-bold text-[#17231C]">Sua Sacola da Toca</h3>
              <p className="text-xs text-[#1C1917]/60">Loja da Toca • Mountain Bakery • Mel • Cestas</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#EDE6D8] text-[#17231C]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#EDE6D8] text-[#55765C]">
                <ShoppingBag className="h-7 w-7" />
              </div>
              <p className="font-editorial mt-4 text-xl font-bold text-[#17231C]">
                Sua sacola está vazia
              </p>
              <p className="mt-1 max-w-xs text-xs text-[#1C1917]/65">
                Monte sua Cesta de Café para o cânion, peça delícias da Mountain Bakery ou garanta o
                Mel da Borda dos Cânions.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setCartOpen(false)
                    navigate('cardapio')
                  }}
                  className="rounded-xl bg-[#17231C] px-4 py-2 text-xs font-semibold text-white"
                >
                  Montar Cesta de Café
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCartOpen(false)
                    navigate('loja')
                  }}
                  className="rounded-xl border border-[#17231C]/20 px-4 py-2 text-xs font-semibold text-[#17231C]"
                >
                  Ir para a Loja
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {cart.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl border border-[#17231C]/10 bg-white p-3.5 shadow-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="font-mono text-[10px] uppercase tracking-wider text-[#55765C]">
                        {item.brand}
                      </span>
                      <h4 className="text-sm font-semibold text-[#17231C]">{item.name}</h4>
                      {item.meta && (
                        <p className="mt-1 text-[11px] leading-snug text-[#1C1917]/65">{item.meta}</p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.id)}
                      className="text-[#1C1917]/40 transition hover:text-[#8D3F26]"
                      aria-label="Remover item"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    <div className="inline-flex items-center gap-2 rounded-lg bg-[#F6F2EA] p-1">
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.id, item.quantity - 1)}
                        className="h-6 w-6 rounded bg-white text-xs font-bold shadow-xs"
                      >
                        −
                      </button>
                      <span className="min-w-5 text-center font-mono text-xs font-semibold">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.id, item.quantity + 1)}
                        className="h-6 w-6 rounded bg-white text-xs font-bold shadow-xs"
                      >
                        +
                      </button>
                    </div>
                    <span className="font-mono text-sm font-bold text-[#17231C]">
                      {formatBRL(item.price * item.quantity)}
                    </span>
                  </div>
                </div>
              ))}

              <div className="mt-5 space-y-3 rounded-2xl border border-[#17231C]/10 bg-[#F6F2EA] p-4">
                <p className="text-xs font-semibold text-[#17231C]">Dados rápidos para o pedido</p>
                <input
                  type="text"
                  placeholder="Seu nome"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full rounded-xl border border-[#17231C]/15 bg-white px-3 py-2 text-xs outline-none focus:border-[#C47D2B]"
                />
                <input
                  type="tel"
                  placeholder="Seu WhatsApp"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="w-full rounded-xl border border-[#17231C]/15 bg-white px-3 py-2 text-xs outline-none focus:border-[#C47D2B]"
                />
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { id: 'retirar', label: 'Retirar na Toca' },
                    { id: 'hospedagem', label: 'No meu Chalé' },
                    { id: 'envio', label: 'Frete / Envio' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setDeliveryMode(opt.id as 'retirar' | 'hospedagem' | 'envio')}
                      className={`rounded-lg px-2 py-1.5 text-[11px] font-medium transition ${
                        deliveryMode === opt.id
                          ? 'bg-[#17231C] text-white'
                          : 'bg-white text-[#1C1917]/75'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {cart.length > 0 && (
          <div className="border-t border-[#17231C]/10 bg-white p-5">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm text-[#1C1917]/70">Total do pedido</span>
              <span className="font-editorial text-2xl font-bold text-[#17231C]">
                {formatBRL(cartTotal)}
              </span>
            </div>
            <button
              type="button"
              onClick={handleCheckout}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#3F5A45] py-3 text-sm font-semibold text-white transition hover:bg-[#2F4738]"
            >
              <MessageCircle className="h-4 w-4" />
              Registrar Pedido &amp; Enviar no WhatsApp
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
