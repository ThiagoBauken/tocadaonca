import {
  BedDouble,
  Check,
  Coffee,
  Compass,
  Flame,
  Home,
  Shield,
  Sun,
  TreePine,
  Users,
  Wifi,
} from 'lucide-react'
import { useState } from 'react'
import { useToca } from '../context/TocaContext'
import {
  calculateUnitNightlyPrice,
  formatBRL,
} from '../data/tocaData'
import type { StayCategory } from '../types'

export function StaysPage() {
  const { openBookingModal, navigate, accommodations } = useToca()
  const [selectedFilter, setSelectedFilter] = useState<'all' | StayCategory>('all')
  const [chaleGuestsSim, setChaleGuestsSim] = useState(3)

  const hostelRooms = accommodations.filter((u) => u.category === 'hostel')
  const chaleUnit = accommodations.find((u) => u.id === 'chale-toca')!
  const outdoorUnits = accommodations.filter((u) =>
    ['camping', 'wild-camping', 'day-use'].includes(u.category)
  )

  const showHostel = selectedFilter === 'all' || selectedFilter === 'hostel'
  const showChale = selectedFilter === 'all' || selectedFilter === 'chale'
  const visibleOutdoor =
    selectedFilter === 'all'
      ? outdoorUnits
      : outdoorUnits.filter((u) => u.category === selectedFilter)

  const chaleNightly = calculateUnitNightlyPrice(chaleUnit, chaleGuestsSim)

  return (
    <div className="pb-20">
      {/* Header Banner */}
      <section className="relative overflow-hidden bg-[#17231C] py-16 text-[#F6F2EA] sm:py-24">
        <img
          src="/images/abrigo-montanha.jpg"
          alt="Abrigo de Montanha Toca da Onça"
          className="absolute inset-0 h-full w-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0F1813]/95 via-[#17231C]/80 to-[#17231C]/50" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#DDA04B]">
            Conheça nosso Abrigo de Montanha
          </span>
          <h1 className="font-editorial mt-2 max-w-3xl text-4xl font-bold leading-tight sm:text-5xl">
            Hospedagens &amp; Day Use a 1.280m nos Campos de Cima da Serra
          </h1>
          <p className="mt-4 max-w-2xl text-base text-[#EDE6D8]/85">
            4 quartos batizados com a fauna da serra (<strong>Leão-Baio</strong>,{' '}
            <strong>Gralha-Azul</strong>, <strong>Curucaca</strong> e <strong>Lobo-Guará</strong>),{' '}
            <strong>Chalé para até 5 pessoas</strong>, Camping Estruturado, Wild Camping nos 60
            hectares e Day Use.
          </p>

          <div className="mt-8 flex flex-wrap gap-2">
            {[
              { id: 'all', label: 'Todas as acomodações' },
              { id: 'hostel', label: 'Hostel (4 Quartos)' },
              { id: 'chale', label: 'Chalé (até 5 pessoas)' },
              { id: 'camping', label: 'Camping' },
              { id: 'wild-camping', label: 'Wild Camping' },
              { id: 'day-use', label: 'Use Day (Day Use)' },
            ].map((pill) => (
              <button
                key={pill.id}
                type="button"
                onClick={() => setSelectedFilter(pill.id as 'all' | StayCategory)}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                  selectedFilter === pill.id
                    ? 'bg-[#C47D2B] text-white'
                    : 'bg-white/10 text-[#EDE6D8] hover:bg-white/20'
                }`}
              >
                {pill.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* CONHEÇA NOSSO ABRIGO DE MONTANHA */}
      <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6">
        <div className="rounded-3xl border border-[#17231C]/10 bg-[#FBF9F5] p-6 shadow-xs sm:p-10">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="space-y-4 lg:col-span-7">
              <span className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#55765C]">
                Espírito de Refúgio Alpino no Sul do Brasil
              </span>
              <h2 className="font-editorial text-3xl font-bold text-[#17231C]">
                Nosso Abrigo de Montanha
              </h2>
              <p className="text-sm leading-relaxed text-[#1C1917]/80">
                Inspirada nos refúgios da Patagônia, a <strong>Toca da Onça</strong> recebe
                montanhistas, casais, famílias e grupos com fogo aceso, banho quente, cozinha
                acolhedora e o aroma dos pães da nossa <strong>Mountain Bakery</strong>. Cada quarto
                leva o nome de um animal nativo dos nossos campos e cânions.
              </p>
              <div className="grid gap-3 pt-2 sm:grid-cols-3">
                {[
                  { icon: Flame, title: 'Lareira & Fogão a Lenha', desc: 'Aconchego nas noites frias da serra.' },
                  { icon: TreePine, title: '60 Hectares Privativos', desc: 'Araucárias, cachoeiras e silêncio.' },
                  { icon: Coffee, title: 'Pegue e Pague + Bakery', desc: 'Pizzas, pães, quiches, café e Mel.' },
                  { icon: Wifi, title: 'Internet Starlink', desc: 'Conexão estável mesmo na montanha.' },
                  { icon: Compass, title: 'Base de Guias & Croquis', desc: 'Rotas e previsão do tempo diária.' },
                  { icon: Shield, title: 'Sem Overbooking', desc: 'Reserva controlada quarto a quarto.' },
                ].map((item) => (
                  <div key={item.title} className="rounded-2xl bg-[#F6F2EA] p-3.5">
                    <item.icon className="h-4 w-4 text-[#C47D2B]" />
                    <h3 className="mt-2 text-xs font-bold text-[#17231C]">{item.title}</h3>
                    <p className="mt-0.5 text-[11px] text-[#1C1917]/65">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-2xl">
                <img
                  src="/images/hospedagens.jpg"
                  alt="Abrigo, chalé e camping da Toca da Onça ao anoitecer"
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
              <div className="mt-4 flex items-center justify-between rounded-2xl bg-[#17231C] px-5 py-4 text-[#F6F2EA]">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[#DDA04B]">
                    Dica da Lívia
                  </p>
                  <p className="text-xs text-[#EDE6D8]/90">
                    Combine sua diária com a <strong>Cesta de Café no Cânion</strong>!
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('cardapio')}
                  className="shrink-0 rounded-xl bg-[#C47D2B] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#DDA04B] hover:text-[#17231C]"
                >
                  Montar Cesta
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* QUARTOS DO HOSTEL / ABRIGO (OS 4 QUARTOS REAIS!) */}
      {showHostel && (
        <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#C47D2B]">
                <BedDouble className="h-4 w-4" />
                Hostel — Quartos do Abrigo de Montanha
              </span>
              <h2 className="font-editorial mt-1 text-3xl font-bold text-[#17231C] sm:text-4xl">
                Escolha o seu quarto na Toca
              </h2>
              <p className="mt-1 text-sm text-[#1C1917]/75">
                4 quartos exclusivos (total de 13 lugares no abrigo) com reserva controlada por
                unidade e leito.
              </p>
            </div>
          </div>

          <div className="mt-7 grid gap-6 md:grid-cols-2">
            {hostelRooms.map((room) => (
              <article
                key={room.id}
                className="flex flex-col overflow-hidden rounded-3xl border border-[#17231C]/12 bg-[#FBF9F5] shadow-xs transition hover:shadow-lg"
              >
                <div className="relative h-52 overflow-hidden">
                  <img src={room.image} alt={room.name} className="h-full w-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0F1813]/80 via-transparent to-transparent" />
                  <div className="absolute left-4 top-4 flex flex-wrap gap-2">
                    <span className="rounded-full bg-[#17231C]/90 px-3 py-1 font-mono text-[10px] font-semibold uppercase text-[#DDA04B]">
                      {room.faunaTag}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 font-mono text-[10px] font-bold text-[#17231C]">
                      <Users className="h-3 w-3 text-[#3F5A45]" />
                      Até {room.maxGuests} pessoas
                    </span>
                  </div>
                  <div className="absolute bottom-3 left-4 right-4 text-xs font-semibold text-[#F6F2EA]">
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-black/55 px-2.5 py-1 backdrop-blur-xs">
                      <BedDouble className="h-3.5 w-3.5 text-[#DDA04B]" />
                      {room.bedsLabel}
                    </span>
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <h3 className="font-editorial text-2xl font-bold text-[#17231C]">{room.name}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#1C1917]/75">
                    {room.description}
                  </p>
                  <ul className="mt-4 space-y-1.5 text-xs text-[#1C1917]/80">
                    {room.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-2">
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#3F5A45]" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-auto flex items-center justify-between border-t border-[#17231C]/10 pt-5">
                    <div>
                      <span className="font-mono text-[10px] uppercase text-[#55765C]">
                        {room.pricingMode === 'flat-room' ? 'Quarto privativo' : 'Por pessoa / beliche'}
                      </span>
                      <p className="font-editorial text-2xl font-bold text-[#17231C]">
                        {formatBRL(room.basePrice)}
                        <span className="font-sans text-xs font-normal text-[#1C1917]/60">
                          {' '}
                          / diária
                        </span>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        openBookingModal({
                          category: 'Hostel',
                          unitId: room.id,
                          serviceName: room.name,
                          estimatedPrice: room.basePrice,
                        })
                      }
                      className="rounded-xl bg-[#17231C] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#C47D2B]"
                    >
                      Reservar este Quarto
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* CHALÉ DA TOCA (ATÉ 5 PESSOAS — REGRA EXATA R$ 500 ATÉ 3 + R$ 100 EXTRA) */}
      {showChale && (
        <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6">
          <div className="overflow-hidden rounded-3xl border border-[#C47D2B]/35 bg-[#17231C] text-[#F6F2EA] shadow-xl">
            <div className="grid lg:grid-cols-12">
              <div className="relative min-h-[300px] lg:col-span-5">
                <img
                  src={chaleUnit.image}
                  alt={chaleUnit.name}
                  className="h-full w-full object-cover"
                />
                <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-[#C47D2B] px-3 py-1 font-mono text-[11px] font-bold uppercase text-white">
                  <Home className="h-3.5 w-3.5" />
                  Até 5 pessoas • Privativo
                </span>
              </div>

              <div className="flex flex-col justify-between p-6 sm:p-9 lg:col-span-7">
                <div>
                  <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#DDA04B]">
                    Chalé Exclusivo na Serra
                  </span>
                  <h2 className="font-editorial mt-1 text-3xl font-bold sm:text-4xl">
                    {chaleUnit.name}
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-[#EDE6D8]/85">
                    {chaleUnit.description}
                  </p>

                  {/* Interactive Guest Pricing Simulator for Chalé */}
                  <div className="mt-6 rounded-2xl bg-white/8 p-5 ring-1 ring-white/15">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="font-mono text-[10px] uppercase tracking-widest text-[#DDA04B]">
                          Simulador de Tarifa do Chalé
                        </p>
                        <p className="text-xs text-[#EDE6D8]/80">
                          Até 3 pessoas: <strong>R$ 500,00</strong> • Passando de 3:{' '}
                          <strong>+ R$ 100,00</strong> por pessoa adicional
                        </p>
                      </div>
                      <div className="flex gap-1.5">
                        {Array.from({ length: chaleUnit.maxGuests }, (_, i) => i + 1).map((n) => (
                          <button
                            key={n}
                            type="button"
                            onClick={() => setChaleGuestsSim(n)}
                            className={`h-9 w-9 rounded-xl font-mono text-xs font-bold transition ${
                              chaleGuestsSim === n
                                ? 'bg-[#DDA04B] text-[#17231C]'
                                : 'bg-white/10 text-white hover:bg-white/20'
                            }`}
                          >
                            {n}p
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap items-baseline justify-between gap-2 border-t border-white/10 pt-3">
                      <span className="text-xs text-[#EDE6D8]/80">
                        Diária para <strong>{chaleGuestsSim} pessoa(s)</strong>
                        {chaleGuestsSim > (chaleUnit.baseIncludedGuests ?? 3)
                          ? ` (${formatBRL(chaleUnit.basePrice)} base + ${chaleGuestsSim - (chaleUnit.baseIncludedGuests ?? 3)}× ${formatBRL(chaleUnit.extraGuestPrice ?? 100)} extra)`
                          : ` (dentro da tarifa base até ${chaleUnit.baseIncludedGuests ?? 3} pessoas)`}
                      </span>
                      <span className="font-editorial text-3xl font-bold text-[#DDA04B]">
                        {formatBRL(chaleNightly)}
                        <span className="font-sans text-xs font-normal text-[#EDE6D8]/70">
                          {' '}
                          / diária
                        </span>
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                  <div className="grid gap-1.5 text-xs text-[#EDE6D8]/80 sm:grid-cols-2">
                    {chaleUnit.highlights.slice(0, 4).map((h) => (
                      <span key={h} className="flex items-center gap-1.5">
                        <Check className="h-3.5 w-3.5 shrink-0 text-[#DDA04B]" />
                        {h}
                      </span>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      openBookingModal({
                        category: 'Chalé',
                        unitId: 'chale-toca',
                        serviceName: 'Chalé da Toca',
                        estimatedPrice: chaleNightly,
                      })
                    }
                    className="rounded-xl bg-[#C47D2B] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#DDA04B] hover:text-[#17231C]"
                  >
                    Reservar o Chalé ({chaleGuestsSim}p)
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* CAMPING, WILD CAMPING & DAY USE */}
      {visibleOutdoor.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6">
          <h2 className="font-editorial text-3xl font-bold text-[#17231C]">
            Camping, Wild Camping &amp; Use Day
          </h2>
          <div className="mt-6 grid gap-6 lg:grid-cols-3">
            {visibleOutdoor.map((unit) => (
              <article
                key={unit.id}
                className="flex flex-col overflow-hidden rounded-3xl border border-[#17231C]/12 bg-[#FBF9F5] shadow-xs"
              >
                <div className="relative h-48 overflow-hidden">
                  <img src={unit.image} alt={unit.name} className="h-full w-full object-cover" />
                  <span className="absolute left-3.5 top-3.5 rounded-full bg-[#17231C]/85 px-3 py-1 font-mono text-[10px] font-semibold uppercase text-[#DDA04B]">
                    {unit.faunaTag}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <h3 className="font-editorial text-2xl font-bold text-[#17231C]">{unit.name}</h3>
                  <p className="mt-1 font-mono text-[11px] text-[#55765C]">{unit.bedsLabel}</p>
                  <p className="mt-2.5 text-xs leading-relaxed text-[#1C1917]/75">
                    {unit.description}
                  </p>
                  <ul className="mt-4 space-y-1.5 text-xs text-[#1C1917]/80">
                    {unit.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-2">
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#3F5A45]" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-auto flex items-center justify-between border-t border-[#17231C]/10 pt-5">
                    <div>
                      <span className="font-mono text-[10px] uppercase text-[#1C1917]/55">
                        Por pessoa
                      </span>
                      <p className="font-editorial text-2xl font-bold text-[#17231C]">
                        {formatBRL(unit.basePrice)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        openBookingModal({
                          category: unit.reservationCategory,
                          unitId: unit.id,
                          serviceName: unit.name,
                          estimatedPrice: unit.basePrice,
                        })
                      }
                      className="rounded-xl bg-[#17231C] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#C47D2B]"
                    >
                      Reservar
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-10 flex flex-col items-start justify-between gap-4 rounded-3xl bg-[#EDE6D8] p-6 sm:flex-row sm:items-center sm:p-8">
            <div className="flex items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#17231C] text-[#DDA04B]">
                <Sun className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-editorial text-2xl font-bold text-[#17231C]">
                  Vem passar só o dia (Use Day)?
                </h3>
                <p className="mt-0.5 text-xs text-[#1C1917]/75">
                  Agende seu Day Use + Cesta de Café da Mountain Bakery e pegue nosso tapete de
                  piquenique emprestado para a borda do cânion.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                openBookingModal({
                  category: 'Day Use',
                  unitId: 'day-use',
                  serviceName: 'Day Use (Use Day)',
                  estimatedPrice: 45,
                })
              }
              className="shrink-0 rounded-xl bg-[#C47D2B] px-5 py-3 text-xs font-semibold text-white hover:bg-[#A6651D]"
            >
              Agendar Day Use
            </button>
          </div>
        </section>
      )}
    </div>
  )
}
