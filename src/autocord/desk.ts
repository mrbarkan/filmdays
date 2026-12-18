import {cases,compact,jobFor,receiveTrip,type Trip,type Job} from '../trip/game'
import {stage,tripBench} from '../trip/bench'
import {careNames,finished} from './care'
import { inspection } from './inspection'
import { cameraPreview,type Preview } from './preview'
import { backupDialog } from './backups'
import { changelog,release,repository } from './release'
import { icon } from '../ui/icons'
import { glyph } from './pointer'
import { walkIn,walkInId,levels,orders,orderOf,stageOf,services,faults,receive,diagnosisProblem,notes,total,type Order,type DeskAction,type Ticket,type Level } from './orders'
import { type Preferences,type Save,type storage } from './saves'
import { checks,type CameraState } from './simulation'

type Desk={
  tripSound:(fire:boolean)=>void
  slots:ReturnType<typeof storage>
  read:()=>{ticket:Ticket|null,camera:CameraState}
  load:(ticket:Ticket|null,camera:CameraState)=>void
  update:(action:DeskAction)=>void
  preferences:(patch:Partial<Preferences>)=>void
  title:(on:boolean)=>void
  preview:(session?:Preview)=>void
  redraw:()=>void
  save:()=>void
  book:(page:string,home?:boolean)=>void
  dismissIntro:()=>void
  notebook:()=>void
}
const beta='<small translate="no" class="betaTag">Beta</small>'
const arrow=glyph('M3 12h17m-7-7 7 7-7 7')
const back=glyph('M21 12H4m7 7-7-7 7-7')
const gear=glyph('M3 6h4m4 0h10M3 12h10m4 0h4M3 18h4m4 0h10M7 4h4v4H7zM13 10h4v4h-4zM7 16h4v4H7z')
const titles=Object.keys(levels) as Level[]
const elapsed=(t:Ticket)=>Math.floor(t.seconds/60)+'m '+t.seconds%60+'s'
const btn=(id:string,content:string,css='')=>`<button id="${id}" class="${css}">${content}</button>`
const primary=(id:string,text:string)=>btn(id,text+arrow,'primary')
const heading=(code:string,title:string)=>`<div class="code">${code}</div><h2>${title}</h2>`
const levelList=(active:Level)=>`<div class="levelList" role="group" aria-label="Difficulty">${titles.map((l,i)=>
  `<button data-level="${l}" aria-pressed="${l===active}"><i>${'▮'.repeat(i+1)}</i><b>${levels[l].name}</b><span>${levels[l].description}</span></button>`).join('')}</div>`

