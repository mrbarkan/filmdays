import '@fontsource-variable/dm-sans'
import '@fontsource/ibm-plex-mono/latin-500.css'
import './styles/workshop.css'
import { silentClick as currentCase } from './cases/silentClick'
import { actionFor, blockReason, initialState, nextStep, stage, toolFor, transition,
  tray, validateCase, visible } from './engine/engine'
import type { Action, ActionResult, PartId, ToolId } from './engine/types'
import { installFeedback } from './ui/feedback'
import { workbench } from './ui/workbench'
import { icon } from './ui/icons'
import { guidance, messages, stages, toolHelp, tools } from './ui/copy'

validateCase(currentCase)
const get = <T extends Element = HTMLElement>(query: string) => document.querySelector<T>(query)!
get('#app').innerHTML = workbench(currentCase)
const dialog = get<HTMLDialogElement>('dialog')
const test = get<HTMLButtonElement>('#test')
const targets = document.querySelectorAll<HTMLButtonElement>('[data-part], [data-tray]')
const toolButtons = document.querySelectorAll<HTMLButtonElement>('[data-tool]')
const capacity = document.querySelectorAll('[data-tray]').length
const feedback = installFeedback()
let state = initialState()

function describe(result: ActionResult, a?: Action) {
  if (state.complete) return messages.passed
  if (a && 'part' in a) {
    const label = currentCase.parts.find(p => p.id === a.part)!.label
    if (result.feedback === 'wrongTool') return `Use ${tools[toolFor(currentCase,a.type)]} for ${label}.`
    if (result.feedback === 'inspect' && a.part === 'linkage') return 'The brass link is displaced. Its matching slot is below it.'
    if (result.feedback === 'unlock') return `${label} released and placed in the tray.`
    if (result.feedback === 'lock') return state.removed.length ? `${label} secured.` : 'Both locks secured. Ready to test.'
  }
  return result.feedback === 'selected' ? toolHelp[state.tool] : messages[result.feedback]
}

function render(result: ActionResult, action?: Action) {
  const phase = stage(state)
  const next = nextStep(currentCase, state)
  const onCamera = visible(currentCase,state)
  const inTray = tray(currentCase,state)
  const open = state.removed.includes('shell')
  const focus = document.activeElement
  const expected = 'tool' in next ? next.tool : undefined
  const guiding = state.guided && !state.complete

  get('#guide').setAttribute('aria-checked', String(state.guided))
  for (const button of toolButtons) {
    const selected = state.tool === button.dataset.tool
    button.setAttribute('aria-pressed', String(selected))
    button.disabled = state.complete
    button.classList.toggle('suggested', guiding && !selected && button.dataset.tool === expected)
  }

  get('#view-label').textContent = open ? 'Interior view' : 'Front view'
  get('.model').classList.toggle('open',open)
  get('.model').classList.toggle('diagnosed',state.diagnosed)
  get('.model').classList.toggle('aligned',state.aligned)
  get('#token-a').classList.toggle('absent',state.removed.includes('fastener_a'))
  get('#token-b').classList.toggle('absent',state.removed.includes('fastener_b'))
  get('#count').textContent = `${inTray.length} / ${capacity}`
  const status = state.complete ? 'Passed' : state.initialTest ? 'Failed' : 'Untested'
  get('#indicator').textContent = status
  get('#app').dataset.status = status
  for (const button of targets) {
    const stored = !!button.dataset.tray
    const id = (button.dataset.part ?? button.dataset.tray) as PartId
    const p = (stored ? inTray : onCamera).find(part => part.id === id)
    button.hidden = !stored && !p
    button.disabled = !p || state.complete
    const a = p && actionFor(state,p)
    const blocked = a && blockReason(currentCase,state,a)
    const highlight = guiding && p && expected === state.tool && next.parts.some(key => key === id)
    button.classList.toggle('suggested', !!highlight)
    button.classList.toggle('blocked',!!blocked)
    button.title = !p || !a || state.complete ? '' : blocked === 'wrongTool'
      ? `${p.label} · Use ${tools[toolFor(currentCase,a.type)]}` : p.label
  }

  const activeIndex = state.complete ? Object.keys(stages).length : Object.keys(stages).indexOf(phase)
  document.querySelectorAll('li').forEach((item,i) => {
    item.classList.toggle('done',i < activeIndex)
    if (i === activeIndex) item.setAttribute('aria-current','step')
    else item.removeAttribute('aria-current')
  })
  const hint = get('#hint')
  hint.hidden = !guiding && !state.complete
  get('#hint span').textContent = guidance(next,state)
  const warning = !result.accepted || result.feedback === 'failed'
  get('#feedback').classList.toggle('warning',warning)
  get('#symbol').innerHTML = icon(state.complete ? 'check' : warning ? 'alert' : state.tool)
  get('#stage').textContent = phase === 'complete' ? 'Order complete' : stages[phase]
  get('#message').textContent = describe(result,action)
  test.disabled = state.complete
  test.classList.toggle('suggested',guiding && next.type === 'test')
  test.innerHTML = state.complete ? `${icon('check')}Test passed` : `${icon('shutter')}Test click <kbd aria-hidden="true">T</kbd>`

  // A removed target ceases to be focusable. Keep keyboard play on the bench.
  if (action?.type === 'reset') get('[data-tool="inspect"]').focus()
  else if (focus instanceof HTMLButtonElement && (focus.hidden || focus.disabled)) {
    const suggested = document.querySelector<HTMLButtonElement>('button.suggested')
    const fallback = state.complete ? '#restart' : 'button[aria-pressed="true"]'
    const nextFocus = suggested ?? get<HTMLButtonElement>(fallback)
    nextFocus.focus()
  }
}

function dispatch(a: Action) {
  const result = transition(currentCase,state,a)
  state = result.state
  render(result,a)
  feedback(a,result)
}

for (const button of toolButtons) {
  button.onclick = () => dispatch({ type: 'selectTool', tool: button.dataset.tool as ToolId })
}
for (const button of targets) {
  const part = currentCase.parts.find(p => p.id === (button.dataset.part ?? button.dataset.tray))!
  button.onclick = () => {
    const a = actionFor(state,part)
    if (a) dispatch(a)
  }
}
get('#guide').onclick = () => dispatch({ type: 'toggleGuidance' })
test.onclick = () => dispatch({ type: 'test' })
get('#restart').onclick = () => {
  dialog.returnValue = ''
  dialog.showModal()
}
dialog.onclose = () => { if (dialog.returnValue === 'reset') dispatch({ type: 'reset' }) }
document.addEventListener('keydown', e => {
  if (dialog.open || e.repeat || e.metaKey || e.ctrlKey || e.altKey || state.complete) return
  if (e.key.toLowerCase() === 't') test.click()
  if (/^[1-4]$/.test(e.key)) toolButtons[Number(e.key)-1]?.click()
})
render({ state, accepted: true, feedback: 'start' })
