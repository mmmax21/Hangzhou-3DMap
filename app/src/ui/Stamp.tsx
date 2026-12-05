import { useId, type ReactNode } from 'react'
import { tourStops } from '../data/tour'

/**
 * 印章（负责人：甲）。一景一章：圆形绕字，圈形和图案各不相同，纯 SVG。
 *
 * kind：gold 朱红印泥（一次全对），silver 青灰印泥（答错过再答对）。
 *
 * 文字用 <text>，依赖访客机器上的字体（楷体 → 宋体）；
 * 要在任何机器上都长一样，需要把字转成路径或内嵌子集字体。
 */

/** 印泥色：金章朱红、银章青灰 */
const INKS = { gold: '#b5352a', silver: '#5f6f7e' } as const
type Kind = keyof typeof INKS
/** 徽标上露出的纸色 */
const PAPER = '#f4eee2'

const round = (n: number) => Math.round(n * 100) / 100

/** 以正上方为 0°、顺时针为正的角度 → 坐标 */
function polar(r: number, deg: number): [number, number] {
  const a = (deg * Math.PI) / 180
  return [round(100 + r * Math.sin(a)), round(100 - r * Math.cos(a))]
}

/** 顺时针圆弧 */
function arc(r: number, from: number, to: number) {
  const [x1, y1] = polar(r, from)
  const [x2, y2] = polar(r, to)
  return `M ${x1} ${y1} A ${r} ${r} 0 ${to - from > 180 ? 1 : 0} 1 ${x2} ${y2}`
}

/* ------------------------------------------------------------------ 圈形 */

type RingKind = 'double' | 'scallop' | 'break' | 'triple' | 'broken'

const RINGS: Record<RingKind, ReactNode> = {
  // 苏堤：双圈
  double: (
    <>
      <circle cx={100} cy={100} r={95} strokeWidth={3.8} />
      <circle cx={100} cy={100} r={88.6} strokeWidth={1.2} />
    </>
  ),
  // 曲院：荷叶瓣边
  scallop: (
    <>
      <circle cx={100} cy={100} r={90} strokeWidth={15} strokeDasharray="0.01 14.137" strokeLinecap="round" />
      <circle cx={100} cy={100} r={82.6} strokeWidth={1.2} />
    </>
  ),
  // 雷峰：塔尖破圈，上圈留口
  break: (
    <>
      <path d={arc(95, 17, 343)} strokeWidth={3.8} />
      <path d={arc(88.6, 19, 341)} strokeWidth={1.2} />
    </>
  ),
  // 三潭：三圈同心
  triple: (
    <>
      <circle cx={100} cy={100} r={95} strokeWidth={3.8} />
      <circle cx={100} cy={100} r={89.6} strokeWidth={1.1} />
      <circle cx={100} cy={100} r={84.6} strokeWidth={1.1} />
    </>
  ),
  // 断桥：断口圈，缺口处留一截错开的断环
  broken: (
    <>
      <path d={arc(95, 30, 352)} strokeWidth={3.8} />
      <path d={arc(97.4, 9, 24)} strokeWidth={3.8} />
      <path d={arc(88.6, 32, 350)} strokeWidth={1.2} />
    </>
  ),
}

/* ------------------------------------------------------------------ 图案 */

/** 三潭的石塔 */
function pagoda(x: number, y: number, k = 1) {
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <path d="M-6 12 h12" strokeWidth={1.8} />
      <path d="M-4.5 12 L-3 2 h6 L4.5 12" strokeWidth={1.5} />
      <circle cx={0} cy={7} r={1.3} strokeWidth={1} />
      <path d="M-2 2 h4" strokeWidth={1.5} />
      <circle cx={0} cy={-2} r={3.6} strokeWidth={1.5} />
      <path d="M-1.8 -5.6 h3.6" strokeWidth={1.3} />
      <path d="M0 -5.6 L0 -10" strokeWidth={1.3} />
      <circle cx={0} cy={-11} r={1.2} fill="currentColor" stroke="none" />
    </g>
  )
}

/** 雷峰塔：五层，逐层收窄 */
function tower() {
  const half = [17, 15, 13, 11, 9]
  const bottom = [138, 123, 108, 93, 78]
  const top = [123, 108, 93, 78, 63]
  return half.map((w, i) => (
    <g key={i}>
      <path d={`M${100 - w} ${bottom[i]} L${100 - w + 1.2} ${top[i]} M${100 + w} ${bottom[i]} L${100 + w - 1.2} ${top[i]}`} strokeWidth={1.4} />
      <path d={`M${100 - w - 4.5} ${top[i] + 1.5} Q100 ${top[i] - 3.5} ${100 + w + 4.5} ${top[i] + 1.5}`} strokeWidth={2} />
    </g>
  ))
}

/** 五瓣桃花 */
function blossom(x: number, y: number, k: number) {
  return (
    <g>
      {[0, 1, 2, 3, 4].map((i) => {
        const a = ((i * 72 - 90) * Math.PI) / 180
        return <circle key={i} cx={round(x + 3.3 * k * Math.cos(a))} cy={round(y + 3.3 * k * Math.sin(a))} r={round(2.5 * k)} strokeWidth={1.1} />
      })}
      <circle cx={x} cy={y} r={round(1.1 * k)} fill="currentColor" stroke="none" />
    </g>
  )
}

