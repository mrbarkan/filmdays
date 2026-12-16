import { frameHistory } from '../src/autocord/frameRate'
import { measure,lightAt,duration,errorPercent,nominal,effective,validLog } from '../src/autocord/photocell'
import { fraction,markedValue,projectedTrack,scaleAt,selectorAngle,trackPoint } from '../src/autocord/travel'
import { settings } from '../src/autocord/handling'
import { faults, orders, receive, service } from '../src/autocord/orders'
import { translate } from '../src/autocord/language'
import { readFileSync } from 'node:fs'

import { cycleTime, leafTravel, screwTravel } from '../src/autocord/handling'
import { score, synthesize, variation } from '../src/autocord/foley'
import { assembled, checkAssembly, edit, mechanisms, probe, timeline, type Component, type Probe } from '../src/autocord/workspace'
import { expect, it } from 'vitest'
import { change, checks, initial, next, spots, visible, type Action, type CameraState, type Part, type Tool } from '../src/autocord/simulation'
import { findings } from '../src/autocord/report'
import { operate, emptyFilm, counter, filmPosition, transportGuide, type Operation } from '../src/autocord/transport'
import { angleAt, liftAt, lead } from '../src/autocord/drive'

function game(){
  let s=initial()
  const act=(a:Action)=>{
    const result=change(s,a)
    s=result.state
    return result
  }
  const use=(tool:Tool,part:Part)=>{
    act({type:'select',tool})
    return act({type:'use',part})
  }
  const test=()=>act({type:'test'})
  function inspect(){
    use('inspect','board')
    expect(test().cue).toBe('failed')
  }
  function uncover(){
    inspect()
    use('hand','leather')
    use('driver','right')
    use('driver','left')
    use('hand','board')
  }
  return {get s(){return s},use,act,test,inspect,uncover}
}

