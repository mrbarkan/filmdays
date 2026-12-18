import {cases,validTrip,type Trip} from '../trip/game'
import {validCare} from './care'
import { release } from './release'
import { walkInId,walkIn,faults,levels,orders,correct,ready,type Ticket } from './orders'
import { initial,off,parts,slots,tools,failures,type CameraState } from './simulation'
import { validLog } from './photocell'
import { settings } from './handling'
import type { Assembly } from './workspace'

export type Save={ticket:Ticket,camera:CameraState}
export const defaults={tutorialSeen:false,language:'en',highlight:'off',fps:false,rotation:100,zoom:100,light:100,angle:-40,warmth:0,sound:true,motion:true,equipment:true}
export type Preferences=typeof defaults
const prefix='fd.workshop.v1.'
const integer=(v:number,min=0,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(v)&&v>=min&&v<=max
const list=(v:unknown,items:readonly unknown[])=>Array.isArray(v)&&v.every(x=>items.includes(x))&&new Set(v).size===v.length
function assembly(a:Assembly){
  const code=(id:string)=>typeof id==='string'&&/^(F-)?[A-Z]{2}-\d{3}$/.test(id)
  return a&&Array.isArray(a.broken)&&a.broken.every(code)&&a.loose&&typeof a.loose==='object'&&!Array.isArray(a.loose)&&
    (a.flat===undefined||typeof a.flat==='boolean')&&
    Object.entries(a.loose).every(([id,p])=>code(id)&&Array.isArray(p)&&p.length===3&&p.every(Number.isFinite))
}
function camera(s:CameraState){
  if(!s||!s.film||!s.handling||!s.damage||!assembly(s.work)||!assembly(s.other))return false
  if(s.readings!==undefined&&!validLog(s.readings))return false
  if(s.drill!==undefined&&(!list(s.drill,faults)||!s.extra||!['bad','found','new','ok'].includes(s.extra.seal)||!['bad','found','new','ok'].includes(s.extra.winding)||typeof s.extra.mismatch!=='boolean'))return false
  const h=s.handling,f=s.film
  return Object.entries(initial()).every(([k,v])=>typeof s[k as keyof CameraState]===typeof v)&&
    ['repair','sandbox','drive','film'].includes(s.station)&&['autocord','silent'].includes(s.sandboxModel)&&
    typeof s.tool==='string'&&Object.hasOwn(tools,s.tool)&&integer(s.position,0,100)&&integer(s.focus,-8,8)&&integer(s.parallax,-8,8)&&
    list(s.tray,slots)&&list(s.renewed,['leather','detent'])&&list(s.cleaned,[0,1,2,3,4,5])&&list(s.tried,['blades','glass','spring'])&&
    (!off(s,'left')&&!off(s,'right')||off(s,'leather'))&&
    (!off(s,'board')||off(s,'left')&&off(s,'right'))&&(!off(s,'lens')||off(s,'board'))&&(!off(s,'detent')||off(s,'lens'))&&
    Object.entries(s.damage).every(([k,v])=>Object.hasOwn(failures,k)&&typeof v==='string')&&
    settings.speed.includes(h.speed)&&settings.aperture.includes(h.aperture)&&integer(h.cycles)&&
    [h.cocked,h.locked,h.hood,f.open,f.passed].every(v=>typeof v==='boolean')&&integer(f.marks,0,2)&&integer(f.frame,0,12)&&integer(f.turns)&&
    ['empty','loaded','threaded','finished'].includes(f.roll)&&['top','bottom'].includes(f.spool)&&['free','locked','forward'].includes(f.stroke)
}
export function validSave(v:Save,id:string){
  const t=v?.ticket,s=v?.camera
  if(!t||t.id!==id||!camera(s)||s.drill||!validCare(s,t))return false
  if(t.otherFinding!==undefined&&(typeof t.otherFinding!=='string'||t.otherFinding.length>300))return false
  if(id===walkInId){
    if(!integer(t.seed!,1,9999)||!s.extra)return false
    const needed=walkIn(t.seed!).faults
    for(const k of ['winding','seal'] as const)
      if(!(needed.includes(k)?['bad','found','new','ok']:['ok']).includes(s.extra[k]))return false
    if(typeof s.extra.mismatch!=='boolean'||s.extra.mismatch&&!needed.includes('mismatch'))return false
  }else if(!orders.some(o=>o.id===id)||t.seed!==undefined||s.extra!==undefined)return false
  return typeof t.level==='string'&&Object.hasOwn(levels,t.level)&&
    ['inspect','estimate','approved','returned'].includes(t.phase)&&list(t.selected,faults)&&list(t.observed,faults)&&
    (t.checked===undefined||list(t.checked,faults)&&t.observed.every(f=>t.checked!.includes(f)))&&
    list(t.identified,Object.keys(parts))&&typeof t.inspected==='boolean'&&integer(t.seconds)&&integer(t.actions)&&integer(t.hints)&&
    (t.phase==='inspect'||t.inspected&&correct(t))&&(t.phase!=='returned'||s.complete)&&
    (!s.complete||ready(s)&&(t.phase==='approved'||t.phase==='returned'))
}

const orderIds=[...orders.map(o=>o.id),walkInId]
const format='film-days.autocord'
export type Backup={
  format:typeof format,schema:1,build:string,created:string,
  trips?:Trip[],jobs:Save[],sandbox?:CameraState,recent?:string
}

// Keep format checks independent of the published game version. This is
// the migration boundary for future schema versions. Reject the entire
// file if even one slot cannot be read by this build.
export function parseBackup(raw:string):Backup|null{
  try{
    const data=JSON.parse(raw) as Backup
    if(data.format!==format||data.schema!==1||typeof data.build!=='string'||typeof data.created!=='string'||
       !Number.isFinite(Date.parse(data.created))||!Array.isArray(data.jobs)||data.jobs.length>orderIds.length)return null
    if(data.sandbox!==undefined&&(data.sandbox?.care!==undefined||!camera(data.sandbox)||!!data.sandbox.extra!==!!data.sandbox.drill))return null
    const ids=new Set<string>()
    for(const job of data.jobs){
      const id=job.ticket.id
      if(!orderIds.includes(id)||ids.has(id)||!validSave(job,id))return null
      ids.add(id)
    }
    if(data.trips!==undefined){
      if(!Array.isArray(data.trips)||data.trips.length>cases.length)return null
      for(const trip of data.trips){
        if(!validTrip(trip)||ids.has(trip.id))return null
        ids.add(trip.id)
      }
    }
    if(!ids.size&&!data.sandbox||data.recent!==undefined&&!ids.has(data.recent))return null
    return data
  }catch{return null}
}

// Every customer has a separate slot. In-memory copies keep the desk usable
// in a private window or if browser storage fills up during a job.
export function storage(access:()=>Storage,motion:boolean,build=release){
  let persistent=true
  function read(key:string){
    let raw:string|null
    try{raw=access().getItem(prefix+key)}catch{persistent=false;return null}
    try{return JSON.parse(raw??'null')}catch{return null}
  }
  function write(key:string,value:unknown){
    try{access().setItem(prefix+key,JSON.stringify(value))}catch{persistent=false}
  }
  const prefs={...defaults,motion},saved=read('settings')
  if(saved){
    for(const key of ['motion','sound','equipment','fps','tutorialSeen'] as const)if(typeof saved[key]==='boolean')prefs[key]=saved[key]
    if(['en','pt-BR','es','ja'].includes(saved.language))prefs.language=saved.language
    if(['off','ice','amber'].includes(saved.highlight))prefs.highlight=saved.highlight
    for(const [key,min,max] of [['rotation',25,200],['zoom',25,200],['light',35,160],['angle',-85,85],['warmth',-100,100]] as const)
      if(integer(saved[key],min,max))prefs[key]=saved[key]
  }
  const jobs=new Map<string,Save>()
  for(const id of orderIds){
    const data=read(id)
    if(validSave(data,id))jobs.set(id,data)
  }
  const trips=new Map<string,Trip>()
  for(const {id} of cases){
    const data=read(id)
    if(validTrip(data)&&data.id===id)trips.set(id,data)
  }
  let recent=read('recent')
  const practice=read('sandbox')
  let hasPractice=!!camera(practice)&&practice.care===undefined
  let sandbox:CameraState=hasPractice?practice:initial()
  function backup(version=build):Backup{
    return {format,schema:1,build:version,created:new Date().toISOString(),jobs:[...jobs.values()],
      trips:trips.size?[...trips.values()]:undefined,
      sandbox:hasPractice?sandbox:undefined,recent:jobs.has(recent)||trips.has(recent)?recent:undefined}
  }
  const last=read('build')
  const hasProgress=()=>!!jobs.size||!!trips.size||hasPractice
  if(last!==build){
    if(hasProgress())write('previous',backup(typeof last==='string'?last:'legacy'))
    if(persistent)write('build',build)
  }
  // Imports overlay only included slots. A failed storage commit must not
  // replace the current in-memory game or leave a partial set of saves.
  function restore(raw:string){
    const incoming=parseBackup(raw)
    if(!incoming||!persistent)return false
    const entries:[string,unknown][]=incoming.jobs.map(j=>[j.ticket.id,j])
    for(const trip of incoming.trips??[])entries.push([trip.id,trip])
    if(incoming.sandbox)entries.push(['sandbox',incoming.sandbox])
    if(incoming.recent)entries.push(['recent',incoming.recent])
    if(hasProgress())entries.unshift(['previous',backup()])
    const original=new Map<string,string|null>()
    try{
      const store=access()
      for(const [id,value] of entries){
        const key=prefix+id,previous=store.getItem(key)
        store.setItem(key,JSON.stringify(value))
        original.set(key,previous)
      }
    }catch{
      try{
        for(const [key,old] of Array.from(original).reverse()){
          if(old===null)access().removeItem(key)
          else access().setItem(key,old)
        }
      }catch{persistent=false}
      return false
    }
    for(const job of incoming.jobs)jobs.set(job.ticket.id,job)
    for(const trip of incoming.trips??[])trips.set(trip.id,trip)
    if(incoming.sandbox){sandbox=incoming.sandbox;hasPractice=true}
    if(incoming.recent)recent=incoming.recent
    return true
  }
  return {
    trips,
    saveTrip(s:Trip){
      trips.set(s.id,s)
      write(s.id,s)
      if(recent!==s.id){recent=s.id;write('recent',recent)}
    },
    currentTrip(){
      const last=trips.get(recent)
      if(last&&last.phase!=='returned')return last
      if(!this.current())return [...trips.values()].find(s=>s.phase!=='returned')
    },
    prefs,jobs,restore,backup,hasProgress,
    previous:()=>parseBackup(JSON.stringify(read('previous'))),
    get sandbox(){return sandbox},get persistent(){return persistent},
    preferences(){write('settings',prefs)},
    current(){
      const last=jobs.get(recent)
      return last&&last.ticket.phase!=='returned'?last:[...jobs.values()].find(v=>v.ticket.phase!=='returned')
    },
    save(ticket:Ticket|null,state:CameraState){
      if(!ticket){hasPractice=true;sandbox={...state,care:undefined};write('sandbox',sandbox);return}
      jobs.set(ticket.id,{ticket,camera:state})
      write(ticket.id,{ticket,camera:state})
      if(recent!==ticket.id){recent=ticket.id;write('recent',recent)}
    },
  }
}
