import type { Action, ActionResult } from '../engine/types'

const cameraParts = { shell: '#cover', fastener_a: '#token-a', fastener_b: '#token-b' }
type MovingPart = keyof typeof cameraParts
const find = (selector: string) => document.querySelector<HTMLElement | SVGGraphicsElement>(selector)!

// Nothing here mutates the simulation. The DOM already has the authoritative
// destination. A transient copy carries the drawing between the two locations.
export function createMotion() {
  const flights = new Map<MovingPart, () => void>()
  const animations = new Set<Animation>()

  function animate(node: Element, frames: Keyframe[], duration: number) {
    const effect = node.animate(frames, { duration, easing: 'cubic-bezier(.24,.66,.36,1)' })
    animations.add(effect)
    effect.onfinish = effect.oncancel = () => animations.delete(effect)
  }

  function transfer(id: MovingPart, returning: boolean) {
    flights.get(id)?.()
    const mini = find(`[data-tray="${id}"] .mini`)
    const camera = find(cameraParts[id])
    const target = returning ? camera : mini
    const model = find('.model > svg').getBoundingClientRect()
    const face = id === 'shell'
    // Match the camera viewBox to the thumbnail viewBox even when the source
    // layer has just become hidden.
    const scale = model.width / 620
    const x = face ? 310 : id === 'fastener_a' ? 115 : 505
    const y = face ? 240 : 235
    const bay = mini.parentElement!.getBoundingClientRect()
    const small = mini.getBoundingClientRect()
    const height = small.height || parseFloat(getComputedStyle(mini).height)
    const large = (face ? 310 : 64) * scale
    const originX = model.left + x * scale
    const originY = model.top + y * scale
    const destX = bay.left + bay.width / 2
    const destY = small.height ? small.top + small.height / 2 : bay.top + bay.height / 2 - 10
    const copy = mini.cloneNode(true) as SVGSVGElement
    copy.setAttribute('class','transfer')
    copy.style.height = large + 'px'
    copy.style.width = (face ? 560 : 64) * scale + 'px'
    copy.style.left = originX - (face ? 280 : 32) * scale + 'px'
    copy.style.top = originY - large / 2 + 'px'
    document.body.append(copy)
    target.style.opacity = '0'
    const dx = destX - originX
    const dy = destY - originY
    const size = height / large
    const frames = [
      { transform: 'translate(0,0) scale(1)' },
      { transform: `translate(${dx*.36}px,${dy*.36-32}px) rotate(${face ? -5 : 40}deg) scale(${.64+size*.36})` },
      { transform: `translate(${dx}px,${dy}px) scale(${size})` },
    ]
    const flight = copy.animate(returning ? frames.reverse() : frames, {
      duration: face ? 305 : 245, easing: 'cubic-bezier(.34,.05,.24,1)',
    })
    const finish = () => {
      flight.onfinish = flight.oncancel = null
      flight.cancel()
      copy.remove()
      target.style.removeProperty('opacity')
      flights.delete(id)
    }
    flight.onfinish = flight.oncancel = finish
    flights.set(id,finish)
  }

  function clear() {
    flights.forEach(finish => finish())
    animations.forEach(effect => effect.cancel())
    animations.clear()
  }

  function respond(action: Action, result: ActionResult) {
    if (action.type === 'reset') return clear()
    if (!result.accepted) {
      animate(find('#symbol'), [{ transform:'translateX(-3px)' }, { transform:'translateX(3px)' }, { transform:'none' }], 180)
      return
    }
    switch (action.type) {
      case 'remove': case 'attach': case 'lock': case 'unlock':
        if (action.part in cameraParts) transfer(action.part as MovingPart, action.type === 'attach' || action.type === 'lock')
        break
      case 'inspect':
        if (action.part === 'linkage') animate(find('#slot'), [{opacity:0},{opacity:1}],220)
        else animate(find('#glints'), [{transform:'translateX(-5px)'},{transform:'translateX(6px)'},{transform:'none'}],390)
        break
      case 'adjust':
        animate(find('#link-piece'), [202,269,266].map(y => ({transform:`translate(310px,${y}px)`})),210)
        break
      case 'test':
        animate(find('#plunger'), [0,7,0].map(y => ({transform:`translateY(${y}px)`})),180)
        animate(find('#lamp'), [{opacity:.3},{opacity:1}],230)
        if (result.state.complete) {
          animate(find('#iris'), [{transform:'scale(1)'},{transform:'scale(.18)'},{transform:'scale(1)'}],240)
          animate(find('#hint'), [{transform:'scale(.94)'},{transform:'scale(1.03)'},{transform:'none'}],320)
        }
        break
    }
  }
  return { clear, respond }
}
