import {cases,move,receiveTrip,reading,validTrip,type Action as TripAction} from '../src/trip/game'
import {advance,inspection,lessons,nextLesson,startLesson} from '../src/autocord/inspection'
import {expect,it} from 'vitest'
import {orders,levels,receive,service,observe,paperwork,guidance,ready,stageOf,total, type Level} from '../src/autocord/orders'
import {storage,validSave} from '../src/autocord/saves'
import {spots,type Action} from '../src/autocord/simulation'
import type {Component} from '../src/autocord/workspace'

const catalog:Component[]=[{id:'FC-001',name:'Focus arm',family:'Focus'},{id:'BD-001',name:'Cover',family:'Body'}]
function job(level:Level='apprentice',index=0){
  let {ticket:t,camera:s}=receive(orders[index]!,level)
  function act(a:Action){
    const r=service(t,s,a,catalog)
    t=observe(t,s,a,r)
    s=r.state
    return r
  }
  function desk(a:Parameters<typeof paperwork>[2]){t=paperwork(t,s,a)}
  return {act,desk,get t(){return t},get s(){return s}}
}
for(const [index,order] of orders.entries())for(const level of Object.keys(levels) as Level[]){
  it(order.id+' · '+level+' completes from intake through collection',()=>{
    const g=job(level,index)
    const act=(a:Action)=>{const r=g.act(a);expect(r.cue,r.message).not.toBe('blocked');return r}
    expect(stageOf(g.t,g.s)).toBe('Inspection')
    act({type:'test'})
    for(const part of ['lens','leather','lever'] as const)act({type:'use',part})
    act({type:'handle',control:'speed'})
    act({type:'chart',gauge:'focus'})
    act({type:'chart',gauge:'parallax'})
    expect(g.t.observed.slice().sort()).toEqual([...order.faults].sort())
    expect(stageOf(g.t,g.s)).toBe('Diagnosis')
    for(const fault of order.faults)g.desk({type:'mark',fault})
    g.desk({type:'diagnose'})
    expect(stageOf(g.t,g.s)).toBe('Estimate')
    expect(total(g.t)).toBe([145,42,65][index])
    g.desk({type:'approve'})
    expect(stageOf(g.t,g.s)).toBe('Repair')
    for(let n=0;n<35&&!g.s.complete;n++){
      const step=guidance(g.t,g.s)
      expect(validSave({camera:g.s,ticket:g.t},g.t.id)).toBe(true)
      if(step.test){expect(stageOf(g.t,g.s)).toBe('Test');act({type:'test'});continue}
      expect(step.part,step.text).toBeTruthy()
      act({type:'select',tool:step.tool!})
      const r=act({type:'use',part:step.part!})
      if(r.open==='lens')spots.forEach((_,spot)=>act({type:'wipe',spot}))
      if(r.open==='alignment')for(const gauge of ['focus','parallax'] as const)act({type:'tune',gauge,value:0})
    }
    expect(ready(g.s)).toBe(true)
    expect(stageOf(g.t,g.s)).toBe('Collection')
    g.desk({type:'return'})
    expect(g.t.phase).toBe('returned')
    expect(g.act({type:'reset'}).cue).toBe('blocked')
    expect(validSave({camera:g.s,ticket:g.t},g.t.id)).toBe(true)
  })
}

it('requires inspection, a valid diagnosis and approval even when all repairs precede the estimate',()=>{
  const g=job('master',1)
  for(const fault of orders[1]!.faults)g.desk({type:'mark',fault})
  g.desk({type:'diagnose'})
  expect(g.t.phase).toBe('inspect')
  g.act({type:'use',part:'lens'})
  g.desk({type:'mark',fault:'winding'})
  g.desk({type:'diagnose'})
  g.desk({type:'approve'})
  expect(g.t.phase).toBe('inspect')
  g.desk({type:'mark',fault:'winding'})
  g.act({type:'select',tool:'clean'})
  g.act({type:'use',part:'lens'})
  spots.forEach((_,spot)=>g.act({type:'wipe',spot}))
  g.act({type:'select',tool:'adjust'})
  for(const gauge of ['focus','parallax'] as const)g.act({type:'tune',gauge,value:0})
  expect(ready(g.s)).toBe(true)
  expect(g.act({type:'test'}).message).toContain('Shutter only')
  expect(g.s.complete).toBe(false)
  g.desk({type:'diagnose'})
  g.desk({type:'revise'})
  expect(g.t.phase).toBe('inspect')
  g.desk({type:'diagnose'})
  g.desk({type:'approve'})
  g.desk({type:'return'})
  expect(g.t.phase).toBe('approved')
  expect(g.act({type:'test'}).state.complete).toBe(true)
})

