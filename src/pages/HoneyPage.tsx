import { Award, Droplets, Flower2, Leaf, Mountain, Plus, ShieldCheck } from 'lucide-react'
import { useToca } from '../context/TocaContext'
import { SHOP_PRODUCTS, formatBRL } from '../data/tocaData'

export function HoneyPage() {
  const { addToCart, setCartOpen } = useToca()
  const honeyProducts = SHOP_PRODUCTS.filter((p) => p.brand === 'Mel da Borda dos Cânions')

  return (
    <div className="pb-20">
      {/* HERO */}
      <section className="relative overflow-hidden bg-[#17231C] py-16 text-[#F6F2EA] sm:py-24">
        <img
          src="/images/mel-canions.jpg"
          alt="Mel da Borda dos Cânions — colheita artesanal nos Campos de Cima da Serra"
          className="absolute inset-0 h-full w-full object-cover opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0F1813]/95 via-[#17231C]/75 to-[#17231C]/35" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
          <span className="inline-flex items-center gap-2 rounded-full bg-[#C47D2B]/30 px-3.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-widest text-[#DDA04B] ring-1 ring-[#DDA04B]/40">
            <Droplets className="h-3.5 w-3.5" />
            Apicultura de Altitude • 1.280m • São José dos Ausentes
          </span>
          <h1 className="font-editorial mt-3 max-w-3xl text-4xl font-bold leading-tight sm:text-6xl">
            Mel da Borda dos Cânions
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#EDE6D8]/90">
            Nascido entre campos nativos, bracatingais e araucárias na divisa dos grandes cânions
            do Sul. Mel 100% cru, puro e colhido em pequenos lotes respeitando o ciclo das estações.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a
              href="#sobre-mel"
              className="rounded-xl bg-white/12 px-5 py-3 text-xs font-semibold text-white ring-1 ring-white/25 transition hover:bg-white/20"
            >
              Sobre Nós
            </a>
            <a
              href="#loja-mel"
              className="rounded-xl bg-[#C47D2B] px-5 py-3 text-xs font-semibold text-white transition hover:bg-[#DDA04B] hover:text-[#17231C]"
            >
              Ir para a Loja do Mel
            </a>
          </div>
        </div>
      </section>

      {/* SOBRE NÓS — MEL DA BORDA DOS CÂNIONS */}
      <section id="sobre-mel" className="mx-auto max-w-7xl px-4 pt-16 sm:px-6">
        <div className="grid items-center gap-10 rounded-3xl border border-[#C47D2B]/25 bg-[#FBF9F5] p-6 shadow-sm sm:p-10 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <span className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#A6651D]">
              Sobre Nós • Origem &amp; Terroir
            </span>
            <h2 className="font-editorial text-3xl font-bold text-[#17231C] sm:text-4xl">
              Um mel que carrega o silêncio, o frio e a florada rara da borda dos cânions
            </h2>
            <p className="text-sm leading-relaxed text-[#1C1917]/80">
              Nossas colmeias vivem cercadas por mata nativa preservada em São José dos Ausentes,
              longe de lavouras industriais e agrotóxicos. A altitude acima de 1.250 metros e a
              biodiversidade dos Campos de Cima da Serra criam duas expressões extraordinárias: a{' '}
              <strong>Florada Silvestre de Altitude</strong> e o prestigiado{' '}
              <strong>Mel de Melato de Bracatinga</strong> — reconhecido como uma das joias da
              apicultura do Planalto Sul.
            </p>
            <p className="text-sm leading-relaxed text-[#1C1917]/80">
              Todo o processo é artesanal: centrifugação a frio, sem superaquecimento e sem mistura
              de lotes, preservando integralmente enzimas naturais, antioxidantes, minerais e o
              perfume único da serra.
            </p>

            <div className="grid grid-cols-2 gap-3 pt-2 sm:grid-cols-4">
              {[
                { icon: Mountain, label: 'Acima de 1.250m', sub: 'Altitude das colmeias' },
                { icon: Leaf, label: '100% Cru & Puro', sub: 'Sem aditivos ou calor' },
                { icon: Flower2, label: 'Florada Nativa', sub: 'Bracatinga & campos' },
                { icon: Award, label: 'Pequenos Lotes', sub: 'Colheita sazonal' },
              ].map((item) => (
                <div key={item.label} className="rounded-2xl bg-[#F9EEDB]/60 p-3.5">
                  <item.icon className="h-4 w-4 text-[#A6651D]" />
                  <p className="mt-2 text-xs font-bold text-[#17231C]">{item.label}</p>
                  <p className="text-[11px] text-[#1C1917]/65">{item.sub}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4 lg:col-span-5">
            <div className="overflow-hidden rounded-2xl">
              <img
                src="/images/mel-canions.jpg"
                alt="Potes de Mel da Borda dos Cânions sobre rocha de basalto"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
            <div className="rounded-2xl bg-[#17231C] p-5 text-[#F6F2EA]">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#DDA04B]">
                <ShieldCheck className="h-4 w-4" />
                Você sabia?
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#EDE6D8]/85">
                A cristalização natural do mel puro em climas frios como o nosso é o principal
                atestado de pureza! Basta colocar o pote em banho-maria morno (máx. 40°C) se desejar
                ele líquido novamente.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* LOJA DO MEL */}
      <section id="loja-mel" className="mx-auto max-w-7xl px-4 pt-16 sm:px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#A6651D]">
              Loja Oficial
            </span>
            <h2 className="font-editorial mt-1 text-3xl font-bold text-[#17231C] sm:text-4xl">
              Loja — Mel da Borda dos Cânions
            </h2>
            <p className="mt-1 text-sm text-[#1C1917]/75">
              Retire diretamente na Toca da Onça ou combine envio para todo o Brasil.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="self-start rounded-xl border border-[#17231C]/20 bg-[#FBF9F5] px-4 py-2 text-xs font-semibold text-[#17231C] hover:bg-[#EDE6D8]"
          >
            Abrir Sacola de Pedidos
          </button>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {honeyProducts.map((prod) => (
            <article
              key={prod.id}
              className="flex flex-col overflow-hidden rounded-3xl border border-[#C47D2B]/25 bg-[#FBF9F5] shadow-xs transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="relative h-48 overflow-hidden">
                <img src={prod.image} alt={prod.name} className="h-full w-full object-cover" />
                {prod.badge && (
                  <span className="absolute left-3 top-3 rounded-full bg-[#C47D2B] px-2.5 py-0.5 text-[10px] font-semibold text-white">
                    {prod.badge}
                  </span>
                )}
              </div>
              <div className="flex flex-1 flex-col p-5">
                <span className="font-mono text-[10px] uppercase text-[#A6651D]">{prod.unit}</span>
                <h3 className="font-editorial mt-1 text-xl font-bold text-[#17231C]">{prod.name}</h3>
                <p className="mt-1 text-xs font-medium text-[#55765C]">{prod.subtitle}</p>
                <p className="mt-2 text-xs leading-relaxed text-[#1C1917]/75">{prod.description}</p>
                <div className="mt-auto flex items-center justify-between border-t border-[#17231C]/10 pt-4">
                  <span className="font-editorial text-2xl font-bold text-[#17231C]">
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
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#C47D2B] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#A6651D]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Comprar
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}
