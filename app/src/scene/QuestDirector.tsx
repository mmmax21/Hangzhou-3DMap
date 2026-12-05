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

const T = style.tour
const Cm = style.camera
const lerp = (a: number, b: number, t: number) => a + (b - a) * t

export function QuestDirector() {
  const active = useQuest((s) => s.active)
  const phase = useQuest((s) => s.phase)
  const stage = useQuest((s) => s.stage)
  const qIndex = useQuest((s) => s.qIndex)
  const lastCorrect = useQuest((s) => s.lastCorrect)
  const finding = useQuest((s) => s.phase === 'quiz' && currentQuestion(s)?.type === 'find')
  const camera = useThree((s) => s.camera)
  const controls = useThree((s) => s.controls) as OrbitControlsImpl | null
  const d = useSceneData()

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
    const wasEnabled = controls.enabled
    controls.enabled = false
    return () => { controls.enabled = wasEnabled }
  }, [active, controls])

  useEffect(() => {
    if (!active || !controls) return
    const stop = tourStops.find((s) => s.id === questStages[stage]?.tourId)
    const question = currentQuestion(useQuest.getState())
    const isFindFeedback = phase === 'feedback' && question?.type === 'find'
    const shouldReturn = isFindFeedback && lastCorrect
    const shouldHint = isFindFeedback && !lastCorrect && stop
    const overview = (finding || phase === 'finale') && !isFindFeedback
    if (phase !== 'fly' && phase !== 'learn' && !overview && !isFindFeedback) return
    if (!overview && !stop) {
      if (phase === 'fly') useQuest.getState().arrived()
      return
    }

    const [from, to, target] = stop ? pose(d, stop) : [Cm.position, Cm.position, Cm.target]
    const finalTo = [
      lerp(to[0], target[0], 0.14),
      lerp(to[1], target[1], 0.14),
      lerp(to[2], target[2], 0.14),
    ]
    const isFly = phase === 'fly'
    const isLearn = phase === 'learn'
    const isFinale = phase === 'finale'
    const duration = overview || isFinale ? T.fly : isFly ? T.fly : shouldReturn || shouldHint ? 1.6 : 12
    const endPosition = overview || isFinale ? Cm.position : shouldReturn ? to : shouldHint ? [
      lerp(Cm.position[0], to[0], 0.34),
      lerp(Cm.position[1], to[1], 0.34),
      lerp(Cm.position[2], to[2], 0.34),
    ] : isFly ? from : finalTo
    const endTarget = overview || isFinale ? Cm.target : shouldHint ? [
      lerp(Cm.target[0], target[0], 0.38),
      lerp(Cm.target[1], target[1], 0.38),
      lerp(Cm.target[2], target[2], 0.38),
    ] : target
    const tl = gsap.timeline({
      onUpdate: () => controls.update(),
      onComplete: () => { if (isFly) useQuest.getState().arrived() },
    })
    tl.to(camera.position, { x: endPosition[0], y: endPosition[1], z: endPosition[2], duration, ease: isLearn ? 'none' : 'power2.inOut' }, 0)
    tl.to(controls.target, { x: endTarget[0], y: endTarget[1], z: endTarget[2], duration, ease: 'power2.inOut' }, 0)

    if (isFinale) {
      useNight.getState().level(1, T.fly)
      tl.to(weather, { snow: 0, petals: 0, duration: T.fly }, 0)
    } else if (isFly && stop) {
      useNight.getState().level(stop.night, T.fly)
      tl.to(weather, { snow: stop.snow ?? 0, petals: stop.petals ?? 0, duration: T.fly, ease: 'sine.inOut' }, 0)
    }
    return () => { tl.kill() }
  }, [active, phase, stage, qIndex, finding, lastCorrect, controls, camera, d])

  return null
}
