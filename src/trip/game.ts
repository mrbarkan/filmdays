import type {Level} from '../autocord/orders'

export const compact={
  model:'Olympus Trip 35', lens:'Fixed · 40 mm ƒ/2.8',
  services:{
    seal:{name:'Light leak',work:'Renew both light seals',price:16,cover:'Camera back'},
    flag:{name:'Sticking aperture',work:'Restore blade travel',price:32,cover:'Front ring'},
    meter:{name:'Meter offset',work:'Balance the meter',price:24,cover:'Front ring'},
  }
} as const
export type Fault=keyof typeof compact.services
export const cases=[
  {id:'TR–01',fault:'seal',title:'The light leak',customer:'Lia Costa',
    note:'There’s an orange streak along the edge of my prints. It’s worst on the beach, in full sun.',
    reply:'Blue sea all the way to the edge. Just how I remember it.'},
  {id:'TR–02',fault:'flag',title:'The missing flag',customer:'Nico Silva',
    note:'The little red flag used to stop me taking pictures in the dark. Now I can hear the shutter even with the lens covered.',
    reply:'There’s my red flag! That should save me a few wasted frames.'},
  {id:'TR–03',fault:'meter',title:'Always too dark',customer:'June Park',
    note:'I spent a week in the sun, but every print came back looking like dusk. Even the white lighthouse is grey.',
    reply:'That lighthouse finally looks like it did at noon.'}
] as const
export type Job=typeof cases[number]
export const jobFor=(s:Trip)=>cases.find(j=>j.id===s.id)!
export type Trip={
  id:string, level:Level, phase:'inspect'|'estimate'|'approved'|'ready'|'returned',
  lamp:number, intake:number, final:number, open:boolean, parts:number, trim:number,
  actions:number,hints:number
}
export function receiveTrip(job:Job,level:Level):Trip{
  return {id:job.id,level,phase:'inspect',lamp:80,intake:0,final:0,open:false,parts:0,trim:0,actions:0,hints:0}
}
// Low bit = dim, high bit = daylight. The scale and offsets are game units.
export function reading(s:Trip){
  const fault=jobFor(s).fault,dim=s.lamp<40
  const leak=fault==='seal'&&s.parts!==3
  const stuck=fault==='flag'&&s.parts!==3
  const offset=fault==='meter'?3+s.trim:0
  const blocked=dim&&!stuck
  const result=dim?blocked?'Flag up · Locked':'No flag · Fired':leak?'Orange edge · Fired':offset?'Uneven exposure · Fired':'Clean frame · Fired'
  return {dim,leak,stuck,offset,blocked,result,pass:dim?blocked:!leak&&!offset}
}
export const repaired=(s:Trip)=>jobFor(s).fault==='meter'?reading(s).offset===0:s.parts===3

export type Action='test'|'approve'|'revise'|'open'|'refit'|'first'|'second'|'minus'|'plus'|'finish'|'return'|'hint'|Fault
export function move(s:Trip,a:Action):[Trip,string]{
  const {fault}=jobFor(s),r=reading(s)
  const deny=(message:string):[Trip,string]=>[s,message]
  const ok=(patch:Partial<Trip>,message:string):[Trip,string]=>[{...s,...patch,actions:s.actions+1},message]
  if(s.phase==='returned')return deny('Already collected.')
  if(a==='hint'&&s.level==='technician')return ok({hints:s.hints+1},guide(s))
  if(s.phase==='ready')return a==='return'?ok({phase:'returned'},'Collected.'):deny('Return the camera to its owner.')
  if(a==='test'){
    if(s.open)return deny('Refit the part in the tray before testing.')
    const bit=r.dim?1:2
    if(s.phase==='approved')return ok({final:s.final|bit},r.result)
    return ok({intake:s.intake|bit},r.result)
  }
  if(s.phase==='inspect'){
    if(s.intake!==3)return deny('Take readings in both dim light and daylight first.')
    if(a!==fault)return deny('That diagnosis doesn’t match the readings. Compare the flag, frame edge and meter.')
    return ok({phase:'estimate'},'Diagnosis matches both readings.')
  }
  if(s.phase==='estimate'){
    if(a==='revise')return ok({phase:'inspect'},'Review the two readings.')
    if(a!=='approve')return deny('Request approval before service.')
    return ok({phase:'approved'},'Estimate approved. You can begin service.')
  }
  if(a==='finish'){
    if(s.open||!repaired(s)||s.final!==3)return deny('Complete service, refit the cover and pass both light tests.')
    return ok({phase:'ready'},'Both tests passed. Ready for collection.')
  }
  if(a==='open'&&!s.open)return ok({open:true,final:0},compact.services[fault].cover+' moved to the tray.')
  if(!s.open)return deny('Remove the cover before service.')
  if(a==='refit')return ok({open:false},'Refitted. Test both light levels again.')
  if(fault==='meter'&&(a==='minus'||a==='plus')){
    const trim=s.trim+(a==='minus'?-1:1)
    if(Math.abs(trim)>5)return deny('End of adjustment range.')
    return ok({trim},trim===-3?'Meter aligned.':'Compare the needle to the center mark.')
  }
  if(fault!=='meter'&&(a==='first'||a==='second')){
    const bit=a==='first'?1:2
    if(s.parts&bit)return deny('Already serviced.')
    return ok({parts:s.parts|bit},fault==='seal'?'New seal seated.':'Blade moves freely.')
  }
  return deny('Check the approved work.')
}

export function guide(s:Trip){
  const f=jobFor(s).fault
  if(s.phase==='inspect'&&s.intake===3)return 'Choose '+compact.services[f].name+' to prepare the estimate.'
  if(s.phase==='estimate')return 'Review the price and request approval.'
  if(s.phase==='ready')return 'Return the camera to its owner.'
  if(s.phase==='approved'){
    if(s.open&&repaired(s))return 'Refit the part from the tray.'
    if(!repaired(s)){
      if(!s.open)return 'Remove the '+compact.services[f].cover.toLowerCase()+'.'
      return f==='meter'?'Use − or + to center the needle at zero.':f==='seal'?'Replace both worn strips inside the back.':'Free both blades in the front assembly.'
    }
    if(s.final===3)return 'Run the final bench test.'
  }
  const seen=s.phase==='inspect'?s.intake:s.final
  return 'Set the lamp to '+(seen===2?'Dim':seen===1?'Daylight':reading(s).dim?'Dim':'Daylight')+' and press Test shutter.'
}

export function validTrip(s:Trip){
  if(!s||!jobFor(s)||!['apprentice','technician','master'].includes(s.level)||
    !['inspect','estimate','approved','ready','returned'].includes(s.phase)||typeof s.open!=='boolean')return false
  const ints=[s.actions,s.hints,s.lamp,s.intake,s.final,s.parts]
  if(!ints.every(n=>Number.isSafeInteger(n)&&n>=0)||s.lamp>100||s.intake>3||s.final>3||s.parts>3||
    !Number.isInteger(s.trim)||Math.abs(s.trim)>5||s.hints>s.actions)return false
  if(jobFor(s).fault==='meter'?s.parts!==0:s.trim!==0)return false
  if(s.phase!=='inspect'&&s.intake!==3)return false
  if(s.phase==='inspect'||s.phase==='estimate')return !s.open&&!s.parts&&!s.trim&&!s.final
  if(s.open&&s.final)return false
  return s.phase==='approved'||!s.open&&repaired(s)&&s.final===3
}