it('allows immediate tests and service while retaining physical access constraints',()=>{
  const g=game()
  expect(g.test().cue).toBe('failed')
  expect(g.s.inspected).toBe(false)
  expect(g.use('driver','right').cue).toBe('blocked')
  expect(g.use('hand','lens').cue).toBe('blocked')
  g.use('hand','leather')
  expect(g.use('clean','right').cue).toBe('blocked')
  g.use('driver','left')
  const before=g.s
  expect(g.use('hand','board').cue).toBe('blocked')
  expect(g.use('hand','leather').cue).toBe('blocked')
  expect(g.s.tray).toEqual(['leather','left'])
  expect(g.test().message).toContain('Shutter only')
  expect(g.s.handling.cycles).toBe(before.handling.cycles+1)
  expect(g.s.tray).toEqual(before.tray)
  g.use('driver','left')
  expect(before.tray).toEqual(['leather','left'])
  expect(g.s.tray).toEqual(['leather'])
})
it('leaves the two lens cells on the standard and reveals the shutter separately',()=>{
  const g=game()
  g.uncover()
  expect(visible(g.s,'viewing')).toBe(true)
  expect(visible(g.s,'lens')).toBe(true)
  expect(visible(g.s,'helicoid')).toBe(true)
  expect(visible(g.s,'shutter')).toBe(false)
  expect(g.use('driver','right').cue).toBe('blocked')
  expect(g.use('inspect','shutter').cue).toBe('blocked')
  g.use('hand','lens')
  expect(visible(g.s,'shutter')).toBe(true)
  expect(g.use('hand','board').cue).toBe('blocked')
  expect(g.use('hand','detent').cue).toBe('remove')
  expect(g.use('clean','shutter').cue).toBe('adjust')
  expect(g.s.diagnosed).toBe(false)
})
it('distinguishes the click detent from blade contamination, including retries',()=>{
  const g=game()
  expect(g.act({type:'diagnose',finding:'spring'}).cue).toBe('blocked')
  g.uncover()
  g.use('hand','lens')
  expect(g.use('inspect','shutter').open).toBe('diagnosis')
  expect(findings(g.s)).not.toContain('weak detent')
  for(const finding of ['glass','blades','glass'] as const){
    expect(g.act({type:'diagnose',finding}).cue).toBe('failed')
    expect(g.s.diagnosed).toBe(false)
  }
  expect(g.s.tried).toEqual(['glass','blades'])
  g.act({type:'diagnose',finding:'spring'})
  expect(findings(g.s)).toContain('weak detent')
  expect(g.use('oil','shutter').cue).toBe('blocked')
  g.use('clean','shutter')
  expect(checks(g.s)).toMatchObject({Shutter:true,'Selector click':false})
  g.use('hand','detent')
  expect(g.use('hand','lens').cue).toBe('blocked')
  g.use('replace','detent')
  expect(g.use('replace','detent').cue).toBe('blocked')
  expect(checks(g.s)['Selector click']).toBe(false)
  g.use('hand','detent')
  expect(checks(g.s)['Selector click']).toBe(true)
})
it('permits early refit and reopening, including worn leather',()=>{
  const g=game()
  g.uncover()
  g.use('hand','board')
  g.use('driver','left')
  g.use('driver','right')
  g.use('hand','leather')
  expect(g.test().cue).toBe('failed')
  expect(g.use('replace','leather').cue).toBe('blocked')
  expect(checks(g.s).Leather).toBe(false)
  g.use('hand','leather')
  g.use('replace','leather')
  expect(checks(g.s).Leather).toBe(false)
  g.use('hand','leather')
  expect(checks(g.s).Leather).toBe(true)
  expect(g.test().cue).toBe('failed')
})
it('keeps unique deposits when the lens moves between mount and tray',()=>{
  const g=game()
  g.uncover()
  expect(g.use('clean','lens').open).toBe('lens')
  for(const spot of [1,1,NaN,100,-1,.5])g.act({type:'wipe',spot})
  expect(g.s.cleaned).toEqual([1])
  g.use('hand','lens')
  expect(g.use('clean','lens').open).toBe('lens')
  g.act({type:'wipe',spot:0})
  expect(g.s.cleaned).toEqual([1,0])
})
it('requires smooth focus travel and secured optics before adjustment',()=>{
  const g=game()
  g.inspect()
  expect(g.use('adjust','lever').cue).toBe('blocked')
  g.use('hand','leather')
  g.use('driver','left')
  g.use('driver','right')
  g.use('hand','board')
  g.use('oil','helicoid')
  g.use('hand','board')
  g.use('driver','left')
  expect(g.use('adjust','lever').cue).toBe('blocked')
  g.use('driver','right')
  expect(g.use('adjust','lever').open).toBe('alignment')
  const focus=(value:number)=>g.act({type:'tune',gauge:'focus',value})
  expect(focus(Infinity).cue).toBe('blocked')
  expect(focus(33).state.focus).toBe(8)
  focus(0)
  expect(checks(g.s)).toMatchObject({'Focus lever':true,Parallax:false})
  g.use('driver','right')
  expect(focus(-1).cue).toBe('blocked')
})
function follow(s:CameraState):CameraState {
  const step=next(s)
  if(step.test)return change(s,{type:'test'}).state
  if(!step.tool || !step.part)throw Error('No next step')
  const selected=change(s,{type:'select',tool:step.tool}).state
  const result=change(selected,{type:'use',part:step.part})
  expect(result.cue,step.text).not.toBe('blocked')
  s=result.state
  if(result.open==='lens'){
    spots.forEach((_,spot)=>{s=change(s,{type:'wipe',spot}).state})
  }
  if(result.open==='diagnosis')s=change(s,{type:'diagnose',finding:'spring'}).state
  if(result.open==='alignment'){
    s=change(s,{type:'tune',gauge:'parallax',value:0}).state
    s=change(s,{type:'tune',gauge:'focus',value:0}).state
  }
  return s
}
it('recovers from alternate order and passes only with all six checks and an empty tray',()=>{
  const g=game()
  g.uncover()
  g.use('hand','lens')
  g.use('replace','leather')
  for(let s of [initial(),g.s]){
    for(let i=0;i<32&&!s.complete;i++){
      expect(new Set(s.tray).size).toBe(s.tray.length)
      if(s.tray.length||Object.values(checks(s)).includes(false))expect(change(s,{type:'test'}).state.complete).toBe(false)
      s=follow(s)
    }
    expect(s.complete).toBe(true)
    expect(s.tray).toEqual([])
    expect(Object.values(checks(s))).toEqual(Array(6).fill(true))
    expect(change(s,{type:'select',tool:'driver'}).state).toBe(s)
    expect(change(s,{type:'reset'}).state).toEqual(initial())
  }
})


