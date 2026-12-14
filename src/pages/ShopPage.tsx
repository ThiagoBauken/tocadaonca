import { Plus, Search, ShoppingBag, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { useToca } from '../context/TocaContext'
import { SHOP_PRODUCTS, formatBRL } from '../data/tocaData'
import type { ShopProduct } from '../types'

type BrandFilter = 'Todos' | ShopProduct['brand']

export function ShopPage() {
  const { addToCart, setCartOpen, cartCount, navigate } = useToca()
  const [brandFilter, setBrandFilter] = useState<BrandFilter>('Todos')
  const [search, setSearch] = useState('')

  const filtered = SHOP_PRODUCTS.filter((p) => {
    const matchBrand = brandFilter === 'Todos' || p.brand === brandFilter
    const matchQuery =
      !search.trim() ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.description.toLowerCase().includes(search.toLowerCase())
    return matchBrand && matchQuery
  })

  return (
    <div className="pb-20">
      <section className="topo-bg bg-[#17231C] py-14 text-[#F6F2EA] sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#DDA04B]">
                Produtos Oficiais • Ecossistema Toca
              </span>
              <h1 className="font-editorial mt-2 text-4xl font-bold sm:text-5xl">
                Loja da TOCA
              </h1>
              <p className="mt-3 max-w-2xl text-sm text-[#EDE6D8]/85 sm:text-base">
                Vestuário e acessórios de montanha da Toca da Onça reunidos com os lançamentos da{' '}
                <strong>Mountain Bakery</strong> e os potes artesanais do{' '}
                <strong>Mel da Borda dos Cânions</strong>.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="inline-flex items-center gap-2 self-start rounded-xl bg-[#C47D2B] px-5 py-3 text-sm font-semibold text-white shadow transition hover:bg-[#DDA04B] hover:text-[#17231C] lg:self-auto"
            >
              <ShoppingBag className="h-4 w-4" />
              Ver Sacola ({cartCount})
            </button>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6">
        {/* Filters & Search */}
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div className="flex flex-wrap gap-2">
            {(['Todos', 'Loja da Toca', 'Mountain Bakery', 'Mel da Borda dos Cânions'] as BrandFilter[]).map(
              (b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => setBrandFilter(b)}
                  className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                    brandFilter === b
                      ? 'bg-[#17231C] text-[#F6F2EA]'
                      : 'border border-[#17231C]/15 bg-[#FBF9F5] text-[#1C1917] hover:bg-[#EDE6D8]'
                  }`}
                >
                  {b}
                </button>
              )
            )}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#1C1917]/40" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar camiseta, mel, pão..."
              className="w-full rounded-xl border border-[#17231C]/15 bg-[#FBF9F5] py-2.5 pl-10 pr-4 text-xs outline-none focus:border-[#C47D2B]"
            />
          </div>
        </div>

        {/* Product Grid */}
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((prod) => (
            <article
              key={prod.id}
              className="group flex flex-col overflow-hidden rounded-3xl border border-[#17231C]/10 bg-[#FBF9F5] shadow-xs transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="relative h-48 overflow-hidden">
                <img
                  src={prod.image}
                  alt={prod.name}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <span className="absolute left-3 top-3 rounded-full bg-[#17231C]/85 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#DDA04B]">
                  {prod.brand}
                </span>
                {prod.badge && (
                  <span className="absolute right-3 top-3 rounded-full bg-[#C47D2B] px-2.5 py-0.5 text-[10px] font-semibold text-white">
                    {prod.badge}
                  </span>
                )}
              </div>

              <div className="flex flex-1 flex-col p-5">
                <span className="font-mono text-[10px] uppercase text-[#55765C]">{prod.unit}</span>
                <h3 className="font-editorial mt-1 text-lg font-bold text-[#17231C]">{prod.name}</h3>
                <p className="mt-1 text-xs font-medium text-[#A6651D]">{prod.subtitle}</p>
                <p className="mt-2 text-xs leading-relaxed text-[#1C1917]/75">{prod.description}</p>

                <div className="mt-auto flex items-center justify-between border-t border-[#17231C]/10 pt-4">
                  <span className="font-editorial text-xl font-bold text-[#17231C]">
                    {formatBRL(prod.price)}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      addToCart({
                        id: prod.id,
                        name: prod.name,
                        brand: prod.brand,
                        price: prod.price,
                        meta: prod.unit,
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-xl bg-[#17231C] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#C47D2B]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Adicionar
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Cross-link to Basket Builder */}
        <div className="mt-14 flex flex-col items-start justify-between gap-4 rounded-3xl border border-[#C47D2B]/30 bg-[#F9EEDB]/60 p-6 sm:flex-row sm:items-center sm:p-8">
          <div className="flex items-start gap-3.5">
            <Sparkles className="mt-1 h-6 w-6 shrink-0 text-[#A6651D]" />
            <div>
              <h3 className="font-editorial text-2xl font-bold text-[#17231C]">
                Prefere montar uma Cesta de Café personalizada?
              </h3>
              <p className="mt-1 text-xs text-[#1C1917]/75">
                Escolha 8, 10 ou 15 itens, adicione vinhos ou espumantes e leve nosso tapete de
                piquenique emprestado para a borda do cânion.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate('cardapio')}
            className="shrink-0 rounded-xl bg-[#17231C] px-5 py-3 text-xs font-semibold text-white transition hover:bg-[#C47D2B]"
          >
            Abrir Montador de Cesta
          </button>
        </div>
      </section>
    </div>
  )
}
