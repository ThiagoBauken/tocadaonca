export interface ItineraryDay {
  dayLabel: string
  title: string
  distance: string
  duration: string
  elevation: string
  meals: string
  lodging: string
  summary: string
}

export interface ExpeditionDetail {
  activityId: string
  season: string
  elevationGain: string
  minAge: string
  groupSize: string
  itinerary: ItineraryDay[]
  notIncluded: string[]
}

export const EXPEDITION_DETAILS: Record<string, ExpeditionDetail> = {
  'travessia-3-reinos': {
    activityId: 'travessia-3-reinos',
    season: 'Ano todo (melhor: Mar–Nov)',
    elevationGain: '+680m / -620m',
    minAge: '14 anos',
    groupSize: '2 a 12 pessoas',
    itinerary: [
      {
        dayLabel: 'Dia 1',
        title: 'Base Toca da Onça → Campos de Altitude & Acampamento da Borda',
        distance: '14 km',
        duration: '5h30',
        elevation: '1.280m → 1.380m',
        meals: 'Lanche de trilha Mountain Bakery + Jantar quente de montanha',
        lodging: 'Wild Camping estruturado na borda (ou retorno opcional ao Abrigo)',
        summary:
          'Saída matinal atravessando matas de araucária e nascentes cristalinas até alcançar os mirantes abertos voltados para o oceano, onde montamos acampamento para o pôr do sol.',
      },
      {
        dayLabel: 'Dia 2',
        title: 'Nascer do Sol nas Nuvens → Floresta Nebular → Retorno à Toca',
        distance: '12 km',
        duration: '4h30',
        elevation: '1.380m → 1.280m',
        meals: 'Café artesanal com Mel da Borda dos Cânions + Pizza de chegada opcional',
        lodging: 'Encerramento na Toca da Onça (banho quente liberado)',
        summary:
          'Despertar acima do mar de nuvens, caminhada pelos capões de mata nebular e retorno com resgate 4x4 no ponto final até a lareira do abrigo.',
      },
    ],
    notIncluded: [
      'Equipamento pessoal de acampamento (temos aluguel sob consulta)',
      'Bebidas alcoólicas e consumo extra no Pegue e Pague',
      'Transfer rodoviário a partir de aeroportos (disponível à parte)',
    ],
  },
  'ultra-trekking-ausentes': {
    activityId: 'ultra-trekking-ausentes',
    season: 'Abril a Novembro',
    elevationGain: '+1.450m / -1.450m',
    minAge: '16 anos',
    groupSize: '2 a 10 pessoas',
    itinerary: [
      {
        dayLabel: 'Dia 1',
        title: 'Recepção na Toca → Briefing & Aquecimento Cânion Boa Vista',
        distance: '10 km',
        duration: '3h30',
        elevation: '1.280m → 1.320m',
        meals: 'Pães da Mountain Bakery + Jantar no Abrigo',
        lodging: 'Hostel Toca da Onça (incluso)',
        summary:
          'Check-in de equipamentos, revisão meteorológica com os guias e caminhada de aclimatação pelas bordas próximas à Fazenda Boa Vista.',
      },
      {
        dayLabel: 'Dia 2',
        title: 'Cânion Monte Negro (1.403m) → Amola Faca → Acampamento Base',
        distance: '21 km',
        duration: '7h30',
        elevation: '1.280m → 1.403m',
        meals: 'Café da manhã + Box trilha + Jantar quente',
        lodging: 'Acampamento de expedição com apoio 4x4',
        summary:
          'Atingimos o ponto mais alto do Rio Grande do Sul e seguimos costeando os abismos de basalto com reabastecimento logístico pelo nosso 4x4.',
      },
      {
        dayLabel: 'Dia 3',
        title: 'Realengo & Serra da Rocinha → Celebração na Toca da Onça',
        distance: '19 km',
        duration: '6h30',
        elevation: '1.350m → 1.280m',
        meals: 'Café reforçado + Lanche de trilha',
        lodging: 'Encerramento na Toca (banho quente + celebração)',
        summary:
          'Trecho épico ligando os paredões do Realengo às antigas rotas tropeiras, encerrando com transfer 4x4 de volta ao abrigo.',
      },
    ],
    notIncluded: [
      'Vestuário técnico térmico pessoal e botas de trekking',
      'Saco de dormir de inverno (-5°C) — disponível para locação',
      'Transfers externos fora do roteiro da expedição',
    ],
  },
  'travessia-rocinha': {
    activityId: 'travessia-rocinha',
    season: 'Ano todo',
    elevationGain: '+520m / -890m',
    minAge: '14 anos',
    groupSize: '2 a 12 pessoas',
    itinerary: [
      {
        dayLabel: 'Dia 1',
        title: 'Serra Velha dos Tropeiros → Muros de Taipa & Borda da Rocinha',
        distance: '13 km',
        duration: '5h',
        elevation: '1.260m → 1.180m',
        meals: 'Lanche de trilha artesanal',
        lodging: 'Pernoite em acampamento ou retorno à base Toca',
        summary:
          'Imersão histórica pelos caminhos abertos há séculos entre o planalto gaúcho e o litoral sul catarinense, com paradas em mirantes naturais.',
      },
      {
        dayLabel: 'Dia 2',
        title: 'Cascatas da Divisa → Resgate 4x4 de Retorno ao Planalto',
        distance: '11 km',
        duration: '4h30',
        elevation: '1.180m → 650m',
        meals: 'Café na montanha + Snacks',
        lodging: 'Retorno de 4x4 à Toca da Onça',
        summary:
          'Descida cênica pela vegetação de transição e banhos em poços cristalinos antes do resgate em veículo 4x4.',
      },
    ],
    notIncluded: [
      'Diária extra de hospedagem na Toca (pode ser acoplada na reserva)',
      'Refeições no pub/cardápio Pegue e Pague',
    ],
  },
  'full-day-travessia': {
    activityId: 'full-day-travessia',
    season: 'Ano todo',
    elevationGain: '+490m / -490m',
    minAge: '12 anos',
    groupSize: '2 a 14 pessoas',
    itinerary: [
      {
        dayLabel: 'Manhã (07h00)',
        title: 'Transfer 4x4 ao Ponto de Início + Entrada nas Bordas',
        distance: '10 km',
        duration: '3h30',
        elevation: '1.280m → 1.370m',
        meals: 'Lanche matinal Mountain Bakery incluso',
        lodging: 'Sem pernoite em barraca (mochila leve)',
        summary:
          'Deixamos as malas pesadas na Toca e caminhamos leves pelas cristas abertas aproveitando a melhor luz da manhã nos paredões.',
      },
      {
        dayLabel: 'Tarde (13h00 – 17h30)',
        title: 'Mirante Principal + Travessia de Retorno ao Pôr do Sol',
        distance: '9 km',
        duration: '3h30',
        elevation: '1.370m → 1.280m',
        meals: 'Parada para café / chá quente no cânion',
        lodging: 'Chegada direta à lareira da Toca da Onça',
        summary:
          'Encerramos a jornada dourada com resgate pontual e tempo de sobra para curtir uma pizza artesanal quentinha no abrigo.',
      },
    ],
    notIncluded: [
      'Hospedagem (adicione Hostel, Camping ou Chalé no seletor ao lado)',
      'Bebidas e itens extras do cardápio',
    ],
  },
}

