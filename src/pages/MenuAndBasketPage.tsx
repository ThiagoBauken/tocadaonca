import {
  Check,
  Coffee,
  Plus,
  ShoppingBag,
  Sparkles,
  Utensils,
  Wand2,
  Wine,
} from 'lucide-react'
import { useState } from 'react'
import { useToca } from '../context/TocaContext'
import {
  BASKET_ADDONS,
  BASKET_CATALOG,
  BASKET_TIERS,
  MENU_ITEMS,
  formatBRL,
} from '../data/tocaData'
import type { BasketTier, MenuCategory } from '../types'

const MENU_CATEGORIES: ('Todos' | MenuCategory)[] = [
  'Todos',
  'Pizza',
  'Bolos',
  'Quiches',
  'Pão de Queijo',
  'Geleias',
  'Pães & Focaccia',
]

const BASKET_GROUPS = [
  'Pães & Focaccia',
  'Bolos & Quiches',
  'Geleias, Mel & Queijos',
  'Salgados & Frutas',
  'Bebidas Quentes & Sucos',
] as const

export function MenuAndBasketPage() {
  const { addToCart, setCartOpen, openBookingModal, notify } = useToca()

  // Basket Builder state
  const [selectedTier, setSelectedTier] = useState<BasketTier>(BASKET_TIERS[1]) // Default: Cesta 2 (10 itens)
  const [itemCounts, setItemCounts] = useState<Record<string, number>>({
    'b-pao-rustico': 1,
    'b-croissant': 1,
    'b-pao-queijo': 1,
    'b-mel-borda': 1,
    'b-queijo-serrano': 1,
    'b-cafe-especial': 1,
  })
  const [selectedAddons, setSelectedAddons] = useState<string[]>([])
  const [borrowPicnicMat, setBorrowPicnicMat] = useState(true)

  // Cardápio Pegue e Pague state
  const [activeMenuCat, setActiveMenuCat] = useState<'Todos' | MenuCategory>('Todos')
  const [selectedFlavors, setSelectedFlavors] = useState<Record<string, string>>({})

  const totalSelectedItems = Object.values(itemCounts).reduce((a, b) => a + b, 0)
  const remainingSlots = Math.max(0, selectedTier.maxItems - totalSelectedItems)
  const fillPct = Math.min(100, Math.round((totalSelectedItems / selectedTier.maxItems) * 100))

  const addonsTotal = selectedAddons.reduce((acc, id) => {
    const found = BASKET_ADDONS.find((a) => a.id === id)
    return acc + (found?.price ?? 0)
  }, 0)

  const basketGrandTotal = selectedTier.basePrice + addonsTotal

  const changeTier = (tier: BasketTier) => {
    setSelectedTier(tier)
    // Trim excess if switching to smaller basket
    let running = 0
    const next: Record<string, number> = {}
    for (const [id, qty] of Object.entries(itemCounts)) {
      if (qty <= 0) continue
      const allowed = Math.min(qty, Math.max(0, tier.maxItems - running))
      if (allowed > 0) {
        next[id] = allowed
        running += allowed
      }
    }
    setItemCounts(next)
  }

  const adjustItem = (id: string, delta: number) => {
    setItemCounts((prev) => {
      const current = prev[id] ?? 0
      if (delta > 0 && totalSelectedItems >= selectedTier.maxItems) {
        notify(`A ${selectedTier.name} comporta até ${selectedTier.maxItems} itens. Troque de cesta ou remova um item.`, 'info')
        return prev
      }
      const nextVal = Math.max(0, current + delta)
      const next = { ...prev }
      if (nextVal === 0) delete next[id]
      else next[id] = nextVal
      return next
    })
  }

  const applyLiviaSuggestion = () => {
    const presetOrder = [
      'b-pao-rustico',
      'b-croissant',
      'b-focaccia',
      'b-pao-queijo',
      'b-queijo-serrano',
      'b-mel-borda',
      'b-geleia-amora',
      'b-cafe-especial',
      'b-bolo-cenoura',
      'b-quiche-alho',
      'b-suco-uva',
      'b-frutas-estacao',
      'b-embutidos',
      'b-manteiga-ervas',
      'b-bolo-milho',
    ]
    const next: Record<string, number> = {}
    presetOrder.slice(0, selectedTier.maxItems).forEach((id) => {
      next[id] = 1
    })
    setItemCounts(next)
    notify(`Cesta preenchida com ${selectedTier.maxItems} favoritos da Mountain Bakery!`)
  }

  const toggleAddon = (id: string) => {
    setSelectedAddons((prev) =>
      prev.includes(id) ? prev.filter((a) => a !== id) : [...prev, id]
    )
  }

  const buildBasketSummary = () => {
    const picked = Object.entries(itemCounts)
      .filter(([, q]) => q > 0)
      .map(([id, q]) => {
        const item = BASKET_CATALOG.find((b) => b.id === id)
        return `${q}x ${item?.name ?? id}`
      })
      .join(', ')

    const addonsText = selectedAddons
      .map((id) => BASKET_ADDONS.find((a) => a.id === id)?.name)
      .filter(Boolean)
      .join(', ')

    return `Itens (${totalSelectedItems}/${selectedTier.maxItems}): ${picked}${
      addonsText ? ` | Adicionais: ${addonsText}` : ''
    }${borrowPicnicMat ? ' | + Empréstimo Tapete p/ Piquenique no Cânion (cortesia)' : ''}`
  }

  const handleAddBasketToCart = () => {
    if (totalSelectedItems === 0) {
      notify('Escolha ao menos 1 item para montar sua cesta!', 'info')
      return
    }
    addToCart({
      id: `custom-${selectedTier.id}-${Date.now()}`,
      name: `${selectedTier.name} (${totalSelectedItems} itens)`,
      brand: 'Cesta de Café • Toca da Onça',
      price: basketGrandTotal,
      meta: buildBasketSummary(),
    })
    setCartOpen(true)
  }

  const handleReserveBasket = () => {
    openBookingModal({
      category: 'Cesta de Café',
      serviceName: `${selectedTier.name}${selectedAddons.length > 0 ? ' + Vinho/Espumante' : ''}`,
      estimatedPrice: basketGrandTotal,
      notes: buildBasketSummary(),
    })
  }

  const filteredMenu =
    activeMenuCat === 'Todos'
      ? MENU_ITEMS
      : MENU_ITEMS.filter((m) => m.category === activeMenuCat)

  return (
    <div className="pb-20">
      {/* HEADER */}
      <section className="relative overflow-hidden bg-[#17231C] py-16 text-[#F6F2EA] sm:py-20">
        <img
          src="/images/cesta-piquenique.jpg"
          alt="Cesta de café da manhã no tapete de piquenique no cânion"
          className="absolute inset-0 h-full w-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0F1813]/95 via-[#17231C]/80 to-[#17231C]/50" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#DDA04B]">
            Pegue e Pague • Cardápio • Piquenique na Borda
          </span>
          <h1 className="font-editorial mt-2 max-w-3xl text-4xl font-bold leading-tight sm:text-5xl">
            Monte sua Cesta de Café &amp; Cardápio Pegue e Pague
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-[#EDE6D8]/85 sm:text-base">
            Escolha os itens da sua cesta com controle de quantidade (8, 10 ou 15 itens), adicione
            vinhos ou espumantes da serra e aproveite nosso empréstimo gratuito de tapete para
            piquenique na borda do cânion.
          </p>
        </div>
      </section>

      {/* INTERACTIVE BASKET BUILDER — FIEL AO RASCUNHO DA LÍVIA */}
      <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6">
        <div className="rounded-3xl border border-[#17231C]/12 bg-[#FBF9F5] p-6 shadow-md sm:p-9">
          <div className="flex flex-col justify-between gap-4 border-b border-[#17231C]/10 pb-6 md:flex-row md:items-end">
            <div>
              <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#C47D2B]">
                <Coffee className="h-4 w-4" />
                Monte sua Cesta de Café • Escolha seus itens
              </span>
              <h2 className="font-editorial mt-1 text-3xl font-bold text-[#17231C]">
                Personalize sua cesta para o cânion
              </h2>
            </div>
            <button
              type="button"
              onClick={applyLiviaSuggestion}
              className="inline-flex items-center gap-2 self-start rounded-xl border border-[#C47D2B]/40 bg-[#F9EEDB] px-4 py-2 text-xs font-semibold text-[#A6651D] transition hover:bg-[#C47D2B] hover:text-white md:self-auto"
            >
              <Wand2 className="h-3.5 w-3.5" />
              Preencher com sugestão da Lívia ({selectedTier.maxItems} itens)
            </button>
          </div>

          {/* Step 1: Choose Basket Size (15 / 10 / 8) */}
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {BASKET_TIERS.map((tier) => {
              const active = selectedTier.id === tier.id
              return (
                <button
                  key={tier.id}
                  type="button"
                  onClick={() => changeTier(tier)}
                  className={`rounded-2xl border p-5 text-left transition ${
                    active
                      ? 'border-[#C47D2B] bg-[#17231C] text-[#F6F2EA] shadow-lg'
                      : 'border-[#17231C]/12 bg-[#F6F2EA] text-[#1C1917] hover:border-[#C47D2B]/50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-mono text-[11px] font-bold ${
                        active ? 'bg-[#C47D2B] text-white' : 'bg-[#17231C]/10 text-[#17231C]'
                      }`}
                    >
                      Cabe {tier.maxItems} itens
                    </span>
                    <span
                      className={`font-editorial text-xl font-bold ${
                        active ? 'text-[#DDA04B]' : 'text-[#17231C]'
                      }`}
                    >
                      {formatBRL(tier.basePrice)}
                    </span>
                  </div>
                  <h3 className="font-editorial mt-3 text-xl font-bold">{tier.name}</h3>
                  <p className={`mt-1 text-xs ${active ? 'text-[#EDE6D8]/80' : 'text-[#1C1917]/65'}`}>
                    {tier.serves}
                  </p>
                </button>
              )
            })}
          </div>

          {/* Builder Workspace: Left items grid with [- qty +] steppers | Right live basket summary */}
          <div className="mt-8 grid gap-8 lg:grid-cols-12">
            <div className="space-y-7 lg:col-span-8">
              {BASKET_GROUPS.map((group) => {
                const items = BASKET_CATALOG.filter((b) => b.group === group)
                return (
                  <div key={group}>
                    <h3 className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#55765C]">
                      {group}
                    </h3>
                    <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                      {items.map((item) => {
                        const qty = itemCounts[item.id] ?? 0
                        return (
                          <div
                            key={item.id}
                            className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 transition ${
                              qty > 0
                                ? 'border-[#C47D2B] bg-[#F9EEDB]/45'
                                : 'border-[#17231C]/10 bg-white'
                            }`}
                          >
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-[#17231C]">{item.name}</p>
                              <p className="font-mono text-[10px] text-[#1C1917]/55">
                                {item.unitLabel}
                              </p>
                            </div>
                            <div className="flex shrink-0 items-center gap-1.5 rounded-xl bg-[#F6F2EA] p-1">
                              <button
                                type="button"
                                onClick={() => adjustItem(item.id, -1)}
                                disabled={qty === 0}
                                className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-sm font-bold text-[#17231C] shadow-xs disabled:opacity-35"
                              >
                                −
                              </button>
                              <span className="min-w-5 text-center font-mono text-xs font-bold text-[#17231C]">
                                {qty}
                              </span>
                              <button
                                type="button"
                                onClick={() => adjustItem(item.id, 1)}
                                className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#17231C] text-sm font-bold text-white transition hover:bg-[#C47D2B]"
                              >
                                +
                              </button>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )
              })}

              {/* Opção Adicional: Vinhos & Champanhe / Espumantes */}
              <div className="rounded-2xl border border-[#C47D2B]/30 bg-[#F9EEDB]/40 p-5">
                <div className="flex items-center gap-2">
                  <Wine className="h-5 w-5 text-[#A6651D]" />
                  <div>
                    <h3 className="font-editorial text-xl font-bold text-[#17231C]">
                      Opção Adicional: Vinhos &amp; Espumante / Champanhe
                    </h3>
                    <p className="text-xs text-[#1C1917]/70">
                      Harmonize seu piquenique na borda do cânion com rótulos selecionados da Serra
                      (emprestamos taças e saca-rolhas).
                    </p>
                  </div>
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {BASKET_ADDONS.map((addon) => {
                    const checked = selectedAddons.includes(addon.id)
                    return (
                      <button
                        key={addon.id}
                        type="button"
                        onClick={() => toggleAddon(addon.id)}
                        className={`flex items-start justify-between gap-3 rounded-xl border p-3.5 text-left transition ${
                          checked
                            ? 'border-[#C47D2B] bg-[#17231C] text-[#F6F2EA]'
                            : 'border-[#17231C]/12 bg-white text-[#1C1917] hover:border-[#C47D2B]'
                        }`}
                      >
                        <div>
                          <span
                            className={`font-mono text-[10px] uppercase ${
                              checked ? 'text-[#DDA04B]' : 'text-[#55765C]'
                            }`}
                          >
                            {addon.type} • {addon.origin}
                          </span>
                          <p className="mt-0.5 text-xs font-bold">{addon.name}</p>
                          <p
                            className={`mt-1 text-[11px] ${
                              checked ? 'text-[#EDE6D8]/75' : 'text-[#1C1917]/65'
                            }`}
                          >
                            {addon.notes}
                          </p>
                        </div>
                        <span
                          className={`shrink-0 font-mono text-xs font-bold ${
                            checked ? 'text-[#DDA04B]' : 'text-[#A6651D]'
                          }`}
                        >
                          +{formatBRL(addon.price)}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>

            {/* Right Sticky Summary */}
            <div className="lg:col-span-4">
              <div className="sticky top-28 space-y-5 rounded-3xl bg-[#17231C] p-6 text-[#F6F2EA] shadow-xl">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-widest text-[#DDA04B]">
                    Resumo da Sua Cesta
                  </span>
                  <h3 className="font-editorial mt-1 text-2xl font-bold">{selectedTier.name}</h3>
                </div>

                {/* Progress Bar */}
                <div>
                  <div className="mb-1.5 flex items-center justify-between font-mono text-xs">
                    <span>
                      Itens escolhidos: <strong>{totalSelectedItems}</strong> / {selectedTier.maxItems}
                    </span>
                    <span className="text-[#DDA04B]">
                      {remainingSlots === 0
                        ? 'Cesta completa!'
                        : `Faltam ${remainingSlots}`}
                    </span>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-white/15">
                    <div
                      className="h-full rounded-full bg-[#DDA04B] transition-all duration-300"
                      style={{ width: `${fillPct}%` }}
                    />
                  </div>
                </div>

                {/* Selected list */}
                <div className="max-h-52 space-y-1.5 overflow-y-auto pr-1 text-xs">
                  {totalSelectedItems === 0 ? (
                    <p className="text-[#EDE6D8]/60">
                      Clique no botão <strong>+</strong> ao lado para adicionar pães, bolos,
                      croissants, geleias e mel.
                    </p>
                  ) : (
                    Object.entries(itemCounts).map(([id, qty]) => {
                      const item = BASKET_CATALOG.find((b) => b.id === id)
                      if (!item) return null
                      return (
                        <div
                          key={id}
                          className="flex items-center justify-between rounded-lg bg-white/6 px-3 py-1.5"
                        >
                          <span className="truncate pr-2 text-[#EDE6D8]/90">
                            <strong className="font-mono text-[#DDA04B]">{qty}x</strong> {item.name}
                          </span>
                          <button
                            type="button"
                            onClick={() => adjustItem(id, -1)}
                            className="text-[11px] text-[#EDE6D8]/50 hover:text-white"
                          >
                            remover
                          </button>
                        </div>
                      )
                    })
                  )}
                </div>

                {/* Empréstimo Tapete p/ Piquenique no Cânion */}
                <label className="flex cursor-pointer items-start gap-2.5 rounded-2xl border border-[#DDA04B]/35 bg-[#C47D2B]/15 p-3.5 text-xs">
                  <input
                    type="checkbox"
                    checked={borrowPicnicMat}
                    onChange={(e) => setBorrowPicnicMat(e.target.checked)}
                    className="mt-0.5 h-4 w-4 accent-[#DDA04B]"
                  />
                  <div>
                    <span className="flex items-center gap-1 font-bold text-[#DDA04B]">
                      <Sparkles className="h-3.5 w-3.5" />
                      Emprestamos tapete p/ piquenique no cânion!
                    </span>
                    <p className="mt-0.5 text-[11px] text-[#EDE6D8]/80">
                      Cortesia da Toca da Onça mediante devolução após seu piquenique.
                    </p>
                  </div>
                </label>

                <div className="space-y-1 border-t border-white/10 pt-4 text-xs">
                  <div className="flex justify-between text-[#EDE6D8]/75">
                    <span>{selectedTier.name}</span>
                    <span className="font-mono">{formatBRL(selectedTier.basePrice)}</span>
                  </div>
                  {addonsTotal > 0 && (
                    <div className="flex justify-between text-[#EDE6D8]/75">
                      <span>Vinhos / Espumantes ({selectedAddons.length})</span>
                      <span className="font-mono">+ {formatBRL(addonsTotal)}</span>
                    </div>
                  )}
                  <div className="flex justify-between pt-2 text-base font-bold">
                    <span>Total da Cesta</span>
                    <span className="font-mono text-[#DDA04B]">{formatBRL(basketGrandTotal)}</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={handleAddBasketToCart}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#C47D2B] py-3 text-sm font-semibold text-white transition hover:bg-[#DDA04B] hover:text-[#17231C]"
                  >
                    <ShoppingBag className="h-4 w-4" />
                    Adicionar Cesta à Sacola
                  </button>
                  <button
                    type="button"
                    onClick={handleReserveBasket}
                    className="w-full rounded-xl bg-white/10 py-2.5 text-xs font-semibold text-[#F6F2EA] transition hover:bg-white/20"
                  >
                    Agendar Data da Cesta no Banco de Reservas
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PEGUE E PAGUE — CARDÁPIO COMPLETO */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#55765C]">
              <Utensils className="h-4 w-4" />
              Pegue e Pague • Cardápio do Abrigo
            </span>
            <h2 className="font-editorial mt-1 text-3xl font-bold text-[#17231C] sm:text-4xl">
              Sabor de montanha a qualquer hora do dia
            </h2>
            <p className="mt-1 max-w-2xl text-sm text-[#1C1917]/75">
              Pizzas artesanais (4 sabores), bolos caseiros, quiches, pão de queijo tradicional,
              geleias da serra e pães de fermentação natural &amp; focaccia.
            </p>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="mt-6 flex flex-wrap gap-2">
          {MENU_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveMenuCat(cat)}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                activeMenuCat === cat
                  ? 'bg-[#17231C] text-[#F6F2EA]'
                  : 'border border-[#17231C]/15 bg-[#FBF9F5] text-[#1C1917] hover:bg-[#EDE6D8]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredMenu.map((item) => {
            const chosenFlavor = selectedFlavors[item.id] ?? item.flavors?.[0] ?? ''
            return (
              <article
                key={item.id}
                className="flex flex-col justify-between rounded-3xl border border-[#17231C]/10 bg-[#FBF9F5] p-6 shadow-xs"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-[#EDE6D8] px-3 py-0.5 font-mono text-[10px] font-bold uppercase text-[#17231C]">
                      {item.category}
                    </span>
                    {item.tag && (
                      <span className="text-[11px] font-semibold text-[#A6651D]">{item.tag}</span>
                    )}
                  </div>

                  <h3 className="font-editorial mt-3 text-2xl font-bold text-[#17231C]">
                    {item.name}
                  </h3>
                  {item.weight && (
                    <p className="font-mono text-[11px] text-[#55765C]">{item.weight}</p>
                  )}
                  <p className="mt-2 text-xs leading-relaxed text-[#1C1917]/75">
                    {item.description}
                  </p>

                  {item.flavors && item.flavors.length > 0 && (
                    <div className="mt-4">
                      <p className="mb-1.5 font-mono text-[10px] uppercase tracking-wider text-[#1C1917]/55">
                        Escolha o sabor:
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {item.flavors.map((fl) => {
                          const active = chosenFlavor === fl
                          return (
                            <button
                              key={fl}
                              type="button"
                              onClick={() =>
                                setSelectedFlavors((prev) => ({ ...prev, [item.id]: fl }))
                              }
                              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                                active
                                  ? 'bg-[#17231C] text-[#DDA04B]'
                                  : 'bg-[#EDE6D8]/80 text-[#1C1917] hover:bg-[#DDD3C0]'
                              }`}
                            >
                              {active && <Check className="h-3 w-3" />}
                              {fl}
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  )}
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-[#17231C]/10 pt-4">
                  <span className="font-editorial text-2xl font-bold text-[#17231C]">
                    {formatBRL(item.price)}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      addToCart({
                        id: `${item.id}-${chosenFlavor}`,
                        name: chosenFlavor ? `${item.name} — ${chosenFlavor}` : item.name,
                        brand: 'Pegue e Pague • Toca da Onça',
                        price: item.price,
                        meta: item.weight,
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#C47D2B] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#A6651D]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Adicionar
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      </section>
    </div>
  )
}
