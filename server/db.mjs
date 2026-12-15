import 'dotenv/config'
import pg from 'pg'
import { hashPassword } from './auth.mjs'

const { Pool } = pg

if (!process.env.DATABASE_URL) {
  console.warn('[toca-db] DATABASE_URL não definida no .env')
}

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
})

const SEED_ACCOMMODATIONS = [
  ['leao-baio', 'Quarto Leão-Baio', 'Hostel', 3, true, 'flat-room', 320, 3, 0],
  ['gralha-azul', 'Ninho da Gralha-Azul', 'Hostel', 4, false, 'per-person', 115, 1, 0],
  ['curucaca', 'Refúgio da Curucaca', 'Hostel', 4, false, 'per-person', 115, 1, 0],
  ['lobo-guara', 'Quarto Lobo-Guará', 'Hostel', 2, true, 'flat-room', 240, 2, 0],
  ['chale-toca', 'Chalé da Toca', 'Chalé', 5, true, 'tiered-chale', 500, 3, 100],
  ['camping', 'Camping Estruturado', 'Camping', 20, false, 'per-person', 65, 1, 0],
  ['wild-camping', 'Wild Camping', 'Wild Camping', 12, false, 'per-person', 45, 1, 0],
  ['day-use', 'Day Use (Use Day)', 'Day Use', 25, false, 'per-person', 45, 1, 0],
]

const SEED_EVENTS = [
  [
    'evt-1',
    'Expedição Nascer do Sol no Realengo + Mesa Gastronômica',
    '2026-12-26',
    '04:30',
    'Expedição',
    14,
    5,
    'R$ 290 / pessoa',
    'Saída da Toca da Onça → Cânion Realengo',
    'Saída de madrugada com lanternas de cabeça até o mirante principal do Realengo, seguida de mesa gastronômica quentinha da Mountain Bakery com café especial e mel de bracatinga.',
    true,
    '/images/hero-canyon.jpg',
  ],
  [
    'evt-2',
    'Réveillon no Abrigo de Montanha — Fogo, Vinho & Estrelas',
    '2026-12-31',
    '19:00',
    'Cultura & Luau',
    35,
    9,
    'Pacote 3 diárias sob consulta',
    'Deck & Lareira da Toca da Onça',
    'Virada de ano intimista a 1.280m de altitude: mesa gastronômica de antepastos da Mountain Bakery, pizzas de fermentação natural, fogueira coletiva, música acústica e brinde com espumante da serra.',
    true,
    '/images/hospedagens.jpg',
  ],
  [
    'evt-3',
    'Encontro de Escalada, Croquis & Abertura de Vias de Basalto',
    '2027-01-16',
    '08:00',
    'Escalada & Vertical',
    20,
    12,
    'R$ 180 (inclui Day Use + Croqui + Pizza)',
    'Setor Paredão da Toca & Borda do Pontão',
    'Fim de semana dedicado à comunidade vertical gaúcha e catarinense: clínica de segurança, testes nas novas vias de rapel/escalada e confraternização à noite no abrigo.',
    false,
    '/images/trekking.jpg',
  ],
  [
    'evt-4',
    'Workshop de Panificação na Montanha & Degustação de Méis',
    '2027-01-30',
    '14:00',
    'Workshop',
    12,
    6,
    'R$ 220 / pessoa',
    'Cozinha Mountain Bakery — Toca da Onça',
    'Aprenda na prática segredos da fermentação natural em clima de altitude, modelagem de focaccias e harmonização sensorial com safras do Mel da Borda dos Cânions.',
    false,
    '/images/mountain-bakery.jpg',
  ],
]

