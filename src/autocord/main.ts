import '@fontsource-variable/dm-sans'
import '@fontsource/ibm-plex-mono/latin-500.css'
import './style.css'
import { icon } from '../ui/icons'
import { createFoley } from './foley'
import './studio.css'
import './desk.css'
import './instruments.css'
import './playtest.css'
import './settings.css'
import { notebook } from './notebook'
import { language } from './language'
import { meterButton,setupTester } from './tester'
import { instrumentPanel } from './instruments'
import {wear} from './care'
import {detailBench} from './detail'
import { library } from './library'
import { desk } from './desk'
import { storage,type Preferences } from './saves'
import { type Fault,levels,services,notes,observe,orderOf,paperwork,stageOf,guidance,service,receive,type Ticket } from './orders'
import { samples, setupSurface } from './surfaces'
import { pointerBar, glyph } from './pointer'
import { inspector, sandboxShelf } from './sandbox'
import { timeline, type Component } from './workspace'
import { failures, type Failure, type CameraState } from './simulation'
import { trayArt } from './trayArt'
import { controls, revealControl, setupControls } from './controls'
import { diagnosisPanel, letter, findings, releaseNote, evidence } from './report'
import rack from '../assets/tools.svg?raw'
import kit from './kit.svg?raw'
import { switcher, panels, shelves, extraViews, setupStations } from './stations'
import { mount } from './view'
import { checks, glassClean, initial, next, off, parts, slots, spots, tools,
  type Action, type Finding, type Gauge, type Part, type Tool } from './simulation'

const get=<E extends HTMLElement=HTMLElement>(id:string)=>document.getElementById(id) as E
const line=(d:string)=>`<svg aria-hidden="true" class="icon" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`
const toolIds=Object.keys(tools) as Tool[]
const partIds=Object.keys(parts) as Part[]