it('keeps focus travel independent of calibration, couples screw travel to rotation and frees a stiff drive',()=>{
  const g=game()
  const rack=(position:number)=>g.act({type:'rack',position})
  g.uncover()
  g.use('hand','lens')
  g.act({type:'station',station:'drive'})
  const original=g.s
  expect(rack(NaN).state).toBe(original)
  expect(rack(-3).state.position).toBe(0)
  expect(rack(100).state.position).toBe(55)
  expect(g.s.focus).toBe(original.focus)
  expect(g.s.tray).toBe(original.tray)
  expect(g.act({type:'test'}).cue).toBe('blocked')
  g.act({type:'station',station:'repair'})
  g.use('oil','helicoid')
  expect(rack(121).state.position).toBe(100)
  for(const x of [0,25,55,91,100]){
    expect(liftAt(x)).toBeCloseTo(lead*(angleAt(x)-angleAt(0)))
  }
  expect(g.s.focus).toBe(original.focus)
  expect(g.s.parallax).toBe(original.parallax)
})

function transport(){
  let f=emptyFilm()
  function run(...steps:Operation[]){
    for(const step of steps){
      const result=operate(f,step)
      expect(result.blocked,result.message).toBe(false)
      f=result.film
    }
    return f
  }
  function reject(...steps:Operation[]){
    for(const step of steps){
      const result=operate(f,step)
      expect(result.blocked,step).toBe(true)
      expect(result.film).toBe(f)
    }
  }
  return {run,reject,get f(){return f}}
}

it('allows free rotation empty and guards every loading dependency and the frame interlock',()=>{
  const {run,reject}=transport()
  reject('spool','load','thread','release','unload')
  expect(run('crank','crank').frame).toBe(0)
  run('back')
  reject('load','thread')
  run('spool','load')
  reject('spool','load','back','crank')
  run('thread')
  reject('thread','back')
  expect(run('crank').marks).toBe(1)
  reject('back')
  expect(run('crank').marks).toBe(2)
  reject('crank')
  expect(counter(run('back'))).toBe('△')
  reject('release','back','unload')
  expect(run('crank').stroke).toBe('forward')
  reject('release','back')
  const stop=filmPosition(run())
  expect(counter(run('crank'))).toBe('1')
  expect(filmPosition(run())).toBe(stop)
  reject('crank','back')
  expect(run('release').passed).toBe(true)
  reject('release')
  expect(run('crank','crank').frame).toBe(2)
})

it('guides an entire 12-position practice roll through the tail, counter reset and reload',()=>{
  const t=transport(),locked:number[]=[]
  for(let step=0;step<52;step++){
    const {op}=transportGuide(t.f)
    t.run(op)
    if(t.f.stroke==='locked')locked.push(t.f.frame)
    if(t.f.roll==='finished'&&!t.f.open){
      expect(counter(t.f)).toBe('◎')
      t.reject('crank','release','unload')
    }
    if(op==='unload')break
  }
  expect(locked).toEqual(Array.from({length:12},(_,i)=>i+1))
  expect(counter(t.f)).toBe('0')
  expect(t.f).toMatchObject({roll:'empty',spool:'top',open:true,passed:true})
  expect(t.run('spool','load').roll).toBe('loaded')
  expect(t.run('unload').spool).toBe('bottom')
  expect(t.run('load','thread','crank','unload','back').roll).toBe('empty')
})

