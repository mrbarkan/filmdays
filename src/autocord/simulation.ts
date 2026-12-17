import type {CareAction,CareState} from './care'
import type { Fault } from './orders'
import { defective, type Intake, type Procedure } from './intake'
import { capacity,measure,type Pulse } from './photocell'
import { atRest, finderReading, settings, speedName, type Handling, type Control } from './handling'
import { assembled, edit, type Component, type Assembly, type Edit } from './workspace'
import { emptyFilm, operate, type Operation, type Film } from './transport'
// The component families have sources in docs/AUTOCORD_RESEARCH.md.
// This puzzle's access groups, parts exchange and unitless checks are invented.
export const tools = {
  inspect:'Inspect', driver:'Driver', hand:'Hand', clean:'Clean',
  oil:'Lubricate', replace:'Replace', adjust:'Adjust',
} as const
export const parts = {
  leather:'Front leather', left:'Screws A', right:'Screws B', board:'Front cover',
  lens:'Taking lens', viewing:'Viewing lens', shutter:'Leaf shutter', detent:'Detent',
  helicoid:'Helicoid', lever:'Focus lever',
} as const
export type Tool = keyof typeof tools
export type Part = keyof typeof parts
export const slots = ['leather','left','right','board','lens','detent'] as const
export type Slot = typeof slots[number]
export const spots = [[27,30],[63,20],[47,47],[76,54],[57,78],[22,64]] as const
export type Gauge = 'focus' | 'parallax'
export type Finding = 'blades'|'spring'|'glass'
export type Station='repair'|'drive'|'film'|'sandbox'
export type Failure='focus'|'transport'|'shutter'|'optics'|'body'
export const failures={focus:'Bent focus arm',transport:'Jammed winder',shutter:'Displaced shutter leaf',optics:'Cracked glass',body:'Stripped fastener'} as const
export type CameraState = {
  care?:CareState
  drill?:readonly Fault[]
  extra?:Intake
  handling:Handling
  readings?:readonly Pulse[]
  station:Station
  sandboxModel:Model
  other:Assembly
  work:Assembly
  damage:Partial<Record<Failure,string>>
  film:Film
  position:number
  tool: Tool
  inspected: boolean
  tested: boolean
  diagnosed: boolean
  tried: readonly Finding[]
  tray: readonly Slot[]
  renewed: readonly ('detent'|'leather')[]
  cleaned: readonly number[]
  clear: boolean
  lubricated: boolean
  focus: number
  parallax: number
  complete: boolean
}
export type Model='autocord'|'silent'
export type Action = CareAction
  | {type:'handle',control:Control,value?:number,drag?:'start'|'continue',meter?:boolean}
  | {type:'practice',faults:Fault[]}
  | {type:'model',model:Model}
  | {type:'edit',edit:Edit}
  | {type:'force',failure:Failure,id:string}
  | {type:'remedy',failure:Failure}
  | {type:'history'}
  | {type:'station',station:Station}
  | {type:'maintain',op:Procedure}
  | {type:'transport',op:Operation,direct?:boolean}
  | {type:'rack',position:number,strain?:boolean}
  | {type:'select'; tool:Tool}
  | {type:'use'; part:Part}
  | {type:'diagnose'; finding:Finding}
  | {type:'wipe'; spot:number}
  | {type:'tune'; gauge:Gauge; value:number}
  | {type:'chart'; gauge:Gauge}
  | {type:'test'; shutterOnly?:boolean,meter?:boolean}
  | {type:'reset'}
