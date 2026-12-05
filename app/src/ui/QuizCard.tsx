import { useState } from 'react'
import { questStages, type Question } from '../data/quest'
import { tourStops } from '../data/tour'
import { landmarks } from '../data/loaders'
import { useQuest } from '../state/quest'

/**
 * 答题卡（负责人：C）：选择题、诗句填空、寻景题三种题型，以及对错反馈。
 * 寻景题不在卡片上作答：玩家在 3D 沙盘上点景点，由 Landmarks 调用 useQuest.pick()。
 *
 * 答案不提前泄露：答题前和答错后都不标出正确选项，演示模式也一样。
 * 原来演示模式会用 .is-answer 虚线框和「（答案：X）」把答案摆出来，已删掉；
 * quest.css 里的 .quiz-options button.is-answer 和 .quiz-demo 不再有人用，可以清掉。
 *
 * 答错之后给一条「回看线索」：默认收起，点开是本关的诗句和知识卡。
 * 提示里写着「回到知识卡第一条」，但答题阶段面板上已经没有知识卡了（Quest.tsx 只在学环节渲染），
 * 孩子照着找会找不到。线索只在答错之后出现，答题前不剧透。
 *
 * 新增类名（样式要 A 补进 quest.css，片段见 PR 描述）：
 * - .quiz-label  「提示」「出处」前面的小标签
 * - .is-picked   玩家刚点过的选项
 * - .is-correct  点对了
 * - .is-wrong    点错了
 * - .quiz-clue   「回看线索」按钮和展开后的线索块（不写样式也能用，诗句和知识卡沿用 .quest-poem / .quest-facts）
 */

/** 甲要在 state/quest.ts 里加的字段（片段见 PR 描述）：pick() 时记下这次点了哪个景点。 */
type WithLastPick = { lastPick?: string | null }

export function QuizCard({ question }: { question: Question }) {
  const quest = useQuest()
  const { phase, lastCorrect, answer, retry, next, stage } = quest
  // 记住刚点了哪个选项，反馈阶段要把它标出来。
  // 「再试一次」时清空；答对后换题时 Quest 会用新的 key 重建整个组件，状态自然归零。
  const [picked, setPicked] = useState<number | null>(null)
  // 答错后的「回看线索」默认收起，孩子自己决定要不要看。
  const [clueOpen, setClueOpen] = useState(false)
  const answerName = question.type === 'find' ? landmarks.find((l) => l.id === question.answer)?.name : undefined
  // 寻景题答错时告诉孩子点的是哪一个。甲还没加 lastPick 时这里是 null，这一行不显示。
  const lastPick = (quest as WithLastPick).lastPick ?? null
  const pickedName = lastPick ? landmarks.find((l) => l.id === lastPick)?.name : undefined
  const stageData = questStages[stage]
  const stop = tourStops.find((t) => t.id === stageData?.tourId)

  const options = (locked: boolean) =>
    question.type === 'find' ? null : (
      <div className="quiz-options">
        {question.options.map((opt, i) => {
          const mine = i === picked
          const state = !mine ? '' : lastCorrect ? ' is-correct' : ' is-wrong'
          return (
            <button
              key={opt}
              className={`${mine ? 'is-picked' : ''}${state}`}
              disabled={locked}
              onClick={() => { setPicked(i); answer(i) }}
            >
              {mine && <span aria-hidden="true">{lastCorrect ? '✓ ' : '✗ '}</span>}
              {opt}
            </button>
          )
        })}
      </div>
    )

  // 本关的诗句和知识卡，答错后可以展开回看。
  const clue = (
    <div className="quiz-clue">
      <button onClick={() => setClueOpen((open) => !open)} aria-expanded={clueOpen}>
        {clueOpen ? '收起线索' : '回看线索'}
      </button>
      {clueOpen && (
        <>
          {stop && <div className="quest-poem">{stop.poem.map((l) => <p key={l}>{l}</p>)}<span>{stop.source}</span></div>}
          <ul className="quest-facts">{(stageData?.facts ?? []).map((f) => <li key={f.text}>{f.text}</li>)}</ul>
        </>
      )}
    </div>
  )

  if (phase === 'feedback') {
    return (
      <div className={`quiz-feedback ${lastCorrect ? 'ok' : 'miss'}`} aria-live="polite">
        <p className="quiz-verdict">{lastCorrect ? '答对了！' : '再想想'}</p>
        {lastCorrect ? (
          <>
            <p>{question.explain}</p>
            <p className="quiz-source"><span className="quiz-label">出处</span>{question.source}</p>
          </>
        ) : (
          <>
            <p><span className="quiz-label">提示</span>{question.hint}</p>
            {question.type === 'find' && pickedName && <p className="quiz-find">你点的是：{pickedName}</p>}
            {clue}
          </>
        )}
        {/* 反馈时保留选项：让孩子看见自己点的是哪一个。答错时不标出正确答案，可以重答。 */}
        {options(true)}
        {question.type === 'find' && lastCorrect && <p className="quiz-find">你点出的是：{answerName}</p>}
        <button className="quest-primary" onClick={lastCorrect ? next : () => { setPicked(null); setClueOpen(false); retry() }}>
          {lastCorrect ? '继续' : '再试一次'}
        </button>
      </div>
    )
  }

  return (
    <div className="quiz-card">
      <p className="quiz-type">{question.type === 'choice' ? '选择题' : question.type === 'poem' ? '诗句接龙' : '寻景'}</p>
      <p className="quiz-prompt">{question.prompt}</p>
      {question.type === 'find' ? (
        <p className="quiz-find">在沙盘上点击景点作答</p>
      ) : options(false)}
    </div>
  )
}
