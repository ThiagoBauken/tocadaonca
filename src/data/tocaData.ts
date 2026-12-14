import type {
  AccommodationUnit,
  AccommodationUnitId,
  ActivityItem,
  BasketAddon,
  BasketCatalogItem,
  BasketTier,
  BlogPost,
  ClimbingCroqui,
  FinancialEntry,
  MenuItem,
  Reservation,
  ShopProduct,
  StayOption,
  TocaEvent,
} from '../types'

export const TOCA_CONTACT = {
  brandName: 'Toca da Onça',
  tagline: 'Abrigo de Montanha • Cânions • Mountain Bakery • Mel da Borda',
  address: 'Estrada Fazenda Boa Vista, 1250 — 2º Distrito Silveira / Chapadão',
  cityState: 'São José dos Ausentes — RS, CEP 95280-000',
  coordinates: '28°38\'14"S • 49°57\'42"W',
  altitude: '1.280m de altitude',
  whatsappPrimary: '5554997055661',
  whatsappDisplay: '(54) 99705-5661',
  whatsappSecondary: '(54) 99709-3968',
  email: 'reservas@tocadaoncamountain.com.br',
  instagramHandle: '@tocadaoncaecomountain',
  instagramUrl: 'https://www.instagram.com/reel/CXjo8EQjYBV/',
  youtubeUrl: 'https://www.youtube.com/results?search_query=Toca+da+On%C3%A7a+S%C3%A3o+Jos%C3%A9+dos+Ausentes',
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Toca+da+On%C3%A7a+Eco+Mountain+S%C3%A3o+Jos%C3%A9+dos+Ausentes+RS',
  mapsEmbedUrl:
    'https://www.openstreetmap.org/export/embed.html?bbox=-50.06%2C-28.72%2C-49.88%2C-28.58&layer=mapnik&marker=-28.645%2C-49.965',
}

