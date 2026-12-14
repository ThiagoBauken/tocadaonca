# Toca da Onça — Abrigo de Montanha

Site oficial e sistema integrado de reservas, gastronomia artesanal e gestão para a **Toca da Onça — Abrigo de Montanha** em **São José dos Ausentes — RS** (Campos de Cima da Serra, 1.280m).

## Funcionalidades

- **Abertura Cinematográfica**: carrossel em tela cheia com efeito Ken Burns e suporte nativo a vídeo `.mp4` de fundo (`src/components/HeroCarousel.tsx`) + barra de reserva rápida.
- **Conheça nosso Abrigo & Hospedagens**:
  - **Hostel (4 quartos temáticos)**: *Quarto Leão-Baio* (casal + 1 criança, até 3p), *Ninho da Gralha-Azul* (2 beliches, 4p), *Refúgio da Curucaca* (2 beliches, 4p) e *Quarto Lobo-Guará* (2 camas solteiro, 2p).
  - **Chalé da Toca**: até 5 pessoas (`R$ 500,00` até 3 pessoas + `R$ 100,00` por pessoa adicional).
  - **Camping Estruturado**, **Wild Camping** e **Day Use (Use Day)**.
  - Validação anti-overbooking por quarto/leito e datas.
- **Atividades & Expedições**:
  - **Trilhas** (*Cabeça do Índio, Realengo, Pontão*), **Travessias** (*3 Reinos, Rocinha, Realengo Descida, Ultra Trekking Ausentes*), **Full Day Travessia**, **4x4** (*Rota das Águas, Rota do Cânion, Passeio Personalizado*), **Cavalgada no Cânion**, **Rapel** (*Via a ser criada • fotos inclusas*), **Escalada & Croquiteca (`Croquis`)**, **Transfers** e **Contrate-nos para organizar sua aventura**.
  - Ficha técnica, mapa topográfico de rota GPX, itinerário etapa por etapa e simulador dinâmico de reserva.
- **Pegue e Pague / Cardápio & Montador de Cesta de Café**:
  - Cardápio completo (*Pizzas 4 sabores: Frango, Calabresa, Marguerita, Sertaneja; Bolos: Chocolate, Milho, Cenoura, Laranja; Quiches: Alho-Poró e Calabresa; Pão de Queijo Tradicional; Geleias; Pães Tradicional, Multigrãos, Chia e Focaccia*).
  - **Monte sua Cesta de Café**: Cesta 1 (15 itens), Cesta 2 (10 itens) ou Cesta 3 (8 itens), adicionais de Vinhos & Espumantes e empréstimo cortesia de tapete para piquenique no cânion.
- **Mountain Bakery**: Catálogo, Mesas Gastronômicas e Eventos Corporativos.
- **Mel da Borda dos Cânions**: Sobre Nós e Loja Online.
- **Loja da TOCA**: carrinho lateral integrado com fechamento via WhatsApp e registro automático.
- **Eventos & Programação** + **Blog (Vídeos + Fotos + Vlogs)** + **Canal no YouTube**.
- **Painel Gestão & Reservas**: Banco de Reservas com **Mapa de Ocupação (7 dias)**, **Financeiro** com fluxo de caixa e exportação CSV, gerenciador de Eventos e publicador do Blog.

## Como rodar localmente (com PostgreSQL)

1. Copie `.env.example` para `.env` e configure `DATABASE_URL`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` e `AUTH_SECRET`.
2. Rode as migrations no PostgreSQL:

```bash
npm install
npm run db:migrate
```

3. Inicie API + Frontend em desenvolvimento:

```bash
npm run dev:full
```

## Deploy com Docker (Coolify / VPS)

O projeto inclui um [Dockerfile](./Dockerfile) multi-stage pronto para produção (compila o Vite e sobe o servidor Express na porta `3001` servindo `/api/*` e o frontend estático, executando migrations automaticamente no boot):

```bash
docker build -t tocadaonca .
docker run -p 3001:3001 --env-file .env tocadaonca
```

Variáveis obrigatórias no ambiente de produção:
- `DATABASE_URL`
- `PORT` (padrão `3001`)
- `ADMIN_EMAIL`
- `ADMIN_PASSWORD`
- `AUTH_SECRET`