it('keeps film across views and distinguishes resetting the practice roll from restarting service',()=>{
  const g=game()
  g.uncover()
  const tray=g.s.tray
  const film=(op:Operation)=>g.act({type:'transport',op})
  expect(film('back').cue).toBe('blocked')
  g.act({type:'station',station:'film'})
  film('back');film('spool');film('load')
  expect(g.act({type:'rack',position:5}).cue).toBe('blocked')
  g.act({type:'station',station:'repair'})
  expect(g.test().message).toMatch(/Film transport/)
  expect(g.s.film.roll).toBe('loaded')
  g.act({type:'station',station:'film'})
  film('clear')
  expect(g.s.film).toEqual(emptyFilm())
  expect(g.s.tray).toBe(tray)
  film('back')
  expect(g.act({type:'reset'}).state).toEqual(initial())
})

const arm:Component={name:'Focus arm',family:'Focus',id:'FC-001'}
it('groups continuous movement, redoes the full gesture and forgets an obsolete branch',()=>{
  const undo=timeline<number>()
  undo.push(1,'lever')
  undo.push(23,'lever')
  undo.stop()
  undo.push(33,'lever')
  expect(undo.step(45)).toBe(33)
  expect(undo.step(33)).toBe(1)
  expect(undo.canUndo).toBe(false)
  expect(undo.step(1,true)).toBe(33)
  expect(undo.step(33,true)).toBe(45)
  undo.step(45)
  undo.push(33)
  expect(undo.canRedo).toBe(false)
})

it('rejects foreign and invalid edits and gives each part its own tray position',()=>{
  const start=assembled()
  for(const count of [69,374]){
    const parts=Array.from({length:count},(_,i)=>({...arm,id:String(i)}))
    expect(edit(start,parts,{type:'break',id:'missing'})).toBe(start)
    expect(edit(start,parts,{type:'move',id:'1',position:[0,NaN,0]})).toBe(start)
    const removed=edit(start,parts,{type:'strip'})
    const positions=Object.values(removed.loose)
    expect(new Set(positions.map(p=>p.join())).size).toBe(count)
    expect(positions.every(([x,y])=>Math.abs(x)<12&&Math.abs(y)<8)).toBe(true)
    const broken=edit(removed,parts,{type:'break',id:'2'})
    const fitted=edit(broken,parts,{type:'fit'})
    expect(fitted.broken).toEqual(['2'])
    expect(checkAssembly(fitted,parts)).toContain('1 damaged')
    expect(checkAssembly(edit(fitted,parts,{type:'replace',id:'2'}),parts)).toContain('complete')
    expect(removed.broken).toEqual([])
    expect(start).toEqual(assembled())
  }
})

it('tests all six drive paths with cosmetic panels off and identifies a missing or broken dependency',()=>{
  for(const key of Object.keys(mechanisms) as Probe[]){
    const parts:Component[]=mechanisms[key].requires.map(name=>({...arm,name,id:name}))
    parts.push({...arm,name:'Front leather',id:'skin'})
    const open=edit(assembled(),parts,{type:'move',id:'skin',position:[0,1,2]})
    expect(probe(open,parts,key).passed).toBe(true)
    for(const {id} of parts.slice(0,-1)){
      const loose=edit(open,parts,{type:'move',id,position:[1,2,3]})
      const broken=edit(open,parts,{type:'break',id})
      expect(probe(loose,parts,key).message).toContain(id+' removed')
      expect(probe(broken,parts,key).message).toContain(id+' damaged')
      expect(probe(edit(broken,parts,{type:'replace',id}),parts,key).passed).toBe(true)
    }
  }
})

it('keeps both sandbox assemblies separate from the customer and the open chamber',()=>{
  const apply=(a:Action)=>{state=change(state,a,[arm]).state}
  let state=initial()
  apply({type:'edit',edit:{type:'strip'}})
  expect(state.work).toEqual(assembled())
  apply({type:'station',station:'film'})
  apply({type:'transport',op:'back'})
  apply({type:'station',station:'sandbox'})
  apply({type:'edit',edit:{type:'strip'}})
  apply({type:'model',model:'silent'})
  expect(state.work).toEqual(assembled())
  apply({type:'edit',edit:{type:'break',id:arm.id}})
  apply({type:'model',model:'autocord'})
  expect(state.work.broken).toEqual([])
  expect(Object.keys(state.work.loose)).toEqual([arm.id])
  expect(state.other.broken).toEqual([arm.id])
  expect(state.film.open).toBe(true)
  expect(state.tray).toEqual([])
  expect(state.damage).toEqual({})
})

