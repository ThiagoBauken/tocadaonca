import {
  ArrowRight,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Coffee,
  Film,
  Mountain,
  Pause,
  Play,
  ShieldCheck,
  Users,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { useToca } from '../context/TocaContext'
import type { PageId, Reservation } from '../types'

export interface HeroSlide {
  id: string
  image: string
  /** Optional local MP4/WebM path (e.g. '/videos/toca-reel.mp4') for full-bleed background video */
  videoSrc?: string
  locationTag: string
  eyebrow: string
  headlineStart: string
  headlineItalic: string
  description: string
  ctaLabel: string
  ctaPage: PageId
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'canions-abrigo',
    image: '/images/hero-canyon.jpg',
    locationTag: 'São José dos Ausentes • RS • 1.280m',
    eyebrow: '01 / 06 • Abrigo de Montanha',
    headlineStart: 'O abrigo de montanha na ',
    headlineItalic: 'borda dos cânions.',
    description:
      'Hostel (Leão-Baio, Gralha-Azul, Curucaca e Lobo-Guará), Chalé até 5 pessoas, Camping, Wild Camping e Day Use cercados por 60 hectares de Araucárias.',
    ctaLabel: 'Explorar Trilhas & Travessias',
    ctaPage: 'atividades',
  },
  {
    id: 'travessias-patagonia',
    image: '/images/trekking.jpg',
    locationTag: 'Realengo • 3 Reinos • Serra da Rocinha',
    eyebrow: '02 / 06 • Expedições & Montanhismo',
    headlineStart: 'Travessias acima do ',
    headlineItalic: 'mar de nuvens.',
    description:
      'Trilhas Cabeça do Índio, Realengo e Pontão, Travessia 3 Reinos, Ultra Trekking Ausentes, Full Day Travessia, Rapel com fotos e Croquiteca de Escalada.',
    ctaLabel: 'Ver Expedições & Mapas GPX',
    ctaPage: 'atividades',
  },
  {
    id: 'cesta-piquenique',
    image: '/images/cesta-piquenique.jpg',
    locationTag: 'Cesta 1 (15) • Cesta 2 (10) • Cesta 3 (8)',
    eyebrow: '03 / 06 • Piquenique na Borda',
    headlineStart: 'Monte sua cesta de café ',
    headlineItalic: 'olhando o abismo.',
    description:
      'Escolha cada item artesanal, adicione vinhos ou espumantes da serra e aproveite: nós emprestamos o tapete para seu piquenique no cânion.',
    ctaLabel: 'Montar Minha Cesta Agora',
    ctaPage: 'cardapio',
  },
  {
    id: 'abrigo-lareira',
    image: '/images/abrigo-montanha.jpg',
    locationTag: '4 Quartos Temáticos • Chalé • Lareira',
    eyebrow: '04 / 06 • Conheça Nosso Abrigo',
    headlineStart: 'Calor de lareira após ',
    headlineItalic: 'cada jornada.',
    description:
      'Hospitalidade raiz nos Campos de Cima da Serra: fogão a lenha, banho quente a gás, Pegue e Pague e base equipada para montanhistas e famílias.',
    ctaLabel: 'Conhecer Quartos & Chalé',
    ctaPage: 'hospedagens',
  },
  {
    id: 'mountain-bakery',
    image: '/images/mountain-bakery.jpg',
    locationTag: 'Catálogo • Mesas Gastronômicas • Corporativo',
    eyebrow: '05 / 06 • Mountain Bakery & Mel da Borda',
    headlineStart: 'Fermentação natural e ',
    headlineItalic: 'mel de altitude.',
    description:
      'Pães Tradicional, Multigrãos e Chia, focaccias, pizzas 4 sabores, quiches, mesas gastronômicas e o raro Mel de Melato de Bracatinga.',
    ctaLabel: 'Conhecer Mountain Bakery',
    ctaPage: 'bakery',
  },
  {
    id: 'overland-4x4',
    image: '/images/overland-4x4.jpg',
    locationTag: 'Rota das Águas • Rota do Cânion • Personalizado',
    eyebrow: '06 / 06 • 4x4, Cavalgada & Transfers',
    headlineStart: 'Acesso 4x4 às paisagens ',
    headlineItalic: 'mais selvagens.',
    description:
      'Passeios 4x4 por cachoeiras e mirantes, cavalgada na borda do cânion, transfers de aeroportos e curadoria completa para organizar sua aventura.',
    ctaLabel: 'Organizar Minha Aventura',
    ctaPage: 'atividades',
  },
]