export function getExpeditionDetail(activityId: string, duration: string, distance?: string): ExpeditionDetail {
  if (EXPEDITION_DETAILS[activityId]) {
    return EXPEDITION_DETAILS[activityId]
  }
  return {
    activityId,
    season: 'Ano todo (clima de montanha)',
    elevationGain: '+240m / -240m',
    minAge: '8 anos (acompanhado)',
    groupSize: '2 a 12 participantes',
    itinerary: [
      {
        dayLabel: 'Etapa 1',
        title: 'Encontro no Abrigo Toca da Onça & Briefing de Segurança',
        distance: distance ? `Trecho inicial (${distance})` : 'Deslocamento base',
        duration: '30 min',
        elevation: '1.280m',
        meals: 'Café e Pegue e Pague disponíveis na base',
        lodging: 'Base Toca da Onça — São José dos Ausentes',
        summary:
          'Checagem do tempo nos cânions, ajuste de equipamentos/roteiro com nosso guia nativo e saída organizada direto da propriedade.',
      },
      {
        dayLabel: 'Etapa 2',
        title: 'Experiência Completa nos Cânions, Campos & Mirantes',
        distance: distance || 'Roteiro panorâmico',
        duration,
        elevation: '1.250m – 1.390m',
        meals: 'Opcional: combine com sua Cesta de Café e Tapete de Piquenique',
        lodging: 'Retorno previsto à base da Toca',
        summary:
          'Ritmo adaptado ao grupo com paradas para contemplação, fotografia e interpretação ambiental da flora de araucárias e relevo basáltico.',
      },
    ],
    notIncluded: [
      'Roupas térmicas e capa de chuva individuais',
      'Hospedagem e consumo extra no cardápio (podem ser incluídos no carrinho)',
    ],
  }
}

export const MOUNTAIN_FAQS = [
  {
    q: 'Como funciona o clima e a cerração em São José dos Ausentes?',
    a: 'Estamos nos Campos de Cima da Serra (1.280m+), uma das regiões mais frias e dinâmicas do Brasil. A neblina pode subir rapidamente do litoral, por isso nossos guias monitoram janelas climáticas em tempo real para ajustar horários e garantir as melhores vistas com segurança.',
  },
  {
    q: 'Preciso ter carro 4x4 para chegar até a Toca da Onça?',
    a: 'Para chegar até o abrigo (Estrada Fazenda Boa Vista, 1250), carros de passeio comuns chegam normalmente em dias secos, andando devagar na estrada de chão. Para dias de muita chuva ou acesso aos cânions mais remotos, oferecemos nosso serviço de Transfers e passeios 4x4.',
  },
  {
    q: 'Posso combinar hospedagem + atividade + Cesta de Café em uma única reserva?',
    a: 'Sim! Você pode montar sua experiência combinada direto pelo site — inclusive escolher sua Cesta de Café (8, 10 ou 15 itens) com empréstimo gratuito do tapete de piquenique — e tudo cai unificado no nosso Banco de Reservas.',
  },
  {
    q: 'Qual é a política de confirmação e sinal das reservas?',
    a: 'Trabalhamos com confirmação mediante sinal de 50% via Pix ou cartão e saldo no check-in. Em caso de condições meteorológicas severas que inviabilizem trilhas ou atividades verticais, reagendamos sem burocracia.',
  },
]
