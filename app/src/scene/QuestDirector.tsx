import { useEffect } from 'react'
import { useThree } from '@react-three/fiber'
import gsap from 'gsap'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import { style } from '../config/style'
import { useSceneData } from '../data/loaders'
import { questStages } from '../data/quest'
import { tourStops } from '../data/tour'
import { useNight } from '../state/night'
import { currentQuestion, useQuest } from '../state/quest'
import { useSelection } from '../state/selection'
import { useTour } from '../state/tour'
import { weather } from '../state/weather'
import { pose } from './TourDirector'

/**
 * 「寻回画卷」的镜头与光线（负责人：B）。
 * - fly：飞到本关景点（复用导览的镜头、昼夜和天气），到达后调用 arrived()
 * - 寻景题：拉回全景，方便在沙盘上找景点
 * - finale：拉回全景并入夜，天灯随夜色亮起
 * 退出闯关时收起天气，把光线收到最近的白天或夜晚。
 *
 * 待做（B）：答对后景点发光或升起印章；寻景答错时镜头指向线索。
 */
const T = style.tour
const Cm = style.camera

export function QuestDirector() {
  const active = useQuest((s) => s.active)
  const phase = useQuest((s) => s.phase)
  const stage = useQuest((s) => s.stage)
  const finding = useQuest((s) => s.phase === 'quiz' && currentQuestion(s)?.type === 'find')
  const camera = useThree((s) => s.camera)
  const controls = useThree((s) => s.controls) as OrbitControlsImpl | null
  const d = useSceneData()

  // 进入闯关：停掉导览、关掉景点卡片；退出时收起天气和光线
  useEffect(() => {
    if (!active) return
    useTour.getState().touch()
    useTour.getState().stop()
    useSelection.getState().select(null)
    return () => {
      gsap.to(weather, { snow: 0, petals: 0, duration: 1.5 })
      const n = useNight.getState()
      n.set(n.isNight)
    }
  }, [active])

  useEffect(() => {
    if (!active || !controls) return
    const overview = finding || phase === 'finale'
    if (phase !== 'fly' && !overview) return
    const stop = tourStops.find((s) => s.id === questStages[stage]?.tourId)
    if (!overview && !stop) { useQuest.getState().arrived(); return }

    const [, to, target] = overview ? [null, Cm.position, Cm.target] : pose(d, stop!)
    const tl = gsap.timeline({ onUpdate: () => controls.update(), onComplete: () => { if (phase === 'fly') useQuest.getState().arrived() } })
    tl.to(camera.position, { x: to[0], y: to[1], z: to[2], duration: T.fly, ease: 'power2.inOut' }, 0)
    tl.to(controls.target, { x: target[0], y: target[1], z: target[2], duration: T.fly, ease: 'power2.inOut' }, 0)
    if (phase === 'finale') {
      useNight.getState().level(1, T.fly)
      tl.to(weather, { snow: 0, petals: 0, duration: T.fly }, 0)
    } else if (phase === 'fly' && stop) {
      useNight.getState().level(stop.night, T.fly)
      tl.to(weather, { snow: stop.snow ?? 0, petals: stop.petals ?? 0, duration: T.fly, ease: 'sine.inOut' }, 0)
    }
    return () => { tl.kill() }
  }, [active, phase, stage, finding, controls, camera, d])

  return null
}
