import { questStages } from '../data/quest'
import { tourStops } from '../data/tour'
import { useQuest } from '../state/quest'
import { Stamp } from './Stamp'

/**
 * 结局证书（负责人：D）：完整画卷 + 西湖游历证书，称号按金章数给出。
 * 待做（D）：证书版式、用 canvas 导出 PNG 下载、称号文案。
 */
export function Certificate() {
  const { stamps, reset, exit } = useQuest()
  const gold = stamps.filter((s) => s === 'gold').length
  const title = gold === stamps.length ? '西湖小诗仙' : gold >= 3 ? '西湖小行家' : '西湖小游客' // 称号文案由丙提供
  return (
    <div className="quest-certificate">
      <div className="cert-sheet">
      <h2>西湖游历证书</h2>
      <p className="cert-title">{title}</p>
      <div className="cert-seals">
        {questStages.map((st, i) => stamps[i] && <Stamp key={st.tourId} tourId={st.tourId} kind={stamps[i]!} size={52} />)}
      </div>
      <ul className="cert-stamps">
        {questStages.map((st, i) => (
          <li key={st.tourId} className={stamps[i] ? `is-${stamps[i]}` : ''}>
            {tourStops.find((t) => t.id === st.tourId)?.title}
            <span>{stamps[i] === 'gold' ? '金章' : stamps[i] === 'silver' ? '银章' : '—'}</span>
          </li>
        ))}
      </ul>
      </div>
      <div className="quest-actions">
        <button className="quest-primary" onClick={exit}>回到西湖</button>
        <button onClick={reset}>重新开始</button>
      </div>
    </div>
  )
}
