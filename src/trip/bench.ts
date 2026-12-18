import {compact,jobFor,reading,guide,move,receiveTrip,repaired,type Trip,type Action} from './game'
import {mountTrip} from './model'
import type {storage} from '../autocord/saves'
import {levels} from '../autocord/orders'
import './trip.css'

const landscape=`<svg viewBox="0 0 240 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs><linearGradient id="tripSky" x2="0" y2="1"><stop stop-color="#669aba"/><stop offset="1" stop-color="#ffe6aa"/></linearGradient></defs>
  <path fill="url(#tripSky)" d="M0 0h240v120H0z"/>
  <circle cx="65" cy="39" r="16" fill="#fff2bc"/>
  <path fill="#6d8881" d="M0 77L37 59 58 71 90 54 133 79H0"/>
  <path fill="#386d75" d="M0 77H240V120H0z"/>
  <path stroke="#abd3bb" d="M12 83h58m4 9h37m-92 8h58m18-16h21m-94 27h109"/>
  <path fill="#273f40" d="M77 120l37-29 59-21 67 17v33"/>
  <path fill="#f8f0da" d="M144 84l6-54h13l7 46z"/>
  <path fill="#ba5034" d="M147 58h21l-2-11h-18zM144 26l12-10 13 10z"/>
  <path fill="#253240" d="M149 26h15v9h-15zM145 35h23v3h-23z"/>
  <path stroke="#fff" fill="none" d="M16 28V14H32m176 0h16v14M16 92v14h16m176 0h16V92M115 60h10m-5-5v10"/>
</svg>`

const button=(a:Action,title:string,primary=false)=>`<button data-trip-action="${a}" class="${primary?'primary':''}">${title}</button>`
export const stage=(s:Trip)=>({inspect:'Inspection',estimate:'Estimate',approved:'Service',ready:'Collection',returned:'Returned'})[s.phase]

function work(s:Trip){
  const job=jobFor(s),f=job.fault,item=compact.services[f]
  const initial=receiveTrip(job,s.level)
  const tests=(mask:number,state:Trip)=>[10,90].map((lamp,i)=>{
    const r=reading({...state,lamp})
    return `<div class="trReading"><strong>${i?'Daylight':'Dim'}</strong><span class="${mask&(1<<i)&&!r.pass?'trBad':''}">${mask&(1<<i)?r.result+(!r.dim&&r.offset?' ('+r.offset+')':''):'—'}</span></div>`
  }).join('')
  if(s.phase==='inspect')return tests(s.intake,initial)+`<h3>Diagnosis</h3>`+
    (s.intake!==3?'<p>Test in dim light and daylight. A working flag locks the shutter in dim light.</p>':
    button('seal','Light leak')+button('flag','Sticking aperture')+button('meter','Meter offset'))
  const quote=`<div class="trReading">${item.work}<strong>${item.price} credits</strong></div>`
  if(s.phase==='estimate')return tests(s.intake,initial)+quote+button('revise','Revise')+button('approve','Request approval',true)
  if(s.phase==='ready')return quote+'<p>Both checks passed. All parts are fitted.</p>'+button('return','Return to customer',true)
  let service=''
  if(s.open){
    const pair=f==='seal'?['Top seal','Bottom seal']:['Left blade','Right blade']
    const offset=reading(s).offset
    service=f==='meter'?`<div class="trScale"><i style="left:${50+offset*5}%"></i></div>
      ${button('minus','−')}<b> Offset ${offset} </b>${button('plus','＋')}`:
      pair.map((label,i)=>s.parts&(1<<i)?`<span class="trFixed">✓ ${label}</span>`:button(i?'second':'first',(f==='seal'?'Replace ':'Free ')+label.toLowerCase())).join('')
    service+='<h3>Parts tray · 1</h3>'+button('refit','Refit '+item.cover.toLowerCase(),repaired(s))
  }else{
    service=button('open','Remove '+item.cover.toLowerCase(),!repaired(s))+'<h3>Retest · Tray empty</h3>'+tests(s.final,s)
    if(repaired(s))service+=button('finish','Final bench test',s.final===3)
  }
  return quote+service
}