const SEED_BLOG = [
  [
    'blog-1',
    'Guia Real: Como se preparar para o frio e a cerração nos Cânions de Ausentes',
    '2026-12-08',
    'Lívia & Equipe Toca da Onça',
    'Dicas da Serra',
    '5 min de leitura',
    'Em São José dos Ausentes podemos viver as quatro estações no mesmo dia. Veja o checklist essencial de camadas, calçados e janela climática para curtir cada trilha com segurança.',
    'Quem chega pela primeira vez aos Campos de Cima da Serra se impressiona com a velocidade com que a viração (neblina vinda do oceano) sobe pelos paredões do Realengo e do Boa Vista. Em dez minutos, um sol de 22°C pode dar lugar a um vento gelado de 9°C.\n\nNossa regra de ouro aqui no Abrigo de Montanha é simples: vista-se sempre em 3 camadas (segunda pele respirável, fleece ou pluma leve e corta-vento impermeável), traga bota com boa tração para campos úmidos e nunca deixe de avisar a base antes de sair para trilhas longas.\n\nE na volta, pode ter certeza: a lareira estará acesa, o banho quente esperando e o cheiro de pão de queijo e focaccia da Mountain Bakery vai te receber na varanda.',
    '/images/hero-canyon.jpg',
    'https://www.youtube.com/results?search_query=Toca+da+On%C3%A7a+S%C3%A3o+Jos%C3%A9+dos+Ausentes',
  ],
  [
    'blog-2',
    'Vlog de Expedição: Travessia 3 Reinos e o Amanhecer acima das Nuvens',
    '2026-11-28',
    'Expedições Toca da Onça',
    'Vlog',
    'Vlog • 14 min',
    'Acompanhe em vídeo e fotos nossa última turma na Travessia 3 Reinos: 26 km de cristas, acampamento sob as estrelas e café fresquinho feito no fogareiro olhando o mar de nuvens.',
    'Sair da Toca ainda com o orvalho congelando a grama e caminhar rumo às bordas enquanto o céu muda de índigo para dourado é uma daquelas memórias que nunca saem do corpo.\n\nNeste diário em vídeo mostramos os trechos de mata de araucária, a chegada ao acampamento alto, os bastidores da logística 4x4 e a comemoração com pizza de longa fermentação no retorno ao hostel.',
    '/images/trekking.jpg',
    'https://www.youtube.com/results?search_query=Toca+da+On%C3%A7a+S%C3%A3o+Jos%C3%A9+dos+Ausentes',
  ],
  [
    'blog-3',
    'Por que o Mel de Melato de Bracatinga da Borda dos Cânions é tão raro?',
    '2026-11-15',
    'Mel da Borda dos Cânions',
    'Apicultura & Mel',
    '4 min de leitura',
    'Produzido apenas nos anos pares e em altitudes acima de 1.000 metros no Planalto Sul, o mel de melato nasce de uma simbiose fascinante da floresta nativa.',
    'Diferente dos méis florais tradicionais, o Mel de Melato de Bracatinga nasce quando abelhas coletam o néctar açucarado exsudado nos troncos da bracatinga — árvore nativa típica das nossas serras frias.\n\nO resultado é um mel de coloração âmbar escura, menos enjoativo, com notas levemente amadeiradas e altíssima concentração de minerais. Aqui na Toca, cada pote é colhido com respeito total ao ritmo das colmeias e do inverno serrano.',
    '/images/mel-canions.jpg',
    null,
  ],
]

