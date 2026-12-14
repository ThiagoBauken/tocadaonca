import { Calendar, Clock, MapPin, PlusCircle, Sparkles, Users } from 'lucide-react'
import { useState } from 'react'
import { useToca } from '../context/TocaContext'
import type { TocaEvent } from '../types'

const EVENT_CATS: ('Todos' | TocaEvent['category'])[] = [
  'Todos',
  'Expedição',
  'Gastronomia',
  'Escalada & Vertical',
  'Cultura & Luau',
  'Workshop',
]

export function EventsPage() {
  const { events, openBookingModal, navigate } = useToca()
  const [cat, setCat] = useState<'Todos' | TocaEvent['category']>('Todos')

  const filtered = cat === 'Todos' ? events : events.filter((e) => e.category === cat)

  return (
    <div className="pb-20">
      <section className="topo-bg bg-[#17231C] py-16 text-[#F6F2EA] sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <span className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.2em] text-[#DDA04B]">
                <Calendar className="h-3.5 w-3.5" />
                Agenda Oficial • Toca da Onça
              </span>
              <h1 className="font-editorial mt-2 text-4xl font-bold sm:text-5xl">
                Eventos &amp; Programação
              </h1>
              <p className="mt-3 max-w-2xl text-sm text-[#EDE6D8]/85 sm:text-base">
                Expedições abertas ao amanhecer, encontros de escalada e abertura de vias, luais ao
                redor do fogo, workshops da Mountain Bakery e celebrações de temporada na serra.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('gestao')}
              className="inline-flex items-center gap-2 self-start rounded-xl bg-white/12 px-4 py-2.5 text-xs font-semibold text-[#F6F2EA] ring-1 ring-white/20 transition hover:bg-[#C47D2B] lg:self-auto"
            >
              <PlusCircle className="h-4 w-4" />
              Adicionar / Editar Programação (Gestão)
            </button>
          </div>

          <div className="mt-8 flex flex-wrap gap-2">
            {EVENT_CATS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCat(c)}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                  cat === c
                    ? 'bg-[#C47D2B] text-white'
                    : 'bg-white/10 text-[#EDE6D8] hover:bg-white/20'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6">
        {filtered.length === 0 ? (
          <div className="rounded-3xl border border-[#17231C]/10 bg-[#FBF9F5] p-12 text-center">
            <p className="font-editorial text-2xl font-bold text-[#17231C]">
              Nenhum evento nesta categoria no momento
            </p>
            <p className="mt-2 text-xs text-[#1C1917]/65">
              Você pode cadastrar novos eventos na aba Gestão &amp; Reservas.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {filtered.map((ev) => (
              <article
                key={ev.id}
                className="flex flex-col overflow-hidden rounded-3xl border border-[#17231C]/12 bg-[#FBF9F5] shadow-xs transition hover:shadow-lg"
              >
                <div className="relative h-52 overflow-hidden">
                  <img src={ev.image} alt={ev.title} className="h-full w-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0F1813]/85 via-transparent to-transparent" />
                  <div className="absolute left-4 top-4 flex flex-wrap gap-2">
                    <span className="rounded-full bg-[#17231C]/90 px-3 py-1 font-mono text-[10px] font-semibold uppercase text-[#DDA04B]">
                      {ev.category}
                    </span>
                    {ev.featured && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#C47D2B] px-3 py-1 text-[10px] font-semibold text-white">
                        <Sparkles className="h-3 w-3" /> Destaque
                      </span>
                    )}
                  </div>
                  <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between font-mono text-xs text-[#F6F2EA]">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-[#DDA04B]" />
                      {ev.date.split('-').reverse().join('/')}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-[#DDA04B]" />
                      {ev.time}
                    </span>
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <h2 className="font-editorial text-2xl font-bold text-[#17231C]">{ev.title}</h2>
                  <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-[#55765C]">
                    <MapPin className="h-3.5 w-3.5" />
                    {ev.location}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-[#1C1917]/80">
                    {ev.description}
                  </p>

                  <div className="mt-auto pt-6">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#17231C]/10 pt-4">
                      <div>
                        <p className="font-mono text-xs font-bold text-[#A6651D]">{ev.price}</p>
                        <p className="flex items-center gap-1 text-[11px] text-[#55765C]">
                          <Users className="h-3 w-3" />
                          {ev.spotsLeft} de {ev.spotsTotal} vagas disponíveis
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          openBookingModal({
                            category: 'Atividade / Expedição',
                            serviceName: `Evento: ${ev.title}`,
                            estimatedPrice: 240,
                            notes: `Data do evento: ${ev.date} às ${ev.time}.`,
                          })
                        }
                        className="rounded-xl bg-[#17231C] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#C47D2B]"
                      >
                        Inscrever-se / Reservar
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
