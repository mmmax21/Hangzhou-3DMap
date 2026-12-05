/**
 * 方形印章（负责人：甲）。印文按传统从右列往左列、自上而下读：
 * 四字景名「苏堤春晓」排成 右列「苏堤」、左列「春晓」。
 * kind：gold 朱砂印泥，silver 灰青印泥。stamping 为 true 时播放盖下动画。
 */
export function Seal({ text, kind, size = 'md', stamping = false }: { text: string; kind: 'gold' | 'silver'; size?: 'sm' | 'md' | 'lg'; stamping?: boolean }) {
  const chars = [...text].slice(0, 4)
  return (
    <span className={`seal seal-${kind} seal-${size} ${stamping ? 'is-stamping' : ''} ${chars.length <= 2 ? 'seal-short' : ''}`} role="img" aria-label={`${text}${kind === 'gold' ? '金章' : '银章'}`}>
      <span className="seal-face">{chars.map((c, i) => <span key={i}>{c}</span>)}</span>
    </span>
  )
}

const NUM = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十']
export const cnNum = (n: number) => NUM[n - 1] ?? String(n)
