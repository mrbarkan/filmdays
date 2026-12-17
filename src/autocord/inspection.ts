import { change, type CameraState, type Action, type Part, type Tool } from './simulation'
import { cleanReadings, examined, receive, services, type Ticket, type Fault } from './orders'

// The inspection sheet reflects intake evidence, even after service.
// Never infer a result from the hidden customer fault list.
const routine:Fault[]=['leather','optics','winding','selector','shutter','drive','focus','parallax']
export function inspection(t:Ticket){
  const list:Fault[]=t.seed?[...routine,'seal','mismatch']:routine
  return list.map(id=>({id,result:!examined(t).includes(id)?'':t.observed.includes(id)?services[id][3]:cleanReadings[id],
    flagged:t.observed.includes(id)}))
}

type Task={label:string,actions:Action[]}
const use=(tool:Tool,part:Part):Action[]=>[{type:'select',tool},{type:'use',part}]
const task=(label:string,...actions:Action[]):Task=>({label,actions})
const front=(removing:boolean)=>{
  if(removing)return [...use('hand','leather'),...use('driver','left'),...use('driver','right'),...use('hand','board'),...use('hand','lens')]
  return [...use('hand','lens'),...use('hand','board'),...use('driver','right'),...use('driver','left'),...use('hand','leather')]
}
const timing:Action={type:'test',meter:true,shutterOnly:true}
export const lessons=[
  {id:'intake',tasks:[
    task('Inspect covering',...use('inspect','leather')),task('Inspect lower glass',...use('inspect','lens')),
    task('Open finder',{type:'handle',control:'hood'}),task('Focus at 10 ft',{type:'rack',position:35})]},
  {id:'back',tasks:[
    task('Open back',{type:'handle',control:'hood'},{type:'station',station:'film'},{type:'transport',op:'back'}),
    task('Close back',{type:'transport',op:'back'}),task('Check light seal',{type:'maintain',op:'probe'})]},
  {id:'wind',tasks:[
    task('Cock shutter',{type:'station',station:'repair'},{type:'handle',control:'cock'}),
    task('Unlock release',{type:'handle',control:'catch'}),task('Press release',{type:'handle',control:'press'})]},
  {id:'timing',tasks:[
    task('Speed · 1/250',{type:'handle',control:'speed',value:250}),task('Test shutter',timing),
    task('Speed · 1/125',{type:'handle',control:'speed',value:125}),task('Test shutter',timing)]},
  {id:'alignment',tasks:[
    task('Travel gauge',{type:'rack',position:100}),task('Far target',{type:'chart',gauge:'focus'}),
    task('Near target',{type:'chart',gauge:'parallax'})]},
  {id:'quote',tasks:[task('Hazy taking lens'),task('Delayed shutter'),task('Stiff focus travel')]},
  {id:'verify',tasks:[
    task('Request approval',...front(true),...use('inspect','shutter')),
    task('Clean',...use('clean','shutter')),task('Test shutter',timing),
    task('Refit and test',...front(false),{type:'test',meter:true})]},
]

// Isolated training fixture. The trainee operates the same simulation as a
// customer order. No save slot, job history, reward or undo stack is shared.
export function startLesson(){
  const camera=receive({id:'TRAIN',seed:1,model:'Minolta Autocord',customer:'',title:'',note:'',reply:'',faults:['shutter']},'apprentice').camera
  return {camera,index:0,step:0,feedback:'',wrong:false}
}
export type Lesson=ReturnType<typeof startLesson>
export function advance(l:Lesson,n:number):Lesson{
  const page=lessons[l.index]
  if(!page||l.step>=page.tasks.length||!page.tasks[n])return l
  if(page.id==='quote'){
    if(n!==1)return {...l,wrong:true,feedback:n===0?'Clear glass cannot explain the long pulse.':'The lever reached full travel. Check the timing results.'}
    return {...l,step:page.tasks.length,wrong:false,feedback:'The shutter closes late.'}
  }
  if(l.step!==n)return l
  let camera:CameraState=l.camera,feedback=''
  for(const action of page.tasks[n].actions){
    const r=change(camera,action)
    if(r.cue==='blocked')return {...l,feedback:r.message,wrong:true}
    camera=r.state
    feedback=r.message
  }
  if(page.id==='alignment'&&n===0)feedback='Full focus travel.'
  return {...l,camera,feedback,step:n+1,wrong:false}
}
export function nextLesson(l:Lesson):Lesson{
  return lessons[l.index]?.tasks.length===l.step?{...l,index:l.index+1,step:0,feedback:'',wrong:false}:l
}