const SEED_RESERVATIONS = [
  [
    'RES-2601',
    '2026-12-10',
    'Mariana, Lucas & Sofia (4p)',
    '(51) 99812-4410',
    'mariana.ribeiro@email.com',
    'Chalé',
    'chale-toca',
    'Chalé da Toca (4 pessoas • 2 diárias) + Cesta 2 (10 itens)',
    '2026-12-18',
    '2026-12-20',
    4,
    1375,
    688,
    'Confirmada',
    'Sinal 50% Pago',
    'Pix',
    'R$ 500 base + R$ 100 (4ª pessoa) = R$ 600/diária x 2 + Cesta 2 (R$ 175). Tapete de piquenique incluso.',
  ],
  [
    'RES-2602',
    '2026-12-11',
    'Grupo Sul Trekking (Rafael Costa)',
    '(48) 99104-7782',
    'rafael@sultrekking.com.br',
    'Hostel',
    'gralha-azul',
    'Ninho da Gralha-Azul (2 beliches • 4p) + Travessia 3 Reinos',
    '2026-12-19',
    '2026-12-21',
    4,
    3280,
    3280,
    'Confirmada',
    'Quitado',
    'Transferência',
    'Fecharam os 2 beliches (4 pessoas). Encomendaram 2 pizzas (Calabresa e Sertaneja).',
  ],
  [
    'RES-2603',
    '2026-12-12',
    'Família Silveira (Casal + 1 criança)',
    '(54) 99643-1905',
    'familia.silveira@email.com',
    'Hostel',
    'leao-baio',
    'Quarto Leão-Baio (Casal + 1 criança • 2 diárias)',
    '2026-12-16',
    '2026-12-18',
    3,
    640,
    320,
    'Confirmada',
    'Sinal 50% Pago',
    'Pix',
    'Solicitaram Cesta de Café para o domingo na borda do Pontão.',
  ],
  [
    'RES-2604',
    '2026-12-13',
    'Pedro & Tiago (Escaladores)',
    '(41) 99755-2219',
    'pedro.alves@email.com',
    'Hostel',
    'lobo-guara',
    'Quarto Lobo-Guará (2 camas solteiro) + Croquis Basalto',
    '2026-12-18',
    '2026-12-20',
    2,
    480,
    0,
    'Pendente',
    'Aguardando Sinal',
    'Pix',
    'Trazem equipamento próprio para escalar no Setor Paredão da Toca.',
  ],
  [
    'RES-2605',
    '2026-12-14',
    'Fernanda Soares & Júlia',
    '(51) 99201-8840',
    'fer.soares@email.com',
    'Hostel',
    'curucaca',
    'Refúgio da Curucaca (2 beliches • 2 leitos) + Cavalgada',
    '2026-12-15',
    '2026-12-17',
    2,
    880,
    880,
    'Check-in',
    'Quitado',
    'Cartão',
    'Restam 2 beliches livres no Refúgio da Curucaca nestas datas.',
  ],
  [
    'RES-2606',
    '2026-12-14',
    'Camila Duarte (Imersão Corporativa)',
    '(54) 99643-1905',
    'camila.duarte@studio.com',
    'Mountain Bakery / Evento',
    null,
    'Mesa Gastronômica Corporativa Mountain Bakery (14 pessoas)',
    '2026-12-22',
    null,
    14,
    2680,
    1340,
    'Confirmada',
    'Sinal 50% Pago',
    'Pix',
    'Incluir 14 potes pequenos do Mel da Borda dos Cânions como brinde.',
  ],
]

const SEED_FINANCIAL = [
  ['FIN-101', '2026-12-03', 'Entrada', 'Hospedagens', 'Fechamento Hostel & Chalé — 1ª semana Dezembro', 4860, 'Pix', null],
  ['FIN-102', '2026-12-06', 'Saída', 'Insumos Mountain Bakery', 'Farinha italiana, queijos serranos, frutas e embalagens', 1420, 'Transferência', null],
  ['FIN-103', '2026-12-08', 'Entrada', 'Mel da Borda dos Cânions', 'Vendas diretas e encomendas de Mel de Bracatinga', 1680, 'Pix', null],
  ['FIN-104', '2026-12-10', 'Entrada', 'Chalé', 'Sinal 50% RES-2601 — Chalé da Toca (4p)', 688, 'Pix', 'RES-2601'],
  ['FIN-105', '2026-12-11', 'Entrada', 'Hostel', 'Quitação RES-2602 — Ninho da Gralha-Azul + Travessia', 3280, 'Transferência', 'RES-2602'],
  ['FIN-106', '2026-12-11', 'Saída', 'Guias & Logística 4x4', 'Diárias condutores locais + combustível diesel 4x4', 1850, 'Pix', null],
  ['FIN-107', '2026-12-12', 'Entrada', 'Hostel', 'Sinal 50% RES-2603 — Quarto Leão-Baio', 320, 'Pix', 'RES-2603'],
  ['FIN-108', '2026-12-13', 'Saída', 'Manutenção Abrigo', 'Lenha seca, gás de aquecimento e limpeza trilha interna', 890, 'Dinheiro', null],
  ['FIN-109', '2026-12-14', 'Entrada', 'Hostel', 'Quitação RES-2605 — Refúgio da Curucaca', 880, 'Cartão', 'RES-2605'],
  ['FIN-110', '2026-12-14', 'Entrada', 'Mountain Bakery / Evento', 'Sinal 50% RES-2606 — Mesa Gastronômica Corporativa', 1340, 'Pix', 'RES-2606'],
]