const SLIDE_DURATION_MS = 6500

export function HeroCarousel() {
  const { navigate, openBookingModal } = useToca()
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const [quickCategory, setQuickCategory] = useState<Reservation['category']>('Hostel')
  const [quickDate, setQuickDate] = useState('2026-12-20')
  const [quickGuests, setQuickGuests] = useState(2)

  useEffect(() => {
    if (paused) return
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % HERO_SLIDES.length)
    }, SLIDE_DURATION_MS)
    return () => window.clearInterval(timer)
  }, [paused])

  const current = HERO_SLIDES[index]

  const goPrev = () => setIndex((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)
  const goNext = () => setIndex((prev) => (prev + 1) % HERO_SLIDES.length)

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault()
    const priceMap: Record<string, number> = {
      Hostel: 115,
      Camping: 65,
      Chalé: 500,
      'Wild Camping': 45,
      'Day Use': 45,
      'Atividade / Expedição': 220,
      'Cesta de Café': 175,
    }
    openBookingModal({
      category: quickCategory,
      serviceName:
        quickCategory === 'Atividade / Expedição'
          ? 'Trilha / Travessia nos Cânions'
          : quickCategory === 'Cesta de Café'
            ? 'Cesta de Café Clássica (10 itens + Tapete)'
            : `${quickCategory} — Toca da Onça`,
      estimatedPrice: priceMap[quickCategory] ?? 115,
      notes: `Busca rápida da Home para ${quickGuests} pessoa(s) em ${quickDate}.`,
    })
  }

  return (
    <section className="relative min-h-[88vh] overflow-hidden bg-[#0F1813] text-[#F6F2EA] flex flex-col justify-between">
      {/* FULL-BLEED BACKGROUND CAROUSEL (Photo Ken Burns + Video-Ready Layer) */}
      <div className="absolute inset-0">
        {HERO_SLIDES.map((slide, i) => {
          const isActive = i === index
          return (
            <div
              key={slide.id}
              className={`absolute inset-0 transition-opacity duration-[1200ms] ease-in-out ${
                isActive ? 'opacity-100 z-[1]' : 'opacity-0 z-0 pointer-events-none'
              }`}
              aria-hidden={!isActive}
            >
              {slide.videoSrc ? (
                <video
                  src={slide.videoSrc}
                  poster={slide.image}
                  autoPlay
                  muted
                  loop
                  playsInline
                  className="h-full w-full object-cover object-center opacity-80"
                />
              ) : (
                <img
                  key={`${slide.id}-${isActive ? 'active' : 'idle'}`}
                  src={slide.image}
                  alt={`${slide.headlineStart}${slide.headlineItalic}`}
                  className={`h-full w-full object-cover object-center opacity-80 ${
                    isActive && !paused ? 'animate-ken-burns' : 'scale-105'
                  }`}
                />
              )}
            </div>
          )
        })}

        {/* Atmospheric mountain vignette gradient */}
        <div className="absolute inset-0 z-[2] bg-gradient-to-b from-[#0F1813]/75 via-[#0F1813]/38 to-[#0F1813]/92" />
        <div className="absolute inset-0 z-[2] bg-gradient-to-r from-[#0F1813]/80 via-[#0F1813]/30 to-transparent" />
      </div>

      {/* TOP CINEMA SCENE BAR (Refugios de Patagonia vibe) */}
      <div className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-4 pt-6 sm:px-6 sm:pt-8">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C47D2B]/25 px-3 py-1 font-mono text-[11px] font-medium uppercase tracking-widest text-[#DDA04B] ring-1 ring-[#DDA04B]/40 backdrop-blur-md">
            <Mountain className="h-3.5 w-3.5" />
            {current.locationTag}
          </span>
          <span className="hidden items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-medium text-[#F6F2EA] ring-1 ring-white/15 backdrop-blur-md sm:inline-flex">
            <ShieldCheck className="h-3.5 w-3.5 text-[#86B892]" />
            Reserva Direta • Sem Overbooking
          </span>
        </div>

        {/* Carousel Playback Controls */}
        <div className="flex items-center gap-1.5 rounded-full bg-[#0F1813]/65 p-1.5 ring-1 ring-white/15 backdrop-blur-md">
          <button
            type="button"
            onClick={goPrev}
            aria-label="Cena anterior"
            className="flex h-7 w-7 items-center justify-center rounded-full text-[#F6F2EA]/85 transition hover:bg-white/15 hover:text-white"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? 'Retomar carrossel' : 'Pausar carrossel'}
            className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-[#DDA04B] transition hover:bg-white/20"
          >
            {paused ? <Play className="ml-0.5 h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label="Próxima cena"
            className="flex h-7 w-7 items-center justify-center rounded-full text-[#F6F2EA]/85 transition hover:bg-white/15 hover:text-white"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* MAIN EDITORIAL HERO CONTENT */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-12 pt-10 sm:px-6 sm:pb-16 sm:pt-14">
        <div className="max-w-3xl">
          <div className="mb-3 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.22em] text-[#DDA04B]">
            <Film className="h-3.5 w-3.5" />
            <span>{current.eyebrow}</span>
          </div>

          <h1
            key={current.id}
            className="font-editorial text-4xl font-bold leading-[1.05] tracking-tight text-[#F6F2EA] sm:text-6xl lg:text-[68px]"
          >
            {current.headlineStart}
            <span className="italic text-[#DDA04B]">{current.headlineItalic}</span>
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#EDE6D8]/92 sm:text-lg">
            {current.description}
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => navigate(current.ctaPage)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#C47D2B] px-6 py-3.5 text-sm font-semibold text-white shadow-lg transition hover:bg-[#DDA04B] hover:text-[#17231C]"
            >
              {current.ctaLabel}
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => navigate('hospedagens')}
              className="inline-flex items-center gap-2 rounded-xl bg-white/12 px-6 py-3.5 text-sm font-semibold text-[#F6F2EA] ring-1 ring-white/25 backdrop-blur-sm transition hover:bg-white/20"
            >
              Conheça nosso Abrigo
            </button>
            <button
              type="button"
              onClick={() => navigate('cardapio')}
              className="inline-flex items-center gap-2 rounded-xl bg-[#223429]/80 px-5 py-3.5 text-sm font-semibold text-[#EDE6D8] ring-1 ring-[#86B892]/30 backdrop-blur-sm transition hover:bg-[#2F4738]"
            >
              <Coffee className="h-4 w-4 text-[#DDA04B]" />
              Monte sua Cesta de Café
            </button>
          </div>
        </div>

        {/* SLIDE PROGRESS BAR INDICATORS */}
        <div className="mt-10 grid grid-cols-3 gap-2 sm:grid-cols-6">
          {HERO_SLIDES.map((slide, i) => {
            const isActive = i === index
            return (
              <button
                key={slide.id}
                type="button"
                onClick={() => setIndex(i)}
                className="group text-left"
              >
                <div className="h-1 w-full overflow-hidden rounded-full bg-white/20">
                  {isActive ? (
                    <div
                      key={`${slide.id}-${paused ? 'p' : 'r'}`}
                      className={`h-full rounded-full bg-[#DDA04B] ${
                        paused ? 'w-full' : 'animate-slide-progress'
                      }`}
                    />
                  ) : (
                    <div className="h-full w-0 rounded-full bg-white/60 transition group-hover:w-1/2" />
                  )}
                </div>
                <span
                  className={`mt-1.5 block truncate font-mono text-[10px] uppercase tracking-wider transition ${
                    isActive
                      ? 'font-bold text-[#DDA04B]'
                      : 'text-[#EDE6D8]/60 group-hover:text-white'
                  }`}
                >
                  {slide.eyebrow.replace(/^\d+ \/ \d+ • /, '')}
                </span>
              </button>
            )
          })}
        </div>

        {/* PATAGONIA QUICK BOOKING BAR */}
        <form
          onSubmit={handleQuickSearch}
          className="mt-7 grid gap-3 rounded-2xl border border-white/15 bg-[#FBF9F5]/95 p-4 text-[#1C1917] shadow-2xl backdrop-blur-md sm:grid-cols-2 lg:grid-cols-5 lg:items-end"
        >
          <div className="lg:col-span-2">
            <label className="mb-1 block font-mono text-[10px] font-semibold uppercase tracking-wider text-[#55765C]">
              Experiência / Hospedagem
            </label>
            <select
              value={quickCategory}
              onChange={(e) => setQuickCategory(e.target.value as Reservation['category'])}
              className="w-full rounded-xl border border-[#17231C]/15 bg-[#F6F2EA] px-3.5 py-2.5 text-sm font-medium text-[#17231C] outline-none focus:border-[#C47D2B]"
            >
              <option value="Hostel">
                Hostel — 4 Quartos (Leão-Baio, Gralha-Azul, Curucaca, Lobo-Guará)
              </option>
              <option value="Chalé">
                Chalé da Toca — até 5p (R$ 500 até 3p + R$ 100/extra)
              </option>
              <option value="Camping">Camping Estruturado (R$ 65 / pessoa)</option>
              <option value="Wild Camping">Wild Camping — 60 ha nativos (R$ 45)</option>
              <option value="Day Use">Day Use / Use Day (R$ 45)</option>
              <option value="Atividade / Expedição">Trilhas, Travessias &amp; 4x4</option>
              <option value="Cesta de Café">Monte sua Cesta de Café no Cânion</option>
            </select>
          </div>

          <div>
            <label className="mb-1 flex items-center gap-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#55765C]">
              <Calendar className="h-3 w-3" />
              Data prevista
            </label>
            <input
              type="date"
              value={quickDate}
              onChange={(e) => setQuickDate(e.target.value)}
              className="w-full rounded-xl border border-[#17231C]/15 bg-[#F6F2EA] px-3 py-2.5 text-sm font-medium text-[#17231C] outline-none focus:border-[#C47D2B]"
            />
          </div>

          <div>
            <label className="mb-1 flex items-center gap-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#55765C]">
              <Users className="h-3 w-3" />
              Viajantes
            </label>
            <div className="flex items-center justify-between rounded-xl border border-[#17231C]/15 bg-[#F6F2EA] px-2 py-1.5">
              <button
                type="button"
                onClick={() => setQuickGuests((g) => Math.max(1, g - 1))}
                className="h-7 w-7 rounded-lg bg-white text-sm font-bold text-[#17231C] shadow-xs"
              >
                −
              </button>
              <span className="font-mono text-sm font-semibold">{quickGuests}</span>
              <button
                type="button"
                onClick={() => setQuickGuests((g) => Math.min(20, g + 1))}
                className="h-7 w-7 rounded-lg bg-white text-sm font-bold text-[#17231C] shadow-xs"
              >
                +
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="flex h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#17231C] px-5 text-sm font-semibold text-[#F6F2EA] transition hover:bg-[#C47D2B]"
          >
            Verificar &amp; Reservar
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>
      </div>
    </section>
  )
}