it('changes damage protection and assistance in place, preserving existing faults',()=>{
  const g=job()
  const strain:Action={type:'rack',strain:true,position:100}
  const strip:Action={type:'force',id:'BD-001',failure:'body'}
  const bend:Action={type:'force',id:'FC-001',failure:'focus'}
  expect(g.act(strip).cue).toBe('blocked')
  expect(g.act(strain).state.damage).toEqual({})
  g.desk({type:'difficulty',level:'technician'})
  g.desk({type:'hint'})
  expect(g.t.hints).toBe(1)
  g.act(strip)
  expect(g.act(bend).cue).toBe('blocked')
  expect(g.act(strain).state.damage).toEqual({body:'BD-001'})
  g.desk({type:'difficulty',level:'master'})
  expect(g.act(strain).state.damage).toEqual({body:'BD-001',focus:'FC-001'})
  g.desk({type:'hint'})
  expect(g.t.hints).toBe(1)
  g.desk({type:'difficulty',level:'apprentice'})
  g.act({type:'remedy',failure:'body'})
  expect(g.s.damage).toEqual({focus:'FC-001'})
})

it('rejects malformed saves and keeps session data when local storage throws',()=>{
  const {ticket,camera}=receive(orders[0]!,'technician')
  expect(validSave({ticket,camera:{...camera,position:999}},ticket.id)).toBe(false)
  expect(validSave({ticket,camera:{...camera,tray:['board','board']}},ticket.id)).toBe(false)
  const saves=storage(()=>{throw Error('denied')},false)
  saves.save(ticket,camera)
  expect(saves.persistent).toBe(false)
  expect(saves.current()).toEqual({ticket,camera})
})

import {walkIn,walkInId,faults,orderOf} from '../src/autocord/orders'
import {filmAdvice} from '../src/autocord/intake'

it('keeps a deterministic mix of faults and rejects an invalid walk-in save',()=>{
  const types=new Set<string>(),sizes=new Set<number>()
  for(let n=1;n<=9999;n++){
    const o=walkIn(n)
    sizes.add(new Set(o.faults).size)
    o.faults.forEach(f=>types.add(f))
  }
  expect([...types].sort()).toEqual([...faults].sort())
  expect([...sizes].sort()).toEqual([2,3,4,5])
  const save=receive(walkIn(327),'apprentice')
  expect(orderOf(save.ticket).faults.sort()).toEqual(['mismatch','seal','winding'])
  expect(validSave(save,walkInId)).toBe(true)
  expect(validSave({...save,ticket:{...save.ticket,seed:10000}},walkInId)).toBe(false)
  expect(validSave({...save,camera:{...save.camera,extra:undefined}},walkInId)).toBe(false)
  expect(service(save.ticket,save.camera,{type:'reset'},catalog).state).toEqual(save.camera)
})

it('slips under load, keeps the paper stationary and requires rechecking both repairs',()=>{
  const {ticket,camera}=receive(walkIn(327),'technician')
  let s=camera
  function act(a:Action){const r=service(ticket,s,a,catalog);s=r.state;return r.cue}
  expect(act({type:'handle',control:'cock'})).toBe('failed')
  expect(s.handling.cocked).toBe(false)
  act({type:'station',station:'film'})
  const film=(op:Extract<Action,{type:'transport'}>['op'])=>act({type:'transport',op})
  expect(act({type:'maintain',op:'probe'})).toBe('failed')
  expect(act({type:'maintain',op:'seal'})).toBe('blocked')
  film('back');film('spool');film('load');film('thread')
  expect(film('crank')).toBe('failed')
  expect(s.film.marks).toBe(0)
  expect(act({type:'maintain',op:'winding'})).toBe('blocked')
  film('clear');film('back')
  act({type:'maintain',op:'winding'});act({type:'maintain',op:'seal'})
  film('back')
  expect(s.extra).toMatchObject({winding:'new',seal:'new'})
  film('crank');act({type:'maintain',op:'probe'})
  expect(s.extra).toMatchObject({winding:'ok',seal:'ok'})
  expect(s.film.turns).toBe(1)
})

