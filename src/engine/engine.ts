import type { Action, ActionResult, CaseDefinition, CaseState, Feedback, PartAction,
  PartDefinition, PartId, Stage, Verb } from './types'

export function initialState(guided = true): CaseState {
  return { tool: 'inspect', guided, inspected: false, initialTest: false,
    removed: [], diagnosed: false, aligned: false, complete: false }
}

export function validateCase(c: CaseDefinition) {
  // This prototype supports exactly one cover, a pair of locks and one fault.
  const schema = {
    fastener_a: ['token', 'unlock', 'lock'], fastener_b: ['token', 'unlock', 'lock'],
    shell: ['cover', 'inspect', 'remove', 'attach'], linkage: ['tile', 'inspect', 'adjust'],
    indicator: ['indicator'],
  }
  const ids = new Set(c.parts.map(p => p.id))
  const toolIds = new Set(c.tools.map(t => t.id))
  if (!c.id || !c.title || !c.symptom || ids.size !== c.parts.length || ids.size !== 5 ||
      toolIds.size !== 4 || c.tools.length !== 4 ||
      !['inspect','hand','release','adjust'].every(id => c.tools.some(t => t.id === id))) {
    throw Error('Invalid case metadata or duplicate definitions')
  }
  const visited = new Set<PartId>()
  function visit(id: PartId, path: PartId[]) {
    if (path.includes(id)) throw Error('Circular part dependency')
    if (visited.has(id)) return
    const p = c.parts.find(part => part.id === id)
    if (!p) throw Error('Unknown part reference')
    for (const dep of [...p.dependsOn, ...(p.hiddenBy ? [p.hiddenBy] : [])]) visit(dep, [...path,id])
    visited.add(id)
  }
  for (const p of c.parts) {
    visit(p.id, [])
    const expected = schema[p.id]
    if (!p.label || !expected || expected[0] !== p.kind || expected.length !== p.actions.length + 1 ||
        !expected.slice(1).every(v => p.actions.some(a => a === v)) ||
        p.actions.some(v => c.tools.filter(t => t.actions.includes(v)).length !== 1)) {
      throw Error('Invalid part or tool actions')
    }
    if (p.hiddenBy !== (p.kind === 'tile' ? 'shell' : undefined) ||
        (p.kind === 'cover' ? p.dependsOn.length !== 2 || !p.dependsOn.includes('fastener_a') ||
          !p.dependsOn.includes('fastener_b') : p.dependsOn.length !== 0)) {
      throw Error('Invalid layer dependencies')
    }
  }
}

export const tray = (c: CaseDefinition, s: CaseState) => c.parts.filter(p => s.removed.includes(p.id))
export const visible = (c: CaseDefinition, s: CaseState) => c.parts.filter(p =>
  !s.removed.includes(p.id) && (!p.hiddenBy || s.removed.includes(p.hiddenBy)))
export const toolFor = (c: CaseDefinition, verb: Verb) => c.tools.find(t => t.actions.includes(verb))!.id

export function stage(s: CaseState): Stage {
  if (s.complete) return 'complete'
  if (!s.initialTest) return 'inspection'
  if (s.aligned) return s.removed.length ? 'reassembly' : 'testing'
  if (!s.removed.includes('shell')) return 'disassembly'
  return s.diagnosed ? 'repair' : 'diagnosis'
}

// A target has one primary operation per location, except for inspection.
export function actionFor(s: CaseState, p: PartDefinition): PartAction | undefined {
  const stored = s.removed.includes(p.id)
  switch (p.kind) {
    case 'cover': return { part: p.id, type: stored ? 'attach' : s.tool === 'inspect' ? 'inspect' : 'remove' }
    case 'token': return { part: p.id, type: stored ? 'lock' : 'unlock' }
    case 'tile': return { part: p.id, type: s.tool === 'inspect' ? 'inspect' : 'adjust' }
  }
}

