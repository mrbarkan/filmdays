import {careNames,eligible,pending,started,tend,wear,type Care} from './care'
import { seeded } from './surface'
import { change, checks, initial, next, off, spots, type Action, type CameraState, type Part, type Result } from './simulation'
import type { Component } from './workspace'

export const levels={
  apprentice:{name:'Apprentice',description:'Step-by-step guidance, named parts and suggested tools. Damage is prevented.'},
  technician:{name:'Technician',description:'Inspect to identify parts. Ask for hints when stuck. One damaged component at a time.'},
  master:{name:'Master',description:'Work from the service notes and numbered points. All damage and overtravel are active.'},
}
export type Level=keyof typeof levels
export const services={
  optics:['Hazy taking lens','Clean lower glass',15,'Haze on the lower glass.'],
  shutter:['Delayed shutter','Service shutter leaves',35,'The shutter closes late.'],
  selector:['Silent selector','Replace spring detent',20,'No click between settings.'],
  leather:['Cracked covering','Renew front leather',18,'Cracks in the front covering.'],
  drive:['Stiff focus travel','Service focus drive',30,'The focus lever binds.'],
  focus:['Focus error','Calibrate focus',15,'The distance scale and chart disagree.'],
  parallax:['Framing error','Correct parallax',12,'The near target sits off center.'],
  winding:['Slipping advance','Replace winding arm',28,'The crank slips without moving the spool.'],
  seal:['Light leak','Renew back seal',16,'Light enters beside the back.'],
  mismatch:['Mismatched screw','Replace screw set A',8,'A brass screw protrudes in set A.'],
} as const
export type Fault=keyof typeof services
export const faults=Object.keys(services) as Fault[]
export type Order={seed?:number,id:string,model:string,customer:string,title:string,note:string,reply:string,faults:Fault[]}
export const orders:Order[]=[
  {id:'AC–01',model:'Minolta Autocord',customer:'Rosa Almeida',title:'The silent click',
    note:'This was Dad’s camera. The dial stopped clicking, and at slow settings I hear the second sound much too late. There’s a mist on the bottom lens. The focus lever sticks and I keep cutting off the top of our shop sign. Please check the covering too. Keep Dad’s little marks on the body.',
    reply:'There’s that little click again. And you kept the marks by the handle. Dad always held it there.',
    faults:['optics','shutter','selector','leather','drive','focus','parallax']},
  {id:'AC–02',model:'Minolta Autocord',customer:'Theo Martins',title:'Out of register',
    note:'I use this one for close portraits. The lower glass looks cloudy and my near framing is off. I can turn the lever smoothly, but I wonder if I can trust the distances.',
    reply:'The distance marks make sense again. I can finally line up the edge of that chart.',
    faults:['optics','focus','parallax']},
  {id:'AC–03',model:'Minolta Autocord',customer:'Mei Chen',title:'A second too late',
    note:'After a winter in the cupboard, the shutter sounds slow coming back. The settings still click. Please check for anything else that has stiffened up.',
    reply:'That return sounds so much quicker. I hadn’t noticed how stiff the lever had become.',
    faults:['shutter','drive']},
]
export const walkInId='AC–04'
const customers=['Jo Costa','Inez Santos','Ada Lima','Luis Vieira','Eli Carvalho','Toni Alves','Nina Flores','Sam Rocha']
const complaints:Record<Fault,string>={
  optics:'Even in bright light my prints look washed out. I’m losing detail in the shadows.',
  shutter:'I hear a long pause between the shutter clicks.',
  selector:'The dial turns without any stops I can feel.',
  leather:'The covering has begun to split around the front.',
  drive:'The lever catches halfway across the scale.',
  focus:'When I line up a portrait, the wall behind my subject sometimes ends up sharper.',
  parallax:'The near chart never lines up the way I expect.',
  winding:'Sometimes the handle moves and nothing else does.',
  seal:'A pale streak keeps appearing on the same edge of the roll.',
  mismatch:'The last owner said they opened the front with whatever spare hardware they had.',
}
// The sequence and pool order are part of the save format. Only the preview
// picks a random number. Loading and resetting always reconstruct the same job.
export function walkIn(seed:number):Order{
  const random=seeded(Math.imul(seed,2654435761))
  const pool=[...faults], count=2+Math.floor(random()*4)
  const pick=<T>(values:T[])=>Math.floor(random()*values.length)
  const issues=Array.from({length:count},()=>pool.splice(pick(pool),1)[0]!)
  const note=complaints[issues[0]!]+' '+(count>2?complaints[issues[1]!]+' ':'')+(issues.slice(count>2?2:1).includes('mismatch')?'Someone already worked on the front. Could you check what they did?':'Please check the rest while it’s on the bench.')
  return {id:walkInId,seed,model:'Minolta Autocord',customer:customers[pick(customers)]!,
    title:'Walk-in #'+String(seed).padStart(4,'0'),note,faults:issues,
    reply:'Thanks for checking the whole camera. I’d have missed that extra problem.'}
}
export type Ticket={
  otherFinding?:string
  discovered?:Care[],extras?:Care[]
  seed?:number
  id:string,level:Level,phase:'inspect'|'estimate'|'approved'|'returned',
  checked?:Fault[],observed:Fault[],selected:Fault[],identified:Part[],inspected:boolean,
  hints:number,actions:number,seconds:number,
}
export const orderOf=(ticket:Ticket)=>ticket.id===walkInId?walkIn(ticket.seed!):orders.find(o=>o.id===ticket.id)!
export function receive(order:Order,level:Level):{camera:CameraState,ticket:Ticket}{
  const has=(fault:Fault)=>order.faults.includes(fault)
  const camera=initial()
  if(order.id!=='TRAIN')camera.care=wear(order)
  if(!has('optics'))camera.cleaned=spots.map((_,i)=>i)
  if(!has('leather'))camera.renewed=['leather']
  if(!has('selector'))camera.renewed=[...camera.renewed,'detent']
  camera.clear=!has('shutter')
  camera.lubricated=!has('drive')
  if(!has('focus'))camera.focus=0
  if(!has('parallax'))camera.parallax=0
  if(order.seed){
    camera.extra={seal:has('seal')?'bad':'ok',winding:has('winding')?'bad':'ok',mismatch:has('mismatch')}
    const error=(n:number)=>(n%2?-1:1)*(2+n%7)
    if(has('focus'))camera.focus=error(order.seed)
    if(has('parallax'))camera.parallax=error(Math.floor(order.seed/7))
  }
  return {camera,ticket:{seed:order.seed,id:order.id,level,phase:'inspect',checked:[],observed:[],selected:[],identified:[],inspected:false,hints:0,actions:0,seconds:0}}
}
export function stageOf(t:Ticket,s:CameraState){
  if(t.phase==='returned')return 'Returned'
  if(s.complete)return 'Collection'
  if(t.phase==='estimate')return 'Estimate'
  if(t.phase==='approved')return ready(s)&&!pending(t,s)?'Test':'Repair'
  return t.inspected?'Diagnosis':'Inspection'
}
export const ready=(s:CameraState)=>!s.tray.length&&Object.values(checks(s)).every(Boolean)&&!Object.keys(s.damage).length
export const total=(t:Ticket)=>(t.extras??[]).reduce((sum,id)=>sum+careNames[id][2],0)+t.selected.reduce((sum,key)=>sum+services[key][2],0)
export const correct=(t:Ticket)=>{
  const needed=orderOf(t).faults
  return needed.length===t.selected.length&&needed.every(f=>t.selected.includes(f))
}
// A correct guess alone cannot justify a quote. Prior estimates remain valid.
export const supported=(t:Ticket)=>t.selected.every(f=>t.observed.includes(f))
export function diagnosisProblem(t:Ticket){
  if(!t.inspected)return 'Inspect the camera or run a test before diagnosing it.'
  if(!supported(t))return 'A proposed repair has no supporting observation. Check your intake findings.'
  if(t.observed.some(id=>!t.selected.includes(id)))return 'Review the unrecorded findings marked ! on the inspection sheet.'
  if(!correct(t))return 'Open the inspection sheet and check the rows marked ○.'
  return ''
}
export type DeskAction={type:'note',value:string}|{type:'extra',id:Care}|{type:'mark',fault:Fault}|{type:'diagnose'|'revise'|'approve'|'return'|'hint'}|{type:'difficulty',level:Level}
export function paperwork(t:Ticket,s:CameraState,a:DeskAction):Ticket{
  if(t.phase==='returned')return t
  switch(a.type){
    case 'difficulty':return {...t,level:a.level}
    case 'hint':return t.level==='technician'?{...t,hints:t.hints+1}:t
    case 'note':return {...t,otherFinding:a.value.slice(0,300)}
    case 'extra':{
      if(t.phase!=='inspect'||!t.discovered?.includes(a.id)||!eligible(t,s,a.id))return t
      const list=t.extras??[]
      return {...t,extras:list.includes(a.id)?list.filter(id=>id!==a.id):[...list,a.id]}
    }
    case 'mark':
      if(t.phase!=='inspect')return t
      return {...t,selected:t.selected.includes(a.fault)?t.selected.filter(x=>x!==a.fault):[...t.selected,a.fault]}
    case 'diagnose':return t.phase==='inspect'&&!diagnosisProblem(t)?{...t,phase:'estimate'}:t
    case 'revise':return t.phase==='estimate'?{...t,phase:'inspect'}:t
    case 'approve':return t.phase==='estimate'&&correct(t)?{...t,phase:'approved'}:t
    case 'return':return t.phase==='approved'&&s.complete&&!pending(t,s)&&ready(s)&&!s.film.open&&s.film.roll==='empty'?{...t,phase:'returned'}:t
  }
}