export function desk(api:Desk){
  const {slots}=api
  const d=document.createElement('dialog')
  d.id='desk'
  d.setAttribute('aria-label','Workshop menu')
  document.body.append(d)
  let esc=()=>{}
  let choice=orders[0]!
  const savedWalkIn=slots.jobs.get(walkInId)
  let preview=savedWalkIn?orderOf(savedWalkIn.ticket):walkIn(1+Math.floor(Math.random()*9999))
  let difficulty:Level='apprentice'
  d.oncancel=e=>{e.preventDefault();esc()}
  const on=(id:string,fn:()=>void)=>{const b=d.querySelector<HTMLButtonElement>('#'+id);if(b)b.onclick=fn}
  const focus=(selector:string)=>d.querySelector<HTMLElement>(selector)?.focus({preventScroll:true})
  function page(css:string,markup:string,goBack:()=>void){
    esc=goBack
    d.className=css
    d.innerHTML=markup
    if(!d.open)d.showModal()
    d.scrollTop=0
    focus('button:enabled')
  }
  const close=()=>d.close()
  function enter(ticket:Ticket|null,camera:CameraState){
    close()
    api.dismissIntro()
    api.title(false)
    api.load(ticket,camera)
  }
  const backup=backupDialog(slots,()=>{
    const restored=slots.jobs.get(walkInId)
    if(restored)preview=orderOf(restored.ticket)
    home()
  })
  const languages=()=>'<select id="language" aria-label="Language">'+Object.entries({en:'English','pt-BR':'Português (Brasil)',es:'Español',ja:'日本語'}).map(([id,name])=>`<option value="${id}" ${id===slots.prefs.language?'selected':''}>${name}</option>`).join('')+'</select>'
  function bindLanguage(){
    const field=d.querySelector<HTMLSelectElement>('#language')!
    field.onchange=()=>api.preferences({language:field.value})
  }
  function home(){
    api.title(true)
    const trip=slots.currentTrip()
    const save=slots.current()
    const current=trip||save
    const continued=trip?btn('continue',icon('steps')+'<span>Continue<em>Trip 35 · '+jobFor(trip).customer+' · '+stage(trip)+'</em></span>'+arrow,'primary'):save?btn('continue',icon('steps')+'<span>Continue<em>'+orderOf(save.ticket).customer+' · '+stageOf(save.ticket,save.camera)+'</em></span>'+arrow,'primary'):'<button disabled>'+icon('steps')+'Continue<em>No open job</em></button>'
    const start=btn('newGame',icon('tools')+'New game'+arrow,current?'':'primary')
    page('welcome',`
      <div class="menuBody">
        <div class="wordmark">${icon('shutter')} Film Days ${beta}</div>
        <h1>Workshop<span>.</span></h1>
        ${slots.prefs.tutorialSeen?'':`<div id="firstInspection">
          <button id="introStart">${icon('steps')}<span>Inspection tutorial<em>Learn on a practice camera</em></span></button>
          <button id="skipIntro" aria-label="Skip tutorial" title="Skip tutorial">×</button></div>`}
        <div class="menuLinks">${current?continued+start:start+continued}
          ${btn('sandboxGame',icon('tray')+'Sandbox'+arrow)}
          ${btn('library',icon('order')+'Repair manuals'+arrow)}
          ${btn('settings',gear+'Settings'+arrow)}
        </div>
      </div>
      ${languages()}<button id="browseNotes">${icon('order')} Notebook</button><div class="menuBase"><button id="manageSaves">${icon('order')}${slots.persistent?'Local saves':'Storage unavailable · Session only'}</button><button id="tripShortcut" translate="no">Olympus Trip 35 ↗</button><button id="about">${glyph('M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v5m0-9v.5')}About <span id="version" translate="no">${release}</span></button></div>`,()=>{})
    bindLanguage()
    focus(current?'#continue':'#newGame')
    on('introStart',()=>api.book('tutorial',true))
    on('skipIntro',()=>{api.dismissIntro();focus('#newGame')})
    on('library',()=>api.book('general',true))
    on('manageSaves',backup)
    on('about',about)
    on('browseNotes',api.notebook)
    on('continue',()=>{if(trip)enterTrip(trip);else if(save)enter(save.ticket,save.camera)})
    on('newGame',()=>{choice=orders.find(o=>!slots.jobs.has(o.id))??orders[0]!;intake()})
    on('tripShortcut',()=>tripIntake())
    on('settings',()=>options(home))
    on('sandboxGame',()=>enter(null,{...slots.sandbox,station:'sandbox'}))
  }
  function about(){
    const dismiss=()=>{home();focus('#about')}
    page('about',`
      <div class="wordmark">${icon('shutter')} Film Days ${beta}</div>
      <h2>Workshop<span>.</span></h2>
      <div class="byline" translate="no">Made with Codex by MrBarkan</div>
      <div class="code">Changelog</div>
      ${changelog.map(entry=>`<section><h3 translate="no">${entry.build}</h3>
        <ul>${entry.changes.map(line=>'<li>'+line+'</li>').join('')}</ul></section>`).join('')}
      <div class="deskActions"><a href="${repository}" target="_blank" rel="noopener noreferrer" translate="no">GitHub · mrbarkan/filmdays</a>
        ${btn('closeAbout','Close','primary')}</div>`,dismiss)
    on('closeAbout',dismiss)
  }
  const tabs=(trip:boolean)=>`<div class="trTabs" translate="no"><button id="autoTab" aria-pressed="${!trip}">Minolta Autocord</button><button id="tripTab" aria-pressed="${trip}">Olympus Trip 35</button></div>`
  let compactLevel:Level='apprentice'
  function tripIntake(job:Job=cases.find(j=>!slots.trips.has(j.id))??cases[0]){
    const saved=slots.trips.get(job.id)
    const label=saved?saved.phase==='returned'?'View receipt':'Resume order':'Receive camera'
    const descriptions={apprentice:'Follow step-by-step service prompts.',technician:'Ask for a hint when needed.',master:'Use the readings alone. No hints.'}
    page('intake',tabs(true)+heading('Film Days &nbsp; / &nbsp; Service desk','Work orders')+`
      <div class="files">
        <div class="orderList">${cases.map(c=>{
          const slot=slots.trips.get(c.id)
          return `<button data-compact="${c.id}" aria-pressed="${job===c}"><span>${c.id} · ${slot?stage(slot):'Incoming'}</span><b>${c.title}</b>${c.customer}</button>`
        }).join('')}</div>
        <div class="orderNote"><div class="code">${compact.model} · ${compact.lens}</div>
        <blockquote>“${job.note}”</blockquote><b>— ${job.customer}</b></div>
      </div>
      ${saved?`<p class="savedLine">${levels[saved.level].name} · ${stage(saved)} · ${saved.actions} actions</p>`:
      `<div class="levelList">${titles.map((l,i)=>`<button data-level="${l}" aria-pressed="${compactLevel===l}"><i>${'▮'.repeat(i+1)}</i><b>${levels[l].name}</b><span>${descriptions[l]}</span></button>`).join('')}</div>`}
      <div class="deskActions">${btn('backDesk',back+'Main menu')}${saved?btn('restartOrder','Start over'):''}${primary('take',label)}</div>`,home)
    on('autoTab',intake)
    on('backDesk',home)
    for(const b of d.querySelectorAll<HTMLButtonElement>('[data-compact]'))b.onclick=()=>{
      tripIntake(cases.find(j=>j.id===b.dataset.compact))
      focus('[data-compact][aria-pressed=true]')
    }
    chooseLevel(l=>{compactLevel=l;tripIntake(job);focus('[data-level][aria-pressed=true]')})
    on('restartOrder',()=>restartTrip(job,saved!.level))
    on('take',()=>enterTrip(saved??receiveTrip(job,compactLevel)))
    focus('[data-compact][aria-pressed=true]')
  }
  function restartTrip(job:Job,level:Level){
    const cancel=()=>tripIntake(job)
    page('restartOrder',heading(job.id,'Restart '+job.title+'?')+`
      <p>This replaces the saved work for ${job.customer}. Other orders stay intact.</p>
      <div class="levelList">${titles.map(l=>`<button data-level="${l}" aria-pressed="${l===level}"><b>${levels[l].name}</b></button>`).join('')}</div>
      <div class="deskActions">${btn('cancelStart','Cancel')}${primary('replaceSlot','Restart order')}</div>`,cancel)
    chooseLevel(l=>restartTrip(job,l))
    on('cancelStart',cancel)
    on('replaceSlot',()=>enterTrip(receiveTrip(job,level)))
  }
  function enterTrip(s:Trip){
    const job=jobFor(s),leave=()=>tripIntake(job)
    if(s.phase==='returned'){
      page('receipt',heading(job.id+' · '+compact.model,'Camera collected')+`
        <p>“${job.reply}”</p><b>— ${job.customer}</b>
        <div class="summary">${[['Checks','2 / 2'],['Actions',s.actions],['Hints',s.hints],['Credits',compact.services[job.fault].price]].map(([k,v])=>`<div>${k}<b>${v}</b></div>`).join('')}</div>
        <div class="deskActions">${btn('homeDesk','Main menu')}${btn('again','Replay')}${primary('moreJobs','Work orders')}</div>`,leave)
      on('homeDesk',home)
      on('again',()=>restartTrip(job,s.level))
      on('moreJobs',()=>tripIntake())
      return
    }
    page('trip','',leave)
    esc=tripBench(d,slots,s,leave,enterTrip,api.tripSound)
  }
  function intake(){
    const list=[...orders,preview]
    const slot=slots.jobs.get(choice.id)
    const existing=slot?.ticket.seed===choice.seed?slot:undefined
    const canShuffle=choice.id===walkInId&&(!existing||existing.ticket.phase==='returned')
    const finished=existing?.ticket.phase==='returned'
    page('intake',tabs(false)+`${heading('Film Days &nbsp; / &nbsp; Service desk','Work orders')}
      <div class="files">
        <div class="orderList">${list.map(o=>{
          const job=o.seed&&slots.jobs.get(o.id)?.ticket.seed!==o.seed?undefined:slots.jobs.get(o.id)
          return `<button data-order="${o.id}" aria-pressed="${choice.id===o.id}"><span>${o.id} &nbsp; · &nbsp; ${job?stageOf(job.ticket,job.camera):o.seed?'Random repair':'Incoming'}</span><b>${o.title}</b>${o.customer}</button>`
        }).join('')}</div>
        <div class="orderNote"><div class="code">${choice.model}</div>
          <blockquote>“${choice.note}”</blockquote><b>— ${choice.customer}</b>
          ${canShuffle?`<div class="casePicker"><label>Case <input id="caseNumber" type="number" min="1" max="9999" required value="${choice.seed}"></label>${btn('pickCase','Preview')}${btn('shuffle','Shuffle')}</div>`:''}
          ${!existing&&slot?'<small>Receiving this camera replaces the previous walk-in receipt.</small>':''}
        </div>
      </div>
      ${existing?`<p class="savedLine">${levels[existing.ticket.level].name} &nbsp; / &nbsp; ${elapsed(existing.ticket)} &nbsp; / &nbsp; ${stageOf(existing.ticket,existing.camera)} · ${existing.camera.tray.length} in tray</p>`:levelList(difficulty)}
      <div class="deskActions">${btn('backDesk',back+'Main menu')}${existing?btn('restartOrder','Start over'):''}
      ${primary('take',finished?'View receipt':existing?'Resume order':'Receive camera')}</div>`,home)
    on('tripTab',()=>tripIntake())
    for(const b of d.querySelectorAll<HTMLButtonElement>('[data-order]'))b.onclick=()=>{
      choice=list.find(o=>o.id===b.dataset.order)!
      intake()
      focus('[data-order][aria-pressed=true]')
    }
    chooseLevel(l=>{difficulty=l;intake();focus('[data-level][aria-pressed=true]')})
    function pick(seed:number){
      choice=preview=walkIn(seed)
      intake()
      focus('#caseNumber')
    }
    on('shuffle',()=>pick(1+(choice.seed!+Math.floor(Math.random()*9998))%9999))
    const field=d.querySelector<HTMLInputElement>('#caseNumber')
    if(field){
      field.oninput=()=>{d.querySelector<HTMLButtonElement>('#take')!.disabled=field.valueAsNumber!==choice.seed}
      field.onkeydown=e=>{if(e.key==='Enter')d.querySelector<HTMLButtonElement>('#pickCase')!.click()}
      on('pickCase',()=>{if(field.reportValidity())pick(field.valueAsNumber)})
    }
    focus('[data-order][aria-pressed=true]')
    on('backDesk',home)
    on('restartOrder',()=>restart(choice,existing!.ticket.level))
    on('take',()=>existing?finished?receipt(existing):enter(existing.ticket,existing.camera):start(choice,difficulty))
  }
  function start(o:Order,l:Level){
    const {ticket,camera}=receive(o,l)
    enter(ticket,camera)
  }
  function restart(order:Order,level:Level){
    let selected=level
    page('restartOrder',heading(order.id,'Restart '+order.title+'?')+`
      <p>This replaces the saved work for ${order.customer}. Other orders stay intact.</p>${levelList(level)}
      <div class="deskActions">${btn('cancelStart','Cancel')}${primary('replaceSlot','Restart order')}</div>`,intake)
    chooseLevel(l=>{
      selected=l
      for(const b of d.querySelectorAll<HTMLElement>('[data-level]'))b.setAttribute('aria-pressed',String(b.dataset.level===l))
    })
    on('cancelStart',intake)
    on('replaceSlot',()=>start(order,selected))
  }
  function chooseLevel(set:(l:Level)=>void){
    for(const b of d.querySelectorAll<HTMLButtonElement>('[data-level]'))b.onclick=()=>set(b.dataset.level as Level)
  }
  function modes(){
    const t=api.read().ticket
    if(!t)return
    page('difficulty',heading(t.id,'Difficulty')+'<p>Changes apply immediately. Current repairs and damage are kept.</p>'+levelList(t.level)+
      '<div class="deskActions">'+btn('resume',back+'Back to bench')+'</div>',close)
    chooseLevel(level=>{api.update({type:'difficulty',level});close()})
    on('resume',close)
  }
  function pause(){
    if(d.open)return
    api.save()
    const {ticket}=api.read()
    page('pause',heading((ticket?ticket.id+' · '+orderOf(ticket).customer:'Practice')+' · '+release,'Workshop')+
      `<div class="menuLinks">${primary('resume','Resume')}${ticket?btn('levelChange','Difficulty <em>'+levels[ticket.level].name+'</em>'):''}
      ${btn('settings','Settings'+gear)}${btn('toTitle','Main menu'+arrow)}</div>
      <p class="saveStatus">${slots.persistent?'Progress saved on this browser.':'Storage unavailable. Progress lasts for this session.'}</p>`,close)
    on('resume',close);on('levelChange',modes);on('toTitle',home)
    on('settings',()=>options(()=>{close();pause()}))
  }
  function options(done:()=>void){
    const p=slots.prefs
    const switches=[['sound','Mechanical sound'],['motion','Motion'],['fps','Frame rate'],['equipment','Tool rack']] as const
    const sliders=[['light','Lamp brightness',35,160,'%'],['angle','Lamp position',-85,85,'°'],['warmth','Cool to warm',-100,100,''],['rotation','Rotation sensitivity',25,200,'%'],['zoom','Zoom sensitivity',25,200,'%']] as const
    function finish(){
      session.close()
      api.preview()
      done()
    }
    page('options','<div class="settingsPane"><div class="settingsFields">'+heading('Workshop','Settings')+
      `<div class="switches"><label>Language ${languages()}</label>
      <label>Part highlight <select id="set-highlight">${[['off','None'],['ice','Ice blue'],['amber','Classic amber']].map(([id,label])=>`<option value="${id}" ${id===p.highlight?'selected':''}>${label}</option>`).join('')}</select></label>
      ${switches.map(([k,name])=>`<label>${name}<input type="checkbox" id="set-${k}" ${p[k]?'checked':''}></label>`).join('')}</div>
      <div class="code">Lighting & controls</div>
      ${sliders.map(([k,name,min,max,suffix])=>`<label class="lighting">${name} <output id="read-${k}">${p[k]}${suffix}</output>
        <input type="range" id="set-${k}" min="${min}" max="${max}" value="${p[k]}"></label>`).join('')}
      </div><div class="deskActions">${btn('neutralLight','Reset lighting')}${btn('done','Done','primary')}</div></div>
      <div class="previewMat">
        <div id="previewField" tabindex="0" role="group" aria-label="3D Autocord. Drag or use arrows to rotate. Home resets the view."></div>
        <div class="previewBar"><span>Live preview</span><span id="previewFPS" hidden>— FPS</span></div>
        <div class="previewFoot"><span>Drag to rotate · Scroll to zoom</span>
          <div class="previewTools">
            <button id="previewOut" aria-label="Zoom out">${glyph('M5 12h14')}</button>
            <span id="previewScale" translate="no">100%</span>
            <button id="previewIn" aria-label="Zoom in">${glyph('M5 12h14M12 5v14')}</button>
            <button id="previewReset" title="Reset view" aria-label="Reset view">${icon('reset')}</button>
          </div>
        </div>
      </div>`,finish)
    const session=cameraPreview(d,p,api.redraw)
    api.preview(session)
    focus('#language')
    bindLanguage()
    const highlight=d.querySelector<HTMLSelectElement>('#set-highlight')!
    highlight.onchange=()=>api.preferences({highlight:highlight.value})
    for(const [k] of switches){
      const input=d.querySelector<HTMLInputElement>('#set-'+k)!
      input.onchange=()=>{
        if(k==='motion'&&input.checked)session.showMotion()
        api.preferences({[k]:input.checked})
      }
    }
    for(const [k,,,,suffix] of sliders){
      const input=d.querySelector<HTMLInputElement>('#set-'+k)!
      input.oninput=()=>{
        api.preferences({[k]:input.valueAsNumber})
        d.querySelector('#read-'+k)!.textContent=input.value+suffix
      }
    }
    on('neutralLight',()=>{
      api.preferences({light:100,angle:-40,warmth:0})
      for(const [k,,,,suffix] of sliders.slice(0,3)){
        d.querySelector<HTMLInputElement>('#set-'+k)!.value=String(p[k])
        d.querySelector('#read-'+k)!.textContent=p[k]+suffix
      }
    })
    on('done',finish)
  }
  function sheet(message=''){
    const {ticket:t,camera:s}=api.read()
    if(!t)return
    const order=orderOf(t),exam=t.phase==='inspect',quote=t.phase==='estimate',done=s.complete
    const lines=t.selected.map(f=>`<div class="quoteLine">${services[f][1]}<b>${services[f][2]}</b></div>`).join('')
    const observations=notes(t).join(' ')
    const optional=(exam?t.discovered:t.extras)??[]
    const recommendations=optional.length?'<h3>Optional work</h3>'+optional.map(id=>{
      const [name,note,price]=careNames[id]
      return exam?`<label title="${note}"><input type="checkbox" id="extra-${id}" ${t.extras?.includes(id)?'checked':''}>${name} <i>+${price}</i></label>`:
        `<div class="quoteLine">${finished(s,id)?'✓ ':''}${name}<b>${price}</b></div>`
    }).join(''):''
    const rows=inspection(t)
    const progress=['Received','Inspect','Diagnose','Estimate','Repair','Test','Return']
    const index=done?6:quote?3:exam?t.inspected?2:1:stageOf(t,s)==='Test'?5:4
    page('paper',heading(t.id+' &nbsp; / &nbsp; '+order.model,order.title)+
      `<div class="path">${progress.map((v,i)=>`<span class="${i<index?'past':i===index?'here':''}">${v}</span>`).join('')}</div>
      <div class="files"><div class="brief"><h3>${order.customer}</h3><p>“${order.note}”</p>
      <button id="inspectionSheet">${icon('order')} Inspection sheet <b>${rows.filter(row=>row.result).length} / ${rows.length} →</b></button>
      <h3>Intake findings</h3><p>${observations||'Inspect the parts or run a bench test to collect evidence.'}</p>
      <label for="otherFinding">Other findings · No charge</label>
      <textarea translate="no" id="otherFinding" maxlength="300" rows="2"></textarea></div>
      <div class="billing">${exam?`<h3>Record diagnosis</h3>
        ${faults.filter(f=>t.seed||f!=='mismatch'&&f!=='seal').map(f=>`<label><input type="checkbox" id="fault-${f}" ${t.selected.includes(f)?'checked':''}>${services[f][0]}${t.level==='apprentice'&&t.observed.includes(f)?'<i>Observed</i>':''}</label>`).join('')}`:
        `<h3>${done?'Ready for collection':quote?'Service estimate':'Approved estimate'}</h3>${lines}
        ${recommendations}<div class="quoteLine sum">Total<b>${total(t)} credits</b></div>
        <p>${quote?'Present this estimate to the customer for approval.':done?'All checks passed. The camera is assembled and the film chamber is empty.':'The customer approved the work. Run the final bench test when everything is fitted.'}</p>`}
      ${exam?recommendations:''}</div></div><div id="deskMessage" role="status">${message}</div>
      <div class="deskActions">${btn('backBench',back+'Back to bench')}${quote?btn('revise','Revise'):''}
      ${done?primary('returnCamera','Return to customer'):exam?primary('diagnoseOrder','Prepare estimate'):quote?primary('approve','Request approval'):primary('repairOrder','Continue service')}</div>`,close)
    const field=d.querySelector<HTMLTextAreaElement>('#otherFinding')!
    field.value=t.otherFinding??''
    field.oninput=()=>api.update({type:'note',value:field.value})
    for(const f of faults)on('fault-'+f,()=>{api.update({type:'mark',fault:f});d.querySelector('#deskMessage')!.textContent=''})
    for(const id of optional)on('extra-'+id,()=>api.update({type:'extra',id}))
    on('inspectionSheet',()=>api.book('sheet'))
    on('backBench',close);on('repairOrder',close)
    on('diagnoseOrder',()=>{
      const latest=api.read().ticket!
      const error=diagnosisProblem(latest)
      if(error){d.querySelector('#deskMessage')!.textContent=error;return}
      api.update({type:'diagnose'});sheet()
    })
    on('revise',()=>{api.update({type:'revise'});sheet()})
    on('approve',()=>{api.update({type:'approve'});sheet(order.customer+' approved '+total(t)+' credits.')})
    on('returnCamera',()=>{
      api.update({type:'return'})
      const save=slots.jobs.get(t.id)!
      if(save.ticket.phase==='returned')receipt(save)
    })
  }
  function receipt({ticket:t,camera}:Save){
    const o=orderOf(t)
    choice=o
    if(o.seed)preview=o
    const count=Object.keys(checks(camera)).length
    const leave=()=>home()
    page('receipt',heading(o.id+' &nbsp; / &nbsp; Returned','Camera collected')+
      `<div class="receiptMark">${icon('check')}</div><p>“${o.reply}”</p><b>— ${o.customer}</b>
       <div class="summary">${[['Bench time',elapsed(t)],['Actions',t.actions],['Hints',t.hints],['Credits',total(t)]].map(([n,v])=>`<div>${n}<b>${v}</b></div>`).join('')}</div>
       ${t.extras?.length?'<p>Optional work · '+t.extras.map(id=>careNames[id][0]).join(' · ')+'</p>':''}
       ${t.otherFinding?'<p>Other findings · <span translate="no" id="receiptNote"></span></p>':''}
       <p>${levels[t.level].name} · ${count} of ${count} checks passed</p>
       <div class="deskActions">${btn('homeDesk','Main menu')}${btn('again','Replay')}${primary('moreJobs',o.seed?'Next walk-in':'Work orders')}</div>`,leave)
    if(t.otherFinding)d.querySelector('#receiptNote')!.textContent=t.otherFinding
    on('homeDesk',leave)
    on('again',()=>{api.title(true);restart(o,t.level)})
    on('moreJobs',()=>{api.title(true);if(o.seed){difficulty=t.level;choice=preview=walkIn(o.seed%9999+1)}else choice=orders.find(x=>slots.jobs.get(x.id)?.ticket.phase!=='returned')??o;intake()})
  }
  return {home,pause,modes,sheet,get open(){return d.open}}
}
