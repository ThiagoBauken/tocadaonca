import {
  BookOpen,
  ExternalLink,
  Play,
  PlusCircle,
  Video,
  X,
} from 'lucide-react'
import { useState } from 'react'
import { YouTubeIcon } from '../components/SocialIcons'
import { useToca } from '../context/TocaContext'
import { TOCA_CONTACT, YOUTUBE_VIDEOS } from '../data/tocaData'
import type { BlogPost } from '../types'

const BLOG_CATS: ('Todos' | BlogPost['category'])[] = [
  'Todos',
  'Diário de Cânion',
  'Vlog',
  'Mountain Bakery',
  'Apicultura & Mel',
  'Dicas da Serra',
]

function getYouTubeEmbed(url?: string): string | null {
  if (!url) return null
  const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]{11})/)
  return match ? `https://www.youtube.com/embed/${match[1]}` : null
}

export function BlogPage() {
  const { blogPosts, navigate } = useToca()
  const [activeCat, setActiveCat] = useState<'Todos' | BlogPost['category']>('Todos')
  const [readingPost, setReadingPost] = useState<BlogPost | null>(null)

  const filtered =
    activeCat === 'Todos' ? blogPosts : blogPosts.filter((p) => p.category === activeCat)

  return (
    <div className="pb-20">
      {/* HERO */}
      <section className="topo-bg bg-[#17231C] py-16 text-[#F6F2EA] sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <span className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.2em] text-[#DDA04B]">
                <BookOpen className="h-3.5 w-3.5" />
                Diário da Montanha • Vídeos + Fotos + Vlogs
              </span>
              <h1 className="font-editorial mt-2 text-4xl font-bold sm:text-5xl">
                Blog &amp; Canal no YouTube
              </h1>
              <p className="mt-3 max-w-2xl text-sm text-[#EDE6D8]/85 sm:text-base">
                Relatos de travessias, guias climáticos da serra, bastidores da Mountain Bakery,
                safras do Mel da Borda e nossos vlogs em vídeo direto dos cânions.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('gestao')}
              className="inline-flex items-center gap-2 self-start rounded-xl bg-[#C47D2B] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#DDA04B] hover:text-[#17231C] lg:self-auto"
            >
              <PlusCircle className="h-4 w-4" />
              Publicar Texto, Foto ou Vlog (Gestão)
            </button>
          </div>

          <div className="mt-8 flex flex-wrap gap-2">
            {BLOG_CATS.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCat(cat)}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                  activeCat === cat
                    ? 'bg-[#C47D2B] text-white'
                    : 'bg-white/10 text-[#EDE6D8] hover:bg-white/20'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* BLOG POSTS */}
      <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6">
        <div className="grid gap-6 md:grid-cols-3">
          {filtered.map((post) => (
            <article
              key={post.id}
              onClick={() => setReadingPost(post)}
              className="group flex cursor-pointer flex-col overflow-hidden rounded-3xl border border-[#17231C]/10 bg-[#FBF9F5] shadow-xs transition hover:-translate-y-1 hover:shadow-xl"
            >
              <div className="relative h-52 overflow-hidden">
                <img
                  src={post.image}
                  alt={post.title}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="absolute left-3.5 top-3.5 flex gap-2">
                  <span className="rounded-full bg-[#17231C]/85 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#DDA04B]">
                    {post.category}
                  </span>
                  {post.videoUrl && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#8D3F26] px-2.5 py-0.5 text-[10px] font-semibold text-white">
                      <Video className="h-3 w-3" /> Vídeo/Vlog
                    </span>
                  )}
                </div>
              </div>
              <div className="flex flex-1 flex-col p-6">
                <div className="flex items-center justify-between font-mono text-[11px] text-[#55765C]">
                  <span>{post.date.split('-').reverse().join('/')}</span>
                  <span>{post.readTime}</span>
                </div>
                <h2 className="font-editorial mt-2 text-xl font-bold text-[#17231C] group-hover:text-[#A6651D]">
                  {post.title}
                </h2>
                <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-[#1C1917]/75">
                  {post.excerpt}
                </p>
                <div className="mt-auto flex items-center justify-between border-t border-[#17231C]/10 pt-4 text-xs">
                  <span className="text-[#1C1917]/60">{post.author}</span>
                  <span className="font-semibold text-[#3F5A45]">Ler / Assistir →</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* CANAL NO YOUTUBE */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6">
        <div className="rounded-3xl bg-[#17231C] p-6 text-[#F6F2EA] shadow-xl sm:p-10">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#DDA04B]">
                <YouTubeIcon className="h-4 w-4 text-red-400" />
                Canal no YouTube • Vlogs &amp; Bastidores
              </span>
              <h2 className="font-editorial mt-1 text-3xl font-bold">
                Assista a vida na Toca da Onça em movimento
              </h2>
            </div>
            <a
              href={TOCA_CONTACT.youtubeUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-red-500"
            >
              <YouTubeIcon className="h-4 w-4" />
              Abrir Canal no YouTube
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {YOUTUBE_VIDEOS.map((vid) => (
              <a
                key={vid.id}
                href={vid.url}
                target="_blank"
                rel="noreferrer"
                className="group overflow-hidden rounded-2xl border border-white/10 bg-white/5 transition hover:border-[#DDA04B]/50"
              >
                <div className="relative h-44 overflow-hidden">
                  <img
                    src={vid.thumbnail}
                    alt={vid.title}
                    className="h-full w-full object-cover opacity-85 transition duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 flex items-center justify-center bg-black/25">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#C47D2B] text-white shadow-lg transition group-hover:scale-110">
                      <Play className="ml-0.5 h-5 w-5 fill-current" />
                    </div>
                  </div>
                  <span className="absolute bottom-2.5 right-2.5 rounded bg-black/80 px-2 py-0.5 font-mono text-[10px] text-white">
                    {vid.duration}
                  </span>
                </div>
                <div className="p-4">
                  <span className="font-mono text-[10px] uppercase text-[#DDA04B]">
                    {vid.category} • {vid.views}
                  </span>
                  <h3 className="mt-1 text-sm font-bold leading-snug text-[#F6F2EA] group-hover:text-[#DDA04B]">
                    {vid.title}
                  </h3>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* ARTICLE / VLOG READER MODAL */}
      {readingPost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F1813]/75 p-4 backdrop-blur-sm">
          <div className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-[#FBF9F5] shadow-2xl">
            <button
              type="button"
              onClick={() => setReadingPost(null)}
              className="sticky right-4 top-4 z-10 float-right m-4 flex h-9 w-9 items-center justify-center rounded-full bg-[#17231C]/80 text-white"
            >
              <X className="h-4 w-4" />
            </button>

            <img
              src={readingPost.image}
              alt={readingPost.title}
              className="h-64 w-full object-cover"
            />
            <div className="space-y-5 p-6 sm:p-9">
              <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-[#55765C]">
                <span className="rounded-full bg-[#17231C] px-3 py-0.5 text-[#DDA04B]">
                  {readingPost.category}
                </span>
                <span>{readingPost.date.split('-').reverse().join('/')}</span>
                <span>•</span>
                <span>{readingPost.author}</span>
              </div>

              <h2 className="font-editorial text-3xl font-bold text-[#17231C]">
                {readingPost.title}
              </h2>

              {readingPost.videoUrl && (
                <div className="overflow-hidden rounded-2xl border border-[#17231C]/10 bg-[#17231C]">
                  {getYouTubeEmbed(readingPost.videoUrl) ? (
                    <iframe
                      title={readingPost.title}
                      src={getYouTubeEmbed(readingPost.videoUrl)!}
                      className="aspect-video w-full border-0"
                      allowFullScreen
                    />
                  ) : (
                    <div className="flex items-center justify-between p-4 text-xs text-[#F6F2EA]">
                      <span className="inline-flex items-center gap-2">
                        <YouTubeIcon className="h-4 w-4 text-red-400" />
                        Vídeo / Vlog vinculado a este post
                      </span>
                      <a
                        href={readingPost.videoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-lg bg-[#C47D2B] px-3 py-1.5 font-semibold text-white"
                      >
                        Assistir no YouTube
                      </a>
                    </div>
                  )}
                </div>
              )}

              <div className="space-y-4 text-sm leading-relaxed text-[#1C1917]/85">
                {readingPost.content.split('\n\n').map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
