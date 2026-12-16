import { describe, expect, it } from 'vitest'
import { silentClick as c } from '../src/cases/silentClick'
import { initialState, nextStep, stage, transition, tray, validateCase, visible } from '../src/engine/engine'
import type { Action, CaseState, PartId, ToolId, Verb } from '../src/engine/types'

const tool = (tool: ToolId): Action => ({type:'selectTool',tool})
const part = (type: Verb, part: PartId): Action => ({type,part})
const test: Action = {type:'test'}
const inspect = part('inspect','shell')
const remove = part('remove','shell')
const attach = part('attach','shell')
const diagnose = part('inspect','linkage')
const adjust = part('adjust','linkage')
const a = 'fastener_a', b = 'fastener_b'

function play(...actions: Action[]) {
  return actions.reduce((state, action) => {
    const result = transition(c,state,action)
    expect(result.accepted,JSON.stringify(action)).toBe(true)
    expect(new Set(result.state.removed).size).toBe(result.state.removed.length)
    return result.state
  },initialState())
}
const start = [inspect,test,tool('release')]
const released = [...start,part('unlock',a),part('unlock',b)]
const opened = [...released,tool('hand'),remove]
const repaired = [...opened,tool('inspect'),diagnose,tool('adjust'),adjust]
const closed = [...repaired,tool('hand'),attach,tool('release')]

function blocked(state: CaseState, action: Action, reason: string) {
  const result = transition(c,state,action)
  expect(result.accepted).toBe(false)
  expect(result.state).toBe(state)
  expect(result.feedback).toBe(reason)
}

describe('FD-001', () => {
  it('validates the case and rejects missing references, cycles and duplicate ids', () => {
    expect(() => validateCase(c)).not.toThrow()
    const broken = structuredClone(c)
    const shell = broken.parts.find(p => p.id === 'shell')!
    shell.dependsOn = ['unknown' as PartId]
    expect(() => validateCase(broken)).toThrow(/reference/)
    shell.dependsOn = ['linkage']
    expect(() => validateCase(broken)).toThrow(/Circular/)
    expect(() => validateCase({...c, parts:[...c.parts,c.parts[0]!]})).toThrow()
    expect(() => validateCase({...c, tools:c.tools.slice(1)})).toThrow()
  })
  it('requires inspection and the first failed test before opening anything', () => {
    blocked(initialState(),test,'inspectFirst')
    blocked(play(tool('release')),part('unlock',a),'inspectFirst')
    blocked(play(inspect,tool('release')),part('unlock',b),'testFirst')
    const result = transition(c,play(inspect),test)
    expect(result.feedback).toBe('failed')
    expect(result.state.complete).toBe(false)
    blocked(result.state,test,'silent')
  })
  it('prevents wrong tools, hidden parts, repeated actions and incorrect order', () => {
    blocked(play(inspect,test),part('unlock',a),'wrongTool')
    blocked(play(...start),diagnose,'hidden')
    blocked(play(...start,part('unlock',a)),part('unlock',a),'unavailable')
    blocked(play(...start,part('unlock',b),tool('hand')),remove,'stillLocked')
    blocked(play(...released),remove,'wrongTool')
    blocked(play(...opened),remove,'unavailable')
    blocked(play(...opened,tool('adjust')),adjust,'diagnoseFirst')
    blocked(play(...opened),attach,'repairFirst')
    blocked(play(...opened,tool('inspect'),diagnose),adjust,'wrongTool')
    blocked(play(...repaired,tool('release')),part('lock',a),'coverFirst')
    blocked(play(...repaired),adjust,'aligned')
    blocked(play(...closed),attach,'unavailable')
    blocked(play(...closed,part('lock',b)),part('lock',b),'unavailable')
    blocked(play(...closed),part('adjust',a),'unavailable')
  })
  it('gives a reason for incomplete final tests', () => {
    blocked(play(...opened),test,'open')
    blocked(play(...repaired),test,'open')
    blocked(play(...closed),test,'loose')
    blocked(play(...closed,part('lock',b)),test,'loose')
  })
  it('derives visibility and the tray from the same part locations', () => {
    expect(visible(c,initialState()).map(p=>p.id)).not.toContain('linkage')
    const open = play(...opened)
    expect(tray(c,open).map(p=>p.id)).toEqual([a,b,'shell'])
    expect(visible(c,open).map(p=>p.id)).toEqual(['linkage','indicator'])
    expect(stage(open)).toBe('diagnosis')
    expect(stage(play(...repaired))).toBe('reassembly')
  })
  it('allows a lock to be returned before disassembly, without skipping the fault', () => {
    const s = play(...start,part('unlock',b),part('lock',b))
    expect(nextStep(c,s).parts).toEqual([a,b])
    blocked(s,test,'silent')
  })
  for (const [first,second] of [[a,b],[b,a]] as const) {
    for (const [third,fourth] of [[a,b],[b,a]] as const) {
      it(`finishes with ${first} removed first and ${third} returned first`, () => {
        const ready = play(...start,part('unlock',first),part('unlock',second),
          ...closed.slice(released.length),part('lock',third),part('lock',fourth))
        expect(stage(ready)).toBe('testing')
        expect(ready.complete).toBe(false)
        expect(tray(c,ready)).toEqual([])
        const end = transition(c,ready,test)
        expect(end.feedback).toBe('passed')
        expect(stage(end.state)).toBe('complete')
        blocked(end.state,part('unlock',a),'finished')
        expect(transition(c,end.state,{type:'reset'}).state).toEqual(initialState())
      })
    }
  }
  it('keeps case progress across guidance changes and the preference across reset', () => {
    const s = play(...opened,tool('inspect'),diagnose)
    const off = transition(c,s,{type:'toggleGuidance'}).state
    expect(off).toEqual({...s,guided:false})
    expect(transition(c,off,{type:'toggleGuidance'}).state).toEqual(s)
    expect(transition(c,off,{type:'reset'}).state).toEqual(initialState(false))
  })
})

it('can follow guidance to completion after any reachable move', () => {
  const seen = new Set<string>()
  const queue = [initialState()]
  const actions: Action[] = [
    ...c.tools.map(t => tool(t.id)),
    ...c.parts.flatMap(p => p.actions.map(v => part(v,p.id))),
    test,
  ]
  // Explore all locations, lock orders and selected tools, including backtracking.
  for (const state of queue) {
    const key = JSON.stringify(state)
    if (seen.has(key)) continue
    seen.add(key)
    for (const action of actions) {
      const result = transition(c,state,action)
      if (result.accepted) queue.push(result.state)
      else expect(result.state).toBe(state)
    }
    let s = state
    for (let i=0; i<25 && !s.complete; i++) {
      const next = nextStep(c,s)
      if (next.type === 'complete') break
      let action: Action
      if (next.type === 'test') action = test
      else if (next.tool !== s.tool) action = tool(next.tool)
      else action = part(next.type,next.parts[0]!)
      const result = transition(c,s,action)
      expect(result.accepted).toBe(true)
      s = result.state
    }
    expect(s.complete).toBe(true)
    expect(s.aligned && s.diagnosed && s.inspected && s.initialTest).toBe(true)
    expect(s.removed).toEqual([])
  }
})
