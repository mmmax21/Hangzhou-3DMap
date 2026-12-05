import type { Question } from '../data/quest'
import { landmarks } from '../data/loaders'
import { useQuest } from '../state/quest'

/**
 * 答题卡（负责人：C）：选择题、诗句填空、寻景题三种题型，以及对错反馈。
 * 寻景题不在卡片上作答：玩家在 3D 沙盘上点景点，由 Landmarks 调用 useQuest.pick()。
 */
export function QuizCard({ question }: { question: Question }) {
  const { phase, lastCorrect, demo, answer, retry, next } = useQuest()

  if (phase === 'feedback') {
    return (
      <div className={`quiz-feedback ${lastCorrect ? 'ok' : 'miss'}`} aria-live="polite">
        <p className="quiz-verdict">{lastCorrect ? '答对了！' : '再想想'}</p>
        <p>{lastCorrect ? question.explain : question.hint}</p>
        {lastCorrect && <p className="quiz-source">{question.source}</p>}
        <button className="quest-primary" onClick={lastCorrect ? next : retry}>{lastCorrect ? '继续' : '再试一次'}</button>
      </div>
    )
  }

  return (
    <div className="quiz-card">
      <p className="quiz-type">{question.type === 'choice' ? '选择题' : question.type === 'poem' ? '诗句接龙' : '寻景'}</p>
      <p className="quiz-prompt">{question.prompt}</p>
      {question.type === 'find' ? (
        <p className="quiz-find">在沙盘上点击景点作答{demo && <span className="quiz-demo">（答案：{landmarks.find((l) => l.id === question.answer)?.name}）</span>}</p>
      ) : (
        <div className="quiz-options">
          {question.options.map((opt, i) => (
            <button key={opt} onClick={() => answer(i)} className={demo && i === question.answer ? 'is-answer' : ''}>{opt}</button>
          ))}
        </div>
      )}
    </div>
  )
}