it('can finish varied walk-ins through guidance, including combined faults',()=>{
  for(let seed=1;seed<=400;seed++){
    const order=walkIn(seed)
    let {ticket:t,camera:s}=receive(order,'apprentice')
    function act(a:Action){
      const r=service(t,s,a,catalog)
      if(r.cue==='blocked')throw Error(seed+' '+r.message)
      t=observe(t,s,a,r)
      s=r.state
      if(r.open==='lens')spots.forEach((_,spot)=>act({type:'wipe',spot}))
      if(r.open==='alignment')for(const gauge of ['focus','parallax'] as const)act({type:'tune',gauge,value:0})
    }
    for(let i=0;i<75&&!s.complete;i++){
      if(s.station==='film'){act(filmAdvice(s,t.phase==='inspect')!.action);continue}
      const step=guidance(t,s)
      if(step.test)act({type:'test'})
      else if(step.instrument==='drive')act({type:'rack',position:100})
      else if(step.instrument==='selector')act({type:'handle',control:'speed'})
      else if(step.instrument)act({type:'chart',gauge:step.instrument})
      else if(step.part){act({type:'select',tool:step.tool!});act({type:'use',part:step.part})}
      else if(step.text.includes('Film transport'))act({type:'station',station:'film'})
      else if(t.phase==='inspect'){
        expect(t.observed.slice().sort(),order.title).toEqual(order.faults.slice().sort())
        for(const fault of t.observed)t=paperwork(t,s,{type:'mark',fault})
        t=paperwork(paperwork(t,s,{type:'diagnose'}),s,{type:'approve'})
      }
    }
    expect(paperwork(t,s,{type:'return'}).phase,order.title).toBe('returned')
    expect(validSave({ticket:t,camera:s},walkInId)).toBe(true)
  }
})

for(const level of Object.keys(levels) as Level[]){
  it(level+' · a correct guess cannot quote a hidden walk-in fault',()=>{
    const order=walkIn(327)
    let {ticket:t,camera:s}=receive(order,level)
    const act=(a:Action)=>{
      const r=service(t,s,a,catalog)
      t=observe(t,s,a,r)
      s=r.state
      return r
    }
    const test=act({type:'test'})
    expect(test.message).toMatch(/Shutter only.*Crisp/)
    expect(t.checked).toEqual(['shutter'])
    expect(t.observed).toEqual([])
    for(const fault of order.faults)t=paperwork(t,s,{type:'mark',fault})
    const quote=()=>paperwork(t,s,{type:'diagnose'}).phase
    expect(quote()).toBe('inspect')
    act({type:'station',station:'film'})
    act({type:'transport',op:'crank'})
    act({type:'maintain',op:'probe'})
    expect(quote()).toBe('inspect')
    act({type:'station',station:'repair'})
    expect(act({type:'use',part:'left'}).cue).toBe('blocked')
    expect(quote()).toBe('inspect')
    act({type:'select',tool:'hand'})
    act({type:'use',part:'leather'})
    act({type:'select',tool:'inspect'})
    act({type:'use',part:'left'})
    expect(quote()).toBe('estimate')
  })
}

it('separates chart axes, keeps negative findings and rejects blocked measurements',()=>{
  const g=job('master',1)
  g.act({type:'use',part:'lever'})
  g.act({type:'test'})
  expect(g.t.checked).toEqual(['drive','shutter'])
  expect(g.t.observed).toEqual([])
  g.act({type:'chart',gauge:'focus'})
  expect(g.t.observed).toEqual(['focus'])
  g.act({type:'select',tool:'hand'})
  g.act({type:'use',part:'leather'})
  g.act({type:'select',tool:'driver'})
  g.act({type:'use',part:'left'})
  expect(g.act({type:'chart',gauge:'parallax'}).cue).toBe('blocked')
  expect(g.t.observed).toEqual(['focus'])
  g.act({type:'use',part:'left'})
  g.act({type:'chart',gauge:'parallax'})
  expect(g.t.observed).toEqual(['focus','parallax'])
  expect(validSave({ticket:{...g.t,checked:['drive']},camera:g.s},g.t.id)).toBe(false)
  expect(validSave({ticket:{...g.t,checked:undefined},camera:g.s},g.t.id)).toBe(true)
})

