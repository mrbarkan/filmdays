import type { Action, ActionResult } from '../engine/types'
import { createMotion } from './motion'
import { createSound } from './sound'
import { icon } from './icons'

const key = 'film-days.workshop.'
function enabled(setting: string) {
  try { return localStorage.getItem(key + setting) !== 'off' }
  catch { return true }
}
function remember(setting: string, value: boolean) {
  try { localStorage.setItem(key + setting, value ? 'on' : 'off') }
  catch { /* Browser storage is optional. */ }
}

export function installFeedback() {
  const volume = document.querySelector<HTMLButtonElement>('#sound')!
  const movement = document.querySelector<HTMLButtonElement>('#motion')!
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const motion = createMotion()
  let soundAvailable = typeof AudioContext !== 'undefined'
  let soundOn = soundAvailable && enabled('sound')
  let motionOn = !reduce.matches && enabled('motion')
  const sound = createSound(() => {
    soundAvailable = soundOn = false
    renderSwitches()
  })

  function renderSwitches() {
    volume.setAttribute('aria-checked', String(soundOn))
    volume.innerHTML = icon(soundOn ? 'volume' : 'quiet') + (soundAvailable ? `Sound ${soundOn ? 'on' : 'off'}` : 'No audio')
    volume.disabled = !soundAvailable
    volume.title = soundAvailable ? (soundOn ? 'Mute sound' : 'Enable sound') : 'Audio unavailable in this browser'
    movement.setAttribute('aria-checked',String(motionOn))
    movement.innerHTML = icon('motion') + `Motion ${motionOn ? 'on' : 'off'}`
    movement.title = motionOn ? 'Reduce motion' : 'Enable motion'
    document.documentElement.dataset.motion = motionOn ? 'on' : 'off'
  }
  volume.onclick = () => {
    soundOn = !soundOn
    remember('sound',soundOn)
    if (soundOn) sound.preview()
    else sound.stop()
    renderSwitches()
  }
  movement.onclick = () => {
    motionOn = !motionOn
    remember('motion',motionOn)
    if (!motionOn) motion.clear()
    renderSwitches()
  }
  reduce.onchange = () => {
    motionOn = !reduce.matches && enabled('motion')
    if (!motionOn) motion.clear()
    renderSwitches()
  }
  window.addEventListener('resize',motion.clear)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      motion.clear()
      sound.stop()
    }
  })
  renderSwitches()
  return (action: Action, result: ActionResult) => {
    if (motionOn) motion.respond(action,result)
    if (soundOn) sound.respond(result)
  }
}
