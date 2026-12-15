import {
  Compass,
  LayoutDashboard,
  MapPin,
  MessageCircle,
  Mountain,
  Phone,
} from 'lucide-react'
import { useToca } from '../context/TocaContext'
import { TOCA_CONTACT, buildWhatsAppUrl } from '../data/tocaData'
import { ROUTE_SEO } from '../seo/routeMeta'
import { InstagramIcon, YouTubeIcon } from './SocialIcons'

const CURRENT_YEAR = new Date().getFullYear()

export function Footer() {
  const { navigate, openBookingModal } = useToca()

  return (
    <footer className="topo-bg bg-[#17231C] text-[#EDE6D8]">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#C47D2B]/20 text-[#DDA04B] ring-1 ring-[#DDA04B]/30">
                <Compass className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-editorial text-xl font-bold text-[#F6F2EA]">Toca da Onça</h3>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#DDA04B]">
                  Abrigo de Montanha
                </p>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-[#EDE6D8]/75">
              Base de ecoturismo, hospedagem de montanha, expedições pelos cânions, panificação
              artesanal e apicultura de altitude em São José dos Ausentes — Campos de Cima da Serra.
            </p>
            <div className="inline-flex items-center gap-2 rounded-lg bg-white/5 px-3 py-1.5 font-mono text-xs text-[#DDA04B] ring-1 ring-white/10">
              <Mountain className="h-3.5 w-3.5" />
              {TOCA_CONTACT.coordinates} • {TOCA_CONTACT.altitude}
            </div>
          </div>

          {/* Navegação */}
          <div>
            <h4 className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[#DDA04B]">
              Na Toca da Onça
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-[#EDE6D8]/80">
              {[
                { label: 'Abrigo, Hostel, Camping & Chalés', page: 'hospedagens' as const },
                { label: 'Day Use (Use Day)', page: 'hospedagens' as const },
                { label: 'Trilhas, Travessias, 4x4 & Croquis', page: 'atividades' as const },
                { label: 'Pegue e Pague & Monte sua Cesta', page: 'cardapio' as const },
                { label: 'Eventos & Programação', page: 'eventos' as const },
                { label: 'Blog, Fotos & Canal no YouTube', page: 'blog' as const },
              ].map((link) => (
                <li key={link.label}>
                  <a
                    href={ROUTE_SEO[link.page].path}
                    onClick={(e) => {
                      e.preventDefault()
                      navigate(link.page)
                    }}
                    className="transition hover:text-[#DDA04B]"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Ecossistema & Marcas */}
          <div>
            <h4 className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[#DDA04B]">
              Marcas &amp; Serviços
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-[#EDE6D8]/80">
              <li>
                <button
                  type="button"
                  onClick={() => navigate('bakery')}
                  className="transition hover:text-[#DDA04B]"
                >
                  Mountain Bakery (Catálogo, Mesas &amp; Corporativo)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('mel')}
                  className="transition hover:text-[#DDA04B]"
                >
                  Mel da Borda dos Cânions (História &amp; Loja)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('loja')}
                  className="transition hover:text-[#DDA04B]"
                >
                  Loja da TOCA
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('contato')}
                  className="transition hover:text-[#DDA04B]"
                >
                  Transfers &amp; Como Chegar
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => openBookingModal({ category: 'Atividade / Expedição', serviceName: 'Roteiro Personalizado — Organize sua Aventura' })}
                  className="transition hover:text-[#DDA04B]"
                >
                  Contrate-nos para organizar sua aventura
                </button>
              </li>
              <li className="pt-2">
                <button
                  type="button"
                  onClick={() => navigate('gestao')}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold text-[#F6F2EA] transition hover:bg-[#C47D2B]"
                >
                  <LayoutDashboard className="h-3.5 w-3.5" />
                  Painel: Banco de Reservas &amp; Financeiro
                </button>
              </li>
            </ul>
          </div>

          {/* Contato & Localização */}
          <div className="space-y-4">
            <h4 className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[#DDA04B]">
              Localização &amp; Contato
            </h4>
            <div className="space-y-3 text-sm text-[#EDE6D8]/80">
              <p className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#DDA04B]" />
                <span>
                  {TOCA_CONTACT.address}
                  <br />
                  {TOCA_CONTACT.cityState}
                </span>
              </p>
              <p className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#DDA04B]" />
                <span>
                  {TOCA_CONTACT.whatsappDisplay} • {TOCA_CONTACT.whatsappSecondary}
                </span>
              </p>
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              <a
                href={buildWhatsAppUrl('Olá equipe da Toca da Onça! Vim pelo site e gostaria de informações.')}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#3F5A45] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#55765C]"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                WhatsApp
              </a>
              <a
                href={TOCA_CONTACT.instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3.5 py-2 text-xs font-semibold text-[#F6F2EA] transition hover:bg-white/20"
              >
                <InstagramIcon className="h-3.5 w-3.5" />
                Instagram
              </a>
              <a
                href={TOCA_CONTACT.youtubeUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3.5 py-2 text-xs font-semibold text-[#F6F2EA] transition hover:bg-white/20"
              >
                <YouTubeIcon className="h-3.5 w-3.5" />
                YouTube
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-[#EDE6D8]/55 sm:flex-row">
          <p>© {CURRENT_YEAR} Toca da Onça — Abrigo de Montanha, Mountain Bakery &amp; Mel da Borda dos Cânions.</p>
          <p className="font-mono">São José dos Ausentes • Campos de Cima da Serra • RS</p>
        </div>
      </div>
    </footer>
  )
}