function localFiles(){
  const data=new Map<string,string>()
  let fail=''
  const access=()=>({
    getItem:(key:string)=>data.get(key)??null,
    setItem:(key:string,value:string)=>{
      if(key===fail)throw new Error('full')
      data.set(key,value)
    },
    removeItem:(key:string)=>data.delete(key),
  } as unknown as Storage)
  return {access,data,stop:(id:string)=>{fail='fd.workshop.v1.'+id}}
}

it('adopts old browser slots and keeps a recovery snapshot once per release',()=>{
  const {data,access}=localFiles(),g=job()
  data.set('fd.workshop.v1.'+g.t.id,JSON.stringify({ticket:g.t,camera:g.s}))
  const first=storage(access,false,'one')
  expect(first.previous()?.build).toBe('legacy')
  expect(first.current()?.ticket).toEqual(g.t)
  first.save({...g.t,seconds:21},g.s)
  first.save(null,{...g.s,position:19})
  const second=storage(access,false,'two')
  expect(second.sandbox.position).toBe(19)
  expect(second.current()?.ticket.seconds).toBe(21)
  expect(second.previous()?.build).toBe('one')
  second.save({...g.t,seconds:36},g.s)
  const reopened=storage(access,false,'two')
  expect(reopened.previous()?.jobs[0]?.ticket.seconds).toBe(21)
  expect(reopened.restore(JSON.stringify(reopened.previous()))).toBe(true)
  expect(reopened.current()?.ticket.seconds).toBe(21)
  expect(reopened.previous()?.jobs[0]?.ticket.seconds).toBe(36)
})

it('validates every imported slot, rolls failed writes back and keeps unrelated jobs',()=>{
  const {data,access,stop}=localFiles(),dest=storage(access,false),src=storage(localFiles().access,false)
  const a=job(),b=job('master',1),c=job('technician',2)
  dest.save(a.t,a.s)
  dest.save(c.t,c.s)
  src.save({...a.t,seconds:70},a.s)
  src.save(b.t,b.s)
  const before=new Map(data),file=src.backup(),raw=JSON.stringify(file)
  for(const bad of ['{',{...file,schema:2},{...file,recent:'wrong'},{...file,jobs:[file.jobs[0],file.jobs[0]]},
    {...file,jobs:[file.jobs[0],{ticket:b.t,camera:{...b.s,tray:['lens']}}]}]){
    expect(dest.restore(JSON.stringify(bad))).toBe(false)
  }
  stop(b.t.id)
  expect(dest.restore(raw)).toBe(false)
  expect(data).toEqual(before)
  expect(dest.current()?.ticket.id).toBe(c.t.id)
  expect(dest.jobs.get(a.t.id)?.ticket.seconds).toBe(0)
  stop('')
  expect(dest.restore(raw)).toBe(true)
  const loaded=storage(access,false)
  expect(loaded.jobs.size).toBe(3)
  expect(loaded.jobs.get(a.t.id)?.ticket.seconds).toBe(70)
  expect(loaded.current()?.ticket.id).toBe(b.t.id)
  expect(loaded.jobs.get(c.t.id)?.ticket).toEqual(c.t)
})

it('records one selector check for a sweep through several marked settings',()=>{
  const j=job()
  const before=j.t.actions
  j.act({type:'handle',control:'speed',value:60,drag:'start'})
  j.act({type:'handle',control:'speed',value:30,drag:'continue'})
  j.act({type:'handle',control:'speed',value:15,drag:'continue'})
  expect(j.s.handling.speed).toBe(15)
  expect(j.t.observed).toContain('selector')
  expect(j.t.actions).toBe(before+1)
})

it('Master distinguishes residue, damage and already clean blades without changing a blocked job',()=>{
  const {ticket,camera}=receive(orders[0]!,'master')
  const exposed={...camera,tray:['leather','left','right','board','lens','detent'] as const}
  const action={type:'use',part:'shutter'} as const
  const blocked=service(ticket,{...exposed,tool:'hand'},action,catalog)
  expect(blocked.cue).toBe('blocked')
  expect(blocked.message).toMatch(/Residue/)
  expect(blocked.state.clear).toBe(false)
  const dirty={...exposed,tool:'clean' as const}
  expect(service(ticket,{...dirty,damage:{shutter:'SH-001'}},action,catalog).message).toMatch(/displaced/)
  const clean=service(ticket,dirty,action,catalog)
  expect(clean.state.clear).toBe(true)
  expect(service(ticket,clean.state,action,catalog).message).toBe('Shutter already clean.')
  expect(service(ticket,{...camera,tool:'clean'},action,catalog).message).toMatch(/Check access/)
})