export function formatBRL(value: number): string {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${TOCA_CONTACT.whatsappPrimary}?text=${encodeURIComponent(message)}`
}

export const ACCOMMODATION_UNITS: AccommodationUnit[] = [
  {
    id: 'leao-baio',
    category: 'hostel',
    reservationCategory: 'Hostel',
    name: 'Quarto Leão-Baio',
    faunaTag: 'Privativo Casal + Criança',
    bedsLabel: '1 cama de casal + 1 cama auxiliar (criança)',
    maxGuests: 3,
    pricingMode: 'flat-room',
    basePrice: 320,
    exclusiveUnit: true,
    description:
      'Quarto privativo aconchegante dentro do nosso Abrigo de Montanha, pensado sob medida para casal com 1 criança. Madeira aquecida, enxoval térmico e fácil acesso à lareira.',
    highlights: [
      'Acomoda até 3 pessoas (casal + 1 criança)',
      'Privacidade total dentro do Abrigo de Montanha',
      'Cobertores térmicos de inverno + banho quente',
      'Acesso à cozinha compartilhada e Pegue e Pague',
    ],
    image: '/images/abrigo-montanha.jpg',
  },
  {
    id: 'gralha-azul',
    category: 'hostel',
    reservationCategory: 'Hostel',
    name: 'Ninho da Gralha-Azul',
    faunaTag: 'Hostel • 2 Beliches',
    bedsLabel: '2 beliches em madeira (4 leitos)',
    maxGuests: 4,
    pricingMode: 'per-person',
    basePrice: 115,
    exclusiveUnit: false,
    description:
      'Quarto com 2 beliches robustos para até 4 pessoas — perfeito para trekkers individuais, duplas ou um grupo de 4 amigos que chega para explorar os cânions.',
    highlights: [
      '2 beliches confortáveis (até 4 pessoas)',
      'Reserva por leito individual ou quarto fechado p/ grupo',
      'Tomadas individuais, aquecimento e área de secagem de botas',
      'Acesso liberado às trilhas internas e sala da lareira',
    ],
    image: '/images/abrigo-montanha.jpg',
  },
  {
    id: 'curucaca',
    category: 'hostel',
    reservationCategory: 'Hostel',
    name: 'Refúgio da Curucaca',
    faunaTag: 'Hostel • 2 Beliches',
    bedsLabel: '2 beliches em madeira (4 leitos)',
    maxGuests: 4,
    pricingMode: 'per-person',
    basePrice: 115,
    exclusiveUnit: false,
    description:
      'Nosso segundo quarto de beliches batizado em homenagem à ave símbolo dos Campos de Cima da Serra. Estrutura pensada para descanso profundo após longas travessias.',
    highlights: [
      '2 beliches resistentes (até 4 pessoas)',
      'Enxoval de frio reforçado para noites abaixo de 5°C',
      'Pode ser reservado por cama ou fechado para 4 amigos',
      'Banho quente a gás e convivência no abrigo',
    ],
    image: '/images/hospedagens.jpg',
  },
  {
    id: 'lobo-guara',
    category: 'hostel',
    reservationCategory: 'Hostel',
    name: 'Quarto Lobo-Guará',
    faunaTag: 'Privativo Twin • 2 Solteiro',
    bedsLabel: '2 camas de solteiro',
    maxGuests: 2,
    pricingMode: 'flat-room',
    basePrice: 240,
    exclusiveUnit: true,
    description:
      'Quarto privativo com 2 camas de solteiro para até 2 pessoas — ideal para duplas de amigos, escaladores ou irmãos que preferem camas baixas e privacidade.',
    highlights: [
      '2 camas de solteiro (até 2 pessoas)',
      'Quarto privativo silencioso voltado para a mata',
      'Roupas de cama quentes e banho a gás',
      'Acesso completo ao abrigo e Pegue e Pague',
    ],
    image: '/images/abrigo-montanha.jpg',
  },
  {
    id: 'chale-toca',
    category: 'chale',
    reservationCategory: 'Chalé',
    name: 'Chalé da Toca',
    faunaTag: 'Chalé Privativo • Até 5 pessoas',
    bedsLabel: 'Acomoda até 5 pessoas com conforto',
    maxGuests: 5,
    pricingMode: 'tiered-chale',
    basePrice: 500,
    baseIncludedGuests: 3,
    extraGuestPrice: 100,
    exclusiveUnit: true,
    description:
      'Refúgio privativo completo em meio às araucárias para famílias ou grupos de até 5 pessoas. Diária base de R$ 500,00 para até 3 pessoas, com acréscimo de R$ 100,00 por pessoa adicional (4ª ou 5ª pessoa).',
    highlights: [
      'Até 3 pessoas: R$ 500,00 / diária',
      '4 pessoas: R$ 600,00 / diária (+R$ 100 pessoa extra)',
      '5 pessoas: R$ 700,00 / diária (+R$ 100 por pessoa extra)',
      'Lareira privativa, varanda para o verde e enxoval completo de inverno',
    ],
    image: '/images/hero-canyon.jpg',
  },
  {
    id: 'camping',
    category: 'camping',
    reservationCategory: 'Camping',
    name: 'Camping Estruturado',
    faunaTag: 'Barracas & Overlands',
    bedsLabel: 'Área gramada (até 20 campistas/dia)',
    maxGuests: 20,
    pricingMode: 'per-person',
    basePrice: 65,
    exclusiveUnit: false,
    description:
      'Terreno plano e drenado entre araucárias centenárias, com banheiros limpos, ducha quente 24h, pontos de energia e área de fogueira.',
    highlights: [
      'Ducha quente 24h e banheiros estruturados',
      'Pontos de energia, pias e quiosque coberto',
      'Espaço para fogueira noturna e barracas de teto 4x4',
      'Acesso livre ao Pegue e Pague e Cestas de Café',
    ],
    image: '/images/hospedagens.jpg',
  },
  {
    id: 'wild-camping',
    category: 'wild-camping',
    reservationCategory: 'Wild Camping',
    name: 'Wild Camping',
    faunaTag: 'Raiz • 60 Hectares',
    bedsLabel: 'Spots selvagens demarcados (até 12/dia)',
    maxGuests: 12,
    pricingMode: 'per-person',
    basePrice: 45,
    exclusiveUnit: false,
    description:
      'Acampamento selvagem de mínimo impacto em clareiras e margens de riachos nos nossos 60 hectares privativos de mata nativa.',
    highlights: [
      'Isolamento real em área privada segura',
      'Spots próximos a nascentes e araucárias',
      'Apoio sanitário disponível na base quando desejar',
      'Briefing climático e mapa local no check-in',
    ],
    image: '/images/trekking.jpg',
  },
  {
    id: 'day-use',
    category: 'day-use',
    reservationCategory: 'Day Use',
    name: 'Day Use (Use Day)',
    faunaTag: 'Passar o Dia na Toca',
    bedsLabel: 'Das 08h30 às 18h30 (até 25/dia)',
    maxGuests: 25,
    pricingMode: 'per-person',
    basePrice: 45,
    exclusiveUnit: false,
    description:
      'Aproveite o dia nas trilhas internas, mirantes, redário e áreas de convivência — e combine com sua Cesta de Café e empréstimo de tapete para piquenique.',
    highlights: [
      'Trilhas internas até riachos e mirantes',
      'Estrutura de banheiros, deck e redário',
      'Empréstimo de tapete ao pedir Cesta de Café',
      'Acesso ao Pegue e Pague e Loja da Toca',
    ],
    image: '/images/cesta-piquenique.jpg',
  },
]

export function calculateUnitNightlyPrice(unit: AccommodationUnit, guests: number): number {
  const safeGuests = Math.max(1, Math.min(guests, unit.maxGuests))
  if (unit.pricingMode === 'tiered-chale') {
    const included = unit.baseIncludedGuests ?? 3
    const extraPrice = unit.extraGuestPrice ?? 100
    const extraGuests = Math.max(0, safeGuests - included)
    return unit.basePrice + extraGuests * extraPrice
  }
  if (unit.pricingMode === 'flat-room') {
    return unit.basePrice
  }
  return unit.basePrice * safeGuests
}

export function getUnitOccupiedGuestsOnDate(
  reservations: Reservation[],
  unitId: AccommodationUnitId,
  dateIso: string
): number {
  return reservations
    .filter((r) => {
      if (r.status === 'Cancelada') return false
      if (r.unitId !== unitId) return false
      const start = r.checkIn
      const end = r.checkOut && r.checkOut > r.checkIn ? r.checkOut : r.checkIn
      if (r.checkOut && r.checkOut > r.checkIn) {
        return dateIso >= start && dateIso < end
      }
      return dateIso === start
    })
    .reduce((acc, r) => acc + r.guests, 0)
}

export function checkUnitRangeAvailability(
  reservations: Reservation[],
  unit: AccommodationUnit,
  checkIn: string,
  checkOut: string | undefined,
  requestedGuests: number
): { available: boolean; remainingSpots: number; conflictingDates: string[] } {
  const start = new Date(`${checkIn}T12:00:00`)
  const end =
    checkOut && checkOut > checkIn
      ? new Date(`${checkOut}T12:00:00`)
      : new Date(start.getTime() + 86400000)

  const dates: string[] = []
  for (let d = new Date(start); d < end && dates.length < 30; d.setDate(d.getDate() + 1)) {
    dates.push(d.toISOString().slice(0, 10))
  }
  if (dates.length === 0) dates.push(checkIn)

  const conflictingDates: string[] = []
  let minRemaining = unit.maxGuests

  for (const dt of dates) {
    const used = getUnitOccupiedGuestsOnDate(reservations, unit.id, dt)
    if (unit.exclusiveUnit) {
      const rem = used > 0 ? 0 : unit.maxGuests
      minRemaining = Math.min(minRemaining, rem)
      if (used > 0) conflictingDates.push(dt)
    } else {
      const rem = Math.max(0, unit.maxGuests - used)
      minRemaining = Math.min(minRemaining, rem)
      if (rem < requestedGuests) conflictingDates.push(dt)
    }
  }

  return {
    available: conflictingDates.length === 0 && requestedGuests <= unit.maxGuests,
    remainingSpots: minRemaining,
    conflictingDates,
  }
}

export const STAY_OPTIONS: StayOption[] = [
  {
    id: 'hostel',
    title: 'Hostel — 4 Quartos no Abrigo',
    subtitle: 'Leão-Baio, Gralha-Azul, Curucaca e Lobo-Guará',
    badge: '13 leitos em 4 quartos',
    priceFrom: 115,
    unit: 'por pessoa / diária (beliche)',
    capacity: 'Casal + criança, 2 beliches (4p) ou 2 solteiro (2p)',
    altitude: '1.280m',
    description:
      'Nosso abrigo de montanha conta com 4 quartos batizados com a fauna da serra: Quarto Leão-Baio (casal + 1 criança), Ninho da Gralha-Azul (2 beliches / 4 pessoas), Refúgio da Curucaca (2 beliches / 4 pessoas) e Quarto Lobo-Guará (2 camas de solteiro / 2 pessoas).',
    highlights: [
      'Quarto Leão-Baio: casal + 1 criança (até 3 pessoas)',
      'Ninho da Gralha-Azul & Refúgio da Curucaca: 2 beliches cada (4 pessoas)',
      'Quarto Lobo-Guará: 2 camas de solteiro (2 pessoas)',
      'Sala com fogão a lenha, banho quente a gás e Pegue e Pague',
    ],
    image: '/images/abrigo-montanha.jpg',
  },
  {
    id: 'chale',
    title: 'Chalé da Toca',
    subtitle: 'Privacidade completa para até 5 pessoas',
    badge: 'Até 3p: R$ 500 • +R$ 100/extra',
    priceFrom: 500,
    unit: 'diária (até 3 pessoas)',
    capacity: 'Até 5 pessoas (+ R$ 100/pessoa acima de 3)',
    altitude: '1.290m',
    description:
      'Refúgio privativo em madeira e pedra cercado por araucárias, com lareira interna, enxoval térmico e varanda panorâmica. Tarifa de R$ 500,00 para até 3 pessoas, passando de 3 pessoas soma R$ 100,00 por pessoa adicional.',
    highlights: [
      '1 a 3 pessoas: R$ 500,00 por diária',
      '4 pessoas: R$ 600,00 • 5 pessoas: R$ 700,00 por diária',
      'Lareira privativa com lenha + enxoval completo de inverno',
      'Varanda privativa para receber sua Cesta de Café da manhã',
    ],
    image: '/images/hero-canyon.jpg',
  },
  {
    id: 'camping',
    title: 'Camping Estruturado',
    subtitle: 'Grama plana entre araucárias centenárias',
    badge: 'Estrutura completa',
    priceFrom: 65,
    unit: 'por pessoa / diária',
    capacity: 'Área ampla para barracas, overlands e motorhomes compactos',
    altitude: '1.280m',
    description:
      'Acampe sob um dos céus mais estrelados do Sul do Brasil. Terreno drenado e protegido do vento minuano, com pontos de energia, banheiros com chuveiro quente, pia para louças e fogueiras coletivas autorizadas.',
    highlights: [
      'Banheiros coletivos limpos com ducha quente 24h',
      'Pontos de luz, quiosque coberto e mesas de apoio',
      'Espaço para fogueira noturna e preparo no fogo de chão',
      'Acesso ao Pegue e Pague e Cardápio da Toca',
    ],
    image: '/images/hospedagens.jpg',
  },
  {
    id: 'wild-camping',
    title: 'Wild Camping',
    subtitle: 'Experiência raiz de acampamento selvagem',
    badge: 'Autossuficiente',
    priceFrom: 45,
    unit: 'por pessoa / diária',
    capacity: 'Spots remotos em 60 hectares de mata e campos',
    altitude: '1.310m',
    description:
      'Para quem busca isolamento verdadeiro em meio aos nossos 60 hectares de Mata de Araucária, coxilhas e nascentes. Zonas demarcadas de mínimo impacto (Leave No Trace) com ponto de apoio no abrigo.',
    highlights: [
      'Spots isolados próximos a riachos e clareiras naturais',
      'Acesso controlado em área privada e segura',
      'Uso liberado dos banheiros do abrigo base quando desejar',
      'Briefing climático e coordenadas locais no check-in',
    ],
    image: '/images/trekking.jpg',
  },
  {
    id: 'day-use',
    title: 'Day Use (Use Day)',
    subtitle: 'Passe o dia inteiro na Toca e na borda',
    badge: 'Sem pernoite',
    priceFrom: 45,
    unit: 'por pessoa / dia',
    capacity: 'Das 08h30 às 18h30 (agendamento recomendado)',
    altitude: '1.280m',
    description:
      'Ideal para quem está de passagem por São José dos Ausentes e quer viver a atmosfera da Toca da Onça: trilhas internas até cachoeiras, áreas de descanso, empréstimo de tapete para piquenique no cânion e cardápio Pegue e Pague.',
    highlights: [
      'Acesso às trilhas internas, mirantes e riachos da propriedade',
      'Uso da estrutura de convivência, redário e banheiros',
      'Empréstimo de tapete de piquenique ao pedir sua Cesta de Café',
      'Consumo livre no Pegue e Pague e loja da Mountain Bakery / Mel',
    ],
    image: '/images/cesta-piquenique.jpg',
  },
]

export const ACTIVITIES: ActivityItem[] = [
  // TRILHAS
  {
    id: 'trilha-cabeca-do-indio',
    category: 'trilhas',
    categoryLabel: 'Trilhas',
    name: 'Trilha Cabeça do Índio',
    subtitle: 'Formação rochosa emblemática, campos de altitude e mirante 360°',
    duration: '3h30 a 4h30',
    difficulty: 'Moderada',
    distance: '8 km (ida e volta)',
    price: 160,
    priceLabel: 'R$ 160 / p/p',
    includes: ['Condutor local credenciado', 'Taxas de acesso', 'Bastão de apoio sob consulta', 'Briefing meteorológico'],
    description:
      'Caminhada pelos campos abertos de altitude até a formação natural da Cabeça do Índio, revelando horizontes amplos da borda da serra, lajes de basalto e ventos puros dos Campos de Cima da Serra.',
    image: '/images/trekking.jpg',
  },
  {
    id: 'trilha-realengo',
    category: 'trilhas',
    categoryLabel: 'Trilhas',
    name: 'Trilha Cânion Realengo',
    subtitle: 'Um dos paredões mais selvagens e imponentes do Sul',
    duration: '5h a 6h',
    difficulty: 'Intensa',
    distance: '14 km (ida e volta)',
    price: 220,
    priceLabel: 'R$ 220 / p/p',
    includes: ['Guia de montanha', 'Apoio logístico na base', 'Seguro aventura', 'Kit café da Toca no mirante'],
    description:
      'Exploração pelas bordas recortadas do Cânion Realengo, cruzando capões de araucária, córregos cristalinos e fendas profundas na divisa entre RS e SC.',
    highlight: 'Clássica da Toca',
    image: '/images/hero-canyon.jpg',
  },
  {
    id: 'trilha-pontao',
    category: 'trilhas',
    categoryLabel: 'Trilhas',
    name: 'Trilha do Pontão',
    subtitle: 'Borda do Cânion Boa Vista, platô do Pontão e nascentes',
    duration: '3h',
    difficulty: 'Leve',
    distance: '6 km',
    price: 130,
    priceLabel: 'R$ 130 / p/p',
    includes: ['Guia local', 'Parada estratégica para piquenique', 'Dicas fotográficas'],
    description:
      'Perfeita para famílias e primeira experiência na serra: trilha cênica até o famoso platô do Pontão na borda do Cânion Boa Vista, cercada por araucárias e campos nativos.',
    image: '/images/abrigo-montanha.jpg',
  },
  // TRAVESSIAS
  {
    id: 'travessia-3-reinos',
    category: 'travessias',
    categoryLabel: 'Travessias',
    name: 'Travessia 3 Reinos',
    subtitle: 'Três ecossistemas, bordas gigantes e acampamento em altitude',
    duration: '2 dias / 1 noite',
    difficulty: 'Intensa',
    distance: '26 km totais',
    price: 590,
    priceLabel: 'R$ 590 / pessoa',
    includes: ['Guia líder + auxiliar', 'Logística de resgate 4x4', 'Pão artesanal & mel de trilha', 'Seguro aventura'],
    description:
      'Uma jornada inesquecível cruzando campos de altitude, floresta nebular de araucárias e bordas abruptas voltadas ao litoral catarinense — os três reinos da serra em uma só travessia.',
    highlight: 'Roteiro assinatura',
    image: '/images/trekking.jpg',
  },
  {
    id: 'travessia-rocinha',
    category: 'travessias',
    categoryLabel: 'Travessias',
    name: 'Travessia Serra da Rocinha',
    subtitle: 'Histórica rota dos tropeiros e muros de taipa',
    duration: '2 dias',
    difficulty: 'Intensa',
    distance: '24 km',
    price: 560,
    priceLabel: 'R$ 560 / pessoa',
    includes: ['Guia especializado', 'Transfer de retorno 4x4', 'Seguro aventura', 'Mapa impresso do trecho'],
    description:
      'Percorra antigos caminhos tropeiros da Serra Velha da Rocinha, contemplando paredões verticais, cascatas escondidas e a transição dramática entre o planalto e a planície.',
    image: '/images/overland-4x4.jpg',
  },
  {
    id: 'travessia-realengo-descida',
    category: 'travessias',
    categoryLabel: 'Travessias',
    name: 'Realengo — Descida Completa',
    subtitle: 'Do platô a 1.300m até o vale no interior do cânion',
    duration: '1 dia intenso ou 2 dias',
    difficulty: 'Expedição',
    distance: '19 km • -950m desnível',
    price: 490,
    priceLabel: 'R$ 490 / pessoa',
    includes: ['Guia técnico de montanha', 'Resgate 4x4 no pé da serra', 'Rádio comunicador & SPOT', 'Seguro aventura'],
    description:
      'Desnível técnico impressionante saindo das bordas geladas do Realengo em direção à Mata Atlântica no fundo do vale, com resgate programado em 4x4.',
    image: '/images/trekking.jpg',
  },
  {
    id: 'ultra-trekking-ausentes',
    category: 'travessias',
    categoryLabel: 'Travessias',
    name: 'Ultra Trekking Ausentes',
    subtitle: 'Expedição de longa distância pelos grandes cânions',
    duration: '3 a 4 dias',
    difficulty: 'Expedição',
    distance: '48 km a 65 km',
    price: 1290,
    priceLabel: 'R$ 1.290 / pessoa',
    includes: [
      'Planejamento integral & guias experientes',
      'Apoio 4x4 em pontos de reabastecimento',
      'Alimentação reforçada Mountain Bakery',
      '1 pernoite no Hostel Toca da Onça',
    ],
    description:
      'Nosso desafio máximo nos Campos de Cima da Serra: ligando múltiplos cânions (Boa Vista, Monte Negro, Amola Faca, Realengo e Rocinha) com logística completa da equipe Toca da Onça.',
    highlight: 'Expedição Épica',
    image: '/images/hero-canyon.jpg',
  },
  // FULL DAY TRAVESSIA
  {
    id: 'full-day-travessia',
    category: 'full-day',
    categoryLabel: 'Full Day Travessia',
    name: 'Full Day Travessia dos Cânions',
    subtitle: 'Um dia inteiro de imersão sem carregar peso de acampamento',
    duration: '8h a 10h (Full Day)',
    difficulty: 'Intensa',
    distance: '18 km a 22 km',
    price: 340,
    priceLabel: 'R$ 340 / pessoa',
    includes: ['Transfer 4x4 início/fim', 'Guia de montanha', 'Lanche de trilha Mountain Bakery', 'Pôr do sol na borda'],
    description:
      'Para quem quer a grandeza de uma travessia de ponta a ponta dormindo no conforto do nosso abrigo! Saímos ao amanhecer de 4x4, cruzamos bordas espetaculares a pé e encerramos na lareira da Toca.',
    highlight: 'Bate-volta épico',
    image: '/images/trekking.jpg',
  },
  // 4X4
  {
    id: '4x4-rota-das-aguas',
    category: '4x4',
    categoryLabel: 'Expedições 4x4',
    name: '4x4 — Rota das Águas',
    subtitle: 'Cachoeiras, Desnível dos Rios e travessias de arroios',
    duration: '5h (meio período / integral)',
    difficulty: 'Leve',
    price: 290,
    priceLabel: 'R$ 290 / pessoa (mín. 2)',
    includes: ['Veículo 4x4 preparado', 'Motorista-guia nativo', 'Paradas em 3 cachoeiras', 'Água e snacks'],
    description:
      'Passeio off-road pelas estradas rurais de São José dos Ausentes explorando o famoso Desnível dos Rios, Cachoeirão dos Rodrigues e poços cristalinos em meio aos campos.',
    image: '/images/overland-4x4.jpg',
  },
  {
    id: '4x4-rota-do-canion',
    category: '4x4',
    categoryLabel: 'Expedições 4x4',
    name: '4x4 — Rota do Cânion',
    subtitle: 'Cânion Monte Negro, Boa Vista & Amola Faca sem esforço',
    duration: '6h',
    difficulty: 'Leve',
    price: 330,
    priceLabel: 'R$ 330 / pessoa (mín. 2)',
    includes: ['Veículo 4x4 de expedição', 'Guia local', 'Acesso aos mirantes principais', 'Opção de Cesta de Café na borda'],
    description:
      'Chegue aos mirantes mais emblemáticos do Rio Grande do Sul com conforto e segurança — incluindo o Pico do Monte Negro (1.403m, ponto mais alto do estado) e paredões gigantes.',
    highlight: 'Ideal p/ todos os públicos',
    image: '/images/hero-canyon.jpg',
  },
  {
    id: '4x4-personalizado',
    category: '4x4',
    categoryLabel: 'Expedições 4x4',
    name: '4x4 — Passeio Personalizado',
    subtitle: 'Roteiro sob medida para fotografia, nascer do sol ou família',
    duration: '4h a 9h (sob medida)',
    difficulty: 'Leve',
    price: 780,
    priceLabel: 'R$ 780 / veículo (até 4 pessoas)',
    includes: ['Veículo 4x4 privativo', 'Roteiro desenhado com nossa equipe', 'Horário flexível (amanhecer / pôr do sol)'],
    description:
      'Desenhamos o trajeto 4x4 exatamente no seu ritmo: expedições fotográficas no nascer do sol, pedido de casamento na borda com mesa gastronômica ou combo cachoeiras + cânions.',
    image: '/images/overland-4x4.jpg',
  },
  // CAVALGADA
  {
    id: 'cavalgada-canion',
    category: 'cavalgada',
    categoryLabel: 'Cavalgada',
    name: 'Cavalgada na Borda do Cânion',
    subtitle: 'Tradição campeira pelos campos de cima até o abismo',
    duration: '2h30 a 3h',
    difficulty: 'Leve',
    price: 210,
    priceLabel: 'R$ 210 / pessoa',
    includes: ['Cavalos crioulos mansos e bem cuidados', 'Condutor campeiro', 'Pelegos e arreios tradicionais', 'Parada panorâmica'],
    description:
      'Viva a alma gaúcha cavalgando por coxilhas abertas, matas de araucária e corredores de pedra taipa até chegar com tranquilidade às bordas vertiginosas dos cânions.',
    highlight: 'Experiência autêntica',
    image: '/images/hero-canyon.jpg',
  },
  // RAPEL
  {
    id: 'rapel-canion',
    category: 'rapel',
    categoryLabel: 'Rapel',
    name: 'Rapel nos Cânions (Via em Abertura)',
    subtitle: 'Via a ser criada pela equipe da Toca • Fotos profissionais inclusas',
    duration: '3h a 4h',
    difficulty: 'Moderada',
    price: 240,
    priceLabel: 'R$ 240 / p/p',
    includes: [
      'Equipamento completo certificado (UIAA/CE)',
      'Instrutores qualificados em técnica vertical',
      'Fotos profissionais inclusas no pacote',
      'Pré-lista para inauguração da nova via',
    ],
    description:
      'Experiência vertical em paredões de basalto e cachoeiras da serra com segurança redundante e fotos inclusas para eternizar cada descida. Nova via exclusiva da Toca da Onça em preparação!',
    highlight: 'Via a ser criada • Fotos inclusas',
    image: '/images/trekking.jpg',
  },
  // ESCALADA
  {
    id: 'escalada-basalto',
    category: 'escalada',
    categoryLabel: 'Escalada & Croquis',
    name: 'Escalada nos Paredões de Basalto',
    subtitle: 'Setores esportivos e tradicionais + Croquiteca da Toca',
    duration: 'Meio dia ou Full Day',
    difficulty: 'Moderada',
    price: 280,
    priceLabel: 'R$ 280 / pessoa (guiada)',
    includes: [
      'Acesso à Croquiteca oficial da Toca da Onça',
      'Guia escalador (para turmas iniciantes ou guiadas)',
      'Equipamento coletivo (cordas e costuras)',
      'Hospedagem base para escaladores autônomos',
    ],
    description:
      'Fendas, arestas e negativos de basalto vulcânico com visual único para os cânions. Consulte nossos croquis detalhados abaixo ou agende uma saída guiada com a equipe da Toca.',
    highlight: 'Ver Croquis abaixo',
    image: '/images/abrigo-montanha.jpg',
  },
]

export const CLIMBING_CROQUIS: ClimbingCroqui[] = [
  {
    id: 'crq-01',
    sector: 'Setor Paredão da Toca',
    routeName: 'Sopro do Minuano',
    grade: '5º sup (V+)',
    heightMeters: 22,
    rockType: 'Basalto vulcânico compacto',
    style: 'Esportiva • Regletes e diedro técnico',
    gear: '10 costuras + corda 60m',
    approach: '15 min a pé saindo do Abrigo',
    status: 'Aberta',
    notes: 'Sombra pela manhã; ótima para aquecimento antes das vias mais longas.',
  },
  {
    id: 'crq-02',
    sector: 'Setor Paredão da Toca',
    routeName: 'Fenda da Araucária',
    grade: '6º (VI)',
    heightMeters: 28,
    rockType: 'Basalto colunar',
    style: 'Mista / Tradicional • Fenda de mão',
    gear: 'Jogo de camalots #0.4 a #3 + 6 costuras',
    approach: '18 min a pé saindo do Abrigo',
    status: 'Tradicional',
    notes: 'Linha estética seguindo coluna natural de basalto com parada dupla em chapeletas.',
  },
  {
    id: 'crq-03',
    sector: 'Setor Borda do Pontão',
    routeName: 'Neblina no Abismo',
    grade: '7a (VIIa)',
    heightMeters: 32,
    rockType: 'Basalto vertical levemente negativo',
    style: 'Esportiva • Resistência em agarras planas',
    gear: '14 costuras + corda 70m',
    approach: '35 min de trilha panorâmica',
    status: 'Aberta',
    notes: 'Visual alucinante para o vale; evitar em dias de cerração úmida na rocha.',
  },
  {
    id: 'crq-04',
    sector: 'Setor Cachoeira & Rapel',
    routeName: 'Via Nova — Sentinela do Cânion',
    grade: 'Em graduação (est. 6º sup)',
    heightMeters: 40,
    rockType: 'Basalto fraturado limpo',
    style: '2 enfiadas • Aventura vertical',
    gear: '12 costuras + anéis + corda 70m (rapel em 2 lances)',
    approach: '25 min via trilha do vale',
    status: 'Nova Via',
    notes: 'Via recém-conquistada pela comunidade da Toca; excelente opção combinada com rapel.',
  },
]

export const MENU_ITEMS: MenuItem[] = [
  // PIZZA (4 sabores exatos do rascunho: Frango, Calabresa, Marguerita, Sertaneja)
  {
    id: 'pizza-4-sabores',
    category: 'Pizza',
    name: 'Pizza Artesanal da Toca (4 Sabores)',
    flavors: ['Frango', 'Calabresa', 'Marguerita', 'Sertaneja'],
    description:
      'Massa de longa fermentação da nossa Mountain Bakery, assada em pedra bem quente para os fins de tarde frios no abrigo. Escolha entre os nossos 4 sabores: Frango, Calabresa, Marguerita ou Sertaneja.',
    price: 78,
    tag: '4 sabores disponíveis',
    weight: 'Grande • 8 fatias',
  },
  {
    id: 'pizza-individual',
    category: 'Pizza',
    name: 'Pizza Individual de Montanha',
    flavors: ['Frango', 'Calabresa', 'Marguerita', 'Sertaneja'],
    description: 'Tamanho perfeito após a trilha, servida quentinha no espaço Pegue e Pague ou para levar ao chalé.',
    price: 44,
    weight: 'Individual • 4 fatias',
  },
  // BOLOS (exatos do rascunho: Choco, Milho, Cenoura, Laranja)
  {
    id: 'bolo-caseiro',
    category: 'Bolos',
    name: 'Bolos Caseiros da Montanha',
    flavors: ['Chocolate', 'Milho', 'Cenoura', 'Laranja'],
    description: 'Assados todos os dias na cozinha da Mountain Bakery com ovos caipiras e manteiga serrana nos 4 sabores da casa.',
    price: 18,
    tag: 'Fatia generosa ou inteiro sob encomenda',
    weight: 'Fatia (R$ 18) • Inteiro (R$ 68)',
  },
  // QUICHES (exatos do rascunho: Alho Poró, Calabresa)
  {
    id: 'quiche-artesanal',
    category: 'Quiches',
    name: 'Quiches Rústicas de Massa Podre',
    flavors: ['Alho-Poró', 'Calabresa'],
    description: 'Massa amanteigada que derrete na boca com recheio cremoso de Alho-Poró ou Calabresa, gratinadas na hora.',
    price: 26,
    weight: 'Porção individual',
  },
  // PÃO DE QUEIJO (exato do rascunho: Tradicional)
  {
    id: 'pao-de-queijo',
    category: 'Pão de Queijo',
    name: 'Pão de Queijo Tradicional',
    flavors: ['Tradicional'],
    description: 'Receita tradicional com queijo curado dos Campos de Cima da Serra — casquinha crocante por fora e macio por dentro.',
    price: 22,
    tag: 'Queridinho do café',
    weight: 'Porção com 6 unidades',
  },
  // GELEIAS
  {
    id: 'geleias-artesanais',
    category: 'Geleias',
    name: 'Geleias Artesanais da Serra',
    flavors: ['Amora Silvestre', 'Frutas Vermelhas', 'Maçã com Canela', 'Pimenta Dedo-de-Moça'],
    description: 'Cozidas lentamente com frutas frescas de altitude, pouco açúcar e zero conservantes.',
    price: 29,
    weight: 'Pote 240g (Pegue e Pague)',
  },
  // PÃES / FOCACCIA (exatos do rascunho: Tradicional, Multigrãos, Chia + Focaccia)
  {
    id: 'paes-focaccia',
    category: 'Pães & Focaccia',
    name: 'Pães Artesanais & Focaccia',
    flavors: ['Tradicional', 'Multigrãos', 'Chia', 'Focaccia Artesanal'],
    description: 'Fermentação lenta no clima frio de São José dos Ausentes: pães Tradicional, Multigrãos e Chia, além da nossa Focaccia de azeite e alecrim.',
    price: 34,
    tag: 'Fornada Mountain Bakery',
    weight: 'Unidade 550g',
  },
]

export const BASKET_TIERS: BasketTier[] = [
  {
    id: 'cesta-1',
    name: 'Cesta 1 — Expedição Completa',
    maxItems: 15,
    serves: 'Ideal para 3 a 4 pessoas (ou casal farto)',
    basePrice: 245,
    description: 'Nossa cesta mais generosa com 15 escolhas da Mountain Bakery, queijos, mel e frutas para um piquenique memorável na borda.',
  },
  {
    id: 'cesta-2',
    name: 'Cesta 2 — Clássica dos Cânions',
    maxItems: 10,
    serves: 'Ideal para 2 pessoas',
    basePrice: 175,
    description: 'A medida perfeita para o café da manhã ou pôr do sol a dois no mirante, escolhendo 10 itens artesanais.',
  },
  {
    id: 'cesta-3',
    name: 'Cesta 3 — Essencial da Manhã',
    maxItems: 8,
    serves: 'Ideal para 1 a 2 pessoas',
    basePrice: 138,
    description: 'Compacta, prática e cheia de sabor com 8 itens à sua escolha para levar na trilha ou curtir no deck.',
  },
]

export const BASKET_CATALOG: BasketCatalogItem[] = [
  { id: 'b-pao-rustico', name: 'Pão Tradicional de Fermentação Natural', group: 'Pães & Focaccia', unitLabel: '1 porção' },
  { id: 'b-pao-multigraos', name: 'Pão Multigrãos da Montanha', group: 'Pães & Focaccia', unitLabel: '1 porção' },
  { id: 'b-pao-chia', name: 'Pão Artesanal de Chia', group: 'Pães & Focaccia', unitLabel: '1 porção' },
  { id: 'b-focaccia', name: 'Focaccia de Alecrim & Azeite', group: 'Pães & Focaccia', unitLabel: '1 porção' },
  { id: 'b-croissant', name: 'Croissant Folhado Artesanal', group: 'Pães & Focaccia', unitLabel: '2 unidades' },
  { id: 'b-bolo-milho', name: 'Bolo Caseiro de Milho', group: 'Bolos & Quiches', unitLabel: '2 fatias' },
  { id: 'b-bolo-cenoura', name: 'Bolo de Cenoura', group: 'Bolos & Quiches', unitLabel: '2 fatias' },
  { id: 'b-bolo-laranja', name: 'Bolo Caseiro de Laranja', group: 'Bolos & Quiches', unitLabel: '2 fatias' },
  { id: 'b-bolo-choco', name: 'Bolo de Chocolate da Montanha', group: 'Bolos & Quiches', unitLabel: '2 fatias' },
  { id: 'b-quiche-alho', name: 'Mini Quiche de Alho-Poró', group: 'Bolos & Quiches', unitLabel: '1 unidade' },
  { id: 'b-quiche-calabresa', name: 'Mini Quiche de Calabresa', group: 'Bolos & Quiches', unitLabel: '1 unidade' },
  { id: 'b-geleia-amora', name: 'Geleia Artesanal de Amora Silvestre', group: 'Geleias, Mel & Queijos', unitLabel: 'potinho 90g' },
  { id: 'b-geleia-vermelhas', name: 'Geleia de Frutas Vermelhas', group: 'Geleias, Mel & Queijos', unitLabel: 'potinho 90g' },
  { id: 'b-mel-borda', name: 'Mel da Borda dos Cânions (Bracatinga)', group: 'Geleias, Mel & Queijos', unitLabel: 'potinho 100g' },
  { id: 'b-queijo-serrano', name: 'Queijo Serrano Curado Artesanal', group: 'Geleias, Mel & Queijos', unitLabel: 'porção 150g' },
  { id: 'b-manteiga-ervas', name: 'Manteiga de Fazenda & Requeijão', group: 'Geleias, Mel & Queijos', unitLabel: 'potinho duplo' },
  { id: 'b-pao-queijo', name: 'Pão de Queijo Tradicional Quentinho', group: 'Salgados & Frutas', unitLabel: '6 unidades' },
  { id: 'b-embutidos', name: 'Salame Colonial & Copa da Serra', group: 'Salgados & Frutas', unitLabel: 'porção 120g' },
  { id: 'b-frutas-estacao', name: 'Frutas Frescas da Estação (Maçã, Uva & Morango)', group: 'Salgados & Frutas', unitLabel: 'bowl fresco' },
  { id: 'b-cafe-especial', name: 'Garrafa Térmica de Café Especial Coado', group: 'Bebidas Quentes & Sucos', unitLabel: '500 ml' },
  { id: 'b-suco-uva', name: 'Suco de Uva Integral da Serra Gaúcha', group: 'Bebidas Quentes & Sucos', unitLabel: '500 ml' },
  { id: 'b-cha-araucaria', name: 'Chá Quente de Maçã, Canela & Ervas', group: 'Bebidas Quentes & Sucos', unitLabel: '500 ml' },
]

export const BASKET_ADDONS: BasketAddon[] = [
  {
    id: 'addon-vinho-tinto',
    name: 'Vinho Tinto Fino de Altitude (Cabernet / Merlot)',
    type: 'Vinho',
    origin: 'Campos de Cima da Serra — RS',
    price: 115,
    notes: 'Garrafa 750ml + empréstimo de 2 taças e saca-rolhas.',
  },
  {
    id: 'addon-vinho-branco',
    name: 'Vinho Branco Sauvignon Blanc de Altitude',
    type: 'Vinho',
    origin: 'Serra Catarinense / Gaúcha',
    price: 120,
    notes: 'Fresco e aromático — acompanha balde térmico e taças.',
  },
  {
    id: 'addon-espumante-brut',
    name: 'Espumante Brut Tradicional (Champenoise)',
    type: 'Espumante',
    origin: 'Serra Gaúcha — RS',
    price: 135,
    notes: 'Perfeito para brindar o nascer ou pôr do sol na borda do cânion.',
  },
  {
    id: 'addon-espumante-moscatel',
    name: 'Espumante Moscatel Rosé',
    type: 'Espumante',
    origin: 'Serra Gaúcha — RS',
    price: 110,
    notes: 'Leve, frutado e harmoniza divinamente com bolos e geleias.',
  },
]

export const SHOP_PRODUCTS: ShopProduct[] = [
  // LOJA DA TOCA
  {
    id: 'prod-camiseta-toca',
    brand: 'Loja da Toca',
    name: 'Camiseta Toca da Onça — Edição Cânions',
    subtitle: 'Algodão penteado 100% • Estampa topográfica nas costas',
    price: 119,
    unit: 'P / M / G / GG',
    badge: 'Mais vendido',
    description: 'Malha pesada confortável nas cores Verde Araucária ou Areia Basalto com curvas de nível de São José dos Ausentes.',
    image: '/images/abrigo-montanha.jpg',
  },
  {
    id: 'prod-gorro-serra',
    brand: 'Loja da Toca',
    name: 'Gorro Térmico Campos de Cima',
    subtitle: 'Tricô reforçado com patch bordado da Toca',
    price: 78,
    unit: 'Tamanho único',
    description: 'Indispensável para madrugadas abaixo de 5°C na borda do Monte Negro e Realengo.',
    image: '/images/hospedagens.jpg',
  },
  {
    id: 'prod-caneca-esmaltada',
    brand: 'Loja da Toca',
    name: 'Caneca Esmaltada de Expedição 370ml',
    subtitle: 'Aço esmaltado rústico • Vai direto ao fogareiro',
    price: 64,
    unit: 'Unidade',
    badge: 'Clássico de trilha',
    description: 'A companheira oficial do café quente no camping e nas travessias pelos cânions.',
    image: '/images/cesta-piquenique.jpg',
  },
  {
    id: 'prod-kit-adesivos',
    brand: 'Loja da Toca',
    name: 'Kit Patch & Adesivos Vinil 4x4 / Garrafa',
    subtitle: '5 adesivos à prova d’água + 1 patch termocolante',
    price: 42,
    unit: 'Kit com 6 peças',
    description: 'Para personalizar seu veículo overland, barraca, garrafa térmica ou mochila de ataque.',
    image: '/images/overland-4x4.jpg',
  },
  // MOUNTAIN BAKERY
  {
    id: 'prod-bakery-sourdough',
    brand: 'Mountain Bakery',
    name: 'Pão Sourdough da Montanha (Fermentação Natural)',
    subtitle: 'Tradicional, Multigrãos ou Chia',
    price: 34,
    unit: 'Unidade 550g',
    badge: 'Fornada diária',
    description: 'Farinha selecionada, água pura da serra e 24h de fermentação fria.',
    image: '/images/mountain-bakery.jpg',
  },
  {
    id: 'prod-bakery-box-cafe',
    brand: 'Mountain Bakery',
    name: 'Box Degustação Mountain Bakery',
    subtitle: '1 Focaccia + 6 Pães de Queijo + 1 Geleia + 1 Bolo Caseiro',
    price: 118,
    unit: 'Caixa presenteável',
    description: 'Leve o aroma da nossa padaria de montanha para casa ou presenteie quem ama gastronomia artesanal.',
    image: '/images/mountain-bakery.jpg',
  },
  {
    id: 'prod-bakery-geleia',
    brand: 'Mountain Bakery',
    name: 'Trio de Geleias Artesanais da Serra',
    subtitle: 'Amora Silvestre, Frutas Vermelhas e Maçã com Canela',
    price: 79,
    unit: '3 potes de 240g',
    description: 'Produção em pequenos lotes com frutas colhidas nos Campos de Cima da Serra.',
    image: '/images/cesta-piquenique.jpg',
  },
  // MEL DA BORDA DOS CÂNIONS
  {
    id: 'prod-mel-bracatinga-500',
    brand: 'Mel da Borda dos Cânions',
    name: 'Mel de Melato de Bracatinga — Safra de Altitude',
    subtitle: 'Escuro, menos doce, riquíssimo em minerais e antioxidantes',
    price: 68,
    unit: 'Pote de vidro 500g',
    badge: 'Raridade da Serra',
    description:
      'Colhido a mais de 1.250 metros em meio às matas nativas de bracatinga e araucária. Sabor amadeirado marcante e textura aveludada.',
    image: '/images/mel-canions.jpg',
  },
  {
    id: 'prod-mel-silvestre-500',
    brand: 'Mel da Borda dos Cânions',
    name: 'Mel Silvestre Florada dos Cânions',
    subtitle: 'Notas florais leves de campos nativos de altitude',
    price: 54,
    unit: 'Pote de vidro 500g',
    description: '100% puro, cru, não aquecido e filtrado a frio para preservar enzimas, aromas e pólen nativo.',
    image: '/images/mel-canions.jpg',
  },
  {
    id: 'prod-mel-favo',
    brand: 'Mel da Borda dos Cânions',
    name: 'Mel em Favo Natural + Pegador de Madeira',
    subtitle: 'Favo intacto mergulhado em mel puro de altitude',
    price: 74,
    unit: 'Pote 400g',
    badge: 'Edição limitada',
    description: 'Perfeito para tábuas de queijos serranos e mesas gastronômicas.',
    image: '/images/mel-canions.jpg',
  },
  {
    id: 'prod-mel-kit-presente',
    brand: 'Mel da Borda dos Cânions',
    name: 'Caixa Presente — Duo dos Cânions',
    subtitle: '1 Mel de Melato de Bracatinga + 1 Florada Silvestre + Pegador',
    price: 129,
    unit: 'Caixa de madeira rústica',
    description: 'Embalagem artesanal inspirada nas bordas dos cânions — ótima opção corporativa e de lembrança.',
    image: '/images/mel-canions.jpg',
  },
]

export const TRANSFER_ROUTES = [
  {
    origin: 'Caxias do Sul (Aeroporto CXJ)',
    distance: '175 km • ~3h',
    vehicle: '4x4 ou Van Privativa',
    priceFrom: 'A partir de R$ 680 / trecho',
    notes: 'Principal aeroporto regional da Serra Gaúcha.',
  },
  {
    origin: 'Porto Alegre (Aeroporto POA)',
    distance: '245 km • ~4h',
    vehicle: 'Sedan, Van ou 4x4',
    priceFrom: 'A partir de R$ 950 / trecho',
    notes: 'Receptivo direto no desembarque com parada opcional na rota.',
  },
  {
    origin: 'Florianópolis (FLN) ou Jaguaruna (JJG)',
    distance: '215 km a 280 km • ~3h30 a 4h30',
    vehicle: '4x4 subindo a Serra da Rocinha',
    priceFrom: 'A partir de R$ 890 / trecho',
    notes: 'Trajeto espetacular pela divisa SC/RS.',
  },
  {
    origin: 'Cambará do Sul / Praia Grande (SC)',
    distance: '55 km a 85 km • ~1h30',
    vehicle: '4x4 Toca da Onça',
    priceFrom: 'A partir de R$ 360 / trecho',
    notes: 'Ideal para quem está fazendo o circuito completo dos Cânions.',
  },
]

export const INITIAL_EVENTS: TocaEvent[] = [
  {
    id: 'evt-1',
    title: 'Expedição Nascer do Sol no Realengo + Mesa Gastronômica',
    date: '2026-12-26',
    time: '04:30',
    category: 'Expedição',
    spotsTotal: 14,
    spotsLeft: 5,
    price: 'R$ 290 / pessoa',
    location: 'Saída da Toca da Onça → Cânion Realengo',
    description:
      'Saída de madrugada com lanternas de cabeça até o mirante principal do Realengo, seguida de mesa gastronômica quentinha da Mountain Bakery com café especial e mel de bracatinga.',
    featured: true,
    image: '/images/hero-canyon.jpg',
  },
  {
    id: 'evt-2',
    title: 'Réveillon no Abrigo de Montanha — Fogo, Vinho & Estrelas',
    date: '2026-12-31',
    time: '19:00',
    category: 'Cultura & Luau',
    spotsTotal: 35,
    spotsLeft: 9,
    price: 'Pacote 3 diárias sob consulta',
    location: 'Deck & Lareira da Toca da Onça',
    description:
      'Virada de ano intimista a 1.280m de altitude: mesa gastronômica de antepastos da Mountain Bakery, pizzas de fermentação natural, fogueira coletiva, música acústica e brinde com espumante da serra.',
    featured: true,
    image: '/images/hospedagens.jpg',
  },
  {
    id: 'evt-3',
    title: 'Encontro de Escalada, Croquis & Abertura de Vias de Basalto',
    date: '2027-01-16',
    time: '08:00',
    category: 'Escalada & Vertical',
    spotsTotal: 20,
    spotsLeft: 12,
    price: 'R$ 180 (inclui Day Use + Croqui + Pizza)',
    location: 'Setor Paredão da Toca & Borda do Pontão',
    description:
      'Fim de semana dedicado à comunidade vertical gaúcha e catarinense: clínica de segurança, testes nas novas vias de rapel/escalada e confraternização à noite no abrigo.',
    image: '/images/trekking.jpg',
  },
  {
    id: 'evt-4',
    title: 'Workshop de Panificação na Montanha & Degustação de Méis',
    date: '2027-01-30',
    time: '14:00',
    category: 'Workshop',
    spotsTotal: 12,
    spotsLeft: 6,
    price: 'R$ 220 / pessoa',
    location: 'Cozinha Mountain Bakery — Toca da Onça',
    description:
      'Aprenda na prática segredos da fermentação natural em clima de altitude, modelagem de focaccias e harmonização sensorial com safras do Mel da Borda dos Cânions.',
    image: '/images/mountain-bakery.jpg',
  },
]

export const INITIAL_BLOG_POSTS: BlogPost[] = [
  {
    id: 'blog-1',
    title: 'Guia Real: Como se preparar para o frio e a cerração nos Cânions de Ausentes',
    date: '2026-12-08',
    author: 'Lívia & Equipe Toca da Onça',
    category: 'Dicas da Serra',
    readTime: '5 min de leitura',
    excerpt:
      'Em São José dos Ausentes podemos viver as quatro estações no mesmo dia. Veja o checklist essencial de camadas, calçados e janela climática para curtir cada trilha com segurança.',
    content:
      'Quem chega pela primeira vez aos Campos de Cima da Serra se impressiona com a velocidade com que a viração (neblina vinda do oceano) sobe pelos paredões do Realengo e do Boa Vista. Em dez minutos, um sol de 22°C pode dar lugar a um vento gelado de 9°C.\n\nNossa regra de ouro aqui no Abrigo de Montanha é simples: vista-se sempre em 3 camadas (segunda pele respirável, fleece ou pluma leve e corta-vento impermeável), traga bota com boa tração para campos úmidos e nunca deixe de avisar a base antes de sair para trilhas longas.\n\nE na volta, pode ter certeza: a lareira estará acesa, o banho quente esperando e o cheiro de pão de queijo e focaccia da Mountain Bakery vai te receber na varanda.',
    image: '/images/hero-canyon.jpg',
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
  },
  {
    id: 'blog-2',
    title: 'Vlog de Expedição: Travessia 3 Reinos e o Amanhecer acima das Nuvens',
    date: '2026-11-28',
    author: 'Expedições Toca da Onça',
    category: 'Vlog',
    readTime: 'Vlog • 14 min',
    excerpt:
      'Acompanhe em vídeo e fotos nossa última turma na Travessia 3 Reinos: 26 km de cristas, acampamento sob as estrelas e café fresquinho feito no fogareiro olhando o mar de nuvens.',
    content:
      'Sair da Toca ainda com o orvalho congelando a grama e caminhar rumo às bordas enquanto o céu muda de índigo para dourado é uma daquelas memórias que nunca saem do corpo.\n\nNeste diário em vídeo mostramos os trechos de mata de araucária, a chegada ao acampamento alto, os bastidores da logística 4x4 e a comemoração com pizza de longa fermentação no retorno ao hostel.',
    image: '/images/trekking.jpg',
    videoUrl: 'https://www.youtube.com/results?search_query=Toca+da+On%C3%A7a+S%C3%A3o+Jos%C3%A9+dos+Ausentes',
  },
  {
    id: 'blog-3',
    title: 'Por que o Mel de Melato de Bracatinga da Borda dos Cânions é tão raro?',
    date: '2026-11-15',
    author: 'Mel da Borda dos Cânions',
    category: 'Apicultura & Mel',
    readTime: '4 min de leitura',
    excerpt:
      'Produzido apenas nos anos pares e em altitudes acima de 1.000 metros no Planalto Sul, o mel de melato nasce de uma simbiose fascinante da floresta nativa.',
    content:
      'Diferente dos méis florais tradicionais, o Mel de Melato de Bracatinga nasce quando abelhas coletam o néctar açucarado exsudado nos troncos da bracatinga — árvore nativa típica das nossas serras frias.\n\nO resultado é um mel de coloração âmbar escura, menos enjoativo, com notas levemente amadeiradas e altíssima concentração de minerais. Aqui na Toca, cada pote é colhido com respeito total ao ritmo das colmeias e do inverno serrano.',
    image: '/images/mel-canions.jpg',
  },
]

export const YOUTUBE_VIDEOS = [
  {
    id: 'yt-1',
    title: 'Tour pelo Abrigo de Montanha Toca da Onça — Hostel, Camping & Chalés',
    duration: '11:42',
    views: '4,8 mil visualizações',
    category: 'Abrigo',
    thumbnail: '/images/abrigo-montanha.jpg',
    url: 'https://www.youtube.com/results?search_query=Toca+da+On%C3%A7a+S%C3%A3o+Jos%C3%A9+dos+Ausentes',
  },
  {
    id: 'yt-2',
    title: 'Ultra Trekking Ausentes & Realengo Descida — Bastidores da Expedição',
    duration: '18:20',
    views: '8,2 mil visualizações',
    category: 'Travessias',
    thumbnail: '/images/trekking.jpg',
    url: 'https://www.youtube.com/results?search_query=C%C3%A2nion+Realengo+S%C3%A3o+Jos%C3%A9+dos+Ausentes',
  },
  {
    id: 'yt-3',
    title: 'Piquenique na Borda do Cânion + Rotina da Mountain Bakery a 1.280m',
    duration: '09:15',
    views: '3,1 mil visualizações',
    category: 'Mountain Bakery',
    thumbnail: '/images/cesta-piquenique.jpg',
    url: 'https://www.youtube.com/results?search_query=S%C3%A3o+Jos%C3%A9+dos+Ausentes+c%C3%A2nions+caf%C3%A9',
  },
]

export const INITIAL_RESERVATIONS: Reservation[] = [
  {
    id: 'RES-2601',
    createdAt: '2026-12-10',
    guestName: 'Mariana, Lucas & Sofia (4p)',
    guestPhone: '(51) 99812-4410',
    guestEmail: 'mariana.ribeiro@email.com',
    category: 'Chalé',
    unitId: 'chale-toca',
    serviceName: 'Chalé da Toca (4 pessoas • 2 diárias) + Cesta 2 (10 itens)',
    checkIn: '2026-12-18',
    checkOut: '2026-12-20',
    guests: 4,
    totalAmount: 1375,
    paidAmount: 688,
    status: 'Confirmada',
    paymentStatus: 'Sinal 50% Pago',
    paymentMethod: 'Pix',
    notes: 'R$ 500 base + R$ 100 (4ª pessoa) = R$ 600/diária x 2 + Cesta 2 (R$ 175). Tapete de piquenique incluso.',
  },
  {
    id: 'RES-2602',
    createdAt: '2026-12-11',
    guestName: 'Grupo Sul Trekking (Rafael Costa)',
    guestPhone: '(48) 99104-7782',
    guestEmail: 'rafael@sultrekking.com.br',
    category: 'Hostel',
    unitId: 'gralha-azul',
    serviceName: 'Ninho da Gralha-Azul (2 beliches • 4p) + Travessia 3 Reinos',
    checkIn: '2026-12-19',
    checkOut: '2026-12-21',
    guests: 4,
    totalAmount: 3280,
    paidAmount: 3280,
    status: 'Confirmada',
    paymentStatus: 'Quitado',
    paymentMethod: 'Transferência',
    notes: 'Fecharam os 2 beliches (4 pessoas). Encomendaram 2 pizzas (Calabresa e Sertaneja).',
  },
  {
    id: 'RES-2603',
    createdAt: '2026-12-12',
    guestName: 'Família Silveira (Casal + 1 criança)',
    guestPhone: '(54) 99643-1905',
    guestEmail: 'familia.silveira@email.com',
    category: 'Hostel',
    unitId: 'leao-baio',
    serviceName: 'Quarto Leão-Baio (Casal + 1 criança • 2 diárias)',
    checkIn: '2026-12-16',
    checkOut: '2026-12-18',
    guests: 3,
    totalAmount: 640,
    paidAmount: 320,
    status: 'Confirmada',
    paymentStatus: 'Sinal 50% Pago',
    paymentMethod: 'Pix',
    notes: 'Solicitaram Cesta de Café para o domingo na borda do Pontão.',
  },
  {
    id: 'RES-2604',
    createdAt: '2026-12-13',
    guestName: 'Pedro & Tiago (Escaladores)',
    guestPhone: '(41) 99755-2219',
    guestEmail: 'pedro.alves@email.com',
    category: 'Hostel',
    unitId: 'lobo-guara',
    serviceName: 'Quarto Lobo-Guará (2 camas solteiro) + Croquis Basalto',
    checkIn: '2026-12-18',
    checkOut: '2026-12-20',
    guests: 2,
    totalAmount: 480,
    paidAmount: 0,
    status: 'Pendente',
    paymentStatus: 'Aguardando Sinal',
    paymentMethod: 'Pix',
    notes: 'Trazem equipamento próprio para escalar no Setor Paredão da Toca.',
  },
  {
    id: 'RES-2605',
    createdAt: '2026-12-14',
    guestName: 'Fernanda Soares & Júlia',
    guestPhone: '(51) 99201-8840',
    guestEmail: 'fer.soares@email.com',
    category: 'Hostel',
    unitId: 'curucaca',
    serviceName: 'Refúgio da Curucaca (2 beliches • 2 leitos) + Cavalgada',
    checkIn: '2026-12-15',
    checkOut: '2026-12-17',
    guests: 2,
    totalAmount: 880,
    paidAmount: 880,
    status: 'Check-in',
    paymentStatus: 'Quitado',
    paymentMethod: 'Cartão',
    notes: 'Restam 2 beliches livres no Refúgio da Curucaca nestas datas.',
  },
  {
    id: 'RES-2606',
    createdAt: '2026-12-14',
    guestName: 'Camila Duarte (Imersão Corporativa)',
    guestPhone: '(54) 99643-1905',
    guestEmail: 'camila.duarte@studio.com',
    category: 'Mountain Bakery / Evento',
    serviceName: 'Mesa Gastronômica Corporativa Mountain Bakery (14 pessoas)',
    checkIn: '2026-12-22',
    guests: 14,
    totalAmount: 2680,
    paidAmount: 1340,
    status: 'Confirmada',
    paymentStatus: 'Sinal 50% Pago',
    paymentMethod: 'Pix',
    notes: 'Incluir 14 potes pequenos do Mel da Borda dos Cânions como brinde.',
  },
]

export const INITIAL_FINANCIAL_ENTRIES: FinancialEntry[] = [
  {
    id: 'FIN-101',
    date: '2026-12-03',
    type: 'Entrada',
    category: 'Hospedagens',
    description: 'Fechamento Hostel & Chalés — 1ª semana Dezembro',
    amount: 4860,
    method: 'Pix',
  },
  {
    id: 'FIN-102',
    date: '2026-12-06',
    type: 'Saída',
    category: 'Insumos Mountain Bakery',
    description: 'Farinha italiana, queijos serranos, frutas e embalagens',
    amount: 1420,
    method: 'Transferência',
  },
  {
    id: 'FIN-103',
    date: '2026-12-08',
    type: 'Entrada',
    category: 'Mel da Borda dos Cânions',
    description: 'Vendas diretas e encomendas de Mel de Bracatinga',
    amount: 1680,
    method: 'Pix',
  },
  {
    id: 'FIN-104',
    date: '2026-12-10',
    type: 'Entrada',
    category: 'Hospedagens',
    description: 'Sinal 50% RES-2601 — Mariana & Lucas (Chalé + Cesta)',
    amount: 575,
    method: 'Pix',
    reservationId: 'RES-2601',
  },
  {
    id: 'FIN-105',
    date: '2026-12-11',
    type: 'Entrada',
    category: 'Atividades & Travessias',
    description: 'Quitação RES-2602 — Grupo Sul Trekking (Travessia 3 Reinos)',
    amount: 4230,
    method: 'Transferência',
    reservationId: 'RES-2602',
  },
  {
    id: 'FIN-106',
    date: '2026-12-11',
    type: 'Saída',
    category: 'Guias & Logística 4x4',
    description: 'Diárias condutores locais + combustível diesel 4x4',
    amount: 1850,
    method: 'Pix',
  },
  {
    id: 'FIN-107',
    date: '2026-12-12',
    type: 'Entrada',
    category: 'Mountain Bakery / Eventos',
    description: 'Sinal 50% RES-2603 — Mesa Gastronômica Corporativa',
    amount: 1340,
    method: 'Pix',
    reservationId: 'RES-2603',
  },
  {
    id: 'FIN-108',
    date: '2026-12-13',
    type: 'Saída',
    category: 'Manutenção Abrigo',
    description: 'Lenha seca, gás de aquecimento e limpeza trilha interna',
    amount: 890,
    method: 'Dinheiro',
  },
  {
    id: 'FIN-109',
    date: '2026-12-14',
    type: 'Entrada',
    category: 'Day Use & Cavalgada',
    description: 'Quitação RES-2605 — Fernanda Soares (Day Use + Cesta)',
    amount: 648,
    method: 'Cartão',
    reservationId: 'RES-2605',
  },
]
