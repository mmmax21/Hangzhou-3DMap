import type { ReactNode } from 'react'
import { questStages } from '../data/quest'
import { tourStops } from '../data/tour'
import { currentQuestion, useQuest } from '../state/quest'
import { Certificate } from './Certificate'
import { QuestScroll } from './QuestScroll'
import { QuizCard } from './QuizCard'
import { Stamp } from './Stamp'
import './quest.css'
import sceneQuyuan from '../assets/quest/scene-quyuan.webp'
import sceneSantan from '../assets/quest/scene-santan.webp'
import sceneDuanqiao from '../assets/quest/scene-duanqiao.webp'
import sceneSudi from '../assets/quest/scene-sudi.webp'
import sceneLeifeng from '../assets/quest/scene-leifeng.webp'

/** 盖章时展开的那一段画卷（乙的 MJ 素材，五景齐全） */
const SCENES: Record<string, string> = {
  sudi: sceneSudi, quyuan: sceneQuyuan, leifeng: sceneLeifeng, santan: sceneSantan, duanqiao: sceneDuanqiao,
}

const NUM = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十']
const cnNum = (n: number) => NUM[n - 1] ?? String(n)

/** 「寻回画卷」入口按钮，放在声音按钮左边（负责人：甲） */
export function QuestToggle() {
  const { active, start, exit } = useQuest()
  return (
    <button className={`quest-toggle ${active ? 'is-active' : ''}`} onClick={active ? exit : start} aria-pressed={active}>
      {active ? '收卷' : '寻回画卷'}
    </button>
  )
}

/** 闯关面板：一卷展开的纸，按阶段显示 学 → 答 → 盖章 → 结局（负责人：甲） */
export function QuestPanel() {
  const s = useQuest()
  if (!s.active) return null
  const stage = questStages[s.stage]
  const stop = tourStops.find((t) => t.id === stage?.tourId)
  const question = currentQuestion(s)
  const stamp = s.stamps[s.stage]
  // 寻景题的答案就是本关景点：作答期间（含答错）把景名藏起来，答对后再揭晓
  const hideName = question?.type === 'find' && (s.phase === 'quiz' || (s.phase === 'feedback' && !s.lastCorrect))

  let body: ReactNode = null
  if (s.phase === 'finale') body = <Certificate />
  else if (s.phase === 'fly') body = <p className="quest-flying">画舫前往{stop?.title}<i>·</i><i>·</i><i>·</i></p>
  else if (s.phase === 'learn') body = (
    <div className="quest-learn">
      {stop && (
        <div className="quest-poem">
          {stop.poem.map((l) => <p key={l}>{l}</p>)}
          <span>{stop.source}</span>
        </div>
      )}
      <div className="quest-facts">
        <h3>你知道吗</h3>
        <ul>{stage.facts.map((f) => <li key={f.text}>{f.text}</li>)}</ul>
      </div>
      <button className="quest-primary" onClick={s.beginQuiz}>开始答题</button>
    </div>
  )
  else if ((s.phase === 'quiz' || s.phase === 'feedback') && question) body = (
    <>
      <p className="quest-step">第 {s.qIndex + 1} / {stage.questions.length} 题</p>
      <QuizCard key={question.id} question={question} />
    </>
  )
  else if (s.phase === 'stamp' && stamp) body = (
    <div className="quest-stamp">
      <figure className="stamp-scene">
        {SCENES[stage.tourId] && <img src={SCENES[stage.tourId]} alt={`${stop?.title}画卷`} />}
        <Stamp tourId={stage.tourId} kind={stamp} size={SCENES[stage.tourId] ? 118 : 190} animate />
      </figure>
      <p className="stamp-caption">{stamp === 'gold' ? '朱印一枚 · 一次全对' : '青印一枚 · 再接再厉'}</p>
      <p className="stamp-note">画卷展开了一段：{stop?.title}</p>
      <button className="quest-primary" onClick={s.next}>{s.stage + 1 < questStages.length ? '前往下一站' : '展开完整画卷'}</button>
    </div>
  )

  return (
    <section className={`quest-panel phase-${s.phase} ${hideName ? 'is-finding' : ''}`} aria-label="寻回画卷">
      <div className="quest-paper">
        <QuestScroll hideCurrent={hideName} />
        {s.phase !== 'finale' && (
          <header className="quest-head">
            <span className="quest-kicker">寻回画卷 · 第{cnNum(s.stage + 1)}关</span>
            <h2 className={hideName ? 'is-hidden-name' : ''}>{hideName ? '寻 · 景' : stop?.title}</h2>
          </header>
        )}
        <div className="quest-body" key={`${s.stage}-${s.phase}-${s.qIndex}`}>{body}</div>
        {s.demo && s.phase !== 'finale' && s.phase !== 'stamp' && <button className="quest-demo" onClick={s.skipStage}>演示：跳过本关</button>}
      </div>
    </section>
  )
}