it('training requires actions and a supported diagnosis, then repeats 1/125 on a clean camera',()=>{
  let lesson=startLesson()
  const jobBefore=job('master')
  const original=structuredClone(jobBefore.s)
  expect(nextLesson(lesson)).toBe(lesson)
  expect(advance(lesson,1)).toBe(lesson)
  for(const panel of lessons){
    if(panel.id==='quote'){
      for(const n of [0,2]){
        lesson=advance(lesson,n)
        expect(lesson.wrong).toBe(true)
        expect(nextLesson(lesson)).toBe(lesson)
      }
      lesson=advance(lesson,1)
    }else for(const i of panel.tasks.keys()){
      const result=advance(lesson,i)
      expect(result.wrong,result.feedback).toBe(false)
      expect(result.step).toBe(i+1)
      lesson=result
    }
    if(panel.id==='intake')expect(lesson.feedback).toBe('Finder · Sharp.')
    lesson=nextLesson(lesson)
  }
  expect(lesson.index).toBe(7)
  expect(lesson.camera.complete).toBe(true)
  const log=lesson.camera.readings!
  expect(log.map(p=>p.speed)).toEqual([250,125,125,125])
  expect(log[1]!.us).toBeGreaterThan(9500)
  expect(log[3]!.us).toBeLessThan(8200)
  expect(jobBefore.s).toEqual(original)
  expect(startLesson().camera.clear).toBe(false)
})

it('the sheet exposes only intake evidence and includes two more checks for a walk-in',()=>{
  const g=job('master')
  expect(inspection(g.t)).toHaveLength(8)
  expect(inspection(g.t).every(r=>!r.result&&!r.flagged)).toBe(true)
  g.act({type:'handle',control:'press'})
  expect(inspection(g.t).every(r=>!r.result)).toBe(true)
  g.act({type:'handle',control:'cock'})
  g.act({type:'test'})
  expect(inspection(g.t).filter(r=>r.result).map(r=>[r.id,r.flagged])).toEqual([['winding',false],['shutter',true]])
  expect(inspection(receive(walkIn(1),'master').ticket)).toHaveLength(10)
})

import {careIds,plans,finished,pending,targets} from '../src/autocord/care'
it('keeps optional work separate, requires evidence and approval and validates the saved steps',()=>{
  const g=job('master',2)
  const extra={type:'extra',id:'dust'} as const
  g.desk(extra)
  expect(g.t.extras).toBeUndefined()
  const inspect={type:'care',tool:'inspect',index:0,id:'dust'} as const
  expect(g.act(inspect).cue).toBe('blocked')
  g.act({type:'station',station:'film'})
  g.act({type:'transport',op:'back'})
  expect(g.act(inspect).cue).toBe('inspect')
  expect(g.t.observed).toEqual([])
  g.desk(extra)
  expect(total(g.t)).toBe(12)
  expect(g.act({...inspect,tool:'air'}).cue).toBe('blocked')
  g.desk(extra)
  expect(total(g.t)).toBe(0)
  g.desk(extra)
  g.act({type:'transport',op:'back'})
  g.act({type:'station',station:'repair'})
  g.act({type:'test'})
  g.act({type:'rack',position:100})
  for(const fault of ['drive','shutter'] as const)g.desk({type:'mark',fault})
  g.desk({type:'diagnose'})
  g.desk({type:'approve'})
  expect(g.t.phase).toBe('approved')
  expect(total(g.t)).toBe(77)
  const fixed={...g.s,clear:true,lubricated:true}
  expect(service(g.t,fixed,{type:'test'},catalog).state.complete).toBe(false)
  expect(paperwork(g.t,{...fixed,complete:true},{type:'return'}).phase).toBe('approved')
  g.act({type:'station',station:'film'})
  g.act({type:'transport',op:'back'})
  expect(g.act({...inspect,tool:'brush',index:4}).cue).toBe('blocked')
  expect(g.act({...inspect,tool:'wipe'}).cue).toBe('blocked')
  expect(validSave({ticket:g.t,camera:{...g.s,care:{dust:[1,1]}}},g.t.id)).toBe(false)
  expect(validSave({ticket:g.t,camera:{...g.s,care:{dust:[5]}}},g.t.id)).toBe(false)
  expect(validSave({ticket:{...g.t,extras:['cell']},camera:g.s},g.t.id)).toBe(false)
  for(const index of [2,0,1,4,5,3])g.act({...inspect,index,tool:plans.dust[index]!.tool})
  expect(pending(g.t,g.s)).toBeUndefined()
  expect(service(g.t,{...fixed,care:g.s.care},{type:'test'},catalog).state.complete).toBe(true)
})
it('services all five optional parts without skipping layers, refitting an empty barrel or recharging a required seal',()=>{
  const g=job('master')
  const t={...g.t,phase:'approved' as const,extras:careIds,discovered:careIds,inspected:true,selected:orders[0]!.faults}
  let s={...g.s,film:{...g.s.film,open:true},handling:{...g.s.handling,hood:true},tray:['leather','left','right','board','lens'] as const} as typeof g.s
  for(const id of careIds){
    const plan=plans[id]
    for(let i=0;i<plan.length;i++){
      const index=targets(plan,s.care?.[id]??[]).at(-1)!
      const move={type:'care',id,index,tool:plan[index]!.tool} as const
      const r=service(t,s,move,catalog)
      expect(r.cue,r.message).not.toBe('blocked')
      s=r.state
      expect(service(t,s,move,catalog).cue).toBe('blocked')
      expect(validSave({camera:s,ticket:t},t.id)).toBe(true)
      if(i===0&&id==='cell')expect(service(t,{...s,tool:'hand'},{type:'use',part:'lens'},catalog).cue).toBe('blocked')
    }
    expect(finished(s,id)).toBe(true)
  }
  expect(pending(t,s)).toBeUndefined()
  const leak=receive(walkIn(327),'master')
  expect(service(leak.ticket,{...leak.camera,film:s.film},{type:'care',id:'seal',tool:'inspect',index:0},catalog).cue).toBe('blocked')
})


