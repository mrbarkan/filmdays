import { examined, type Ticket } from './orders'
import { filmAdvice,procedures,type Procedure } from './intake'
import { finderReading } from './handling'
import { icon } from '../ui/icons'
import { distanceAt } from './drive'
import { counter, operationName, operations, transportGuide, type Operation } from './transport'
import { off, type Action, type CameraState, type Station } from './simulation'

const stations={repair:'Repair',drive:'Focus drive',film:'Film transport',sandbox:'Sandbox'}
const stationIcons={repair:'tools',drive:'view',film:'cover',sandbox:'tray'} as const
const ids=Object.keys(stations) as Station[]
const controls=Object.keys(operations) as Operation[]
const art={
  back:'M5 3h14v15H5zM5 18l-2 3h18l-2-3M8 6h8v9H8z',
  spool:'M4 3v6M20 3v6M4 5h16v2H4zM12 10v10m-4-4 4 4 4-4',
  load:'M3 6v12m18-12v12M4 7h16v10H4zM8 8v8m8-8v8',
  thread:'M4 3v5m16-5v5M4 5h16M4 16v5m16-5v5M4 19h16M7 6v12M17 6v12m-5-9v6m-2-2 2 2 2-2',
  crank:'M12 3a9 9 0 1 0 9 9M12 12l6-6M16 5l3 3 3-3-3-3zM10 12a2 2 0 1 0 4 0 2 2 0 0 0-4 0',
  release:'M5 10h14v11H5zM8 10V6a4 4 0 0 1 8 0M12 14v3',
  unload:'M4 15v6m16-6v6M4 17h16v2H4zM12 13V3M8 7l4-4 4 4',
  clear:'',
}
export const switcher=`<div id="stations" role="group" aria-label="Workbench views">${ids.map(k=>
  `<button id="mode-${k}">${icon(stationIcons[k])}${stations[k]}</button>`).join('')}</div>`
export const panels=`
<aside id="transport" hidden>
  <div class="heading">
    <div class="eyebrow"><i></i><span id="filmCase">AC–01</span> · Winder test</div>
    <h1>Film transport</h1>
    <p>Reusable 120 practice roll · 6 × 6</p>
  </div>
  <div class="meter">
    <div class="meterTop"><span>FRAME</span><output id="frame"></output><span> / 12</span><b id="rollState"></b></div>
    <div id="frames" aria-hidden="true">${Array.from({length:12},(_,i)=>`<i>${i+1}</i>`).join('')}</div>
  </div>
  <dl class="readings">
    <div><dt>Camera back</dt><dd id="doorState"></dd></div>
    <div><dt>Film path</dt><dd id="paperState"></dd></div>
    <div><dt>Advance</dt><dd id="advanceState"></dd></div>
    <div><dt>Interlock test</dt><dd id="brakeState"></dd></div>
  </dl>
  <div id="sensorBar" hidden>
    <div>Light detector<output id="lightSignal"></output></div>
    <div>Crank drive<output id="crankSignal"></output></div>
  </div>
  <div id="filmService" hidden>${Object.entries(procedures).map(([k,label])=>`<button id="maintain-${k}">${label}</button>`).join('')}</div>
  <div class="feedback"><p id="filmStatus" role="status"></p><p id="filmHint"></p></div>
  <div class="actions"><button id="film-clear">${icon('reset')}Reset film</button><button id="filmNext" class="active"></button></div>
</aside>
<aside id="drive" hidden>
  <div class="heading">
    <div class="eyebrow"><i></i><span id="driveCase">AC–01</span> · Travel test</div>
    <h1>Focus drive</h1>
    <p>Follow the brass collar as it turns inside the fixed seat.</p>
  </div>
  <div class="meter">
    <div class="meterTop"><span>FOCUS</span><output id="distance"></output><b id="driveState"></b></div>
    <div class="ruler"><i id="needle"></i></div><div class="limits"><span>∞</span><span>3.5 ft</span></div>
  </div>
  <dl class="readings">
    <div><dt>Lever travel</dt><dd id="travel"></dd></div>
    <div><dt>Taking lens</dt><dd id="cell"></dd></div>
    <div><dt>Helicoid</dt><dd id="grease"></dd></div>
  </dl>
  <div class="feedback"><p id="driveStatus" role="status"></p><p id="driveHint"></p></div>
  <div class="actions"><button id="section" aria-pressed="true">Cutaway on</button><button id="toRepair">Back to repair</button></div>
</aside>`
export const shelves=`
<footer aria-label="Film transport controls" id="filmTools" hidden>
  ${controls.filter(k=>k!=='clear').map(k=>`<button id="film-${k}"><svg class="icon" aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.45" fill="none" stroke-linejoin="round" stroke-linecap="round"><path d="${art[k]}"/></svg><span></span></button>`).join('')}
