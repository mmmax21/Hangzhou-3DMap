import type { ReactNode } from 'react'
import { questStages } from '../data/quest'
import { tourStops } from '../data/tour'
import { currentQuestion, useQuest } from '../state/quest'
import { Certificate } from './Certificate'
import { QuestScroll } from './QuestScroll'
import { QuizCard } from './QuizCard'
import { Stamp } from './Stamp'
import './quest.css'

/** 「寻回画卷」入口按钮，放在声音按钮左边（负责人：A） */
export function QuestToggle() {
  const { active, start, exit } = useQuest()
  return (
    <button className="quest-toggle" onClick={active ? exit : start} aria-pressed={active}>
      {active ? '退出' : '寻回画卷'}
    </button>
  )
}

/** 闯关面板：按阶段显示 学 → 答 → 盖章 → 结局（负责人：A） */
export function QuestPanel() {
  const s = useQuest()
  if (!s.active) return null
  const stage = questStages[s.stage]
  const stop = tourStops.find((t) => t.id === stage?.tourId)
  const question = currentQuestion(s)

  let body: ReactNode = null
  if (s.phase === 'finale') body = <Certificate />
  else if (s.phase === 'fly') body = <p className="quest-flying">前往 {stop?.title}……</p>
  else if (s.phase === 'learn') body = (
    <>
      {stop && <div className="quest-poem">{stop.poem.map((l) => <p key={l}>{l}</p>)}<span>{stop.source}</span></div>}
      <ul className="quest-facts">{stage.facts.map((f) => <li key={f.text}>{f.text}</li>)}</ul>
      <button className="quest-primary" onClick={s.beginQuiz}>开始答题</button>
    </>
  )
  else if ((s.phase === 'quiz' || s.phase === 'feedback') && question) body = <QuizCard key={question.id} question={question} />
  else if (s.phase === 'stamp') body = (
    <div className="quest-stamp">
      <div className="stamp-paper">
        <Stamp tourId={stage.tourId} animate />
      </div>
      <p className="stamp-tier">{s.stamps[s.stage] === 'gold' ? '金章' : '银章'}</p>
      <p>画卷展开了一段：{stop?.title}</p>
      <button className="quest-primary" onClick={s.next}>{s.stage + 1 < questStages.length ? '前往下一站' : '展开完整画卷'}</button>
    </div>
  )

  return (
    <section className="quest-panel" aria-label="寻回画卷">
      <QuestScroll />
      {s.phase !== 'finale' && <h2 className="quest-heading">第 {s.stage + 1} 关 · {stop?.title}</h2>}
      {body}
      {s.demo && s.phase !== 'finale' && s.phase !== 'stamp' && <button className="quest-demo" onClick={s.skipStage}>演示：跳过本关</button>}
    </section>
  )
}
