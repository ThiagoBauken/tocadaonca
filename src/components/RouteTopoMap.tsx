import type { ActivityCategory } from '../types'

interface RouteTopoMapProps {
  title: string
  category: ActivityCategory
  distance?: string
  elevationGain: string
  image: string
}

const ROUTE_PATHS: Record<ActivityCategory, { d: string; color: string; start: [number, number]; mid: [number, number]; end: [number, number]; labelMid: string }> = {
  trilhas: {
    d: 'M 42 156 C 95 142, 130 92, 195 78 C 258 64, 300 94, 358 58',
    color: '#F59E0B',
    start: [42, 156],
    mid: [195, 78],
    end: [358, 58],
    labelMid: 'Mirante da Borda',
  },
  travessias: {
    d: 'M 32 162 C 88 122, 128 136, 178 86 C 232 34, 286 106, 366 44',
    color: '#FBBF24',
    start: [32, 162],
    mid: [178, 86],
    end: [366, 44],
    labelMid: 'Acampamento / Cume',
  },
  'full-day': {
    d: 'M 38 150 C 110 150, 142 62, 220 74 C 280 84, 310 56, 362 96',
    color: '#38BDF8',
    start: [38, 150],
    mid: [220, 74],
    end: [362, 96],
    labelMid: 'Crista dos Cânions',
  },
  '4x4': {
    d: 'M 36 160 C 98 166, 138 118, 206 112 C 272 106, 314 70, 362 66',
    color: '#38BDF8',
    start: [36, 160],
    mid: [206, 112],
    end: [362, 66],
    labelMid: 'Cachoeira / Mirante 4x4',
  },
  cavalgada: {
    d: 'M 44 148 C 112 108, 180 132, 236 92 C 288 58, 326 88, 358 76',
    color: '#60A5FA',
    start: [44, 148],
    mid: [236, 92],
    end: [358, 76],
    labelMid: 'Borda do Cânion',
  },
  rapel: {
    d: 'M 96 42 C 138 56, 184 82, 214 114 C 244 146, 282 154, 324 162',
    color: '#FB923C',
    start: [96, 42],
    mid: [214, 114],
    end: [324, 162],
    labelMid: 'Ancoragem Basalto',
  },
  escalada: {
    d: 'M 86 164 C 132 138, 174 112, 208 82 C 238 56, 276 48, 316 40',
    color: '#F59E0B',
    start: [86, 164],
    mid: [208, 82],
    end: [316, 40],
    labelMid: 'Paredão Basáltico',
  },
}

export function RouteTopoMap({
  title,
  category,
  distance,
  elevationGain,
  image,
}: RouteTopoMapProps) {
  const cfg = ROUTE_PATHS[category]

  return (
    <div className="relative overflow-hidden rounded-2xl border border-[#17231C]/15 bg-[#0F1813] shadow-sm">
      <img
        src={image}
        alt={`Mapa topográfico da rota ${title}`}
        className="h-52 w-full object-cover opacity-55 contrast-115 saturate-90"
      />
      <div className="absolute inset-0 bg-gradient-to-tr from-[#0F1813]/85 via-[#17231C]/45 to-[#0F1813]/65" />

      {/* Topographic Contour Lines + GPX Route Track Overlay (inspired by Torres del Paine tour map cards) */}
      <svg
        viewBox="0 0 400 200"
        className="absolute inset-0 h-full w-full"
        aria-label={`Traçado topográfico de ${title}`}
      >
        {/* Subtle contour rings */}
        <g stroke="#F6F2EA" strokeOpacity="0.14" fill="none" strokeWidth="0.9">
          <path d="M -20 180 Q 100 130 220 150 T 420 120" />
          <path d="M -20 145 Q 110 95 230 115 T 420 82" />
          <path d="M -20 110 Q 120 62 240 80 T 420 45" />
          <path d="M -20 75 Q 130 30 250 48 T 420 14" />
        </g>

        {/* Outer glow path */}
        <path
          d={cfg.d}
          fill="none"
          stroke={cfg.color}
          strokeOpacity="0.35"
          strokeWidth="8"
          strokeLinecap="round"
        />
        {/* Crisp GPX dashed route track */}
        <path
          d={cfg.d}
          fill="none"
          stroke={cfg.color}
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray="6 4"
        />

        {/* Start Pin (Base Toca) */}
        <circle cx={cfg.start[0]} cy={cfg.start[1]} r="6" fill="#22C55E" stroke="#0F1813" strokeWidth="2" />
        <text
          x={cfg.start[0] + 10}
          y={cfg.start[1] + 4}
          fill="#F6F2EA"
          fontSize="10"
          fontFamily="JetBrains Mono, monospace"
          fontWeight="600"
        >
          Base Toca
        </text>

        {/* Mid Waypoint */}
        <circle cx={cfg.mid[0]} cy={cfg.mid[1]} r="5" fill="#FBF9F5" stroke="#0F1813" strokeWidth="2" />
        <text
          x={cfg.mid[0] - 32}
          y={cfg.mid[1] - 10}
          fill="#DDA04B"
          fontSize="9.5"
          fontFamily="JetBrains Mono, monospace"
          fontWeight="600"
        >
          {cfg.labelMid}
        </text>

        {/* End Pin */}
        <circle cx={cfg.end[0]} cy={cfg.end[1]} r="6" fill="#EF4444" stroke="#0F1813" strokeWidth="2" />
        <text
          x={cfg.end[0] - 58}
          y={cfg.end[1] - 10}
          fill="#F6F2EA"
          fontSize="10"
          fontFamily="JetBrains Mono, monospace"
          fontWeight="600"
        >
          Destino
        </text>
      </svg>

      {/* Telemetry Overlay Pills */}
      <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
        <span className="rounded-lg bg-[#0F1813]/85 px-2.5 py-1 font-mono text-[10px] font-semibold text-[#DDA04B] ring-1 ring-white/15 backdrop-blur-xs">
          ROTA GPX • {distance ?? 'PERCURSO GUIADO'}
        </span>
        <span className="rounded-lg bg-[#0F1813]/85 px-2.5 py-1 font-mono text-[10px] text-[#F6F2EA] ring-1 ring-white/15 backdrop-blur-xs">
          DESNÍVEL {elevationGain}
        </span>
      </div>
    </div>
  )
}