export function tripBench(d:HTMLDialogElement,slots:ReturnType<typeof storage>,start:Trip,leave:()=>void,
  receipt:(s:Trip)=>void,sound:(fire:boolean)=>void){
  let s=start
  const job=jobFor(s)
  d.innerHTML=`<div class="trShell">
    <div class="trHead"><button id="trExit">← Work orders</button><strong>${compact.model}</strong><span>${compact.lens}</span>
    <small>${levels[s.level].name} · <span id="trSaved"></span></small></div>
    <div class="trMat">
      <div class="trViews"><button data-pose="home">Reset view</button><button data-pose="front">Front</button><button data-pose="back">Back</button></div>
      <div id="trPrint" hidden><div>${landscape.replaceAll('tripSky','printSky')}</div><span>Daylight test</span></div>
      <canvas tabindex="0" aria-label="Trip 35. Drag or use arrows to rotate. Scroll or use plus and minus to zoom."></canvas>
      <div class="trLegend">Drag to rotate &nbsp; / &nbsp; Scroll to zoom</div>
      <div class="trInstrument">
        <div><div class="code">Viewfinder · A</div><div id="trFinder">${landscape}<b>▲ LOCK</b></div></div>
        <div><label for="trLamp">Bench lamp <output id="trValue"></output></label>
          <input type="range" id="trLamp" min="0" max="100" value="${s.lamp}">
          <div class="trButtons"><button id="trDim">Dim</button><button id="trBright">Daylight</button>${button('test','Test shutter',true)}</div>
        </div>
      </div>
    </div>
    <div class="trSide">
      <div class="orderNote"><div class="code">${job.id} · ${job.customer}</div><h2>${job.title}</h2><p>“${job.note}”</p></div>
      <div id="trStage" class="code"></div>
      <div id="trWork"></div>
      <div id="trGuide"></div>
      <div class="trNotice" role="status"></div>
      <small>Workshop simulation · Fictional service steps</small>
    </div></div>`
  const get=<E extends HTMLElement=HTMLElement>(q:string)=>d.querySelector<E>(q)!
  const lamp=get<HTMLInputElement>('#trLamp'),finder=get('#trFinder')
  const model=mountTrip(get<HTMLCanvasElement>('canvas'),slots.prefs,act)
  const close=()=>{model.dispose();d.onclick=null}
  function exit(){close();leave()}
  function light(value:number){
    if(s.lamp!==value)s={...s,lamp:value}
    lamp.value=String(value)
    lamp.style.setProperty('--level',value+'%')
    const r=reading(s)
    const brightness=s.open ? .22 : .48+.0065*value
    finder.querySelector('svg')!.style.filter='brightness('+brightness+')'
    finder.querySelector('b')!.hidden=!r.blocked||s.open
    if(s.level==='apprentice')get('#trGuide').textContent=guide(s)
    get('#trValue').textContent=value+'% · '+(r.dim?'Dim':'Daylight')
    get('#trDim').setAttribute('aria-pressed',String(r.dim))
    get('#trBright').setAttribute('aria-pressed',String(!r.dim))
    slots.saveTrip(s)
    get('#trSaved').textContent=slots.persistent?'Saved locally':'Session only'
    model.update(s)
  }
  function render(message:string){
    const focus=(document.activeElement as HTMLElement)?.dataset.tripAction
    const print=get('#trPrint')
    const post=s.phase==='approved'||s.phase==='ready'
    print.hidden=!((post?s.final:s.intake)&2)
    const frame=reading(post?s:receiveTrip(job,s.level))
    print.className=frame.leak?'trLeak':frame.offset?'trDark':''
    get('#trStage').textContent=stage(s)
    get('#trWork').innerHTML=work(s)
    if(s.level==='technician')get('#trGuide').innerHTML=button('hint','Hint')
    get('.trNotice').textContent=message
    light(s.lamp)
    if(focus)(d.querySelector<HTMLButtonElement>('[data-trip-action="'+focus+'"]')??d.querySelector<HTMLButtonElement>('#trWork button')??get('#trBright')).focus({preventScroll:true})
  }
  function act(a:Action){
    const [next,msg]=move(s,a)
    if(next===s){get('.trNotice').textContent=msg;return}
    s=next
    if(slots.prefs.sound)sound(a==='test'&&!reading(s).blocked)
    if(s.phase==='returned'){slots.saveTrip(s);close();receipt(s);return}
    if(a==='open')model.pose(job.fault==='seal'?'back':'front')
    if(a==='test'&&slots.prefs.motion)finder.animate([{opacity:.14},{opacity:1}],{duration:160})
    render(msg)
  }
  d.onclick=e=>{
    const target=(e.target as Element).closest('button')
    if(!target)return
    if(target.id==='trExit')exit()
    else if(target.id==='trDim'||target.id==='trBright')light(target.id==='trDim'?15:85)
    else if(target.dataset.pose)model.pose(target.dataset.pose)
    else if(target.dataset.tripAction)act(target.dataset.tripAction as Action)
  }
  lamp.oninput=()=>light(lamp.valueAsNumber)
  if(s.open)model.pose(job.fault==='seal'?'back':'front')
  render('')
  get('canvas').focus()
  return exit
}