type Cue = 'selected'|'inspect'|'remove'|'unlock'|'attach'|'lock'|'adjust'|'passed'|'failed'|'blocked'
export type Result = {state:CameraState; message:string; cue:Cue; open?:'lens'|'alignment'|'diagnosis'}
export const clamp = (v:number,min:number,max:number) => Math.max(min,Math.min(max,v))
export function initial(): CameraState {
  return {handling:atRest(),station:'repair',sandboxModel:'autocord',other:assembled(),work:assembled(),damage:{},film:emptyFilm(),position:12,tool:'inspect', inspected:false, tested:false, diagnosed:false, tried:[], tray:[], renewed:[],
    cleaned:[], clear:false, lubricated:false, focus:-5, parallax:4, complete:false}
}
export const off = (s:CameraState,p:Part) => s.tray.some(id=>id===p)
// Applied only to accepted actions. Both the renderer and the audio engine
// consume this event, including the automatic check after cleaning.
export function cyclesShutter(a:Action,s:CameraState){
  return a.type==='test'||a.type==='handle'&&a.control==='press'||
    a.type==='transport'&&a.op==='release'||a.type==='use'&&a.part==='shutter'&&s.tool==='clean'
}
export function visible(s:CameraState,p:Part){
  if(off(s,p))return false
  if(p==='left'||p==='right')return off(s,'leather')
  if(p==='detent'||p==='shutter')return off(s,'lens')
  if(p==='helicoid')return off(s,'board')
  if(p==='lever')return !off(s,'board')
  return true
}
export const secured = (s:CameraState) => !off(s,'board') && !off(s,'left') && !off(s,'right')
export const glassClean = (s:CameraState) => s.cleaned.length===spots.length
export const clickRestored = (s:CameraState) => s.renewed.includes('detent') && !off(s,'detent')
export function checks(s:CameraState) {
  return {
    'Taking lens':glassClean(s)&&!s.damage.optics, 'Shutter':s.clear&&!s.damage.shutter, 'Selector click':clickRestored(s),
    'Leather':s.renewed.includes('leather') && !off(s,'leather'),
    'Focus lever':s.lubricated && s.focus===0&&!s.damage.focus, 'Parallax':s.parallax===0,
    ...(s.extra?{'Light seal':s.extra.seal==='ok','Advance':s.extra.winding==='ok'&&!s.damage.transport,'Fasteners':!s.extra.mismatch&&secured(s)}:{}),
  }
}
type Step = {text:string; instrument?:'drive'|'selector'|'focus'|'parallax'; tool?:Tool; part?:Part; test?:true}
export function next(s:CameraState): Step {
  if(Object.keys(s.damage).length)return {text:'Replace the damaged part or undo before testing.'}
  if(s.complete)return {text:'All checks passed. Service complete.'}
  if(!s.tray.length&&!s.tested&&!s.clear&&!s.lubricated&&!s.cleaned.length&&!s.renewed.length){
    if(!s.inspected)return {text:'Try the controls or inspect the front cover.',tool:'inspect',part:'board'}
    return {text:'Try the shutter or run a bench test.',test:true}
  }
  if(s.extra?.mismatch){
    if(!off(s,'leather'))return {text:'Lift the front leather with Hand to reach screws A.',part:'leather',tool:'hand'}
    if(!off(s,'left'))return {text:'Use Driver to lift the mismatched set A.',part:'left',tool:'driver'}
    return {text:'Use Replace on set A in the tray.',part:'left',tool:'replace'}
  }
  if(s.extra&&(s.extra.seal!=='ok'||s.extra.winding!=='ok'))return {text:'Open Film transport to check the light seal and winding arm.'}
  if(!glassClean(s))return {text:'Use Clean on the taking lens'+(off(s,'lens')?' in the tray.':'. Wipe each mark.'),tool:'clean',part:'lens'}
  if(!s.clear || !s.lubricated || !clickRestored(s)){
    if(!off(s,'leather'))return {text:s.renewed.includes('leather')?'Use Hand to lift the front leather.':'Use Hand to lift the cracked front leather.',tool:'hand',part:'leather'}
    if(!off(s,'left'))return {text:off(s,'right')?'Use Driver on screws A.':'Use Driver on either set of screws.',tool:'driver',part:'left'}
    if(!off(s,'right'))return {text:'Use Driver on screws B.',tool:'driver',part:'right'}
    if(!off(s,'board'))return {text:'Use Hand to lift the front cover.',tool:'hand',part:'board'}
    if(!s.clear || !clickRestored(s)){
      if(!off(s,'lens'))return {text:'Use Hand to lift the taking lens into the tray.',tool:'hand',part:'lens'}
      if(!s.drill&&!s.diagnosed&&!clickRestored(s)&&!off(s,'detent'))return {text:'Inspect the leaf shutter. Compare the two faults.',tool:'inspect',part:'shutter'}
      if(!s.clear)return {text:'Use Clean to free the shutter leaves.',tool:'clean',part:'shutter'}
      if(!clickRestored(s)&&!off(s,'detent'))return {text:'Use Hand to lift the worn detent.',tool:'hand',part:'detent'}
      if(!s.renewed.includes('detent'))return {text:'Use Replace on the detent in the tray.',tool:'replace',part:'detent'}
      return {text:'Use Hand on the tray to fit the new detent.',tool:'hand',part:'detent'}
    }
    if(!s.lubricated)return {text:'Use Lubricate on the focus helicoid.',tool:'oil',part:'helicoid'}
  }
  if(off(s,'lens'))return {text:'Use Hand to refit the taking lens.',tool:'hand',part:'lens'}
  if(off(s,'board'))return {text:'Use Hand to refit the front cover.',tool:'hand',part:'board'}
  for(const part of ['left','right'] as const)if(off(s,part))return {text:'Use Driver to refit '+parts[part].toLowerCase()+'.',tool:'driver',part}
  if(!s.renewed.includes('leather')){
    if(!off(s,'leather'))return {text:'Use Hand to lift the worn leather.',tool:'hand',part:'leather'}
    return {text:'Use Replace on the leather in the tray.',tool:'replace',part:'leather'}
  }
  if(off(s,'leather'))return {text:'Use Hand to fit the new front leather.',tool:'hand',part:'leather'}
  if(s.focus || s.parallax)return {text:'Use Adjust on the focus lever to check both targets.',tool:'adjust',part:'lever'}
  return {text:'Run the final bench test to sign off.',test:true}
}
function condition(s:CameraState,p:Part):string {
  switch(p){
    case 'left':return s.extra?.mismatch?'An oversized brass screw sits proud in set A.':'The heads match the seats in the cover.'
    case 'board':return 'Front cover inspected. It carries the control scales.'
    case 'viewing':return 'Upper lens · Sends light to the finder via a mirror.'
    case 'lens':return glassClean(s)?'Taking lens clear. This lens forms the image on film.':'Lower lens · Haze on the film side of the optical pair.'
    case 'detent':return s.renewed.includes('detent')?'Fresh spring and pin.':'The detent pin has lost its spring pressure.'
    case 'leather':return s.renewed.includes('leather')?'New covering, no cracks.':'Cracked leather covers the screws.'
    case 'shutter':return s.clear?'Leaves return freely.':'Residue slows the overlapping shutter leaves.'
    case 'helicoid':return s.lubricated?'The threaded focus drive moves freely.':'The threaded drive resists the focus lever.'
    case 'lever':return s.lubricated?'Lever moves freely. Check alignment against the chart.':'The lever resists near the end of its travel.'
    default:return parts[p]+(off(s,p)?' in the tray.':' hold the outer cover.')
  }
}
export function change(s:CameraState,a:Action,catalog:readonly Component[]=[]):Result {
  function fired(handling:Handling){
    const attached=(a.type==='handle'||a.type==='test')&&a.meter
    if(!attached||s.film.open||s.film.roll!=='empty')return {handling}
    const readings=[...(s.readings??[]),measure(handling,s.clear)].slice(-capacity)
    return {handling,readings}
  }
  const ok = (patch:Partial<CameraState>,message:string,cue:Cue='adjust',open?:Result['open']):Result =>
    ({state:{...s,...patch},message,cue,open})
  const block = (message:string):Result => ({state:s,message,cue:'blocked'})
  if(a.type==='care')return block('Open the detail bench.')
  if(a.type==='reset')return ok(initial(),'New work order.','selected')
  if(a.type==='station')return ok({station:a.station},a.station==='repair'?'Back at the repair bench.':'Mechanism selected.','selected')
  if(a.type==='model'){
    if(s.station!=='sandbox'||a.model===s.sandboxModel)return block('Select another sandbox camera.')
    return ok({sandboxModel:a.model,other:s.work,work:s.other},'Camera selected.','selected')
  }
  if(a.type==='edit'){
    if(s.station!=='sandbox')return block('Open Sandbox first.')
    const work=edit(s.work,catalog,a.edit)
    if(work===s.work)return block('No change to the selected part.')
    const e=a.edit
    return ok({work},e.type==='break'?'Part deformed. Replace it or undo.':e.type==='replace'?'Replacement fitted.':
      e.type==='restore'?'Assembly restored.':e.type==='strip'?'All parts moved to the tray.':e.type==='fit'?'Parts returned to their seats.':
      e.type==='move'&&e.position?'Part detached.':'Part seated.',e.type==='break'?'failed':'attach')
  }
  if(s.station==='sandbox')return block('Use the sandbox controls.')
  if(a.type==='force'){
    if(s.complete)return block('Use Sandbox after sign-off.')
    if(s.damage[a.failure])return block('Already damaged. Replace or undo.')
    if(!catalog.some(p=>p.id===a.id))return block('Select a component.')
    return ok({damage:{...s.damage,[a.failure]:a.id}},failures[a.failure]+'. Replace or undo.','failed')
  }
  if(a.type==='remedy'){
    if(!s.damage[a.failure])return block('Part intact.')
    const damage={...s.damage}
    delete damage[a.failure]
    return ok({damage},'Replacement fitted.','attach')
  }
  if(a.type==='rack'){
    if(s.damage.focus)return block('Bent focus arm. Replace or undo.')
    if(!Number.isFinite(a.position)||s.station==='film')return block('Select Focus drive to move the lever.')
    if(a.strain&&!s.lubricated&&a.position>90){
      const arm=catalog.find(p=>p.name==='Focus arm')
      if(arm)return ok({position:55,damage:{...s.damage,focus:arm.id}},'Bent focus arm. Replace or undo.','failed')
    }
    const position=clamp(Math.round(a.position),0,s.lubricated?100:55)
    const reading=finderReading(position,s.focus,s.parallax)
    return ok({position},position<a.position&&!s.lubricated?'Stiff travel. Service the helicoid before moving closer.':s.handling.hood?'Finder · '+reading.detail+'.':'Focus lever moved.','selected')
  }
  if(a.type==='maintain'){
    const e=s.extra
    if(!e||s.station!=='film')return block('Select Film transport on a walk-in order.')
    if(s.film.roll!=='empty')return block('Remove or reset the practice roll first.')
    if(a.op==='probe'){
      if(s.film.open)return block('Latch the back for the light test.')
      if(defective(e.seal))return ok({extra:{...e,seal:'found'}},'Light enters at the side of the back. Seal split.','failed')
      return ok({extra:{...e,seal:'ok'}},'Dark chamber. Light seal passed.','lock')
    }
    if(!s.film.open)return block('Open the empty back first.')
    if(e[a.op]!=='found')return block(a.op==='seal'?'Run the light check first.':'Check the advance with the crank first.')
    return ok({extra:{...e,[a.op]:'new'}},a.op==='seal'?'Seal fitted. Close the back and check again.':'Arm fitted. Wind once to check engagement.','attach')
  }
  const slip=()=>ok({extra:{...s.extra!,winding:'found'}},'Winding arm slips. The spool stays still.','failed')
  if(a.type==='transport'){
    if(s.station!=='film'&&!(a.direct&&s.station==='repair'))return block('Select Film transport first.')
    if(s.damage.transport&&a.op==='crank')return block('Jammed winder. Replace or undo.')
    const r=operate(s.film,a.op)
    if(r.blocked)return block(r.message)
    if(a.op==='crank'&&s.extra){
      if(defective(s.extra.winding))return slip()
      if(s.extra.winding==='new')return ok({film:r.film,handling:{...s.handling,cocked:r.film.roll==='empty'||r.film.stroke==='locked'},extra:{...s.extra,winding:'ok'}},'Arm engaged. Advance passed.','lock')
    }
    const cocked=r.film.roll==='empty'?a.op==='crank'||a.op!=='clear'&&s.handling.cocked:r.film.stroke==='locked'
    return ok({film:r.film,handling:{...s.handling,cocked}},r.message,a.op==='back'?(r.film.open?'unlock':'lock'):a.op==='unload'?'remove':a.op==='release'?'lock':'attach')
  }
  if(s.station!=='repair')return block('Return to Repair for service actions.')
  if(a.type==='handle'){
    const h=s.handling,f=s.film
    const set=(patch:Partial<Handling>,message:string,cue:Cue='adjust')=>ok({handling:{...h,...patch}},message,cue)
    switch(a.control){
      case 'hood':return set({hood:!h.hood},h.hood?'Finder folded.':'Finder · '+finderReading(s.position,s.focus,s.parallax).detail+' at the test chart.',h.hood?'lock':'unlock')
      case 'catch':return set({locked:!h.locked},h.locked?'Release unlocked.':'Release locked.',h.locked?'unlock':'lock')
      case 'aperture':case 'speed':{
        const k=a.control,values=settings[k]
        const value=a.value??values[values.indexOf(h[k])+1]
        if(value===undefined)return block('End stop. Drag back to a lower setting.')
        if(!values.includes(value))return block('Choose a marked setting.')
        if(off(s,'board'))return block('The setting levers are on the removed cover.')
        const name=k==='speed'?speedName(value):'f/'+value
        return set({[k]:value},name+(clickRestored(s)?' · Positive click.':' · No click between stops.'),clickRestored(s)?'lock':'selected')
      }
      case 'cock':{
        if(s.damage.transport)return block('Jammed winder. Replace or undo.')
        if(h.cocked)return block('Already cocked. Press the release.')
        if(f.roll!=='empty')return block('Use Film transport to advance the practice roll.')
        if(defective(s.extra?.winding))return slip()
        return ok({handling:{...h,cocked:true},film:{...f,turns:f.turns+1}},'Shutter cocked. Release '+(h.locked?'locked.':'ready.'),'lock')
      }
      case 'press':{
        if(h.locked)return block('Release locked. Turn the collar to unlock.')
        if(!h.cocked)return block('Shutter at rest. Wind to cock it.')
        if(s.damage.shutter)return block('Displaced shutter leaf. Replace or undo.')
        const film=f.stroke==='locked'?operate(f,'release').film:f
        return ok({film,...fired({...h,cocked:false,cycles:h.cycles+1})},
          speedName(h.speed)+' · '+(s.clear?'Crisp return.':'Late return. The leaves drag.'),s.clear?'lock':'failed')
      }
    }
  }
  if(s.complete)return block('Service complete. Reset to start again.')
  if(a.type==='select')return ok({tool:a.tool},tools[a.tool]+' selected.','selected')
  if(a.type==='chart'){
    if(s.damage.focus||s.damage.optics)return block('Replace damaged optical or focus parts before measuring.')
    if(off(s,'lens')||!secured(s))return block('Refit the lens and secure the front cover for the chart.')
    const offset=s[a.gauge]
    const axis=a.gauge==='focus'?'Far target · Focus':'Near target · Height'
    return ok({},axis+(offset?' offset '+(offset>0?'+':'')+offset+' divisions.':' centered.'),'inspect')
  }
  if(a.type==='test'){
    const shutterOnly=s.tray.length>0||a.shutterOnly
    if(shutterOnly && s.damage.shutter)return block('Displaced shutter leaf. Replace or undo.')
    if(!shutterOnly && Object.keys(s.damage).length)return block('Test blocked. Replace damaged parts or undo.')
    if(s.film.open||s.film.roll!=='empty')return block('Film transport · Remove the roll and close the back, or reset film.')
    const cycle=fired({...s.handling,cocked:false,cycles:s.handling.cycles+1})
    if(shutterOnly){
      return ok(cycle,s.clear?'Shutter only · Crisp return.':'Shutter only · Late return. The leaves drag.',s.clear?'lock':'failed')
    }
    const failed=Object.entries(checks(s)).filter(([,pass])=>!pass).map(([name])=>name)
    if(failed.length){
      const symptoms=[!s.clear&&'late shutter',!clickRestored(s)&&'silent selector',!s.lubricated&&'stiff focus'].filter(Boolean)
      return ok({tested:true,...cycle},'Failed · '+(symptoms.length?symptoms:failed).join(', ')+'.','failed')
    }
    return ok({tested:true,...cycle,complete:true},'Passed · Shutter crisp. Selector clicks again.','passed')
  }
  if(a.type==='use' && s.tool==='inspect'){
    const p=a.part
    if(!visible(s,p)&&!off(s,p))return block('That part is covered.')
    return ok({inspected:s.inspected||p==='board'},condition(s,p),'inspect',
      p==='shutter'&&!s.diagnosed&&!s.drill?'diagnosis':undefined)
  }
  if(a.type==='diagnose'){
    if(s.tool!=='inspect'||!visible(s,'shutter')||s.diagnosed)return block('Inspect the exposed shutter.')
    const tried=s.tried.includes(a.finding)?s.tried:[...s.tried,a.finding]
    if(a.finding==='spring')return ok({diagnosed:true,tried},'Correct. The spring presses a pin into each notch. The leaves control timing.','lock')
    return ok({tried},a.finding==='blades'?'Sticky leaves explain the delay. What would make a control click between settings?':'Haze reduces contrast. Look for the part that engages each notch.','failed')
  }
  if(a.type==='wipe'){
    if(s.damage.optics)return block('Replace the cracked glass first.')
    if(s.tool!=='clean'||!Number.isInteger(a.spot)||!spots[a.spot]||s.cleaned.includes(a.spot))
      return block('Select a remaining mark.')
    const cleaned=[...s.cleaned,a.spot]
    return ok({cleaned},cleaned.length===spots.length?'Taking lens clear.':'Deposit removed.')
  }
  if(a.type==='tune'){
    if(s.tool!=='adjust'||!secured(s)||!s.lubricated||!Number.isFinite(a.value))return block('Service the drive and secure the cover first.')
    return ok({[a.gauge]:clamp(Math.round(a.value),-8,8)},'Optical bench updated.')
  }
  if(a.type!=='use')return block('Unknown action.')
  const p=a.part
  const removed=off(s,p)
  if(!visible(s,p)&&!removed)return block('That part is covered.')
  if(s.tool==='replace'){
    if(p==='left'&&s.extra?.mismatch){
      if(!removed)return block('Move set A to the tray with Driver first.')
      return ok({extra:{...s.extra,mismatch:false}},'Matching screws ready in set A.','attach')
    }
    if(p!=='leather'&&p!=='detent')return block('No replacement needed here.')
    if(!removed)return block('Lift the worn part into the tray with Hand first.')
    if(s.renewed.includes(p))return block('Already replaced.')
    return ok({renewed:[...s.renewed,p]},'Fresh '+parts[p].toLowerCase()+' ready in the tray.')
  }
  const transfer=(id:Slot)=>{
    const tray=removed?s.tray.filter(x=>x!==id):[...s.tray,id]
    return ok({tray,diagnosed:s.diagnosed||id==='detent'&&removed&&s.renewed.includes('detent')},parts[p]+(removed?' refitted.':' moved to the tray.'),
      s.tool==='driver'?(removed?'lock':'unlock'):(removed?'attach':'remove'))
  }
  if(p==='left'||p==='right'){
    if(s.damage.body)return block('Replace the stripped fastener first.')
    if(s.tool!=='driver')return block('Use Driver on the screws.')
    if(off(s,'board'))return block('Refit the cover before its screws.')
    return transfer(p)
  }
  if(p==='lens' && s.tool==='clean'){
    if(glassClean(s))return block('The lens is already clear.')
    return ok({},'Wipe the deposits.','inspect','lens')
  }
  if(p==='board'||p==='leather'||p==='detent'||p==='lens'){
    if(s.tool!=='hand')return block('Use Hand to lift or refit this part.')
    if(p==='leather' && !secured(s))return block('Secure both screw sets before the leather.')
    if(p==='board' && (!off(s,'left') || !off(s,'right')))return block('Both screw sets must be in the tray.')
    if(p==='board' && off(s,'lens'))return block('Refit the taking lens first.')
    if(p==='lens' && !off(s,'board'))return block('The front cover still surrounds the lens.')
    if(p==='lens' && off(s,'detent'))return block('Refit the detent first.')
    return transfer(p)
  }
  if(p==='viewing')return block('This lens feeds the finder. The lower lens needs service.')
  if(p==='lever'){
    if(s.tool!=='adjust')return block('Use Adjust for optical alignment.')
    if(!secured(s))return block('Secure both screw sets before adjusting.')
    if(!s.lubricated)return block('The focus drive still binds. Check the helicoid.')
    return ok({},'Compare the two viewing positions.','inspect','alignment')
  }
  if(p==='shutter'){
    if(s.damage.shutter)return block('Replace the displaced leaf first.')
    if(s.tool!=='clean')return block('Clean the leaves. Lubricant here would add drag.')
    if(s.clear)return block('Shutter already clean.')
    return ok({clear:true},'Leaves free. Watch the test cycle.')
  }
  if(s.tool!=='oil')return block('Use Lubricate on the focus drive.')
  if(s.lubricated)return block('Helicoid already serviced.')
  return ok({lubricated:true},'The helicoid now moves both lenses smoothly.')
}