it('only excessive unassisted drag on a stiff lever bends the arm and prevents further travel',()=>{
  const start=initial(),rack={type:'rack',position:111,strain:true} as const
  expect(change(start,{...rack,strain:false},[arm]).state.damage).toEqual({})
  expect(change({...start,lubricated:true},rack,[arm]).state.position).toBe(100)
  const bent=change(start,rack,[arm]).state
  expect(bent.damage.focus).toBe(arm.id)
  expect(change(bent,{type:'rack',position:30}).cue).toBe('blocked')
  const fixed=change(bent,{type:'remedy',failure:'focus'}).state
  expect(change(fixed,{type:'rack',position:30}).state.position).toBe(30)
})

it('a jam blocks the crank and the service test until replacement',()=>{
  const s=change(initial(),{type:'force',failure:'transport',id:arm.id},[arm]).state
  expect(change(s,{type:'test'}).message).toContain('damaged')
  const film=change(s,{type:'station',station:'film'}).state
  const wind={type:'transport',op:'crank'} as const
  expect(change(film,wind).state.film.turns).toBe(0)
  expect(change(change(film,{type:'remedy',failure:'transport'}).state,wind).state.film.turns).toBe(1)
})

it('cycles the shutter with the catch and winding in either order without exposing film',()=>{
  const g=game()
  const hand=(control:'press'|'catch'|'cock'|'hood')=>g.act({type:'handle',control})
  expect(hand('press').message).toMatch(/locked/)
  expect(hand('hood').state.handling.hood).toBe(true)
  expect(hand('cock').state.handling.cocked).toBe(true)
  expect(hand('cock').cue).toBe('blocked')
  expect(hand('press').cue).toBe('blocked')
  expect(g.s.handling.cocked).toBe(true)
  hand('catch')
  expect(hand('press').message).toMatch(/Late return/)
  expect(hand('press').message).toMatch(/at rest/)
  hand('cock')
  expect(hand('press').state.handling.cycles).toBe(2)
  expect(g.s.film.frame).toBe(0)
  expect(g.s.film.turns).toBe(2)
  expect(g.s.inspected||g.s.tested||g.s.complete).toBe(false)
  expect(g.act({type:'reset'}).state).toEqual(initial())
})

it('shares the armed state with transport and preserves the lock when a practice roll is ready',()=>{
  const g=game()
  g.act({type:'station',station:'film'})
  for(const op of ['back','spool','load','thread','crank','crank','back','crank','crank'] as const)
    g.act({type:'transport',op})
  expect(g.s.handling.cocked).toBe(true)
  g.act({type:'station',station:'repair'})
  expect(g.act({type:'handle',control:'press'}).cue).toBe('blocked')
  expect(g.s.film.stroke).toBe('locked')
  g.act({type:'handle',control:'catch'})
  g.act({type:'handle',control:'press'})
  expect(g.s.film).toMatchObject({frame:1,stroke:'free',passed:true})
  expect(g.act({type:'handle',control:'cock'}).cue).toBe('blocked')
  expect(g.s.film.frame).toBe(1)
})