const gauges:Gauge[]=['focus','parallax']
const close=line('M5 5l14 14M5 19 19 5')
let state=initial()
let history=timeline<CameraState>()
let ticket:Ticket|null=null
let hintStep=0
let active=false
let sync:ReturnType<typeof mount>=()=>{}
let catalog:Component[]=[]
let guided=true
const media=matchMedia('(prefers-reduced-motion: reduce)')
const saves=storage(()=>localStorage,!media.matches)
let motion=saves.prefs.motion
let soundOn=saves.prefs.sound&&typeof AudioContext!=='undefined'
get('lab').innerHTML=`${rack}${kit}
<header>
  <button class="brand" id="gameMenu" title="Workshop menu (Esc)" aria-label="Workshop menu">${icon('shutter')}Film Days <b>Workshop</b> ${glyph('M6 9l6 6 6-6')}</button>
  ${switcher}
  <nav>
    <button id="undo" title="Undo (⌘Z)" aria-label="Undo">${glyph('M9 5L3 11l6 6M3 11h11a6 6 0 0 1 6 6v2')}</button>
    <button id="redo" title="Redo (⇧⌘Z)" aria-label="Redo">${glyph('M15 5l6 6-6 6m6-6H10a6 6 0 0 0-6 6v2')}</button>
    <button id="guideMode" aria-pressed="true">${icon('bulb')}<span>Assist</span></button>
    <button id="help">${icon('order')}Manual</button>
    <button class="square" id="audio" aria-label="Sound" aria-pressed="true"></button>
    <button class="square" id="motion" aria-label="Motion" aria-pressed="true">${icon('motion')}</button>
    <button id="reset">${icon('reset')}Reset</button>
  </nav>
</header>
<main>
  <section id="stage" aria-label="Camera workbench">
    <canvas id="bench" aria-hidden="true"></canvas><div id="shadow"></div>
    <canvas id="furniture" hidden aria-hidden="true"></canvas>
    <canvas id="model" tabindex="0" aria-label="3D Autocord. Drag or use arrows to rotate. Home resets the view."></canvas>
    <div id="equipmentTargets" role="group" aria-label="Tool rack" hidden></div>
    <button id="equipment" aria-pressed="true" hidden>Hide tools</button>
    ${pointerBar}${samples}
    <button id="traceDrive" hidden aria-pressed="false">Show mechanism</button>
    <div class="badge" id="phase"></div>
    <button id="pathView" hidden aria-pressed="false">Show film path</button>
    <button id="labels" aria-pressed="true">Hide labels</button>
    ${partIds.map(p=>`<button class="tag ${['leather','left','detent','lever','viewing'].includes(p)?'west':''}" hidden data-anchor="${p}" id="part-${p}"><span>${parts[p]}</span></button>`).join('')}
    <div class="stageBottom">
      <div class="group" id="zoom">
        <button id="out" title="Zoom out" aria-label="Zoom out">${line('M5 12h14')}</button>
        <button id="home" title="Reset view" aria-label="Reset view">${line('M3 8V3h5m8 0h5v5M3 16v5h5m8 0h5v-5M9 12h6m-3-3v6')}</button>
        <button id="in" title="Zoom in" aria-label="Zoom in">${line('M5 12h14M12 5v14')}</button>
      </div>
      <div id="gestures">Drag to rotate · Scroll to zoom</div>
      <div id="handHint">Drag a control · W to orbit</div>
      <div class="group" id="quickDrive" hidden><button id="showDrive">Focus drive ↗</button><input id="quickRack" aria-label="Focus travel" type="range" min="0" max="100"></div>
      ${extraViews}
      <div class="group" id="benchViews"><button id="lookDown" hidden>Look down</button><button id="macro" aria-pressed="false">Macro</button><button id="hold" aria-pressed="false">${icon('hand')}<span>Pick up</span></button></div>
    </div>
    <div id="specimen" hidden><select id="studyPart" aria-label="Examine part"></select><button id="endStudy">Back to camera</button></div>
    <div id="stamp" hidden>${icon('check')} Service complete</div>
  </section>
  ${inspector}${panels}
  <aside id="service">
    <div class="heading">
      <div id="caseName" class="eyebrow"><i></i>Service order</div>
      <h1>Minolta Autocord</h1>

      <button id="readReport">${icon('order')}<span>Rosa’s report</span> →</button>
    </div>
    ${controls}
    <section id="job" hidden>
      <button id="orderSheet">${icon('order')} Work order <b id="jobStep"></b> →</button>
      <button id="getHint" hidden>${icon('bulb')} Hint</button>
    </section>
    <section id="instrumentRow" hidden>
      <button id="openInstruments" aria-keyshortcuts="I">${glyph('M2 12h4l3-7 5 14 3-7h5')} Instruments <kbd>I</kbd></button>
      <span id="entryCount" class="eyebrow"></span><p id="lastFinding"></p>
    </section>
    <section id="work">
      <div class="sectionTitle"><h2>Service checklist</h2><span id="total"></span></div>
      <div id="checks"></div>
    </section>
    <section id="tray">
      <div class="sectionTitle">
        <h2><button id="toggleTray" aria-expanded="false" aria-controls="traySlots">${icon('tray')}Parts tray <span id="count"></span>${line('M6 9l6 6 6-6')}</button></h2>
        <button id="study" hidden>Examine ↗</button>
      </div>
      <div class="slots" id="traySlots" hidden>${slots.map(p=>`<button id="tray-${p}" aria-label="${parts[p]} in tray" disabled>${trayArt[p]}<span>${({board:'Cover',leather:'Skin',lens:'Lens',detent:'Detent',left:'Set A',right:'Set B'})[p]}</span></button>`).join('')}</div>
    </section>
    <section class="feedback">
      <p role="status" id="status"></p>
      <p id="hint"></p>
    </section>
    <div class="actions">${meterButton}<button id="test">${icon('shutter')}<span>Bench test</span><kbd>T</kbd></button></div>
  </aside>
</main>
${sandboxShelf}${shelves}
<footer aria-label="Tools" id="repairTools">
  ${toolIds.map((k,i)=>`<button id="choose-${k}" aria-label="${tools[k]}" aria-keyshortcuts="${i+1}">
    <kbd>${i+1}</kbd><svg viewBox="-3 -3 54 54" aria-hidden="true"><use href="#tool-${k==='driver'?'release':k}"/></svg>${tools[k]}
  </button>`).join('')}
</footer>
<div id="keyline"><button id="saveGame">Save</button><button id="journal">${icon('order')}Notebook</button><button id="instant" title="Add snapshot (F8)" aria-label="Add snapshot" aria-keyshortcuts="F8">+ F8</button><b id="modeName">Select</b><span><kbd>Shift</kbd> Pan</span><span><kbd>⌘ / Ctrl</kbd> Interact</span><span><kbd>Alt</kbd> Loupe</span><span id="hoverName">Autocord</span><output id="fps" aria-live="off" hidden></output><output id="magnification">100%</output></div>
<dialog id="report" aria-labelledby="titleReport"><button class="close" aria-label="Close report">${close}</button>
  <div id="reportCode" class="eyebrow"><i></i>AC–01 · Minolta Autocord</div>
  <h2 id="titleReport">Customer report</h2>${letter}
  <section id="trace" hidden><h3>Shutter return · slowed down</h3>
    <p>Compare the interval from opening to closing.</p>
    <div id="signals"></div>
  </section>
  <h3>Bench notes</h3><ul id="findings"></ul>
  <section id="releaseNote" hidden>${releaseNote}</section>
  <div class="actions"><button class="active close">Return to bench</button></div>
</dialog>
<dialog id="diagnosis" aria-label="Shutter diagnosis"><button class="close" aria-label="Close diagnosis">${close}</button>${diagnosisPanel}</dialog>
<dialog id="manual" aria-label="Repair manuals"><button class="close" aria-label="Close manual">${close}</button>
  <div class="bookRail"><div class="bookBrand" translate="no">${icon('shutter')} FD / SERVICE</div><div class="bookNav"></div><div class="bookArt"></div></div>
  <div class="bookPane" tabindex="0"><div id="bookPage" translate="no"></div>
  <div id="controlNotes"><div class="eyebrow"><i></i>Workshop notes · <span id="manualCase">AC–01</span></div><h2>Clean, lubricate &amp; adjust</h2>
  <p>F8 adds a bench snapshot to your notebook. Double-click a component with Select to center it. Examine lets you rotate a tray part. Home restores the view.</p>
  <p id="jobNotes" hidden></p>
  <p>Q selects, W orbits and E interacts. A pans and S opens the loupe. Scroll to adjust magnification. D applies force on your next click and can break a part. Hold Shift to pan, ⌘ / Ctrl to interact or Option / Alt for the loupe. Undo with ⌘ / Ctrl + Z. Add Shift to redo.</p>
  <p>Use E to drag the red speed lever or silver aperture lever. Up gives a slower speed or a wider aperture. Tap a mark to set it. Turn the lock collar and press the center to test the release. Use W to rotate the camera.</p>
  <p>Sandbox has two independent cameras. Switch models above the parts list. Select any component or search by name. Drag with Interact to detach and move it. Click again with Interact to refit. Delete toggles removal, I isolates the selection. Use the exploded view to reach buried parts. Choose a mechanism on the shelf. Show mechanism hides unrelated parts. Move the second slider to test travel. Missing or broken drive parts block travel. Check assembly lists incomplete groups.</p>
  <p>Explore freely. Pick up the camera, open the finder and move Focus to bring the 10 ft chart into view. Click the hood, crank, release collar and button directly, or use Camera controls. Cock and unlock in either order. Try different speeds and listen to the return. The release runs a mechanical check without taking a photograph.</p>
  <p>Press M in Repair to open the shutter speed tester. Drag the top to move it. Choose a speed and press Test, or cock, unlock and press the camera release. The dashed line shows the target. Positive error means a longer pulse. Log stores the last 20 readings for this camera.</p>
  <p>On a customer job, I opens Instruments. Each button takes one reading. Compare the shutter interval, selector click and lever travel with the reference. The far chart tests focus. The near chart tests vertical framing. Click a part under the loupe to inspect it. Press Q to return to Select.</p>
  <p>Before approval, T checks only shutter return. After approval, Bench test checks an assembled camera. With parts in the tray, Test shutter runs a dry cycle only. Use Macro to watch the exposed leaves in slow motion. Reassemble to sign off. You can start service at any time. Pick a tool from the rack or toolbar and click a part or its label. Click Parts tray on the right to open or close the tray. Click an illustrated part to use the selected tool. Click Camera controls to fold or expand the panel. Hide tools clears the rack. Drag to turn it. Macro centers the lower lens. Reset the view to recover hidden labels.</p>
  <p class="lesson">Driver moves screw sets. Hand lifts assemblies and worn parts. Click an occupied slot with the same tool to refit it. Use Replace in the tray to exchange a damaged part for a fresh one.</p>
  <p class="lesson">Inspect the exposed mechanism for clues. Clean clears deposits. Lubricate frees the threaded focus drive. Use Adjust on the focus lever for both alignment checks. Compare the slowed shutter traces in the report. Test again after reassembly.</p>
  <p class="lesson">Focus drive shows a temporary cutaway. Drag the lever or use its slider. The front moves along its guides as the brass thread turns. Removing the taking lens in Repair also exposes the drive. In Master or practice with Assist off, forcing the lever can bend the arm. Service the drive for full travel.</p>
  <p>Film transport uses a reusable 120 roll. Move the empty spool down, load the upper chamber, thread the leader and wind to the red marks. Close the back, wind forward, return the crank and test its interlock. Use Show film path to see each frame advance with the back latched. Repeat for all 12 frames or use Reset film. No images are taken.</p>
  <p>Use 1–7 for tools, T for test, Tab and Enter to interact, arrows to rotate or adjust, Home on the model to recenter and Escape to close a panel. Assist highlights the next tool and target.</p>
  <small>Type I exterior study with simplified parts based on several variants. Procedures and bench values are fictional. Do not use this puzzle as a repair guide.</small></div></div>
</dialog>
<dialog id="confirm"><h2>Restart the repair?</h2><p>This resets the service case, film and both sandbox cameras. You can undo it.</p>
  <div class="actions"><button class="close">Cancel</button><button class="active" id="accept">Restart</button></div>
</dialog>
<dialog id="lens">
  <button class="close" aria-label="Close lens">${close}</button>
  <div class="eyebrow"><i></i>Optics · Taking lens</div>
  <h2 id="residue" aria-live="polite"></h2><p>Wipe across the marks or select them individually.</p>
  <div id="glass">
    <canvas id="cleaningLens" width="512" height="512" aria-hidden="true"></canvas>
    ${spots.map(([x,y],i)=>`<button aria-label="Clean mark ${i+1}" id="spot${i}" style="left:${x}%;top:${y}%"></button>`).join('')}
  </div>
  <div class="actions"><button class="close active">Return to bench</button></div>
</dialog>
<dialog id="alignment">
  <button class="close" aria-label="Close alignment">${close}</button>
  <div class="eyebrow"><i></i>Optical bench</div>
  <h2>Check the shop sign</h2>
  <p>The finder sits higher than the taking lens. Compare near and far. Adjust focus and the bench overlay until the near sign fits its outline.</p>
  <div id="grid"><div id="mark">PRESS</div></div>
  <div class="rangeBtns"><button id="near" aria-pressed="true">Near sign</button><button id="far" aria-pressed="false">Far sign</button><span id="rangeNote"></span></div>
  ${gauges.map(k=>`<div class="control"><label for="${k}">${k==='focus'?'Focus lever':'Parallax overlay'}</label>
    <output class="readout" id="${k}Val" for="${k}"></output><input type="range" id="${k}" min="-8" max="8"></div>`).join('')}
  <div class="actions"><button class="close active">Return to bench</button></div>
</dialog>`
function preferences(){
  get('audio').innerHTML=icon(soundOn?'volume':'quiet')
  for(const [name,value] of [['audio',soundOn],['motion',motion]] as const){
    get(name).setAttribute('aria-pressed',String(value))
    get(name).title=(name==='audio'?'Sound':'Motion')+(value?' on':' off')
  }
}
const sound=createFoley(()=>{soundOn=false;saves.prefs.sound=false;preferences()})
get('audio').onclick=()=>{
  soundOn=!soundOn
  saves.prefs.sound=soundOn
  saves.preferences()
  if(soundOn)sound.preview()
  else sound.stop()
  preferences()
}
function setMotion(enabled:boolean){
  motion=enabled
  saves.prefs.motion=motion
  saves.preferences()
  if(!motion)for(const a of get('tray').getAnimations({subtree:true}))a.cancel()
  preferences()
}
get('motion').onclick=()=>setMotion(!motion)
media.onchange=()=>setMotion(!media.matches)
preferences()

