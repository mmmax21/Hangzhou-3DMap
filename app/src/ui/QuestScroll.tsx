import { questStages } from '../data/quest'
import { tourStops } from '../data/tour'
import { useQuest } from '../state/quest'
import { StampBadge } from './Stamp'

/**
 * 画卷进度（负责人：甲）：一条横向长卷分五段，已过关的段落「着色」并钤上丙设计的景点小章。
 * 待做：过关时这一段的展开动画。
 */
export function QuestScroll({ hideCurrent = false }: { hideCurrent?: boolean }) {
  const stamps = useQuest((s) => s.stamps)
  const stage = useQuest((s) => s.stage)
  const phase = useQuest((s) => s.phase)
  return (
    <ol className="quest-scroll" aria-label="画卷进度">
      {questStages.map((st, i) => {
        const title = tourStops.find((t) => t.id === st.tourId)?.title ?? st.tourId
        const stamp = stamps[i]
        const current = i === stage && phase !== 'finale'
        return (
          <li key={st.tourId} className={`${stamp ? 'is-done' : ''} ${current ? 'is-current' : ''}`} title={current && hideCurrent ? undefined : title}>
            <span className="scroll-title">{current && hideCurrent ? '？？？？' : title}</span>
            {stamp && <span className="scroll-stamp" aria-label={stamp === 'gold' ? '金章' : '银章'}><StampBadge tourId={st.tourId} kind={stamp} /></span>}
          </li>
        )
      })}
    </ol>
  )
}
