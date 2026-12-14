import {
  ArrowRight,
  ChevronDown,
  Compass,
  Flame,
  MapPin,
  Mountain,
  Sparkles,
  Tent,
  TreePine,
  Utensils,
} from 'lucide-react'
import { useState } from 'react'
import { HeroCarousel } from '../components/HeroCarousel'
import { useToca } from '../context/TocaContext'
import { MOUNTAIN_FAQS } from '../data/expeditionDetails'
import {
  ACTIVITIES,
  STAY_OPTIONS,
  TOCA_CONTACT,
  formatBRL,
} from '../data/tocaData'

export function HomePage() {
  const { navigate, openBookingModal, events } = useToca()
  const [openFaq, setOpenFaq] = useState<number | null>(0)

  const featuredActivities = ACTIVITIES.filter((a) =>
    ['travessia-3-reinos', 'ultra-trekking-ausentes', 'trilha-realengo', '4x4-rota-do-canion'].includes(a.id)
  )

  return (
    <div className="space-y-0">
      {/* FULL-SCREEN CINEMATIC BACKGROUND CAROUSEL (Photo Ken Burns + Video-Ready, Refugios de Patagonia style) */}
      <HeroCarousel />

      {/* CONHEÇA NOSSO ABRIGO DE MONTANHA */}
      <section className="topo-light mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="relative lg:col-span-6">
            <div className="overflow-hidden rounded-3xl shadow-xl ring-1 ring-[#17231C]/10">
              <img
                src="/images/abrigo-montanha.jpg"
                alt="Abrigo de Montanha Toca da Onça entre Araucárias"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
            <div className="absolute -bottom-5 left-5 right-5 rounded-2xl bg-[#17231C] p-4 text-[#F6F2EA] shadow-xl sm:left-6 sm:right-auto sm:max-w-xs">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#DDA04B]">
                Localização Estratégica
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#EDE6D8]/90">
                A <strong>12 km do Cânion Monte Negro</strong> (ponto mais alto do RS) e portal para
                Boa Vista, Amola Faca, Realengo e Rocinha.
              </p>
            </div>
          </div>

          <div className="space-y-6 pt-4 lg:col-span-6 lg:pt-0">
            <span className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#C47D2B]">
              Conheça nosso Abrigo de Montanha
            </span>
            <h2 className="font-editorial text-3xl font-bold leading-tight text-[#17231C] sm:text-4xl">
              Hospitalidade raiz nos Campos de Cima da Serra, onde a aventura encontra a lareira.
            </h2>
            <p className="text-base leading-relaxed text-[#1C1917]/75">
              A <strong>Toca da Onça</strong> é mais do que uma pousada ou camping: somos uma base
              viva de montanhismo em meio a 60 hectares de Mata de Araucária, rios de pedra e bordas
              basálticas. Aqui você guarda sua mochila, seca a bota perto do fogão a lenha, consulta
              os croquis de escalada com a comunidade e acorda com o aroma dos pães de fermentação
              natural da nossa <strong>Mountain Bakery</strong>.
            </p>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { icon: TreePine, value: '60 ha', label: 'Mata de Araucárias' },
                { icon: Mountain, value: '1.280m', label: 'Altitude na base' },
                { icon: Flame, value: 'Lareira', label: 'Calor & convívio' },
                { icon: Compass, value: '6+', label: 'Cânions vizinhos' },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-[#17231C]/10 bg-[#FBF9F5] p-3.5"
                >
                  <stat.icon className="h-4 w-4 text-[#C47D2B]" />
                  <p className="font-editorial mt-2 text-xl font-bold text-[#17231C]">
                    {stat.value}
                  </p>
                  <p className="text-[11px] text-[#1C1917]/65">{stat.label}</p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigate('hospedagens')}
                className="inline-flex items-center gap-2 rounded-xl bg-[#17231C] px-5 py-3 text-sm font-semibold text-[#F6F2EA] transition hover:bg-[#2F4738]"
              >
                Ver Hostel, Camping, Chalés &amp; Day Use
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => navigate('contato')}
                className="inline-flex items-center gap-2 rounded-xl border border-[#17231C]/20 bg-white px-5 py-3 text-sm font-semibold text-[#17231C] transition hover:bg-[#EDE6D8]"
              >
                Sobre Nós &amp; Transfers
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* HOSPEDAGENS & DAY USE */}
      <section className="border-y border-[#17231C]/10 bg-[#EDE6D8]/55 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#55765C]">
                Hospedagens &amp; Day Use
              </span>
              <h2 className="font-editorial mt-1 text-3xl font-bold text-[#17231C] sm:text-4xl">
                Escolha como viver a montanha
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('hospedagens')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#A6651D] hover:underline"
            >
              Comparar todas as opções
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {STAY_OPTIONS.map((stay) => (
              <article
                key={stay.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-[#17231C]/10 bg-[#FBF9F5] shadow-xs transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="relative h-44 overflow-hidden">
                  <img
                    src={stay.image}
                    alt={stay.title}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-[#17231C]/85 px-2.5 py-0.5 text-[10px] font-semibold text-[#F6F2EA] backdrop-blur-xs">
                    {stay.badge}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <h3 className="font-editorial text-lg font-bold text-[#17231C]">{stay.title}</h3>
                  <p className="mt-1 text-xs text-[#1C1917]/65">{stay.subtitle}</p>
                  <div className="mt-auto pt-4">
                    <p className="font-mono text-xs text-[#55765C]">a partir de</p>
                    <p className="font-editorial text-xl font-bold text-[#17231C]">
                      {formatBRL(stay.priceFrom)}
                    </p>
                    <p className="text-[11px] text-[#1C1917]/55">{stay.unit}</p>
                    <button
                      type="button"
                      onClick={() =>
                        openBookingModal({
                          category:
                            stay.id === 'hostel'
                              ? 'Hostel'
                              : stay.id === 'camping'
                                ? 'Camping'
                                : stay.id === 'chale'
                                  ? 'Chalé'
                                  : stay.id === 'wild-camping'
                                    ? 'Wild Camping'
                                    : 'Day Use',
                          serviceName: stay.title,
                          estimatedPrice: stay.priceFrom,
                        })
                      }
                      className="mt-3 w-full rounded-xl bg-[#17231C] py-2 text-xs font-semibold text-[#F6F2EA] transition hover:bg-[#C47D2B]"
                    >
                      Reservar
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* EXPEDIÇÕES & ATIVIDADES (estilo Torres del Paine) */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#C47D2B]">
              Trilhas • Travessias • 4x4 • Cavalgada • Rapel • Escalada
            </span>
            <h2 className="font-editorial mt-1 text-3xl font-bold text-[#17231C] sm:text-4xl">
              Expedições assinadas pela Toca da Onça
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-[#1C1917]/70">
              Roteiros detalhados dia a dia com ficha técnica, apoio 4x4, croquis de escalada e a
              possibilidade de contratar nossa equipe para organizar sua aventura sob medida.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('atividades')}
            className="inline-flex items-center gap-2 rounded-xl bg-[#17231C] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#C47D2B]"
          >
            Ver todas as 14 atividades + Croquis
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {featuredActivities.map((act) => (
            <article
              key={act.id}
              onClick={() => navigate('atividades')}
              className="group cursor-pointer overflow-hidden rounded-3xl border border-[#17231C]/10 bg-[#FBF9F5] shadow-xs transition hover:-translate-y-1 hover:shadow-xl"
            >
              <div className="relative h-52 overflow-hidden">
                <img
                  src={act.image}
                  alt={act.name}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0F1813]/80 via-transparent to-transparent" />
                <span className="absolute left-3.5 top-3.5 rounded-full bg-[#C47D2B] px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-white">
                  {act.categoryLabel}
                </span>
                <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between text-[11px] font-mono text-[#F6F2EA]">
                  <span>{act.duration}</span>
                  <span>{act.difficulty}</span>
                </div>
              </div>
              <div className="p-5">
                <h3 className="font-editorial text-xl font-bold text-[#17231C] group-hover:text-[#A6651D]">
                  {act.name}
                </h3>
                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#1C1917]/70">
                  {act.subtitle}
                </p>
                <div className="mt-4 flex items-center justify-between border-t border-[#17231C]/10 pt-3">
                  <span className="font-mono text-xs font-bold text-[#17231C]">
                    {act.priceLabel}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#3F5A45]">
                    Ver roteiro <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* DESTAQUE INTERATIVO: MONTE SUA CESTA DE CAFÉ + PEGUE E PAGUE */}
      <section className="topo-bg bg-[#17231C] py-20 text-[#F6F2EA]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-6">
              <span className="inline-flex items-center gap-2 rounded-full bg-[#C47D2B]/20 px-3.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-widest text-[#DDA04B] ring-1 ring-[#DDA04B]/30">
                <Sparkles className="h-3.5 w-3.5" />
                Experiência Exclusiva na Borda
              </span>
              <h2 className="font-editorial text-3xl font-bold leading-tight sm:text-5xl">
                Monte sua Cesta de Café para um{' '}
                <span className="italic text-[#DDA04B]">piquenique no cânion.</span>
              </h2>
              <p className="text-base leading-relaxed text-[#EDE6D8]/80">
                Escolha o tamanho da sua cesta — <strong>Cesta 1 (15 itens)</strong>,{' '}
                <strong>Cesta 2 (10 itens)</strong> ou <strong>Cesta 3 (8 itens)</strong> — selecione
                pães de fermentação natural, croissants, bolos, quiches, queijo serrano, geleias e o
                Mel da Borda dos Cânions. Adicione <strong>vinhos ou espumante</strong> e aproveite:
                nós <strong>emprestamos o tapete para piquenique no cânion</strong>!
              </p>

              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: 'Cesta 1', cap: 'Cabe 15 itens', price: 'R$ 245' },
                  { label: 'Cesta 2', cap: 'Cabe 10 itens', price: 'R$ 175' },
                  { label: 'Cesta 3', cap: 'Cabe 8 itens', price: 'R$ 138' },
                ].map((c) => (
                  <div
                    key={c.label}
                    className="rounded-2xl bg-white/6 p-3.5 ring-1 ring-white/12"
                  >
                    <p className="font-editorial text-lg font-bold text-[#DDA04B]">{c.label}</p>
                    <p className="text-xs text-[#EDE6D8]/85">{c.cap}</p>
                    <p className="mt-1 font-mono text-xs font-semibold text-white">{c.price}</p>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => navigate('cardapio')}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#C47D2B] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#DDA04B] hover:text-[#17231C]"
                >
                  <Utensils className="h-4 w-4" />
                  Montar Minha Cesta Agora
                </button>
                <button
                  type="button"
                  onClick={() => navigate('cardapio')}
                  className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-5 py-3.5 text-sm font-semibold text-[#F6F2EA] ring-1 ring-white/20 transition hover:bg-white/20"
                >
                  Ver Cardápio Pegue e Pague
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative overflow-hidden rounded-3xl ring-1 ring-white/15">
                <img
                  src="/images/cesta-piquenique.jpg"
                  alt="Cesta de café da manhã no tapete de piquenique na borda do cânion"
                  className="aspect-[16/11] w-full object-cover"
                />
                <div className="absolute bottom-4 left-4 right-4 rounded-2xl bg-[#0F1813]/85 p-4 backdrop-blur-md ring-1 ring-white/10">
                  <p className="text-xs font-semibold text-[#DDA04B]">
                    Cortesia da Toca da Onça
                  </p>
                  <p className="mt-0.5 text-xs text-[#EDE6D8]/90">
                    Emprestamos tapete aconchegante para você estender na borda do cânion + taças de
                    vidro ao adicionar vinhos ou espumante.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* AS DUAS MARCAS IRMÃS: MOUNTAIN BAKERY & MEL DA BORDA DOS CÂNIONS */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <div className="text-center">
          <span className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#55765C]">
            Nossas Produções Artesanais
          </span>
          <h2 className="font-editorial mt-1 text-3xl font-bold text-[#17231C] sm:text-4xl">
            Do forno a lenha e das colmeias de altitude
          </h2>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-2">
          {/* Mountain Bakery */}
          <article className="group overflow-hidden rounded-3xl border border-[#17231C]/10 bg-[#FBF9F5] shadow-sm transition hover:shadow-xl">
            <div className="relative h-64 overflow-hidden">
              <img
                src="/images/mountain-bakery.jpg"
                alt="Mountain Bakery — pães de fermentação natural, focaccias, bolos e mesas gastronômicas"
                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />
              <span className="absolute left-4 top-4 rounded-full bg-[#17231C]/85 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#DDA04B]">
                Padaria Artesanal de Montanha
              </span>
            </div>
            <div className="space-y-4 p-7">
              <h3 className="font-editorial text-3xl font-bold text-[#17231C]">Mountain Bakery</h3>
              <p className="text-sm leading-relaxed text-[#1C1917]/75">
                Fermentação natural no clima frio da serra. Produzimos pães rústicos, focaccias,
                quiches, bolos caseiros, pizzas e geleias — além de assinarmos{' '}
                <strong>Mesas Gastronômicas</strong> memoráveis e{' '}
                <strong>Eventos Corporativos</strong> na serra.
              </p>
              <div className="flex flex-wrap gap-2">
                {['Eventos Corporativos', 'Catálogo Artesanal', 'Mesas Gastronômicas'].map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-[#EDE6D8] px-3 py-1 text-xs font-medium text-[#17231C]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              <button
                type="button"
                onClick={() => navigate('bakery')}
                className="inline-flex items-center gap-2 rounded-xl bg-[#17231C] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#C47D2B]"
              >
                Conhecer a Mountain Bakery
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </article>

          {/* Mel da Borda dos Cânions */}
          <article className="group overflow-hidden rounded-3xl border border-[#17231C]/10 bg-[#FBF9F5] shadow-sm transition hover:shadow-xl">
            <div className="relative h-64 overflow-hidden">
              <img
                src="/images/mel-canions.jpg"
                alt="Mel da Borda dos Cânions — mel puro de altitude e melato de bracatinga"
                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />
              <span className="absolute left-4 top-4 rounded-full bg-[#C47D2B] px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-white">
                Apicultura de Altitude • 1.280m
              </span>
            </div>
            <div className="space-y-4 p-7">
              <h3 className="font-editorial text-3xl font-bold text-[#17231C]">
                Mel da Borda dos Cânions
              </h3>
              <p className="text-sm leading-relaxed text-[#1C1917]/75">
                Colhido diretamente nos campos nativos e matas de bracatinga ao redor dos cânions de
                São José dos Ausentes. Mel cru, não aquecido e rastreado — incluindo o raríssimo{' '}
                <strong>Mel de Melato de Bracatinga</strong>.
              </p>
              <div className="flex flex-wrap gap-2">
                {['Sobre nossa Apicultura', 'Melato de Bracatinga', 'Loja Online'].map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-[#F9EEDB] px-3 py-1 text-xs font-medium text-[#A6651D]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              <button
                type="button"
                onClick={() => navigate('mel')}
                className="inline-flex items-center gap-2 rounded-xl bg-[#C47D2B] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#A6651D]"
              >
                Explorar Mel da Borda &amp; Loja
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </article>
        </div>
      </section>

      {/* PRÓXIMOS EVENTOS & PROGRAMAÇÃO */}
      <section className="border-y border-[#17231C]/10 bg-[#EDE6D8]/50 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#C47D2B]">
                Agenda da Montanha
              </span>
              <h2 className="font-editorial mt-1 text-3xl font-bold text-[#17231C]">
                Próximos Eventos &amp; Programação
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('eventos')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#17231C] hover:text-[#C47D2B]"
            >
              Ver programação completa
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {events.slice(0, 3).map((ev) => (
              <article
                key={ev.id}
                className="flex flex-col justify-between rounded-2xl border border-[#17231C]/10 bg-[#FBF9F5] p-5 shadow-xs"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-[#17231C] px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-[#DDA04B]">
                      {ev.category}
                    </span>
                    <span className="font-mono text-xs text-[#55765C]">
                      {ev.date.split('-').reverse().join('/')} • {ev.time}
                    </span>
                  </div>
                  <h3 className="font-editorial mt-3 text-xl font-bold text-[#17231C]">
                    {ev.title}
                  </h3>
                  <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-[#1C1917]/70">
                    {ev.description}
                  </p>
                </div>
                <div className="mt-5 flex items-center justify-between border-t border-[#17231C]/10 pt-3">
                  <span className="text-xs font-semibold text-[#A6651D]">{ev.price}</span>
                  <button
                    type="button"
                    onClick={() =>
                      openBookingModal({
                        category: 'Atividade / Expedição',
                        serviceName: `Evento: ${ev.title}`,
                        estimatedPrice: 220,
                        notes: `Inscrição para o evento de ${ev.date}.`,
                      })
                    }
                    className="rounded-lg bg-[#3F5A45] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#2F4738]"
                  >
                    Garantir Vaga
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ + LOCALIZAÇÃO RÁPIDA (padrão Torres del Paine) */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#55765C]">
              Dúvidas Frequentes
            </span>
            <h2 className="font-editorial mt-1 text-3xl font-bold text-[#17231C]">
              Prepare-se para os Campos de Cima da Serra
            </h2>
            <div className="mt-6 space-y-3">
              {MOUNTAIN_FAQS.map((faq, idx) => {
                const isOpen = openFaq === idx
                return (
                  <div
                    key={faq.q}
                    className="overflow-hidden rounded-2xl border border-[#17231C]/10 bg-[#FBF9F5]"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-[#17231C]"
                    >
                      <span>{faq.q}</span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-[#C47D2B] transition ${isOpen ? 'rotate-180' : ''}`}
                      />
                    </button>
                    {isOpen && (
                      <div className="border-t border-[#17231C]/10 px-5 py-4 text-xs leading-relaxed text-[#1C1917]/75">
                        {faq.a}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-[#17231C]/10 bg-[#17231C] p-7 text-[#F6F2EA] shadow-xl">
              <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[#DDA04B]">
                <MapPin className="h-4 w-4" />
                Onde Estamos
              </div>
              <h3 className="font-editorial mt-2 text-2xl font-bold">
                São José dos Ausentes — RS
              </h3>
              <p className="mt-2 text-sm text-[#EDE6D8]/80">
                {TOCA_CONTACT.address}
                <br />
                {TOCA_CONTACT.cityState}
              </p>

              <div className="mt-5 overflow-hidden rounded-2xl border border-white/15">
                <iframe
                  title="Mapa Toca da Onça São José dos Ausentes"
                  src={TOCA_CONTACT.mapsEmbedUrl}
                  className="h-48 w-full border-0"
                  loading="lazy"
                />
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => navigate('contato')}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#C47D2B] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#DDA04B] hover:text-[#17231C]"
                >
                  Como Chegar, Transfers &amp; Contato
                </button>
                <button
                  type="button"
                  onClick={() => navigate('atividades')}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white/10 px-4 py-2.5 text-xs font-semibold text-[#F6F2EA] hover:bg-white/20"
                >
                  <Tent className="h-3.5 w-3.5" />
                  Organize sua Aventura
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
