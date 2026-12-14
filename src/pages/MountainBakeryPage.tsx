import {
  Briefcase,
  Check,
  ChefHat,
  Plus,
  Sparkles,
  UtensilsCrossed,
} from 'lucide-react'
import { useState } from 'react'
import { useToca } from '../context/TocaContext'
import { MENU_ITEMS, SHOP_PRODUCTS, formatBRL } from '../data/tocaData'

const GASTRONOMIC_TABLES = [
  {
    name: 'Mesa Gastronômica — Borda do Cânion',
    serves: 'Para 2 a 6 pessoas (ensaios, pedidos e celebrações intimistas)',
    price: 780,
    items: [
      'Pães de fermentação natural (Tradicional, Multigrãos e Chia) + Focaccia',
      'Seleção de queijos serranos maturados e embutidos coloniais',
      'Geleias artesanais + Mel da Borda dos Cânions em favo',
      'Frutas frescas da estação, quiches rústicas e bolo caseiro',
      'Decoração rústica completa com linho, tábuas de madeira e taças',
    ],
  },
  {
    name: 'Mesa Gastronômica — Lareira & Vinhos',
    serves: 'Para 8 a 20 pessoas (grupos de amigos, aniversários e confraternizações)',
    price: 1890,
    items: [
      'Mesa farta de antepastos, patês da casa, focaccias e pães sourdough',
      'Rodada de Pizzas Artesanais (Frango, Calabresa, Marguerita e Sertaneja)',
      'Tábua completa de queijos, frutas secas, mel de bracatinga e geleias',
      'Quiches de Alho-Poró e Calabresa + pães de queijo quentinhos',
      'Montagem e curadoria presencial da equipe Mountain Bakery',
    ],
  },
  {
    name: 'Mesa Gastronômica — Eventos & Casamentos na Serra',
    serves: 'De 25 a 120 convidados (orçamento sob medida)',
    price: 3900,
    items: [
      'Ilha gastronômica cenográfica inspirada nos Campos de Cima da Serra',
      'Cardápio autoral desenhado com a Lívia e equipe Mountain Bakery',
      'Estação de cafés especiais, bolos rústicos, pães e mesas doces',
      'Lembrancinhas personalizadas com potinhos de Mel da Borda dos Cânions',
    ],
  },
]