it('supports a complete service without an intake test or mandatory quiz',()=>{
  const g=game()
  g.use('hand','leather')
  g.use('replace','leather')
  g.use('driver','left')
  g.use('driver','right')
  g.use('hand','board')
  g.use('oil','helicoid')
  g.use('hand','lens')
  expect(g.act({type:'handle',control:'speed',value:2}).cue).toBe('blocked')
  g.use('hand','detent')
  g.use('replace','detent')
  g.use('hand','detent')
  g.use('clean','shutter')
  g.act({type:'handle',control:'cock'})
  g.act({type:'handle',control:'catch'})
  expect(g.act({type:'handle',control:'press'}).message).toContain('Crisp')
  g.use('hand','lens')
  g.use('hand','board')
  g.use('driver','right')
  g.use('driver','left')
  g.use('hand','leather')
  g.use('adjust','lever')
  for(const gauge of ['focus','parallax'] as const)g.act({type:'tune',gauge,value:0})
  g.use('clean','lens')
  spots.forEach((_,spot)=>g.act({type:'wipe',spot}))
  expect(g.s.tested).toBe(false)
  expect(g.s.tried).toEqual([])
  expect(g.act({type:'handle',control:'speed',value:42}).cue).toBe('blocked')
  expect(g.act({type:'handle',control:'speed',value:4}).message).toContain('Positive click')
  expect(g.test().cue).toBe('passed')
})

it('dry tests at full strip without certifying other repairs or consuming film',()=>{
  const g=game()
  g.use('hand','leather')
  g.use('driver','left')
  g.use('driver','right')
  g.use('hand','board')
  g.use('hand','lens')
  g.use('hand','detent')
  const apart=g.s
  expect(apart.tray).toHaveLength(6)
  expect(g.test().message).toContain('Late return')
  expect(g.s.tested).toBe(false)
  expect(g.s.handling.cycles).toBe(1)
  expect(g.s.complete).toBe(false)
  g.use('clean','shutter')
  expect(g.test().message).toContain('Crisp return')
  expect(g.s.handling.cycles).toBe(2)
  expect(g.s.film).toBe(apart.film)
  expect(g.s.tray).toBe(apart.tray)
  expect(g.s.complete).toBe(false)
  expect(change({...g.s,damage:{shutter:'SH-001'}},{type:'test'}).cue).toBe('blocked')
  expect(change({...g.s,damage:{body:'BD-001'}},{type:'test'}).cue).toBe('lock')
  expect(change({...g.s,film:{...g.s.film,open:true}},{type:'test'}).cue).toBe('blocked')
})

it('opens, holds, drags and seats the leaves at the matching sound cue',()=>{
  for(const free of [true,false])for(const exposed of [true,false])for(const speed of [1,125,500]){
    const ms=cycleTime(speed,free,exposed)
    const frames=Array.from({length:ms+1},(_,i)=>leafTravel(i,ms,free))
    expect(frames[0]).toBe(0)
    expect(frames[ms]).toBe(0)
    expect(Math.max(...frames)).toBe(1)
    expect(Math.min(...frames)).toBe(0)
    if(!free)expect(leafTravel(ms-300,ms,free)).toBeGreaterThan(.6)
    const state={...initial(),clear:free,tray:exposed?['lens'] as const:[],handling:{...initial().handling,speed}}
    const cues=score({type:'test'},change(state,{type:'test'}))
    expect(cues.some(v=>v.at===ms)).toBe(true)
    const audio=synthesize(cues,24000,11)
    expect(audio.some(v=>Math.abs(v)>.1)).toBe(true)
    expect(audio.every(v=>Number.isFinite(v)&&Math.abs(v)<.8)).toBe(true)
  }
})

it('backs the two screws out in order, then lifts them clear',()=>{
  expect(screwTravel(0,0)).toEqual({angle:0,depth:0,scale:1})
  const turning=screwTravel(.26,0)
  expect(turning.angle).toBeGreaterThan(Math.PI*2)
  expect(turning.depth).toBeGreaterThan(0)
  expect(turning.scale).toBe(1)
  expect(screwTravel(.26,1).depth).toBe(0)
  expect(screwTravel(.5,0).scale).toBeCloseTo(0)
  expect(screwTravel(.76,1)).toEqual(turning)
  expect(screwTravel(1,1).scale).toBeCloseTo(0)
})

