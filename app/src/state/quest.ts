import { create } from 'zustand'
import { questStages, type Question } from '../data/quest'

/**
 * 「寻回画卷」闯关状态（负责人：A）。
 *
 * 阶段流转：
 *   fly（镜头飞向景点，QuestDirector 结束后调用 arrived）
 *   → learn（诗句 + 知识卡）→ quiz（答题）→ feedback（对错反馈）
 *   → 两题答完进入 stamp（盖章）→ 下一关 fly … → 最后一关之后 finale（结局与证书）
 *
 * 答错不会卡住：feedback 里点「再试一次」回到 quiz，并记一次失误。
 * 一关两题都一次答对得金章，有过失误得银章。
 * 进度（stamps）存在 localStorage；所有读写都包了 try/catch，存储不可用时照常运行。
 */
export type Phase = 'fly' | 'learn' | 'quiz' | 'feedback' | 'stamp' | 'finale'
export type Stamp = 'gold' | 'silver' | null

type Quest = {
  active: boolean
  stage: number
  phase: Phase
  qIndex: number
  /** 本关累计失误次数，决定金章或银章 */
  misses: number
  /** 最近一次作答是否正确，feedback 阶段使用 */
  lastCorrect: boolean
  stamps: Stamp[]
  /** 网址带 ?demo：可跳关、高亮正确答案 */
  demo: boolean
  start: () => void
  exit: () => void
  reset: () => void
  arrived: () => void
  beginQuiz: () => void
  /** 选择题、诗句题传选项下标；寻景题传景点 id */
  answer: (value: number | string) => void
  retry: () => void
  next: () => void
  /** 沙盘上点了景点：如果当前是寻景题就作为答案并返回 true，否则返回 false 走原来的选中逻辑 */
  pick: (landmarkId: string) => boolean
  skipStage: () => void
}

const KEY = 'xihu-quest-v1'
const empty = (): Stamp[] => questStages.map(() => null)

function load(): Stamp[] {
  try {
    const raw = localStorage.getItem(KEY)
    const saved = raw ? (JSON.parse(raw) as Stamp[]) : null
    if (Array.isArray(saved) && saved.length === questStages.length) return saved
  } catch { /* 存储不可用 */ }
  return empty()
}
function save(stamps: Stamp[]) {
  try { localStorage.setItem(KEY, JSON.stringify(stamps)) } catch { /* 存储不可用 */ }
}

export function currentQuestion(s: Pick<Quest, 'stage' | 'qIndex'>): Question | null {
  return questStages[s.stage]?.questions[s.qIndex] ?? null
}

export const useQuest = create<Quest>((set, get) => ({
  active: false,
  stage: 0,
  phase: 'fly',
  qIndex: 0,
  misses: 0,
  lastCorrect: false,
  stamps: load(),
  demo: new URLSearchParams(location.search).has('demo'),

  start: () => {
    const first = get().stamps.findIndex((s) => s === null)
    // 全部通关后再进入，直接看结局
    if (first < 0) set({ active: true, phase: 'finale' })
    else set({ active: true, stage: first, phase: 'fly', qIndex: 0, misses: 0 })
  },
  exit: () => set({ active: false }),
  reset: () => { const stamps = empty(); save(stamps); set({ stamps, stage: 0, phase: 'fly', qIndex: 0, misses: 0 }) },
  arrived: () => { if (get().phase === 'fly') set({ phase: 'learn' }) },
  beginQuiz: () => set({ phase: 'quiz', qIndex: 0 }),

  answer: (value) => {
    const s = get()
    const q = currentQuestion(s)
    if (s.phase !== 'quiz' || !q) return
    const correct = q.answer === value
    set({ phase: 'feedback', lastCorrect: correct, misses: s.misses + (correct ? 0 : 1) })
  },
  retry: () => set({ phase: 'quiz' }),

  next: () => {
    const s = get()
    if (s.phase === 'feedback' && s.lastCorrect) {
      if (s.qIndex + 1 < questStages[s.stage].questions.length) { set({ phase: 'quiz', qIndex: s.qIndex + 1 }); return }
      const stamps = [...s.stamps]
      stamps[s.stage] = s.misses === 0 ? 'gold' : 'silver'
      save(stamps)
      set({ phase: 'stamp', stamps })
      return
    }
    if (s.phase === 'stamp') {
      if (s.stage + 1 < questStages.length) set({ stage: s.stage + 1, phase: 'fly', qIndex: 0, misses: 0 })
      else set({ phase: 'finale' })
    }
  },

  pick: (landmarkId) => {
    const s = get()
    const q = currentQuestion(s)
    if (!s.active || s.phase !== 'quiz' || q?.type !== 'find') return false
    s.answer(landmarkId)
    return true
  },

  skipStage: () => {
    const s = get()
    if (!s.demo) return
    const stamps = [...s.stamps]
    stamps[s.stage] = 'gold'
    save(stamps)
    set({ phase: 'stamp', stamps })
  },
}))
