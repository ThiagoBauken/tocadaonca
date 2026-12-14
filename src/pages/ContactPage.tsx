import {
  Car,
  Compass,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Mountain,
  Phone,
  Send,
} from 'lucide-react'
import { useState } from 'react'
import { InstagramIcon, YouTubeIcon } from '../components/SocialIcons'
import { useToca } from '../context/TocaContext'
import { TOCA_CONTACT, TRANSFER_ROUTES, buildWhatsAppUrl } from '../data/tocaData'

export function ContactPage() {
  const { notify, openBookingModal } = useToca()
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [subject, setSubject] = useState('Dúvida sobre hospedagem / reservas')
  const [message, setMessage] = useState('')

  const handleSendContact = (e: React.FormEvent) => {
    e.preventDefault()
    notify('Mensagem enviada! Abrindo opção direta no WhatsApp da Toca da Onça.')
    const url = buildWhatsAppUrl(
      `Olá Toca da Onça! Meu nome é ${name} (${phone}).\nAssunto: ${subject}\nMensagem: ${message}`
    )
    window.open(url, '_blank', 'noopener,noreferrer')
    setName('')
    setPhone('')
    setMessage('')
  }

  return (
    <div className="pb-20">
      {/* HERO */}
      <section className="topo-bg bg-[#17231C] py-16 text-[#F6F2EA] sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#DDA04B]">
            Sobre Nós • Transfers • Localização &amp; Contato
          </span>
          <h1 className="font-editorial mt-2 max-w-3xl text-4xl font-bold sm:text-5xl">
            Nossa história na montanha e como chegar até a Toca da Onça
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-[#EDE6D8]/85 sm:text-base">
            Estamos em São José dos Ausentes, no ponto mais alto e selvagem do Rio Grande do Sul,
            prontos para receber sua viagem com carinho, segurança e pão quentinho.
          </p>
        </div>
      </section>

      {/* SOBRE NÓS */}
      <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6">
        <div className="grid items-center gap-10 rounded-3xl border border-[#17231C]/10 bg-[#FBF9F5] p-6 shadow-xs sm:p-10 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-6">
            <span className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#55765C]">
              Sobre Nós
            </span>
            <h2 className="font-editorial text-3xl font-bold text-[#17231C]">
              Nascemos do amor pelos cânions, pelo montanhismo e pela cozinha artesanal
            </h2>
            <p className="text-sm leading-relaxed text-[#1C1917]/80">
              A <strong>Toca da Onça</strong> começou como ponto de encontro para montanhistas,
              campistas e viajantes apaixonados pelos Campos de Cima da Serra. Com o tempo, o abrigo
              ganhou corpo e virou um ecossistema completo: hospedagem acolhedora (Hostel, Camping,
              Chalé, Wild Camping e Day Use), logística especializada em trilhas, travessias, 4x4 e
              escalada, nossa padaria de altitude <strong>Mountain Bakery</strong> e a apicultura
              autoral <strong>Mel da Borda dos Cânions</strong>.
            </p>
            <p className="text-sm leading-relaxed text-[#1C1917]/80">
              Nosso propósito é oferecer uma experiência genuína — sem pressa, respeitando o clima
              da serra, valorizando os condutores locais e fazendo você se sentir em casa a 1.280
              metros de altitude.
            </p>
            <div className="grid grid-cols-3 gap-3 pt-2">
              {[
                { val: '12 km', label: 'Cânion Monte Negro' },
                { val: '15 km', label: 'Realengo & Amola Faca' },
                { val: '60 ha', label: 'Área verde preservada' },
              ].map((d) => (
                <div key={d.label} className="rounded-2xl bg-[#F6F2EA] p-3.5 text-center">
                  <p className="font-editorial text-xl font-bold text-[#A6651D]">{d.val}</p>
                  <p className="text-[11px] text-[#1C1917]/65">{d.label}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6">
            <img
              src="/images/abrigo-montanha.jpg"
              alt="Toca da Onça Eco Mountain em São José dos Ausentes"
              className="aspect-[16/10] w-full rounded-2xl object-cover shadow-md"
            />
          </div>
        </div>
      </section>

      {/* LOCALIZAÇÃO, ENDEREÇO & CONTATO */}
      <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Endereço + Mapa */}
          <div className="space-y-5 rounded-3xl border border-[#17231C]/10 bg-[#FBF9F5] p-6 sm:p-8 lg:col-span-7">
            <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-widest text-[#C47D2B]">
              <MapPin className="h-4 w-4" />
              Localização &amp; Endereço
            </div>
            <h2 className="font-editorial text-3xl font-bold text-[#17231C]">
              Estrada Fazenda Boa Vista, 1250
            </h2>
            <p className="text-sm text-[#1C1917]/75">
              2º Distrito Silveira / Chapadão — <strong>São José dos Ausentes — RS</strong> • CEP
              95280-000
            </p>

            <div className="overflow-hidden rounded-2xl border border-[#17231C]/15">
              <iframe
                title="Localização Toca da Onça São José dos Ausentes"
                src={TOCA_CONTACT.mapsEmbedUrl}
                className="h-72 w-full border-0"
                loading="lazy"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#F6F2EA] p-4 text-xs">
              <span className="inline-flex items-center gap-1.5 font-mono text-[#17231C]">
                <Mountain className="h-4 w-4 text-[#C47D2B]" />
                GPS: {TOCA_CONTACT.coordinates} • {TOCA_CONTACT.altitude}
              </span>
              <a
                href={TOCA_CONTACT.mapsUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#17231C] px-4 py-2 font-semibold text-white transition hover:bg-[#C47D2B]"
              >
                Abrir rota no Google Maps
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          {/* Fale Conosco */}
          <div className="space-y-5 rounded-3xl bg-[#17231C] p-6 text-[#F6F2EA] shadow-xl sm:p-8 lg:col-span-5">
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#DDA04B]">
              Entre em Contato
            </span>
            <h2 className="font-editorial text-3xl font-bold">Fale direto com a Lívia &amp; equipe</h2>

            <div className="space-y-3 text-sm text-[#EDE6D8]/85">
              <a
                href={buildWhatsAppUrl('Olá Toca da Onça! Vim pelo site.')}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-3 rounded-2xl bg-white/8 p-3.5 transition hover:bg-[#3F5A45]"
              >
                <MessageCircle className="h-5 w-5 text-[#DDA04B]" />
                <div>
                  <span className="block text-xs text-[#EDE6D8]/65">WhatsApp Principal</span>
                  <strong className="font-mono">{TOCA_CONTACT.whatsappDisplay}</strong>
                </div>
              </a>
              <div className="flex items-center gap-3 rounded-2xl bg-white/6 p-3.5">
                <Phone className="h-5 w-5 text-[#DDA04B]" />
                <div>
                  <span className="block text-xs text-[#EDE6D8]/65">Telefone / Apoio</span>
                  <strong className="font-mono">{TOCA_CONTACT.whatsappSecondary}</strong>
                </div>
              </div>
              <div className="flex items-center gap-3 rounded-2xl bg-white/6 p-3.5">
                <Mail className="h-5 w-5 text-[#DDA04B]" />
                <div>
                  <span className="block text-xs text-[#EDE6D8]/65">E-mail Reservas</span>
                  <strong className="text-xs sm:text-sm">{TOCA_CONTACT.email}</strong>
                </div>
              </div>
            </div>

            <form onSubmit={handleSendContact} className="space-y-3 border-t border-white/10 pt-5">
              <p className="text-xs font-semibold text-[#DDA04B]">Envie sua mensagem rápida</p>
              <input
                type="text"
                required
                placeholder="Seu nome"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-white/10 px-3.5 py-2.5 text-xs text-white placeholder:text-white/50 outline-none focus:border-[#DDA04B]"
              />
              <input
                type="tel"
                required
                placeholder="WhatsApp"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-white/10 px-3.5 py-2.5 text-xs text-white placeholder:text-white/50 outline-none focus:border-[#DDA04B]"
              />
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-[#223429] px-3.5 py-2.5 text-xs text-white outline-none focus:border-[#DDA04B]"
              >
                <option>Dúvida sobre hospedagem / reservas</option>
                <option>Trilhas, Travessias, 4x4 ou Escalada</option>
                <option>Mountain Bakery / Eventos Corporativos</option>
                <option>Mel da Borda dos Cânions / Loja</option>
                <option>Transfers</option>
              </select>
              <textarea
                rows={3}
                required
                placeholder="Como podemos ajudar a planejar sua vinda?"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-white/10 px-3.5 py-2.5 text-xs text-white placeholder:text-white/50 outline-none focus:border-[#DDA04B]"
              />
              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#C47D2B] py-3 text-xs font-semibold text-white transition hover:bg-[#DDA04B] hover:text-[#17231C]"
              >
                <Send className="h-3.5 w-3.5" />
                Enviar Mensagem
              </button>
            </form>

            <div className="flex gap-2 pt-1">
              <a
                href={TOCA_CONTACT.instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-white/10 py-2 text-xs font-semibold hover:bg-white/20"
              >
                <InstagramIcon className="h-4 w-4" /> Instagram
              </a>
              <a
                href={TOCA_CONTACT.youtubeUrl}
                target="_blank"
                rel="noreferrer"
                className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-white/10 py-2 text-xs font-semibold hover:bg-white/20"
              >
                <YouTubeIcon className="h-4 w-4" /> YouTube
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* TRANSFERS DEDICATED SECTION */}
      <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6">
        <div className="rounded-3xl border border-[#17231C]/10 bg-[#EDE6D8]/60 p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#55765C]">
                <Car className="h-4 w-4" />
                Transfers Privativos &amp; 4x4
              </span>
              <h2 className="font-editorial mt-1 text-3xl font-bold text-[#17231C]">
                Rotas de Transfer até São José dos Ausentes
              </h2>
            </div>
            <button
              type="button"
              onClick={() =>
                openBookingModal({
                  category: 'Transfer',
                  serviceName: 'Transfer Privativo — Aeroporto → Toca da Onça',
                  estimatedPrice: 680,
                })
              }
              className="inline-flex items-center gap-2 self-start rounded-xl bg-[#17231C] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#C47D2B]"
            >
              <Compass className="h-3.5 w-3.5" />
              Agendar Transfer
            </button>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {TRANSFER_ROUTES.map((tr) => (
              <div key={tr.origin} className="rounded-2xl bg-[#FBF9F5] p-5 shadow-xs">
                <h3 className="text-sm font-bold text-[#17231C]">{tr.origin}</h3>
                <p className="mt-1 font-mono text-[11px] text-[#55765C]">{tr.distance}</p>
                <p className="mt-2 text-xs text-[#1C1917]/75">{tr.vehicle}</p>
                <p className="mt-3 font-mono text-xs font-bold text-[#A6651D]">{tr.priceFrom}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