const ART: Record<string, ReactNode> = {
  // 苏堤春晓：长堤、两座拱桥、垂柳、桃花
  sudi: (
    <>
      <path d="M50 106 Q100 96 150 106 L147 114 Q100 104 53 114 Z" strokeWidth={1.4} fill="currentColor" fillOpacity={0.1} />
      <path d="M50 106 Q100 96 150 106" strokeWidth={2.4} />
      <path d="M70 105 Q80 87 90 104" strokeWidth={2.2} />
      <path d="M75 105.5 A5 5 0 0 1 85 105" strokeWidth={1.1} />
      <path d="M110 104 Q120 87 130 105" strokeWidth={2.2} />
      <path d="M115 105 A5 5 0 0 1 125 105.5" strokeWidth={1.1} />
      <path d="M56 70 Q70 60 88 62" strokeWidth={2} />
      <path d="M60 68 Q56 80 59 92 M67 64 Q63 78 66 92 M74 62 Q70 76 73 90 M81 61 Q78 74 80 86" strokeWidth={1.4} />
      {blossom(124, 68, 1.15)}
      {blossom(137, 83, 0.85)}
      <circle cx={113} cy={79} r={1.6} fill="currentColor" stroke="none" />
    </>
  ),
  // 曲院风荷：缺口荷叶、荷花、水波
  quyuan: (
    <>
      <path d="M86 98 L93.5 77.3 A22 22 0 1 0 102.9 83.9 Z" strokeWidth={1.8} fill="currentColor" fillOpacity={0.08} />
      <path d="M86 98 L103.6 98 M86 98 L98.4 110.4 M86 98 L86 115.6 M86 98 L73.6 110.4 M86 98 L68.4 98 M86 98 L73.6 85.6 M86 98 L86 80.4" strokeWidth={0.9} />
      <circle cx={86} cy={98} r={1.8} fill="currentColor" stroke="none" />
      <path d="M122 97 Q113 83 122 68 Q131 83 122 97" strokeWidth={1.6} />
      <path d="M122 97 Q106 91 107 77 Q118 83 122 97" strokeWidth={1.6} />
      <path d="M122 97 Q138 91 137 77 Q126 83 122 97" strokeWidth={1.6} />
      <path d="M122 97 Q121 108 118 119" strokeWidth={1.3} />
      <path d="M86 120 L86 124" strokeWidth={1.3} />
      <path d="M62 126 q6 -5 12 0 t12 0 t12 0 t12 0" strokeWidth={1.3} />
      <path d="M84 135 q5 -4 10 0 t10 0 t10 0" strokeWidth={1.1} />
    </>
  ),
  // 雷峰夕照：五层塔、夕阳、远山
  leifeng: (
    <>
      <circle cx={68} cy={72} r={10.5} strokeWidth={1.8} />
      <path d="M55 76 h17 M60 82 h19" strokeWidth={1.1} />
      {tower()}
      <path d="M80 138 h40" strokeWidth={2.2} />
      <path d="M92 62 L100 47 L108 62" strokeWidth={1.8} />
      <path d="M100 47 L100 20" strokeWidth={1.5} />
      <circle cx={100} cy={17.5} r={2.4} fill="currentColor" stroke="none" />
      <path d="M100 15 L100 9" strokeWidth={1.5} />
      <path d="M63 139 Q73 132 84 138" strokeWidth={1.6} />
      <path d="M116 138 Q127 132 137 139" strokeWidth={1.6} />
      <path d="M72 145 h56" strokeWidth={1.1} />
    </>
  ),
  // 三潭印月：三座石塔、一轮月、水波
  santan: (
    <>
      {pagoda(100, 74, 1.25)}
      {pagoda(76, 111, 1.25)}
      {pagoda(124, 111, 1.25)}
      <circle cx={131} cy={67} r={8.5} strokeWidth={1.8} />
      <path d="M125 80 q3 -2.5 6 0 t6 0" strokeWidth={1.1} />
      <path d="M60 133 q6 -4 12 0 t12 0 t12 0 t12 0 t12 0" strokeWidth={1.3} />
      <path d="M78 142 q5 -3.5 10 0 t10 0 t10 0" strokeWidth={1.1} />
    </>
  ),
  // 断桥残雪：拱桥、桥面残雪、远山
  duanqiao: (
    <>
      <path d="M54 112 h92" strokeWidth={2.4} />
      <path d="M68 112 A32 24 0 0 1 132 112" strokeWidth={2.2} />
      <path d="M82 112 A18 14 0 0 1 118 112" strokeWidth={1.1} />
      <path d="M58 97 Q74 79 92 93" strokeWidth={1.6} />
      <path d="M108 93 Q124 81 142 97" strokeWidth={1.6} />
      <path d="M56 112 q8 -11 16 0 q7 -8 14 0 q5 -5 10 0" strokeWidth={1.5} fill="currentColor" fillOpacity={0.16} />
      <path d="M128 112 q5 -6 10 0" strokeWidth={1.4} fill="currentColor" fillOpacity={0.16} />
      <path d="M62 124 h22 M96 124 h18 M122 124 h14" strokeWidth={1.1} />
    </>
  ),
}

