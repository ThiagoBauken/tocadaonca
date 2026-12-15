import type { PageId } from '../types'

export const SITE_URL = 'https://tocadaonca.com.br'

export interface RouteSeoMeta {
  page: PageId
  path: string
  title: string
  description: string
  ogImage: string
  noindex?: boolean
}

export const ROUTE_SEO: Record<PageId, RouteSeoMeta> = {
  inicio: {
    page: 'inicio',
    path: '/',
    title: 'Toca da Onça — Abrigo de Montanha, Hostel, Camping & Cânions | São José dos Ausentes',
    description:
      'Abrigo de Montanha em São José dos Ausentes (RS) a 1.280m: Hostel, Chalé até 5 pessoas, Camping, Wild Camping, Day Use, Trilhas, Travessias nos Cânions, Mountain Bakery e Mel da Borda dos Cânions.',
    ogImage: `${SITE_URL}/images/hero-canyon.jpg`,
  },
  hospedagens: {
    page: 'hospedagens',
    path: '/hospedagens',
    title: 'Hospedagens & Abrigo de Montanha — Hostel, Chalé, Camping e Day Use | Toca da Onça',
    description:
      'Conheça o Abrigo de Montanha Toca da Onça: Quarto Leão-Baio, Ninho da Gralha-Azul, Refúgio da Curucaca, Quarto Lobo-Guará, Chalé para até 5 pessoas, Camping Estruturado, Wild Camping e Day Use.',
    ogImage: `${SITE_URL}/images/abrigo-montanha.jpg`,
  },
  atividades: {
    page: 'atividades',
    path: '/atividades',
    title: 'Trilhas, Travessias nos Cânions, 4x4, Cavalgada, Rapel e Escalada | Toca da Onça',
    description:
      'Explore os cânions de São José dos Ausentes: Trilhas Cabeça do Índio, Realengo e Pontão, Travessias 3 Reinos, Rocinha e Ultra Trekking Ausentes, 4x4, Cavalgada, Rapel com fotos e Croquiteca de Escalada.',
    ogImage: `${SITE_URL}/images/trekking.jpg`,
  },
  cardapio: {
    page: 'cardapio',
    path: '/cardapio',
    title: 'Monte sua Cesta de Café no Cânion & Cardápio Pegue e Pague | Toca da Onça',
    description:
      'Monte sua Cesta de Café (8, 10 ou 15 itens) com vinhos, espumantes e empréstimo gratuito de tapete para piquenique no cânion. Confira também nosso Cardápio Pegue e Pague.',
    ogImage: `${SITE_URL}/images/cesta-piquenique.jpg`,
  },
  bakery: {
    page: 'bakery',
    path: '/mountain-bakery',
    title: 'Mountain Bakery — Catálogo Artesanal, Mesas Gastronômicas & Eventos Corporativos',
    description:
      'Padaria artesanal de montanha em São José dos Ausentes: pães de fermentação natural (Tradicional, Multigrãos e Chia), focaccias, pizzas, bolos, Mesas Gastronômicas e Eventos Corporativos.',
    ogImage: `${SITE_URL}/images/mountain-bakery.jpg`,
  },
  mel: {
    page: 'mel',
    path: '/mel-da-borda-dos-canions',
    title: 'Mel da Borda dos Cânions — Mel de Melato de Bracatinga & Apicultura de Altitude',
    description:
      'Mel 100% puro e cru colhido a 1.280m nos Campos de Cima da Serra: Mel de Melato de Bracatinga, Florada Silvestre dos Cânions, mel em favo e kits presente.',
    ogImage: `${SITE_URL}/images/mel-canions.jpg`,
  },
  loja: {
    page: 'loja',
    path: '/loja',
    title: 'Loja da TOCA — Vestuário de Montanha, Mountain Bakery & Mel dos Cânions',
    description:
      'Camisetas, gorros, canecas esmaltadas de expedição, pães artesanais da Mountain Bakery e potes do Mel da Borda dos Cânions.',
    ogImage: `${SITE_URL}/images/hospedagens.jpg`,
  },
  eventos: {
    page: 'eventos',
    path: '/eventos',
    title: 'Eventos & Programação nos Cânions — Expedições, Escalada e Luais | Toca da Onça',
    description:
      'Confira a programação oficial da Toca da Onça em São José dos Ausentes: expedições ao amanhecer, encontros de escalada, workshops de panificação e celebrações na montanha.',
    ogImage: `${SITE_URL}/images/hero-canyon.jpg`,
  },
  blog: {
    page: 'blog',
    path: '/blog',
    title: 'Blog & Canal no YouTube — Diário de Cânions, Fotos e Vlogs | Toca da Onça',
    description:
      'Guias climáticos de São José dos Ausentes, diários de travessias, vlogs em vídeo, receitas de montanha e histórias da apicultura de altitude.',
    ogImage: `${SITE_URL}/images/trekking.jpg`,
  },
  contato: {
    page: 'contato',
    path: '/contato',
    title: 'Sobre Nós, Localização, Transfers e Contato — São José dos Ausentes | Toca da Onça',
    description:
      'Como chegar à Toca da Onça (Estrada Fazenda Boa Vista, 1250 — São José dos Ausentes, RS), transfers 4x4 de aeroportos, mapa GPS e WhatsApp direto.',
    ogImage: `${SITE_URL}/images/overland-4x4.jpg`,
  },
  gestao: {
    page: 'gestao',
    path: '/gestao',
    title: 'Gestão & Banco de Reservas | Toca da Onça',
    description: 'Painel administrativo restrito da Toca da Onça.',
    ogImage: `${SITE_URL}/images/abrigo-montanha.jpg`,
    noindex: true,
  },
}

export function resolvePageFromLocation(): PageId {
  const pathname = window.location.pathname.replace(/\/+$/, '') || '/'
  const foundByPath = Object.values(ROUTE_SEO).find((r) => r.path === pathname)
  if (foundByPath) return foundByPath.page

  // Backwards compatibility with legacy #hash links
  const hash = window.location.hash.replace('#', '') as PageId
  if (hash && hash in ROUTE_SEO) return hash

  return 'inicio'
}