// The intake record retains the original observations after a repair or undo.
const areas:Partial<Record<Part,Fault>>={
  left:'mismatch',leather:'leather',lens:'optics',shutter:'shutter',
  detent:'selector',helicoid:'drive',lever:'drive',
}
export const cleanReadings:Record<Fault,string>={
  optics:'Lower glass clear.',shutter:'Shutter returns on time.',selector:'Positive click at each stop.',
  leather:'Front covering intact.',drive:'Full focus travel.',focus:'Far target centered.',
  parallax:'Near target centered.',winding:'Crank engaged.',seal:'Chamber stays dark.',mismatch:'Screw heads match.',
}
export const examined=(t:Ticket)=>t.checked??t.observed
export function notes(t:Ticket){
  return examined(t).map(f=>t.observed.includes(f)?services[f][3]:cleanReadings[f])
}
export function observe(t:Ticket,s:CameraState,a:Action,r:Result):Ticket{
  if(t.phase==='returned'||r.cue==='blocked'||a.type==='station'||a.type==='select'||a.type==='model'||s.station==='sandbox')return t
  if(a.type==='care'){
    const found=t.discovered??[]
    return {...t,actions:t.actions+1,discovered:a.tool==='inspect'&&!found.includes(a.id)?[...found,a.id]:found}
  }
  // Do not allocate sets, regenerate a walk-in or rebuild the journal on
  // each intermediate sample of a continuous motion.
  if(a.type==='handle'&&a.drag==='continue')return t
  if(a.type==='rack'&&(a.position<=55||examined(t).includes('drive')||r.state.damage.focus))return t
  const checked=new Set(examined(t)),identified=new Set(t.identified)
  const record=(...items:Fault[])=>items.forEach(f=>checked.add(f))
  if(a.type==='use'){
    if(s.tool==='inspect')identified.add(a.part)
    const area=areas[a.part]
    if(area&&(s.tool==='inspect'||s.tool==='replace'||s.tool==='clean'||s.tool==='oil'))record(area)
    if(a.part==='lever'&&s.tool==='adjust')record('focus','parallax')
  }
  if(a.type==='chart'||a.type==='tune')record(a.gauge)
  if(a.type==='wipe')record('optics')
  if(a.type==='test')record('shutter')
  if(a.type==='maintain')record(a.op==='probe'?'seal':a.op)
  if(a.type==='transport'&&a.op==='crank'||a.type==='handle'&&a.control==='cock')record('winding')
  if(a.type==='rack')record('drive')
  if(a.type==='handle'){
    if(a.control==='press')record('shutter')
    if(a.control==='speed'||a.control==='aperture')record('selector')
    if(a.control==='hood'&&r.state.handling.hood&&s.position===35)record('focus','parallax')
  }
  const needed=orderOf(t).faults
  const inspected=t.inspected||a.type==='use'&&s.tool==='inspect'||checked.size>0
  const count=['test','chart','use','handle','transport','remedy','maintain'].includes(a.type)
  return {...t,identified:[...identified],checked:[...checked],observed:[...checked].filter(f=>needed.includes(f)),inspected,actions:t.actions+Number(count)}
}
export function service(t:Ticket|null,s:CameraState,a:Action,catalog:Component[]):Result{
  if(a.type==='practice'){
    if(t||s.station!=='sandbox'||a.faults.some(f=>!faults.includes(f)))return {state:s,cue:'blocked',message:'Open Sandbox from the main menu.'}
    const {camera}=receive({...orders[0]!,seed:1,faults:a.faults},'apprentice')
    return {state:{...camera,care:undefined,drill:a.faults,work:s.work,other:s.other,sandboxModel:s.sandboxModel},message:'Practice camera ready.',cue:'selected'}
  }
  if(!t)return change(s,a,catalog)
  const block=(message:string):Result=>({state:s,message,cue:'blocked'})
  if(t.phase==='returned')return block('Order returned.')
  if(a.type==='reset')return {state:receive(orderOf(t),t.level).camera,message:'Order restarted.',cue:'selected'}
  if(s.complete&&s.station!=='sandbox'&&a.type!=='station')return block('Ready for collection.')
  if(a.type==='care')return tend(t,s,a)
  if(a.type==='use'&&a.part==='lens'&&s.tool==='hand'&&started(s,'cell'))return block('Reassemble the lens module on the detail bench first.')
  if(started(s,'screen')&&(a.type==='chart'||a.type==='handle'&&a.control==='hood'))return block('Fit the focusing screen first.')
  if(started(s,'seal')&&a.type==='transport'&&['clear','back','load'].includes(a.op))return block('Fit all four seal strips first.')
  if(a.type==='force'){
    if(t.level==='apprentice')return block('Apprentice protection · No damage.')
    if(t.level==='technician'&&Object.keys(s.damage).length)return block('Replace the damaged part before applying more force.')
  }
  if(a.type==='rack'&&t.level!=='master')a={...a,strain:false}
  if(a.type==='test'&&t.phase!=='approved')a={...a,shutterOnly:true}
  const result=change(s,a,catalog)
  if(result.state.complete&&!s.complete){
    if(pending(t,s))return {...result,state:{...result.state,complete:false},cue:'failed',message:'Finish the approved work on the detail bench.'}
    return {...result,message:'All checks passed. Ready for '+orderOf(t).customer+'.'}
  }
  if(result.open==='diagnosis')return {...result,open:undefined}
  if(t.level==='master'&&result.cue==='blocked'&&a.type==='use'){
    if(a.part==='shutter'&&off(s,'lens')){
      if(s.damage.shutter)return block('A displaced leaf prevents the shutter from closing.')
      if(s.clear)return block('Shutter already clean.')
      return block('Residue slows the overlapping shutter leaves.')
    }
    return block('No movement. Check access and tool choice.')
  }
  return result
}
export function guidance(t:Ticket,s:CameraState):ReturnType<typeof next>{
  if(s.complete)return {text:'Open Work order to return the camera.'}
  if(Object.keys(s.damage).length)return next(s)
  if(t.phase==='estimate')return {text:'Open Work order to confirm the estimate.'}
  if(t.phase==='inspect'){
    const missing=orderOf(t).faults.filter(f=>!t.observed.includes(f))
    if(!missing.length)return {text:'Open Work order to record your diagnosis.'}
    if(!t.inspected&&!s.tray.length)return {text:'Press T to time the shutter, or inspect any part.',test:true}
    if(missing.includes('optics'))return {text:'Inspect the taking lens for haze.',part:'lens',tool:'inspect'}
    if(missing.includes('leather'))return {text:'Inspect the front leather for wear.',part:'leather',tool:'inspect'}
    if(missing.includes('shutter'))return {text:'Press T to listen for a late shutter return.',test:true}
    if(missing.includes('drive'))return {text:'Open Instruments and run the travel gauge.',instrument:'drive'}
    if(missing.includes('selector'))return off(s,'board')?{text:'Refit the cover to test the dial, or inspect the exposed detent.'}:{text:'Change Speed and listen for a positive click.',instrument:'selector'}
    if(missing.includes('focus')||missing.includes('parallax')){
      if(off(s,'left')||off(s,'right'))return {text:'Refit the lens and secure the cover for the alignment chart.'}
      return missing.includes('focus')?{text:'Measure the far target in Instruments.',instrument:'focus'}:
        {text:'Measure the near target in Instruments.',instrument:'parallax'}
    }
    if(missing.includes('winding')||missing.includes('seal'))return {text:'Open Film transport to check the crank and light seal.'}
    if(missing.includes('mismatch')){
      if(!off(s,'leather'))return {text:'Use Hand to lift the leather and check for an earlier repair.',tool:'hand',part:'leather'}
      return {text:'Inspect screw set A for mismatched hardware.',tool:'inspect',part:'left'}
    }
  }
  if(pending(t,s))return {text:'Finish the approved work on the detail bench.'}
  // The customer diagnosis replaces the practice bench's single-fault quiz.
  return next({...s,diagnosed:true,tested:true})
}