it('practice can configure each fault and a clean camera without replacing either assembly or a customer',()=>{
  const sandbox:CameraState={...initial(),station:'sandbox',work:{broken:['FC-001'],loose:{}},other:{broken:['F-CT-001'],loose:{}}}
  const count=(s:CameraState)=>Object.values(checks(s)).filter(pass=>!pass).length
  const clean=service(null,sandbox,{type:'practice',faults:[]},[]).state
  expect(count(clean)).toBe(0)
  expect(service(null,clean,{type:'test'},[]).state.complete).toBe(true)
  for(const f of faults){
    const state=service(null,sandbox,{type:'practice',faults:[f]},[]).state
    expect(state.drill).toEqual([f])
    expect(state.work).toEqual(sandbox.work)
    expect(state.other).toEqual(sandbox.other)
    expect(count(state)).toBe(1)
    expect(service(null,state,{type:'test'},[]).state.complete).toBe(false)
  }
  const ticket=receive(orders[0]!,'master').ticket
  expect(service(ticket,sandbox,{type:'practice',faults:[]},[]).state).toBe(sandbox)
  expect(edit(sandbox.work,[],{type:'restore'})).toEqual(assembled())
})
it('varies mechanical timbre, strength and decay while maintaining the shutter synchronization',()=>{
  const state=initial()
  const a={type:'test'} as const
  const notes=score(a,change(state,a))
  const versions=[1,2,3,4].map(seed=>variation(notes,seed))
  expect(new Set(versions.map(v=>v[0]!.hz)).size).toBe(4)
  expect(new Set(versions.map(v=>v[0]!.level)).size).toBe(4)
  expect(new Set(versions.map(v=>v[0]!.decay)).size).toBe(4)
  for(const v of versions){
    expect(v.map(n=>n.at)).toEqual(notes.map(n=>n.at))
    expect(synthesize(v,12000,12).every(n=>Number.isFinite(n)&&Math.abs(n)<1)).toBe(true)
  }
  const action={type:'transport',op:'back'} as const
  const open=change({...state,station:'film'},action)
  expect(score(action,open)).not.toEqual(score(action,change(open.state,action)))
})
it('keeps the three offline dictionaries aligned, including case text and all named mechanisms',()=>{
  const keys=new Set<string>()
  for(const filename of ['parts','workshop','guide']){
    const rows=readFileSync('src/autocord/locales/'+filename+'.txt','utf8').trim().split(/\r?\n/)
    for(const row of rows){
      const cols=row.split('|')
      expect(cols.length,row).toBe(4)
      expect(cols.every(v=>!!v.trim()),row).toBe(true)
      const key=cols[0]!.toLowerCase()
      expect(keys.has(key),key).toBe(false)
      keys.add(key)
      for(const lang of [1,2,3])expect(translate(cols[0]!,lang)).toBe(cols[lang])
    }
  }
  for(const o of orders)for(const s of [o.title,o.note,o.reply])expect(keys.has(s.toLowerCase())).toBe(true)
  for(const m of Object.values(mechanisms))for(const name of [m.name,...m.requires])expect(keys.has(name.toLowerCase()),name).toBe(true)
})

it('maps every engraved setting to the matching pivot, direction and mechanical stop',()=>{
  for(const key of ['speed','aperture'] as const){
    let s=initial()
    for(const value of settings[key]){
      s=change(s,{type:'handle',control:key,value}).state
      const t=fraction(key,s.handling)
      const a=selectorAngle(key,t)
      const mark=scaleAt({x:.5+.43*Math.cos(a),y:.5+.43*Math.sin(a)})!
      expect(mark.key).toBe(key)
      expect(markedValue(key,mark.t)).toBe(value)
    }
    expect(trackPoint(key,0)[1]).toBeGreaterThan(trackPoint(key,1)[1])
    const stop=change(s,{type:'handle',control:key})
    expect(stop.cue).toBe('blocked')
    expect(stop.state).toBe(s)
  }
  expect(scaleAt({x:.5,y:.5})).toBeUndefined()
  expect(scaleAt({x:.5,y:.07})).toBeUndefined()
})

