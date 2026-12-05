import { questStages } from '../data/quest'
import { tourStops } from '../data/tour'
import { useQuest } from '../state/quest'
import { StampBadge } from './Stamp'

/**
 * 画卷进度条（负责人：D）：五段画卷，已过关的段落展开并盖上章。
 * 待做（D）：画卷分段展开动画。
 */
export function QuestScroll() {
  const stamps = useQuest((s) => s.stamps)
  const stage = useQuest((s) => s.stage)
  return (
    <ol className="quest-scroll" aria-label="画卷进度">
      {questStages.map((st, i) => {
        const title = tourStops.find((t) => t.id === st.tourId)?.title ?? st.tourId
        const stamp = stamps[i]
        return (
          <li key={st.tourId} className={`${stamp ? `is-${stamp}` : ''} ${i === stage ? 'is-current' : ''}`}>
            <span className="scroll-title">{title}</span>
            {stamp && <span className="scroll-stamp" aria-label={stamp === 'gold' ? '金章' : '银章'}><StampBadge tourId={st.tourId} /></span>}
          </li>
        )
      })}
    </ol>
  )
}