/* ------------------------------------------------------------------ 文字 */

/**
 * 逐字绕圈定位：每个字按角度绕圆心旋转，字距固定，不受字体宽度影响。
 * top=true 沿上半圈（字脚朝内），false 沿下半圈（字头朝内）。
 */
function ArcText({ text, r, top = false, step, size = 18 }: { text: string; r: number; top?: boolean; step: number; size?: number }) {
  const chars = [...text]
  const n = chars.length
  return (
    <>
      {chars.map((ch, i) => {
        const a = (top ? 1 : -1) * (i - (n - 1) / 2) * step
        return (
          <text key={i} x={100} y={round(top ? 100 - r : 100 + r)} fontSize={size} textAnchor="middle" transform={`rotate(${round(a)} 100 100)`}>
            {ch}
          </text>
        )
      })}
    </>
  )
}

/* ------------------------------------------------------------------ 印泥 */

/** 印泥斑驳：低频噪点让边缘轻微毛糙，高频噪点打出飞白小孔，再叠一层低频浓淡 */
function InkFilter({ id, seed }: { id: string; seed: number }) {
  return (
    <filter id={id} x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves={2} seed={seed} result="warp" />
      <feDisplacementMap in="SourceGraphic" in2="warp" scale={2.2} xChannelSelector="R" yChannelSelector="G" result="rough" />
      <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={seed + 11} result="grain" />
      <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 14 -4.3" result="holes" />
      <feComposite in="rough" in2="holes" operator="in" result="speckled" />
      <feTurbulence type="fractalNoise" baseFrequency="0.016" numOctaves={3} seed={seed + 5} result="blot" />
      <feColorMatrix in="blot" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1.1 0.62" result="dens" />
      <feComposite in="speckled" in2="dens" operator="in" />
    </filter>
  )
}

/* ------------------------------------------------------------------ 组件 */

type StampDef = { short: string; ring: RingKind; topStep: number; rot: number; seed: number }

const DEFS: Record<string, StampDef> = {
  sudi: { short: '苏', ring: 'double', topStep: 24, rot: -7, seed: 3 },
  quyuan: { short: '曲', ring: 'scallop', topStep: 24, rot: 5, seed: 10 },
  leifeng: { short: '雷', ring: 'break', topStep: 30, rot: -4, seed: 17 },
  santan: { short: '三', ring: 'triple', topStep: 24, rot: 8, seed: 24 },
  duanqiao: { short: '断', ring: 'broken', topStep: 24, rot: -10, seed: 31 },
}

/** 一枚完整的章。盖在纸面上（外层 .stamp-paper 由使用处提供）。 */
export function Stamp({ tourId, kind = 'gold', size = 190, animate = false }: { tourId: string; kind?: Kind; size?: number; animate?: boolean }) {
  const rawId = useId()
  const filterId = `stamp-ink-${rawId.replace(/[^a-zA-Z0-9]/g, '')}`
  const def = DEFS[tourId]
  if (!def) return null
  const name = tourStops.find((t) => t.id === tourId)?.title ?? ''
  return (
    <svg
      className={`stamp-svg${animate ? ' stamp-anim' : ''}`}
      viewBox="0 0 200 200"
      width={size}
      height={size}
      style={{ color: INKS[kind], rotate: `${def.rot}deg` }}
      role="img"
      aria-label={`${name}印章`}
    >
      <defs>
        <InkFilter id={filterId} seed={def.seed} />
      </defs>
      <g className="ink" filter={`url(#${filterId})`}>
        <g fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
          {RINGS[def.ring]}
          <circle cx={100} cy={100} r={57} strokeWidth={1.2} />
          <circle cx={29} cy={100} r={2.8} fill="currentColor" stroke="none" />
          <circle cx={171} cy={100} r={2.8} fill="currentColor" stroke="none" />
          {ART[tourId]}
        </g>
        <g fill="currentColor" stroke="none" fontFamily="var(--font-kai)" fontWeight={600}>
          <ArcText text="杭州西湖" r={60} top step={def.topStep} />
          <ArcText text={name} r={80} step={24} />
        </g>
      </g>
    </svg>
  )
}

/** 进度条上的小徽标：朱红圆点 + 景名首字。尺寸小到放不下整章，所以只留一个轮廓和一个字。 */
export function StampBadge({ tourId, kind = 'gold' }: { tourId: string; kind?: Kind }) {
  const def = DEFS[tourId]
  if (!def) return null
  return (
    <svg className="stamp-badge" viewBox="0 0 200 200" style={{ color: INKS[kind], transform: `rotate(${def.rot}deg)` }} aria-hidden="true">
      <circle cx={100} cy={100} r={92} fill="currentColor" />
      <text x={100} y={134} fontSize={112} textAnchor="middle" fill={PAPER} fontFamily="var(--font-kai)" fontWeight={600}>
        {def.short}
      </text>
    </svg>
  )
}