it('keeps the grab offset along projected control paths, including mirrored and oblique views',()=>{
  for(const side of [-1,1])for(const key of ['speed','aperture','catch','lever'] as const){
    const project=([x,y,z]:[number,number,number])=>({x:120+side*(60*x+z*20),y:180-y*55+z*6})
    const start=project(trackPoint(key,.3))
    const locate=projectedTrack(key,.3,{x:start.x+7,y:start.y-4},project)
    for(const t of [0,.25,.54,.91,1]){
      const pt=project(trackPoint(key,t))
      expect(locate(pt.x+7,pt.y-4)).toBeCloseTo(t,3)
    }
  }
})

it('operates the back directly on the repair bench without changing stations',()=>{
  const s=initial()
  expect(change(s,{type:'transport',op:'back'}).cue).toBe('blocked')
  const r=change(s,{type:'transport',op:'back',direct:true})
  expect(r.state.station).toBe('repair')
  expect(r.state.film.open).toBe(true)
})

it('integrates each simulated centre pulse in microseconds across all marked speeds',()=>{
  for(const speed of settings.speed)for(const clear of [false,true]){
    const p=measure({...initial().handling,speed,cycles:2},clear)
    const step=duration(p)/20000
    let area=0
    for(let i=0;i<20000;i++)area+=step*lightAt(p,step*(i+.5))
    expect(Math.abs(area-p.us)).toBeLessThan(1)
    expect(lightAt(p,-1)).toBe(0)
    expect(lightAt(p,duration(p))).toBe(0)
    if(clear)expect(Math.abs(errorPercent(p))).toBeLessThan(2)
    else expect(errorPercent(p)).toBeGreaterThan(5)
  }
  const h=initial().handling
  const wide=measure({...h,aperture:3.5},true),small=measure({...h,aperture:22},true)
  expect(lightAt(small,550)).toBeGreaterThan(lightAt(wide,550))
  expect(wide.us).toBe(small.us)
  expect(nominal(125)).toBe(8000)
  expect(effective({speed:125,aperture:8,cycle:1,us:8000,stall:0})).toBe('1/125')
})

it('ties optical readings to successful dry cycles independent of the slowed demonstration',()=>{
  const s=initial()
  const test={type:'test',shutterOnly:true,meter:true} as const
  expect(change(s,{type:'test'}).state.readings).toBeUndefined()
  const dirty=change(s,test).state
  const bare=change({...s,tray:['lens']},test).state
  expect(dirty.readings).toEqual(bare.readings)
  expect(dirty.complete).toBe(false)
  const clean=change({...dirty,clear:true},test).state
  expect(clean.readings![1]!.us).toBeLessThan(dirty.readings![0]!.us)
  for(const state of [{...s,film:{...s.film,open:true}},{...s,film:{...s.film,roll:'loaded' as const}},{...s,damage:{shutter:'SH-001'}}]){
    expect(change(state,test).state.readings).toBeUndefined()
  }
  let current=clean
  for(let i=0;i<26;i++)current=change(current,test).state
  expect(current.readings).toHaveLength(20)
  expect(current.readings![0]!.cycle).toBe(9)
  expect(validLog(current.readings)).toBe(true)
  expect(validLog([...current.readings!,dirty.readings![0]])).toBe(false)
  expect(validLog([{...dirty.readings![0],us:'<script>'}])).toBe(false)
  expect(validLog([{...dirty.readings![0],speed:2000}])).toBe(false)
})

it('counts only completed frames from the last second and expires a burst without another render',()=>{
  const log=frameHistory()
  expect(log.read(0)).toEqual({fps:0,samples:0,averageMs:null})
  for(let i=0;i<120;i++)log.add(i*10)
  expect(log.read(1190)).toEqual({fps:100,samples:100,averageMs:10})
  expect(log.read(1690).fps).toBe(50)
  expect(log.read(2190)).toEqual({fps:0,samples:0,averageMs:null})
  log.add(10000)
  expect(log.read(10000)).toEqual({fps:1,samples:1,averageMs:null})
  log.clear()
  expect(log.read(10001).fps).toBe(0)
})
