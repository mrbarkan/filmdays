// Optional work on game components. The loose prism belongs to the training
// kit only. None of the layer stacks are physical disassembly instructions.
import type {CameraState,Result} from './simulation'
import type {Ticket} from './orders'

export const careNames={
  dust:['Interior clean','Dust in the film chamber.',12],
  seal:['Seal renewal','The edge strips are worn but still light-tight.',16],
  cell:['Lens overhaul','Specks inside the lens module.',32],
  screen:['Focusing screen','Scratches on the focusing screen.',24],
  mirror:['Mirror clean','Spots on the finder mirror.',10],
} as const
export type Care=keyof typeof careNames
export const careIds=Object.keys(careNames) as Care[]
export type Area=Care|'prism'
export const implementsList={air:'Blower',brush:'Brush',wipe:'Lens cloth',lift:'Lift',seat:'Refit',swap:'Replace'}
export type Method=keyof typeof implementsList
type Target={tool:Method,x:number,y:number,label:string,group:number}
const point=(group:number,tool:Method,x:number,y:number,label=implementsList[tool] as string):Target=>({group,tool,x,y,label})
export const layers=['Name ring','Front element','Spacer','Middle element','Rear element','Barrel']
export const nests=layers.map((_,i)=>[76+i%2*15,23+Math.floor(i/2)*27] as const)
const edges=[[50,10],[74,50],[50,90],[26,50]] as const
const prismClean=[point(0,'air',44,44),point(0,'air',59,62),point(1,'wipe',50,56)]
export const plans:Record<Area,Target[]>={
  dust:[point(0,'air',38,25),point(0,'air',61,41),point(0,'air',48,68),point(1,'brush',29,52),point(1,'brush',71,65),point(1,'brush',58,81)],
  seal:[...edges.map(([x,y])=>point(0,'lift',x,y)),...edges.map(([x,y])=>point(1,'swap',x,y))],
  screen:[point(0,'lift',50,50),point(1,'swap',50,50)],
  mirror:[point(0,'air',41,37),point(0,'air',60,59),point(1,'wipe',52,43),point(1,'wipe',39,60)],
  cell:[...layers.map((name,i)=>point(i,'lift',35,50,name)),
    point(6,'air',91,23),point(6,'air',91,50),point(7,'wipe',76,77),
    ...layers.map((name,i)=>point(8+layers.length-1-i,'seat',...nests[i]!,name)).reverse()],
  prism:prismClean,
}
export const prismSwap=[point(0,'lift',50,50),point(1,'swap',50,50)]
export type CareState=Partial<Record<Care,number[]>>
// Empty arrays indicate visible wear, not completed work. Keep these profiles
// independent of the seeded required-fault pool used by previous saves.
export function wear({id,seed}:Pick<Ticket,'id'|'seed'>):CareState{
  const keys:Care[]=seed?['dust',seed%2?'screen':'mirror',seed%3?'seal':'cell']:
    id==='AC–01'?careIds:id==='AC–02'?['dust','cell','screen']:['dust','mirror','seal']
  return Object.fromEntries(keys.map(k=>[k,[]]))
}
export type CareAction={type:'care',id:Care,index:number,tool:Method|'inspect'}
export function targets(plan:Target[],done:readonly number[]){
  const group=plan.find((_,i)=>!done.includes(i))?.group
  return plan.flatMap((pt,i)=>pt.group===group&&!done.includes(i)?[i]:[])
}
export const finished=(s:CameraState,id:Care)=>s.care?.[id]?.length===plans[id].length
export const pending=(t:Ticket,s:CameraState)=>t.extras?.find(id=>!finished(s,id))
export const eligible=(t:Ticket,s:CameraState,id:Care)=>Object.hasOwn(wear(t),id)&&
  (id!=='seal'||!t.seed||s.extra?.seal==='ok'&&!t.observed.includes('seal'))
export const started=(s:CameraState,id:Care)=>!!s.care?.[id]?.length&&!finished(s,id)
export function access(t:Ticket|null,s:CameraState,id:Care,inspect:boolean){
  if(!t)return ''
  if(t.phase==='returned'||s.complete)return 'Ready for collection.'
  if(s.station==='sandbox')return 'Return to Repair.'
  if(!Object.hasOwn(wear(t),id))return 'No service needed.'
  if(!eligible(t,s,id))return 'Check light seal in Film transport. Use the work order for a leak.'
  if(id==='dust'||id==='seal'){
    if(s.film.roll!=='empty')return 'Remove or reset the practice roll first.'
    if(!s.film.open)return 'Open the empty back in Film transport.'
  }
  if((id==='screen'||id==='mirror')&&!s.handling.hood)return 'Open the finder in Repair.'
  if(!inspect){
    if(t.phase!=='approved'||!t.extras?.includes(id))return 'Add to the estimate and request approval first.'
    if(id==='cell'&&!s.tray.includes('lens'))return 'Move the taking lens to the tray with Hand.'
  }
  return ''
}
export function tend(t:Ticket|null,s:CameraState,a:CareAction):Result{
  const {id,index,tool}=a
  const block=(message:string):Result=>({state:s,message,cue:'blocked'})
  const why=access(t,s,id,tool==='inspect')
  if(why)return block(why)
  const done=s.care?.[id]??[],plan=plans[id]
  if(!targets(plan,done).includes(index))return block('Check the highlighted part.')
  if(tool==='inspect')return {state:s,message:careNames[id][1],cue:'inspect'}
  if(tool!==plan[index]!.tool)return block('Check the tool for this surface.')
  const marks=[...done,index],complete=marks.length===plan.length
  return {state:{...s,care:{...s.care,[id]:marks}},message:complete?'Service complete.':plan[index]!.label,
    cue:complete?'passed':tool==='lift'?'remove':tool==='swap'||tool==='seat'?'attach':'adjust'}
}
export function validCare(s:CameraState,t?:Ticket){
  if(t){
    for(const keys of [t.discovered,t.extras]){
      if(keys!==undefined&&(!Array.isArray(keys)||new Set(keys).size!==keys.length||
        keys.some(id=>!careIds.includes(id)||!eligible(t,s,id))))return false
    }
    if(t.extras?.some(id=>!t.discovered?.includes(id))||s.complete&&pending(t,s))return false
  }
  if(s.care===undefined)return true
  if(!s.care||typeof s.care!=='object'||Array.isArray(s.care))return false
  for(const [key,marks] of Object.entries(s.care)){
    const id=key as Care
    if(!careIds.includes(id)||!Array.isArray(marks)||marks.length>plans[id].length||
      marks.some((n,i)=>!targets(plans[id],marks.slice(0,i)).includes(n)))return false
    if(!marks.length)continue
    if(t&&(!t.extras?.includes(id)||!['approved','returned'].includes(t.phase)))return false
    if(t&&id==='cell'&&started(s,id)&&!s.tray.includes('lens'))return false
  }
  return true
}