export function blockReason(c: CaseDefinition, s: CaseState, a: PartAction): Feedback | undefined {
  if (s.complete) return 'finished'
  const p = c.parts.find(item => item.id === a.part)
  if (!p || !p.actions.includes(a.type)) return 'unavailable'
  if (p.hiddenBy && !s.removed.includes(p.hiddenBy)) return 'hidden'
  const returning = a.type === 'attach' || a.type === 'lock'
  if (s.removed.includes(p.id) !== returning) return 'unavailable'
  if (p.kind === 'cover' && a.type === 'inspect') {
    if (s.inspected) return 'alreadyInspected'
  } else {
    if (!s.inspected) return 'inspectFirst'
    if (!s.initialTest) return 'testFirst'
    if (returning) {
      if (c.parts.some(other => other.dependsOn.includes(p.id) && s.removed.includes(other.id))) return 'coverFirst'
      if (p.kind === 'cover' && !s.aligned) return 'repairFirst'
    } else if (p.dependsOn.some(id => !s.removed.includes(id))) return 'stillLocked'
    if (p.kind === 'tile') {
      if (s.aligned) return 'aligned'
      if (a.type === 'inspect' && s.diagnosed) return 'alreadyInspected'
      if (a.type === 'adjust' && !s.diagnosed) return 'diagnoseFirst'
    }
  }
  if (s.tool !== toolFor(c, a.type)) return 'wrongTool'
}

export function nextStep(c: CaseDefinition, s: CaseState) {
  const phase = stage(s)
  const targets = (kind: PartDefinition['kind'], stored: boolean) =>
    c.parts.filter(p => p.kind === kind && s.removed.includes(p.id) === stored).map(p => p.id)
  const step = (type: Verb, parts: PartId[]) => ({ type, parts, tool: toolFor(c, type) })
  switch (phase) {
    case 'inspection': return s.inspected ? { type: 'test', parts: [] } as const : step('inspect', ['shell'])
    case 'disassembly': {
      const locks = targets('token', false)
      return locks.length ? step('unlock', locks) : step('remove', ['shell'])
    }
    case 'diagnosis': return step('inspect', ['linkage'])
    case 'repair': return step('adjust', ['linkage'])
    case 'reassembly': return s.removed.includes('shell') ? step('attach', ['shell']) : step('lock', targets('token', true))
    case 'testing': return { type: 'test', parts: [] } as const
    case 'complete': return { type: 'complete', parts: [] } as const
  }
}

export function transition(c: CaseDefinition, s: CaseState, a: Action): ActionResult {
  const reject = (feedback: Feedback): ActionResult => ({ state: s, accepted: false, feedback })
  const update = (patch: Partial<CaseState>, feedback: Feedback): ActionResult =>
    ({ state: { ...s, ...patch }, accepted: true, feedback })
  if (a.type === 'reset') return update(initialState(s.guided), 'start')
  if (a.type === 'toggleGuidance') return update({ guided: !s.guided }, s.guided ? 'unguided' : 'guided')
  if (s.complete) return reject('finished')
  if (a.type === 'selectTool') {
    if (!c.tools.some(t => t.id === a.tool)) return reject('unavailable')
    return update({ tool: a.tool }, 'selected')
  }
  if (a.type === 'test') {
    if (!s.inspected) return reject('inspectFirst')
    if (!s.initialTest) return update({ initialTest: true }, 'failed')
    if (s.removed.includes('shell')) return reject('open')
    if (s.removed.length) return reject('loose')
    if (!s.aligned || !s.diagnosed) return reject('silent')
    return update({ complete: true }, 'passed')
  }
  const reason = blockReason(c, s, a)
  if (reason) return reject(reason)
  switch (a.type) {
    case 'inspect': return update(a.part === 'shell' ? { inspected: true } : { diagnosed: true }, a.type)
    case 'unlock':
    case 'remove': return update({ removed: [...s.removed, a.part] }, a.type)
    case 'adjust': return update({ aligned: true }, a.type)
    case 'lock':
    case 'attach': return update({ removed: s.removed.filter(id => id !== a.part) }, a.type)
  }
}