export async function initDatabase() {
  const client = await pool.connect()
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS toca_admins (
        id SERIAL PRIMARY KEY,
        email TEXT UNIQUE NOT NULL,
        name TEXT NOT NULL,
        password_hash TEXT NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS toca_accommodations (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        category TEXT NOT NULL,
        max_guests INT NOT NULL,
        exclusive_unit BOOLEAN NOT NULL DEFAULT FALSE,
        pricing_mode TEXT NOT NULL,
        base_price NUMERIC(10,2) NOT NULL,
        base_included_guests INT NOT NULL DEFAULT 1,
        extra_guest_price NUMERIC(10,2) NOT NULL DEFAULT 0
      );

      CREATE TABLE IF NOT EXISTS toca_reservations (
        id TEXT PRIMARY KEY,
        created_at DATE NOT NULL DEFAULT CURRENT_DATE,
        guest_name TEXT NOT NULL,
        guest_phone TEXT NOT NULL,
        guest_email TEXT NOT NULL DEFAULT '',
        guest_document TEXT NOT NULL DEFAULT '',
        category TEXT NOT NULL,
        unit_id TEXT REFERENCES toca_accommodations(id) ON DELETE SET NULL,
        service_name TEXT NOT NULL,
        check_in DATE NOT NULL,
        check_out DATE,
        guests INT NOT NULL DEFAULT 1,
        tents_count INT NOT NULL DEFAULT 0,
        vehicle_info TEXT NOT NULL DEFAULT '',
        picnic_mat_status TEXT NOT NULL DEFAULT 'Nenhum',
        total_amount NUMERIC(10,2) NOT NULL,
        paid_amount NUMERIC(10,2) NOT NULL DEFAULT 0,
        status TEXT NOT NULL DEFAULT 'Pendente',
        payment_status TEXT NOT NULL DEFAULT 'Aguardando Sinal',
        payment_method TEXT NOT NULL DEFAULT 'Pix',
        notes TEXT NOT NULL DEFAULT ''
      );

      ALTER TABLE toca_reservations ADD COLUMN IF NOT EXISTS guest_document TEXT NOT NULL DEFAULT '';
      ALTER TABLE toca_reservations ADD COLUMN IF NOT EXISTS tents_count INT NOT NULL DEFAULT 0;
      ALTER TABLE toca_reservations ADD COLUMN IF NOT EXISTS vehicle_info TEXT NOT NULL DEFAULT '';
      ALTER TABLE toca_reservations ADD COLUMN IF NOT EXISTS picnic_mat_status TEXT NOT NULL DEFAULT 'Nenhum';

      CREATE INDEX IF NOT EXISTS idx_toca_res_unit_dates
        ON toca_reservations (unit_id, check_in, check_out);

      CREATE TABLE IF NOT EXISTS toca_reservation_items (
        id TEXT PRIMARY KEY,
        reservation_id TEXT NOT NULL REFERENCES toca_reservations(id) ON DELETE CASCADE,
        description TEXT NOT NULL,
        quantity INT NOT NULL DEFAULT 1,
        unit_price NUMERIC(10,2) NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE INDEX IF NOT EXISTS idx_toca_res_items_res_id
        ON toca_reservation_items (reservation_id);

      CREATE TABLE IF NOT EXISTS toca_date_blocks (
        id TEXT PRIMARY KEY,
        unit_id TEXT NOT NULL REFERENCES toca_accommodations(id) ON DELETE CASCADE,
        start_date DATE NOT NULL,
        end_date DATE NOT NULL,
        reason TEXT NOT NULL DEFAULT 'Manutenção / Bloqueio interno',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE INDEX IF NOT EXISTS idx_toca_blocks_unit_dates
        ON toca_date_blocks (unit_id, start_date, end_date);

      CREATE TABLE IF NOT EXISTS toca_financial_entries (
        id TEXT PRIMARY KEY,
        entry_date DATE NOT NULL,
        type TEXT NOT NULL CHECK (type IN ('Entrada', 'Saída')),
        category TEXT NOT NULL,
        description TEXT NOT NULL,
        amount NUMERIC(10,2) NOT NULL,
        method TEXT NOT NULL,
        reservation_id TEXT REFERENCES toca_reservations(id) ON DELETE SET NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS toca_events (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        event_date DATE NOT NULL,
        event_time TEXT NOT NULL,
        category TEXT NOT NULL,
        spots_total INT NOT NULL DEFAULT 16,
        spots_left INT NOT NULL DEFAULT 16,
        price TEXT NOT NULL,
        location TEXT NOT NULL,
        description TEXT NOT NULL,
        featured BOOLEAN NOT NULL DEFAULT FALSE,
        image TEXT NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS toca_blog_posts (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        post_date DATE NOT NULL,
        author TEXT NOT NULL,
        category TEXT NOT NULL,
        read_time TEXT NOT NULL,
        excerpt TEXT NOT NULL,
        content TEXT NOT NULL,
        image TEXT NOT NULL,
        video_url TEXT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `)

    // Insert default accommodations ONLY if missing (preserves admin price/capacity edits!)
    for (const row of SEED_ACCOMMODATIONS) {
      await client.query(
        `INSERT INTO toca_accommodations
          (id, name, category, max_guests, exclusive_unit, pricing_mode, base_price, base_included_guests, extra_guest_price)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
         ON CONFLICT (id) DO NOTHING`,
        row
      )
    }

    // Ensure default admin exists
    const adminEmail = (process.env.ADMIN_EMAIL || 'livia@tocadaonca.com.br').toLowerCase()
    const adminPass = process.env.ADMIN_PASSWORD || 'tocadaonca2026'
    const adminCheck = await client.query('SELECT id FROM toca_admins WHERE email = $1', [adminEmail])
    if (adminCheck.rowCount === 0) {
      await client.query(
        'INSERT INTO toca_admins (email, name, password_hash) VALUES ($1, $2, $3)',
        [adminEmail, 'Lívia — Toca da Onça', hashPassword(adminPass)]
      )
    }

    // Seed initial data ONLY when tables are empty
    const evtCount = await client.query('SELECT COUNT(*)::int AS c FROM toca_events')
    if (evtCount.rows[0].c === 0) {
      for (const row of SEED_EVENTS) {
        await client.query(
          `INSERT INTO toca_events
            (id, title, event_date, event_time, category, spots_total, spots_left, price, location, description, featured, image)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) ON CONFLICT (id) DO NOTHING`,
          row
        )
      }
    }

    const blogCount = await client.query('SELECT COUNT(*)::int AS c FROM toca_blog_posts')
    if (blogCount.rows[0].c === 0) {
      for (const row of SEED_BLOG) {
        await client.query(
          `INSERT INTO toca_blog_posts
            (id, title, post_date, author, category, read_time, excerpt, content, image, video_url)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) ON CONFLICT (id) DO NOTHING`,
          row
        )
      }
    }

    const resCount = await client.query('SELECT COUNT(*)::int AS c FROM toca_reservations')
    if (resCount.rows[0].c === 0) {
      for (const row of SEED_RESERVATIONS) {
        await client.query(
          `INSERT INTO toca_reservations
            (id, created_at, guest_name, guest_phone, guest_email, category, unit_id, service_name, check_in, check_out, guests, total_amount, paid_amount, status, payment_status, payment_method, notes)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17) ON CONFLICT (id) DO NOTHING`,
          row
        )
      }
    }

    const finCount = await client.query('SELECT COUNT(*)::int AS c FROM toca_financial_entries')
    if (finCount.rows[0].c === 0) {
      for (const row of SEED_FINANCIAL) {
        await client.query(
          `INSERT INTO toca_financial_entries
            (id, entry_date, type, category, description, amount, method, reservation_id)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8) ON CONFLICT (id) DO NOTHING`,
          row
        )
      }
    }

    console.log('[toca-db] PostgreSQL conectado e tabelas toca_* prontas!')
  } finally {
    client.release()
  }
}