const bench=get<HTMLCanvasElement>('bench')
setupSurface(bench)
const dialog=(id:string)=>get<HTMLDialogElement>(id)
const button=(id:string)=>get<HTMLButtonElement>(id)
const status=get('status')
const test=button('test')
let far=false
let selected:Finding|undefined
function alignment(){
  const dy=far?0:state.parallax
  get('mark').style.transform='translate('+state.focus*7+'px,'+dy*8+'px)'
  get('mark').style.filter='blur('+Math.abs(state.focus)*.34+'px)'
  get('mark').classList.toggle('aligned',!state.focus&&!dy)
  get('near').setAttribute('aria-pressed',String(!far))
  get('far').setAttribute('aria-pressed',String(far))
  get('rangeNote').textContent=far?'Offset negligible':'Check vertical offset'
  get<HTMLInputElement>('parallax').disabled=far
}
get('near').onclick=()=>{far=false;alignment()}
get('far').onclick=()=>{far=true;alignment()}
get('readReport').onclick=()=>{
  const customer=ticket?orderOf(ticket):null
  get('reportCode').textContent=(ticket?.id??'AC–01')+' · Minolta Autocord'
  get('report').querySelector('blockquote')!.outerHTML=customer?'<blockquote><p>'+customer.note+'</p><cite>'+customer.customer+'</cite></blockquote>':state.drill?'<blockquote>Practice</blockquote>':letter
  get('findings').innerHTML=ticket?notes(ticket).map(note=>'<li>'+note+'</li>').join('')||'<li>Awaiting inspection.</li>':state.drill?state.drill.map(f=>'<li>'+services[f][0]+'</li>').join('')||'<li>No faults.</li>':findings(state)
  get('trace').hidden=!state.tested&&!state.handling.cycles
  get('signals').replaceChildren()
  for(const [name,free] of [['Intake',customer?!customer.faults.includes('shutter'):!!state.drill&&!state.drill.includes('shutter')],['Current',state.clear],['Reference',true]] as const){
    const row=document.createElement('button')
    row.className=free?'signal free':'signal late'
    row.innerHTML=icon('volume')+'<b>'+name+'</b><i></i>'+(free?'Crisp':'Delayed')
    row.onclick=()=>{
      if(soundOn)sound.returnTest(free)
      for(const b of get('signals').children)b.setAttribute('aria-pressed',String(b===row))
      if(motion)row.querySelector('i')!.animate([{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0)'}],{duration:820})
    }
    get('signals').append(row)
  }
  get('releaseNote').hidden=!state.complete||!!ticket||!!state.drill
  dialog('report').showModal()
  dialog('report').scrollTop=state.complete?dialog('report').scrollHeight:0
}
const clues=document.querySelectorAll<HTMLButtonElement>('[data-clue]')
function examine(id?:Finding){
  selected=id
  for(const b of clues)b.setAttribute('aria-pressed',String(b.dataset.clue===id))
  get('clue').textContent=id?evidence[id]:'Examine the parts above. You can change your mind.'
  get('verdict').textContent=''
  button('record').disabled=!id
  button('record').textContent='Record diagnosis'
}
for(const b of clues)b.onclick=()=>examine(b.dataset.clue as Finding)
get('record').onclick=()=>{
  if(state.diagnosed)dialog('diagnosis').close()
  else if(selected)dispatch({type:'diagnose',finding:selected})
}
let transportBusy=false
function updateHistory(){
  button('undo').disabled=!history.canUndo
  button('redo').disabled=!history.canRedo
  const faults=get('faults')
  faults.hidden=state.station==='sandbox'||!Object.keys(state.damage).length
  faults.replaceChildren()
  for(const failure of Object.keys(state.damage) as Failure[]){
    const repair=document.createElement('button')
    repair.textContent=failures[failure]+' · Replace'
    repair.onclick=()=>dispatch({type:'remedy',failure})
    faults.append(repair)
  }
}
function restore(redo:boolean){
  const saved=history.step(state,redo)
  if(saved===state)return
  sound.stop()
  state=saved
  journal.record(redo?'Redo':'Undo')
  save()
  for(const d of document.querySelectorAll<HTMLDialogElement>('dialog[open]'))d.close()
  status.textContent=get('filmStatus').textContent=redo?'Change reapplied.':'Change undone.'
  status.classList.remove('warning')
  get('filmStatus').classList.remove('warning')
  render()
  sync({type:'history'})
  tester.restore()
}
button('undo').onclick=()=>restore(false)
button('redo').onclick=()=>restore(true)
window.addEventListener('pointerup',finishGesture,true)
window.addEventListener('pointercancel',finishGesture,true)
window.addEventListener('change',flushSave,true)
window.addEventListener('keyup',finishGesture)
window.addEventListener('keydown',e=>{
  if(document.querySelector('#notebook[open],#manual[open],#detail[open]'))return
  if(!active||menu.open||e.target instanceof HTMLInputElement&&e.target.type==='search')return
  if((e.metaKey||e.ctrlKey)&&['y','z'].includes(e.key.toLowerCase())){
    e.preventDefault()
    restore(e.key.toLowerCase()==='y'||e.shiftKey)
  }
})

const tester=setupTester(()=>state,dispatch,()=>motion)
const renderControls=setupControls(dispatch)
const renderStations=setupStations(()=>state,dispatch,()=>ticket)
function masterHint(s:CameraState){
  if(s.tool==='clean'&&off(s,'lens')&&!s.damage.shutter){
    if(!s.clear)return 'Click the blades inside the lower ring. For glass, click Lens in the tray.'
    if(s.film.roll==='empty'&&!s.film.open)return 'Press T to test the shutter with the lens off.'
  }
  return 'Use the service notes and your findings.'
}
function render(){
  detail.update()
  renderControls(state)
  updateHistory()
  const step=ticket?guidance(ticket,state):next(state)
  const results=Object.entries(checks(state))
  const passed=results.filter(([,ok])=>ok).length
  const customer=ticket?orderOf(ticket):null
  get('lab').dataset.level=ticket?.level??'practice'
  get('caseName').innerHTML='<i></i>'+(ticket?.id??(state.drill?'Practice':'Service order'))
  get('job').hidden=!ticket
  get('jobNotes').hidden=!ticket
  get('getHint').hidden=ticket?.level!=='technician'||state.complete
  const intake=ticket?.phase==='inspect'||ticket?.phase==='estimate'
  get('work').hidden=intake||ticket?.level==='master'&&!state.complete
  get('instrumentRow').hidden=!ticket||state.complete||!get('work').hidden
  const mountPoint=!ticket||state.complete||get('work').hidden?get('instrumentRow'):get('work').querySelector('.sectionTitle')!
  get('work').querySelector('h2')!.textContent=mountPoint===get('instrumentRow')?'Service checklist':'Checks'
  const open=get('openInstruments')
  if(open.parentElement!==mountPoint)mountPoint.insertBefore(open,mountPoint===get('instrumentRow')?get('entryCount'):get('total'))
  if(ticket){
    const entries=notes(ticket)
    get('entryCount').textContent=entries.length+(entries.length===1?' check':' checks')
    get('lastFinding').hidden=!intake
    get('lastFinding').textContent=entries.length?'Last note · '+entries.at(-1):'Test a control or inspect a part to start your notes.'
    get('openInstruments').classList.toggle('prompt',guided&&!!step.instrument)
  }
  get('guideMode').querySelector('span')!.textContent=ticket?levels[ticket.level].name:guided?'Assist':'Assist off'
  get('guideMode').setAttribute('aria-pressed',String(guided))
  get('guideMode').title=ticket?'Change difficulty':'Toggle guidance'
  if(ticket)get('guideMode').removeAttribute('aria-pressed')
  if(ticket){
    get('jobStep').textContent=stageOf(ticket,state)
    get('jobNotes').textContent=levels[ticket.level].description+' Support each proposed repair with an observation. Record your diagnosis in Work order, obtain approval and return the tested camera. The upper lens feeds the finder. Check the lower lens, slow return, selector, covering, focus travel and near chart. Check for past repairs beneath the covering. Test the advance and back in Film transport.'
  }
  for(const [i,id] of partIds.entries()){
    const known=!ticket||guided||ticket.level==='technician'&&ticket.identified.includes(id)
    get('part-'+id).querySelector('span')!.textContent=known?parts[id]:'Point '+String(i+1).padStart(2,'0')
  }
  const stage=state.complete?'Signed off':!state.tray.length&&!state.tested&&!state.clear?'Inspection':
    off(state,'board')?'Mechanism':state.tray.length?'Parts service':passed===results.length?'Verification':'Service'
  get('phase').textContent=(ticket?.id??'AC–01')+'  /  '+(intake?stageOf(ticket!,state):stage)
  get('stamp').hidden=!state.complete||state.station!=='repair'
  get('total').textContent=intake?'':passed+' / '+results.length
  get('checks').innerHTML=intake?'':results.map(([name,pass])=>`<span class="${pass?'pass':''}" role="img" aria-label="${name} ${pass?'passed':'pending'}">${pass?icon('check'):'<i></i>'}${name}</span>`).join('')
  get('study').hidden=get('traySlots').hidden||!state.tray.length
  get('count').textContent=state.tray.length+' / '+slots.length
  if(!ticket)get('hint').textContent=state.complete?state.drill?'Service complete.':'Open the service report for Rosa’s collection note.':guided?step.text:'Guidance off · Inspect parts for clues.'
  else{
    get('hint').textContent=guided?step.text:state.complete?'Open Work order for collection.':
      ticket.level==='master'?masterHint(state):hintStep>1?step.text:hintStep===1?
      (ticket.phase!=='approved'?'Compare the intake symptoms with your findings.':step.part?'Check the '+parts[step.part].toLowerCase()+'.':'Check your service results.'):'Inspect a point to identify it.'
  }
  for(const id of toolIds){
    const b=button('choose-'+id)
    b.setAttribute('aria-pressed',String(state.tool===id))
    b.disabled=state.complete
    b.classList.toggle('prompt',guided && step.tool===id && state.tool!==id)
  }
  for(const p of partIds)get('part-'+p).classList.toggle('prompt',guided && p===step.part)
  for(const p of slots){
    const b=button('tray-'+p)
    b.disabled=!off(state,p)
    b.classList.toggle('prompt',guided && p===step.part && !b.disabled)
    const fresh=(p==='leather'||p==='detent') && state.renewed.includes(p)
    b.classList.toggle('fresh',fresh)
    b.classList.toggle('mismatch',p==='left'&&!!state.extra?.mismatch)
    b.classList.toggle('hazy',p==='lens'&&!glassClean(state))
    b.title=(fresh?'New ':'')+parts[p]+(b.disabled?' · installed':' · in tray')
  }
  get('toggleTray').classList.toggle('prompt',guided&&!!step.part&&off(state,step.part)&&get('traySlots').hidden)
  test.classList.toggle('active',(guided && !!step.test) || state.complete)
  test.disabled=state.complete&&!ticket
  test.querySelector('span')!.textContent=state.complete?(ticket?'Return camera':'Test passed'):intake||state.tray.length?'Test shutter':passed===results.length?'Final bench test':'Bench test'
  spots.forEach((_,i)=>button('spot'+i).hidden=state.cleaned.includes(i))
  const remaining=spots.length-state.cleaned.length
  get('residue').textContent=glassClean(state)?'Lens clear':remaining+(remaining===1?' mark remaining':' marks remaining')
  for(const k of gauges){
    const control=get<HTMLInputElement>(k)
    control.value=String(state[k])
    control.style.setProperty('--level',(state[k]+8)*6.25+'%')
    get(k+'Val').textContent=state[k]===0?'Aligned':(state[k]>0?'+':'')+state[k]
  }
  alignment()
  get('manualCase').textContent=ticket?.id??'AC–01'
  renderStations(guided,ticket?.id,ticket?ticket.level==='master':!guided)
  get('readReport').querySelector('span')!.textContent=state.drill?'Practice':state.complete?'Service report':customer?customer.customer.split(' ')[0]+'’s report':'Rosa’s report'
}
function dispatch(a:Action){
  if(dialog('notebook').open)return
  if(a.type==='transport'&&a.op!=='clear'&&transportBusy)return
  if(transportBusy&&a.type==='handle'&&a.control==='cock'){status.textContent='Winder moving. Let the handle return.';return}
  if(!active||menu.open)return
  if(tester.enabled&&(a.type==='test'||a.type==='handle'&&a.control==='press'))a={...a,meter:true}
  const before=state
  const previous=ticket
  const clearHint=hintStep>0
  const result=service(ticket,state,a,catalog)
  const sweep=a.type==='handle'&&a.drag?a.control:undefined
  journal.record({action:a,cue:result.cue,message:result.message},a.type==='rack'?'rack':a.type==='tune'?a.gauge:sweep??'')
  if(ticket){
    if(a.type==='reset'){
      ticket=receive(orderOf(ticket),ticket.level).ticket
      history=timeline<CameraState>()
    }else ticket=observe(ticket,state,a,result)
    if(result.cue!=='blocked'&&a.type!=='select')hintStep=0
  }
  if(!(ticket&&a.type==='reset')&&result.state!==state&&a.type!=='station'&&a.type!=='model'&&a.type!=='select'&&(
    a.type==='rack'?state.position!==result.state.position||state.damage!==result.state.damage:
    a.type==='tune'?state[a.gauge]!==result.state[a.gauge]:JSON.stringify(state)!==JSON.stringify(result.state))){
    const gesture=a.type==='rack'?'rack':a.type==='tune'?a.gauge:sweep
    history.push(state,gesture)
    updateHistory()
  }
  state=result.state
  const continuous=a.type==='rack'||a.type==='tune'||!!sweep
  if(result.cue!=='blocked'){
    if(continuous&&before.damage===state.damage)scheduleSave()
    else save()
  }
  if(a.type==='transport'&&result.cue!=='blocked'&&!state.film.open&&state.film.roll==='empty'){
    status.textContent=state.complete?'Service complete.':'Film chamber empty. Back latched.'
    status.classList.remove('warning')
  }
  if(a.type==='reset'){
    setTray(false)
    status.textContent=result.message
    status.classList.remove('warning')
  }
  if(a.type==='transport'&&state.station==='film'||a.type==='maintain'||a.type==='reset'){
    get('filmStatus').textContent=a.type==='reset'?'Check the advance and return.':result.message
    get('filmStatus').classList.toggle('warning',result.cue==='blocked'||result.cue==='failed')
  }else if(a.type!=='station'&&state.station==='repair'){
    if(status.textContent!==result.message)status.textContent=result.message
    status.classList.toggle('warning',result.cue==='failed'||result.cue==='blocked')
  }
  if(!ticket&&a.type==='station'&&a.station==='repair'&&!state.tested&&!state.tray.length&&!state.inspected)status.textContent='Ready for inspection.'
  if(soundOn)sound.respond(a,result,motion)
  if(a.type==='rack'&&!clearHint&&ticket===previous&&state.damage===before.damage){
    renderControls(state,true)
    button('undo').disabled=!history.canUndo
    button('redo').disabled=!history.canRedo
    if(state.station==='drive'||off(state,'lens')||state.handling.hood)renderStations(guided,ticket?.id,ticket?ticket.level==='master':!guided)
  }
  else render()
  if(result.open){
    if(result.open==='diagnosis'){
      examine()
      for(const b of clues)b.disabled=false
    }
    if(result.open==='alignment'){far=false;alignment()}
    dialog(result.open).showModal()
    if(result.open==='alignment')get('focus').focus()
    else if(result.open==='lens')get('glass').querySelector<HTMLButtonElement>('button:not([hidden])')?.focus()
  }
  if(a.type==='diagnose'){
    get('verdict').textContent=result.message
    if(state.diagnosed){
      for(const b of clues)b.disabled=true
      get('record').textContent='Return to bench'
    }
  }
  if(a.type==='wipe'){
    const target=get('glass').querySelector<HTMLButtonElement>('button:not([hidden])')??dialog('lens').querySelector<HTMLButtonElement>('.active')!
    target.focus({preventScroll:true})
  }
  if(motion && a.type==='use' && ['remove','unlock','attach','lock','adjust'].includes(result.cue)){
    get('tray-'+a.part)?.animate([{transform:'translateY(-6px)'},{transform:'translateY(0)'}],{duration:200})
  }
  if(result.cue!=='blocked')sync(a)
  if(a.type!=='rack'&&a.type!=='tune')tester.update(a,result)
  if(a.type==='use' && !result.open && result.cue!=='blocked' && guided){
    const step=ticket?guidance(ticket,state):next(state)
    if(step.test)test.focus({preventScroll:true})
    else if(step.tool && step.tool!==state.tool)get('choose-'+step.tool).focus({preventScroll:true})
  }
  return result
}
function use(part:Part){dispatch({type:'use',part})}
for(const p of partIds)get('part-'+p).onclick=()=>use(p)
for(const p of slots)get('tray-'+p).onclick=()=>use(p)
for(const tool of toolIds)get('choose-'+tool).onclick=()=>dispatch({type:'select',tool})
for(const gauge of gauges){
  const slider=get<HTMLInputElement>(gauge)
  slider.oninput=()=>dispatch({type:'tune',gauge,value:slider.valueAsNumber})
  slider.onchange=()=>{if(soundOn)sound.preview()}
}
spots.forEach((_,i)=>{
  const b=button('spot'+i)
  b.onclick=()=>dispatch({type:'wipe',spot:i})
  b.onpointerenter=e=>{if(e.buttons===1)b.click()}
})
get('glass').onpointerdown=e=>{
  if(e.pointerType==='touch' && e.target instanceof HTMLElement)e.target.releasePointerCapture(e.pointerId)
}
test.onclick=()=>state.complete&&ticket?menu.sheet():dispatch({type:'test'})
get('gameMenu').onclick=()=>menu.pause()
get('orderSheet').onclick=()=>menu.sheet()
get('openInstruments').onclick=instrumentPanel(()=>({ticket,camera:state}),dispatch,tester.open)
get('getHint').onclick=()=>{
  if(!ticket)return
  ticket=paperwork(ticket,state,{type:'hint'})
  hintStep++
  save()
  render()
}
get('guideMode').onclick=()=>{
  if(ticket){menu.modes();return}
  guided=!guided
  get('guideMode').setAttribute('aria-pressed',String(guided))
  get('guideMode').querySelector('span')!.textContent=guided?'Assist':'Assist off'
  render()
  sync({type:'history'})
}
function dismissIntro(){
  if(!saves.prefs.tutorialSeen){
    saves.prefs.tutorialSeen=true
    saves.preferences()
  }
  get('firstInspection')?.remove()
}
function visitCheck(id:Fault){
  // Send the player to a control. Only a deliberate test records a result.
  if(menu.open)dialog('desk').close()
  const station=id==='seal'?'film':'repair'
  if(state.station!==station)button('mode-'+station).click()
  let target:string
  if(id==='seal')target='maintain-probe'
  else if(id==='winding')target='hand-cock'
  else if(id==='shutter')target='test'
  else if(id==='selector'&&!off(state,'board'))target='speed'
  else if(id==='drive'||id==='focus'||id==='parallax'){
    button('openInstruments').click()
    target='probe-'+id
  }else{
    const part=id==='selector'?'detent':id==='optics'?'lens':id==='mismatch'?'left':'leather'
    const lift=part==='left'&&!off(state,'leather')||part==='detent'&&!off(state,'lens')
    button(lift?'choose-hand':'choose-inspect').click()
    const key=lift?(part==='left'?'leather':'lens'):part
    target=(off(state,key)?'tray-':'part-')+key
    if(!off(state,key)&&button(target).hidden)button('home').click()
  }
  if(target.startsWith('tray-')&&get('traySlots').hidden)target='toggleTray'
  const focus=revealControl(target)
  const showTarget=()=>{
    if(!focus.getClientRects().length){get('model').focus();return}
    focus.focus()
    focus.classList.add('fromSheet')
    focus.addEventListener('blur',()=>focus.classList.remove('fromSheet'),{once:true})
  }
  if(target.startsWith('part-'))requestAnimationFrame(showTarget)
  else showTarget()
}
const openBook=library(()=>ticket,dismissIntro,visitCheck)
const detail=detailBench({
  read:()=>({t:ticket,s:state}),visit:visitCheck,act:dispatch,
  order:()=>menu.sheet(),motion:()=>motion,
  quote:id=>{
    if(!ticket)return
    ticket=paperwork(ticket,state,{type:'extra',id})
    save()
    detail.update()
  },
})
// A view preference for this visit only. Never move parts or write a save.
function setTray(open:boolean){
  if(open===!get('traySlots').hidden)return
  get('traySlots').hidden=!open
  button('toggleTray').setAttribute('aria-expanded',String(open))
}
button('toggleTray').onclick=()=>{
  setTray(get('traySlots').hidden)
  render()
}
get('help').onclick=()=>openBook(state.station==='sandbox'?(state.sandboxModel==='silent'?'silent':'auto'):ticket?.phase==='inspect'?'sheet':'general')
document.addEventListener('keydown',e=>{
  if(e.key!=='F1'||e.repeat)return
  e.preventDefault()
  if(dialog('manual').open)dialog('manual').close()
  else openBook('tutorial',!active)
})
get('reset').onclick=()=>{
  get('confirm').querySelector('p')!.textContent=ticket?'This restarts the current order, including its inspection and estimate. This cannot be undone.':'This resets the practice case, film and both sandbox cameras. You can undo it.'
  dialog('confirm').showModal()
}
get('accept').onclick=()=>{dialog('confirm').close();dispatch({type:'reset'})}
for(const b of document.querySelectorAll<HTMLButtonElement>('.close'))b.onclick=()=>b.closest('dialog')!.close()
document.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||e.repeat||document.querySelector('dialog[open]'))return
  if(state.station!=='repair'){
    if(e.key==='Escape')button('mode-repair').click()
    return
  }
  if(e.key==='Escape'){e.preventDefault();menu.pause();return}
  const tool=toolIds[Number(e.key)-1]
  if(tool)button('choose-'+tool).click()
  if(e.key.toLowerCase()==='m'&&!(e.target instanceof HTMLSelectElement))button('openTester').click()
  if(e.key.toLowerCase()==='i'&&ticket)button('openInstruments').click()
  if(e.key.toLowerCase()==='t')test.click()
})
// Physical gestures update the model immediately. Commit the settled
// position once, including keyboard, cancelled drags and tab switches.
let pendingSave:number|undefined
function scheduleSave(){
  clearTimeout(pendingSave)
  pendingSave=window.setTimeout(save,250)
}
function flushSave(){if(pendingSave!==undefined)save()}
function finishGesture(){history.stop();flushSave()}
function save(){
  clearTimeout(pendingSave)
  pendingSave=undefined
  if(!active)return
  saves.save(ticket,state)
  get('saveGame').textContent=saves.persistent?'Saved locally':'Session only'
}
function configure(patch:Partial<Preferences>){
  Object.assign(saves.prefs,patch)
  if(patch.language)language(patch.language)
  soundOn=saves.prefs.sound&&typeof AudioContext!=='undefined'
  if(!soundOn)sound.stop()
  if(patch.sound&&soundOn)sound.preview()
  if(patch.motion!==undefined)setMotion(patch.motion)
  saves.preferences()
  preferences()
  sync({type:'refresh'})
}
const journal=notebook(()=>({ticket,camera:state}),()=>active)
const menu=desk({
  tripSound:fire=>fire?sound.returnTest(true):sound.preview(),
  book:openBook,dismissIntro,notebook:()=>journal.open(),slots:saves,read:()=>({ticket,camera:state}),save,preferences:configure,
  preview:session=>sync({type:'preview',session}),redraw:()=>sync({type:'refresh'}),
  title(on){
    sound.stop()
    active=!on
    get('lab').toggleAttribute('data-title',on)
    sync({type:'refresh'})
  },
  update(action){
    if(!ticket)return
    if(action.type==='note'){ticket=paperwork(ticket,state,action);save();return}
    journal.record(action)
    ticket=paperwork(ticket,state,action)
    guided=ticket.level==='apprentice'
    hintStep=0
    save()
    render()
    sync({type:'refresh'})
  },
  load(job,camera){
    tester.close()
    journal.clear()
    ticket=job
    setTray(false)
    state=job&&!camera.care?{...camera,care:wear(job)}:camera
    guided=!ticket||ticket.level==='apprentice'
    hintStep=0
    history=timeline<CameraState>()
    get('filmStatus').textContent='Check the advance and return.'
    status.textContent=ticket?orderOf(ticket).title+' · '+orderOf(ticket).customer:'Ready for inspection.'
    status.classList.remove('warning')
    get('filmStatus').classList.remove('warning')
    render()
    sync({type:'load'})
    save()
    get('model').focus({preventScroll:true})
  },
})
get('saveGame').onclick=()=>{
  save()
  status.textContent=saves.persistent?'Saved on this browser.':'Storage unavailable. Keep this tab open.'
}
setInterval(()=>{
  if(active&&ticket&&!state.complete&&!document.hidden&&!menu.open&&!document.querySelector('#notebook[open],#manual[open],#detail[open]')){
    ticket={...ticket,seconds:ticket.seconds+1}
    if(ticket.seconds%10===0)save()
  }
},1000)
window.addEventListener('pagehide',save)
document.addEventListener('visibilitychange',()=>{if(document.hidden)save()})
get('filmStatus').textContent='Check the advance and return.'
status.textContent='Ready for inspection.'
render()
const model=get<HTMLCanvasElement>('model')
if(model.getContext('webgl2',{alpha:true,antialias:true})){
  sync=mount(model,()=>state,dispatch,()=>!motion,moving=>{transportBusy=moving},units=>{catalog=units},()=>guided,saves.prefs,saves.preferences,()=>ticket?.level??'practice',journal.record,detail.open)
  menu.home()
  language(saves.prefs.language)
}else{
  get('stage').innerHTML='<p class="error">This 3D camera needs WebGL 2. Open this page in a browser with hardware acceleration enabled.</p>'
}