for(const c of cases)for(const difficulty of Object.keys(levels) as Level[]){
  it(c.id+' · '+difficulty+' requires evidence, approval, service and fresh readings',()=>{
    let s=receiveTrip(c,difficulty)
    const perform=(...actions:TripAction[])=>{
      for(const a of actions){
        const [next,msg]=move(s,a)
        expect(next,msg).not.toBe(s)
        expect(validTrip(next)).toBe(true)
        s=next
      }
    }
    const blocked=(...actions:TripAction[])=>{
      for(const a of actions)expect(move(s,a)[0]).toBe(s)
    }
    blocked('finish','approve','open',c.fault)
    perform('test')
    blocked(c.fault)
    s={...s,lamp:0}
    expect(reading(s).blocked).toBe(c.fault!=='flag')
    perform('test')
    blocked(c.fault==='seal'?'flag':'seal')
    perform(c.fault,'revise',c.fault)
    blocked('open','first','minus')
    perform('approve','test','open')
    expect(s.final).toBe(0)
    blocked('test','return','finish')
    if(c.fault==='meter'){
      blocked('first')
      perform('minus','minus','minus','plus','minus')
    }else{
      blocked('minus')
      perform('second')
      blocked('second')
      perform('first')
    }
    perform('refit','test')
    expect(reading(s).blocked).toBe(true)
    blocked('finish')
    s={...s,lamp:100}
    perform('test','finish','return')
    blocked('open','return','test','hint')
  })
}

it('backs up mixed orders, rejects corrupt Trip jobs and restores Continue after a reload',()=>{
  const {access}=localFiles(),slots=storage(access,false),g=job()
  slots.save(g.t,g.s)
  const trip=receiveTrip(cases[1],'technician')
  slots.saveTrip(trip)
  expect(storage(access,false).currentTrip()).toEqual(trip)
  const copy=storage(localFiles().access,false)
  const backup=slots.backup()
  for(const patch of [{level:'bad'},{phase:'returned'},{final:3},{lamp:-1},{trim:1},{open:true}]){
    expect(copy.restore(JSON.stringify({...backup,trips:[{...trip,...patch}]}))).toBe(false)
    expect(copy.hasProgress()).toBe(false)
  }
  expect(copy.restore(JSON.stringify(backup))).toBe(true)
  expect(copy.currentTrip()).toEqual(trip)
  expect(copy.current()?.ticket).toEqual(g.t)
  copy.save(g.t,g.s)
  expect(copy.currentTrip()).toBeUndefined()
})