export function MountainBakeryPage() {
  const { addToCart, addReservation, notify } = useToca()
  const [companyName, setCompanyName] = useState('')
  const [contactName, setContactName] = useState('')
  const [phone, setPhone] = useState('')
  const [eventDate, setEventDate] = useState('2027-01-20')
  const [guests, setGuests] = useState(18)
  const [serviceType, setServiceType] = useState('Imersão Corporativa + Coffee Break na Serra')
  const [notes, setNotes] = useState('')

  const bakeryShopItems = SHOP_PRODUCTS.filter((p) => p.brand === 'Mountain Bakery')

  const handleCorpSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const estimated = guests * 145
    await addReservation({
      guestName: `${contactName || 'Contato'} (${companyName || 'Empresa'})`,
      guestPhone: phone || '(54) 99999-0000',
      guestEmail: 'corporativo@empresa.com',
      category: 'Mountain Bakery / Evento',
      serviceName: `Mountain Bakery — ${serviceType} (${guests} pessoas)`,
      checkIn: eventDate,
      guests,
      totalAmount: estimated,
      paidAmount: 0,
      status: 'Pendente',
      paymentStatus: 'Aguardando Sinal',
      paymentMethod: 'Transferência',
      notes: notes || 'Solicitação de orçamento via página Mountain Bakery.',
    })
    notify('Orçamento Mountain Bakery registrado no Banco de Reservas!')
    setCompanyName('')
    setContactName('')
    setPhone('')
    setNotes('')
  }

  return (
    <div className="pb-20">
      {/* HERO */}
      <section className="relative overflow-hidden bg-[#17231C] py-16 text-[#F6F2EA] sm:py-24">
        <img
          src="/images/mountain-bakery.jpg"
          alt="Mountain Bakery — Padaria Artesanal de Montanha"
          className="absolute inset-0 h-full w-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0F1813]/95 via-[#17231C]/80 to-[#17231C]/45" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
          <span className="inline-flex items-center gap-2 rounded-full bg-[#C47D2B]/25 px-3.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-widest text-[#DDA04B] ring-1 ring-[#DDA04B]/40">
            <ChefHat className="h-3.5 w-3.5" />
            Padaria Artesanal a 1.280m • Toca da Onça
          </span>
          <h1 className="font-editorial mt-3 max-w-3xl text-4xl font-bold leading-tight sm:text-6xl">
            Mountain Bakery
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#EDE6D8]/85">
            Fermentação natural lenta, ingredientes dos Campos de Cima da Serra e hospitalidade à
            mesa. Conheça nosso <strong>Catálogo</strong>, nossas{' '}
            <strong>Mesas Gastronômicas</strong> e soluções sob medida para{' '}
            <strong>Eventos Corporativos</strong>.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a
              href="#catalogo-bakery"
              className="rounded-xl bg-[#C47D2B] px-5 py-3 text-xs font-semibold text-white transition hover:bg-[#DDA04B] hover:text-[#17231C]"
            >
              Ver Catálogo
            </a>
            <a
              href="#mesas-gastronomicas"
              className="rounded-xl bg-white/12 px-5 py-3 text-xs font-semibold text-white ring-1 ring-white/25 transition hover:bg-white/20"
            >
              Mesas Gastronômicas
            </a>
            <a
              href="#eventos-corporativos"
              className="rounded-xl bg-white/12 px-5 py-3 text-xs font-semibold text-white ring-1 ring-white/25 transition hover:bg-white/20"
            >
              Eventos Corporativos
            </a>
          </div>
        </div>
      </section>

      {/* 1. CATÁLOGO */}
      <section id="catalogo-bakery" className="mx-auto max-w-7xl px-4 pt-16 sm:px-6">
        <div>
          <span className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#55765C]">
            Fornada Artesanal
          </span>
          <h2 className="font-editorial mt-1 text-3xl font-bold text-[#17231C] sm:text-4xl">
            Catálogo Mountain Bakery
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-[#1C1917]/75">
            Encomende para retirar no abrigo, receber no seu chalé ou presentear com caixas
            artesanais.
          </p>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {bakeryShopItems.map((prod) => (
            <article
              key={prod.id}
              className="flex flex-col overflow-hidden rounded-3xl border border-[#17231C]/10 bg-[#FBF9F5] shadow-xs"
            >
              <div className="relative h-48 overflow-hidden">
                <img src={prod.image} alt={prod.name} className="h-full w-full object-cover" />
                {prod.badge && (
                  <span className="absolute left-3 top-3 rounded-full bg-[#17231C]/85 px-2.5 py-0.5 text-[10px] font-semibold text-[#DDA04B]">
                    {prod.badge}
                  </span>
                )}
              </div>
              <div className="flex flex-1 flex-col p-5">
                <h3 className="font-editorial text-xl font-bold text-[#17231C]">{prod.name}</h3>
                <p className="mt-1 text-xs font-medium text-[#A6651D]">{prod.subtitle}</p>
                <p className="mt-2 text-xs leading-relaxed text-[#1C1917]/75">{prod.description}</p>
                <div className="mt-auto flex items-center justify-between border-t border-[#17231C]/10 pt-4">
                  <div>
                    <span className="font-editorial text-xl font-bold text-[#17231C]">
                      {formatBRL(prod.price)}
                    </span>
                    <span className="block font-mono text-[10px] text-[#55765C]">{prod.unit}</span>
                  </div>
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
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#17231C] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#C47D2B]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Sacola
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Full Flavors Lineup */}
        <div className="mt-8 rounded-3xl border border-[#17231C]/10 bg-[#EDE6D8]/60 p-6 sm:p-8">
          <h3 className="font-editorial text-2xl font-bold text-[#17231C]">
            Linha Completa de Forno &amp; Sabores sob Encomenda
          </h3>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {MENU_ITEMS.map((m) => (
              <div key={m.id} className="rounded-2xl bg-[#FBF9F5] p-4">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] font-bold uppercase text-[#55765C]">
                    {m.category}
                  </span>
                  <span className="font-mono text-xs font-bold text-[#A6651D]">
                    {formatBRL(m.price)}
                  </span>
                </div>
                <p className="mt-1 text-sm font-bold text-[#17231C]">{m.name}</p>
                {m.flavors && (
                  <p className="mt-1 text-xs text-[#1C1917]/70">
                    Sabores: {m.flavors.join(' • ')}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. MESAS GASTRONÔMICAS */}
      <section id="mesas-gastronomicas" className="mx-auto max-w-7xl px-4 pt-20 sm:px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#C47D2B]">
              <UtensilsCrossed className="h-4 w-4" />
              Curadoria Estética &amp; Sabor
            </span>
            <h2 className="font-editorial mt-1 text-3xl font-bold text-[#17231C] sm:text-4xl">
              Mesas Gastronômicas
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-[#1C1917]/75">
              Experiências visuais e afetivas montadas na borda dos cânions, no deck do abrigo ou no
              local do seu evento — combinando pães sourdough, queijos serranos, geleias e mel de
              altitude.
            </p>
          </div>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-3">
          {GASTRONOMIC_TABLES.map((table, i) => (
            <div
              key={table.name}
              className={`flex flex-col justify-between rounded-3xl border p-6 shadow-xs ${
                i === 1
                  ? 'border-[#C47D2B] bg-[#17231C] text-[#F6F2EA] shadow-xl'
                  : 'border-[#17231C]/12 bg-[#FBF9F5] text-[#1C1917]'
              }`}
            >
              <div>
                <span
                  className={`font-mono text-[10px] uppercase tracking-widest ${
                    i === 1 ? 'text-[#DDA04B]' : 'text-[#55765C]'
                  }`}
                >
                  {table.serves}
                </span>
                <h3 className="font-editorial mt-2 text-2xl font-bold">{table.name}</h3>
                <ul className="mt-5 space-y-2.5 text-xs">
                  {table.items.map((it) => (
                    <li key={it} className="flex items-start gap-2">
                      <Check
                        className={`mt-0.5 h-4 w-4 shrink-0 ${
                          i === 1 ? 'text-[#DDA04B]' : 'text-[#3F5A45]'
                        }`}
                      />
                      <span className={i === 1 ? 'text-[#EDE6D8]/90' : 'text-[#1C1917]/80'}>
                        {it}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div
                className={`mt-6 border-t pt-5 ${
                  i === 1 ? 'border-white/10' : 'border-[#17231C]/10'
                }`}
              >
                <p className="font-mono text-[10px] uppercase opacity-70">A partir de</p>
                <p className="font-editorial text-2xl font-bold">{formatBRL(table.price)}</p>
                <button
                  type="button"
                  onClick={() => {
                    setServiceType(table.name)
                    document
                      .getElementById('eventos-corporativos')
                      ?.scrollIntoView({ behavior: 'smooth' })
                  }}
                  className={`mt-4 w-full rounded-xl py-2.5 text-xs font-semibold transition ${
                    i === 1
                      ? 'bg-[#C47D2B] text-white hover:bg-[#DDA04B] hover:text-[#17231C]'
                      : 'bg-[#17231C] text-white hover:bg-[#C47D2B]'
                  }`}
                >
                  Solicitar Proposta desta Mesa
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. EVENTOS CORPORATIVOS */}
      <section id="eventos-corporativos" className="mx-auto max-w-7xl px-4 pt-20 sm:px-6">
        <div className="grid gap-8 rounded-3xl border border-[#17231C]/12 bg-[#FBF9F5] p-6 shadow-md sm:p-10 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#17231C] px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-widest text-[#DDA04B]">
              <Briefcase className="h-3.5 w-3.5" />
              Eventos Corporativos &amp; Retiros
            </span>
            <h2 className="font-editorial text-3xl font-bold text-[#17231C]">
              Leve sua equipe para respirar os cânions com a Mountain Bakery
            </h2>
            <p className="text-sm leading-relaxed text-[#1C1917]/75">
              Organizamos coffee breaks artesanais, mesas gastronômicas completas, kits corporativos
              de pães + Mel da Borda dos Cânions e imersões de liderança combinando gastronomia,
              hospedagem no abrigo e trilhas guiadas.
            </p>
            <div className="space-y-2.5 pt-2 text-xs text-[#1C1917]/80">
              {[
                'Coffee breaks e brunches artesanais em retiros e workshops',
                'Kits corporativos personalizáveis com Mel da Borda e geleias',
                'Estrutura completa na Toca da Onça (Internet Starlink + lareira + salas)',
                'Emissão de nota e gestão integrada de reservas de grupos',
              ].map((b) => (
                <p key={b} className="flex items-start gap-2">
                  <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C47D2B]" />
                  <span>{b}</span>
                </p>
              ))}
            </div>
          </div>

          <form onSubmit={handleCorpSubmit} className="space-y-3.5 lg:col-span-7">
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                required
                placeholder="Nome da empresa ou evento"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="rounded-xl border border-[#17231C]/15 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#C47D2B]"
              />
              <input
                type="text"
                required
                placeholder="Seu nome"
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                className="rounded-xl border border-[#17231C]/15 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#C47D2B]"
              />
              <input
                type="tel"
                required
                placeholder="WhatsApp"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="rounded-xl border border-[#17231C]/15 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#C47D2B]"
              />
              <input
                type="date"
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="rounded-xl border border-[#17231C]/15 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#C47D2B]"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <select
                value={serviceType}
                onChange={(e) => setServiceType(e.target.value)}
                className="rounded-xl border border-[#17231C]/15 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#C47D2B]"
              >
                <option>Imersão Corporativa + Coffee Break na Serra</option>
                <option>Mesa Gastronômica — Borda do Cânion</option>
                <option>Mesa Gastronômica — Lareira &amp; Vinhos</option>
                <option>Mesa Gastronômica — Eventos &amp; Casamentos na Serra</option>
                <option>Kits Corporativos Mountain Bakery + Mel</option>
              </select>
              <input
                type="number"
                min={2}
                max={200}
                value={guests}
                onChange={(e) => setGuests(Number(e.target.value))}
                placeholder="Nº de participantes"
                className="rounded-xl border border-[#17231C]/15 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#C47D2B]"
              />
            </div>

            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Conte detalhes do evento, restrições alimentares, se precisa de hospedagem ou atividades junto..."
              className="w-full rounded-xl border border-[#17231C]/15 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#C47D2B]"
            />

            <button
              type="submit"
              className="w-full rounded-xl bg-[#C47D2B] py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#A6651D]"
            >
              Solicitar Orçamento Mountain Bakery
            </button>
          </form>
        </div>
      </section>
    </div>
  )
}