</footer>
<footer id="driveTools" aria-label="Focus drive controls" hidden>
  <button id="infinity">∞ &nbsp; Infinity</button>
  <div><div class="limits"><label for="rack">Focus lever</label><span>Drag to move the standard</span></div>
    <input type="range" id="rack" min="0" max="100" step="1"></div>
  <button id="closeFocus">Near stop</button>
</footer>`
export const extraViews=`<div class="group" id="angles" hidden>
  <button id="primaryView"></button><button id="sideView"></button>
</div>`
const get=(id:string)=>document.getElementById(id)!
const button=(id:string)=>get(id) as HTMLButtonElement
const text=(id:string,s:string)=>get(id).textContent=s
export function setupStations(read:()=>CameraState,dispatch:(a:Action)=>void,ticket:()=>Ticket|null){
  for(const station of ids)button('mode-'+station).onclick=()=>dispatch({type:'station',station})
  button('toRepair').onclick=()=>button('mode-repair').click()
  for(const op of controls)button('film-'+op).onclick=()=>dispatch({type:'transport',op})
  for(const op of Object.keys(procedures) as Procedure[])button('maintain-'+op).onclick=()=>dispatch({type:'maintain',op})
  button('filmNext').onclick=()=>dispatch(filmAdvice(read(),ticket()?.phase==='inspect')?.action??{type:'transport',op:transportGuide(read().film).op})
  const slider=get('rack') as HTMLInputElement
  slider.oninput=()=>dispatch({type:'rack',position:slider.valueAsNumber})
  button('infinity').onclick=()=>dispatch({type:'rack',position:0})
  button('closeFocus').onclick=()=>dispatch({type:'rack',position:100})
  const inline=get('quickRack') as HTMLInputElement
  inline.oninput=()=>dispatch({type:'rack',position:inline.valueAsNumber})
  button('showDrive').onclick=()=>button('mode-drive').click()
  return (guided:boolean,order='AC–01',overtravel=!guided)=>{
    text('filmCase',order)
    text('driveCase',order)
    const s=read(),f=s.film
    const repair=s.station==='repair',drive=s.station==='drive',film=s.station==='film'
    for(const k of ids)button('mode-'+k).setAttribute('aria-pressed',String(s.station===k))
    for(const id of ['service','repairTools','benchViews','labels'])get(id).hidden=!repair
    get('angles').hidden=repair||s.station==='sandbox'
    get('pathView').hidden=!film||f.open
    get('transport').hidden=get('filmTools').hidden=!film
    get('drive').hidden=get('driveTools').hidden=!drive
    get('lab').dataset.station=s.station
    const exposed=repair&&off(s,'lens')
    get('quickDrive').hidden=!exposed
    get('gestures').hidden=exposed
    if(repair && (f.open||f.roll!=='empty') && guided){
      text('hint','Before testing, remove the roll and close the back in Film transport.')
    }
    if(!repair){
      text('phase',order+(drive?'  /  Focus':'  /  Film'))
      text('primaryView',drive?'Front':'Back')
      text('sideView',drive?'Threads':'Crank')
    }
    if(film){
      text('gestures',f.open&&f.roll==='loaded'?'Drag the leader down':!f.open&&f.roll==='threaded'&&f.stroke!=='locked'?'Click or turn the crank':'Drag to rotate · Scroll to zoom')
      const hint=transportGuide(f),advice=filmAdvice(s,ticket()?.phase==='inspect')
      get('filmService').hidden=get('sensorBar').hidden=!s.extra
      const t=ticket()
      if(s.extra){
        const checked=t?examined(t):undefined
        const signal=(k:'winding'|'seal',fail:string,pass:string)=>{
          const state=s.extra![k]
          if(state==='new')return 'Retest'
          if(state==='bad'||checked&&!checked.includes(k))return '—'
          return state==='found'?fail:pass
        }
        text('lightSignal',signal('seal','Light detected','Dark'))
        text('crankSignal',s.damage.transport?'Jammed':signal('winding','Slip','Engaged'))
      }
      button('maintain-seal').hidden=s.extra?.seal!=='found'
      button('maintain-winding').hidden=s.extra?.winding!=='found'
      text('frame',counter(f))
      text('rollState',f.roll==='empty'?'No roll':f.roll==='finished'?'End':'120 film')
      for(const [i,el] of Array.from(get('frames').children).entries())el.className=i+1===f.frame?'current':i<f.frame?'done':''
      text('doorState',f.open?'Open':'Latched')
      text('paperState',f.roll==='empty'?(f.spool==='top'?'Spool above':'Ready to load'):f.roll==='loaded'?'Loose leader':
        f.roll==='finished'?'Tail wound':f.open?['Threaded','Taut','Aligned'][f.marks]!:'On rails')
      text('advanceState',s.damage.transport?'Jammed':s.extra?.winding==='found'?'Slipping':f.stroke==='forward'?'At stop':f.stroke==='locked'?'Locked':f.roll==='finished'?'Released':'Free')
      text('brakeState',f.passed?'Passed':'Pending')
      text('filmHint',s.damage.transport?'Winder jammed. Replace or undo.':guided?advice?.text??hint.text:'Guidance off · Check the paper and the counter.')
      text('filmNext',advice?.label??operationName(f,hint.op))
      button('filmNext').hidden=!guided
      for(const k of controls){
        if(k==='clear')continue
        const b=button('film-'+k)
        b.querySelector('span')!.textContent=operationName(f,k)
        b.classList.toggle('next',guided&&(advice?advice.action.type==='transport'&&advice.action.op===k:hint.op===k))
      }
    }
    else text('gestures',drive?'Drag the lever or use the slider':'Drag to rotate · Scroll to zoom')
    if(repair&&s.handling.hood){
      text('gestures','10 ft chart · '+finderReading(s.position,s.focus,s.parallax).detail)
    }
    if(drive||exposed){
      for(const el of [slider,inline]){
        el.value=String(s.position)
        el.style.setProperty('--level',s.position+'%')
        el.setAttribute('aria-valuetext',distanceAt(s.position))
      }
      text('distance',distanceAt(s.position))
      text('driveState',s.damage.focus?'Bent arm':s.lubricated?'Smooth':'Stiff')
      get('needle').style.left=s.position+'%'
      text('travel',s.position+'%')
      text('cell',off(s,'lens')?'In tray':'Installed')
      text('grease',s.lubricated?'Serviced':'Dried grease')
      text('driveStatus',s.damage.focus?'Bent focus arm. Replace or undo.':s.lubricated?'Full travel restored.':s.position===55?'Binding at 55% travel.':'Resistance in the threads.')
      text('driveHint',overtravel&&!s.lubricated?'Forcing the lever can bend the arm.':!guided?'Guidance off':s.lubricated?'Move the lever between both stops. Watch the carrier slide on the guides.':
        'Move the lever to feel the limit. In Repair, lift the front cover and lubricate the helicoid.')
    }
  }
}
