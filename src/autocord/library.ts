import './library.css'
import copy from './locales/library.txt?raw'
import {languages,translate} from './language'
import {advance,inspection,lessons,nextLesson,startLesson,type Lesson} from './inspection'
import {deviation,nominal} from './photocell'
import {finderReading} from './handling'
import type {Fault,Ticket} from './orders'

const words=new Map(copy.trim().split(/\r?\n/).map(row=>{
  const [id,...versions]=row.split('|')
  return [id,versions]
}))
function text(key:string){
  const row=words.get(key)
  return row?.[languages.indexOf(document.documentElement.lang)]??row?.[0]??key
}
const plates=[
  {key:'general',number:'01',length:7},
  {key:'auto',number:'02',name:'Minolta Autocord',length:5},
  {key:'view',number:'02 A',length:3},
  {key:'take',number:'02 B',length:3},
  {key:'citizen',number:'02 C',name:'Citizen MVL',length:3},
  {key:'silent',number:'03',name:'FD-001 · Silent Click',length:2},
  {key:'fixed',number:'03 A',name:'60 mm ƒ/8',length:2},
  {key:'meter',number:'04',name:'FD ST–01',length:3},
  {key:'detail',number:'05',length:5},
]
const serial=(n:number)=>String(n).padStart(2,'0')

// Original line plates for the two game bodies. The orange mark follows
// the optical path or mechanism being discussed.
function plate(key:string,lesson?:Lesson){
  if(key==='intake'&&lesson?.camera.handling.hood){
    const {position,focus,parallax}=lesson.camera
    const {blur}=finderReading(position,focus,parallax)
    return `<svg class="linePlate" aria-hidden="true" viewBox="0 0 240 200" fill="none" stroke="currentColor">
      <rect x="34" y="14" width="172" height="172" rx="5"/>
      <g transform="translate(120 100)" style="filter:blur(${blur*.6}px)">
        ${Array.from({length:24},(_,i)=>`<path transform="rotate(${i*15})" d="M0 0L-4 -64H4Z" fill="currentColor" stroke="none"/>`).join('')}
      </g>
      <path d="M120 20V36M120 164V180M40 100H56M184 100H200" stroke="#ffaf61" stroke-width="2"/>
    </svg>`
  }
  const silent=key==='silent'||key==='fixed'
  const lens=(x:number,y:number,r:number,on:boolean)=>`<g transform="translate(${x} ${y})" stroke="${on?'#ffaf61':'currentColor'}">
    <circle r="${r}" fill="#193836"/><circle r="${r-4}" stroke-dasharray="1 3" stroke-width="3"/>
    <circle r="${r-10}"/><circle r="${r-14}" fill="${on?'#664127':'#102726'}"/>
    <path d="M-9 0Q-9 -9 0 -9" stroke-width="2.5"/></g>`
  const back=key==='back'
  const body=key==='meter'?`<rect x="56" y="12" width="128" height="163" rx="6"/><rect x="68" y="32" width="104" height="88" rx="3"/>
    <path d="M76 95H92L98 50H133L139 95H163" stroke-dasharray="3 3"/><path d="M76 95H92L98 50H133L138 67H150L155 95H163" stroke="#ffaf61" stroke-width="3"/>
    ${[81,107,133,159].map(x=>`<circle cx="${x}" cy="146" r="8"/>`).join('')}<path d="M120 175V200"/>`:silent?`<rect x="33" y="50" width="174" height="103" rx="10"/><path d="M33 80H207M48 50V39H77V50M159 58H186V72H159Z"/>${lens(120,111,39,true)}`:
    `<rect x="68" y="25" width="104" height="158" rx="8"/><path d="M78 25V15H162V25M68 47H172M68 111H56V127H68M172 92H183V111H172"/>
    ${back?`<rect x="77" y="35" width="86" height="139" rx="4"/><path d="M77 60H163M77 149H163M84 60V149M156 60V149"/><rect x="88" y="72" width="64" height="64" stroke="#ffaf61"/>${lesson?.camera.film.open?'<path d="M68 30L14 49V160L68 179ZM58 67L25 75V133L58 141Z" stroke="#ffaf61"/>':''}`:
    `<rect x="76" y="53" width="88" height="117" rx="9"/>${lens(120,79,27,key==='view'||key==='alignment')}${lens(120,138,30,['take','intake','verify','timing','citizen'].includes(key))}
    <path d="M80 160Q120 194 160 160M101 171L94 187"/><circle cx="83" cy="150" r="5"/><circle cx="157" cy="150" r="5"/><path d="M183 100L199 136" stroke="${key==='wind'?'#ffaf61':'currentColor'}"/><circle cx="199" cy="136" r="6"/>`}`
  return `<svg class="linePlate" aria-hidden="true" viewBox="0 0 240 200" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round">
    <path d="M120 0V200M0 100H240" stroke-dasharray="3 5" opacity=".35"/>${body}
    <path stroke="#ffaf61" d="M12 24V12H24M216 12H228V24M12 176V188H24M216 188H228V176"/></svg>`
}
function results(l:Lesson){
  const log=l.camera.readings??[]
  if(!log.length||l.index===4)return ''
  return `<table><thead><tr><th>${text('ref')}</th><th>µs</th><th>${text('meas')} · µs</th><th>Δ</th></tr></thead><tbody>${log.map(p=>
    `<tr><td>1/${p.speed}</td><td>${nominal(p.speed)}</td><td>${p.us}</td><td>${deviation(p)}</td></tr>`).join('')}</tbody></table>`
}
function exercise(l:Lesson){
  const page=lessons[l.index],id=page?.id??'finish'
  const choice=id==='quote'
  const ready=page&&l.step===page.tasks.length
  const actions=page?.tasks.map(({label},n)=>{
    const done=choice?ready&&n===1:n<l.step
    return `<button data-task="${n}" ${ready||!choice&&n!==l.step?'disabled':''} class="${done?'passed':''}">${done?'✓ ':''}${translate(label)}</button>`
  }).join('')??''
  return `<div class="lessonProgress">${lessons.map((_,n)=>`<i class="${n<l.index?'past':n===l.index?'now':''}"></i>`).join('')}</div>
    <div class="bookCode">${text('training')} · ${Math.min(lessons.length,l.index+1)} / ${lessons.length}</div>
    <h2>${text(id)}</h2><p>${text(id+'Text')}</p>
    ${results(l)}
    <div class="lessonActions">${actions}</div>
    <div id="lessonResult" role="status" class="${l.wrong?'retry':''}">${translate(l.feedback)}</div>
    <div class="lessonFoot"><button id="restartLesson">${text('restart')}</button>
    ${page?`<button id="nextLesson" ${ready?'':'disabled'}>${text('next')} →</button>`:`<button id="finishLesson">${text('done')} ✓</button>`}</div>`
}

export function library(read:()=>Ticket|null,markSeen:()=>void,visit:(id:Fault)=>void){
  const dialog=document.querySelector<HTMLDialogElement>('#manual')!
  const existing=dialog.querySelector<HTMLElement>('#controlNotes')!
  const nav=dialog.querySelector<HTMLElement>('.bookNav')!
  const page=dialog.querySelector<HTMLElement>('#bookPage')!
  let lesson=startLesson()
  let current='general'
  let links=false
  let ticket:Ticket|null=null
  function render(focusNext=false){
    const training=current==='tutorial'
    const tab=(key:string,code:string,title=text(key))=>`<button data-book="${key}" aria-pressed="${current===key}"><b>${code}</b>${title}</button>`
    nav.innerHTML=tab('tutorial','F1')+(ticket?tab('sheet','✓'):'')+
      plates.map(p=>tab(p.key,p.number,p.name)).join('')+tab('controls','⌘')
    existing.hidden=current!=='controls'
    page.hidden=!existing.hidden
    const section=plates.find(p=>p.key===current)
    if(training)page.innerHTML=exercise(lesson)
    else if(current==='sheet'&&ticket){
      const rows=inspection(ticket)
      page.innerHTML=`<div class="bookCode">${ticket.id} · ${rows.filter(r=>r.result).length} / ${rows.length}</div><h2>${text('sheet')}</h2><p>${text('sheetText')}</p>`+
        rows.map(r=>`<div class="sheetRow" data-check="${r.id}"><span>${links?`<button data-visit="${r.id}">${text(r.id)} ↗</button>`:text(r.id)}</span><strong class="${r.flagged?'issue':r.result?'pass':''}">${r.result?(r.flagged?'! ':'✓ ')+translate(r.result):text('unchecked')}</strong></div>`).join('')
    }else if(section){
      page.innerHTML=`<div class="bookCode">FD / ${section.number} · ${text('manual')}</div><h2>${section.name??text(current)}</h2><p>${text(current+'Text')}</p><ol>`+
        Array.from({length:section.length},(_,i)=>`<li><b>${serial(i+1)}</b>${text(current+(i+1))}</li>`).join('')+`</ol><small>${text('safe')}</small>`
    }
    dialog.querySelector('.bookArt')!.innerHTML=plate(training?lessons[lesson.index]?.id??'auto':current,training?lesson:undefined)
    const pane=dialog.querySelector<HTMLElement>('.bookPane')!
    pane.scrollTop=0
    const focus=focusNext?page.querySelector<HTMLElement>('[data-task]:enabled,#nextLesson:enabled,#finishLesson'):nav.querySelector<HTMLElement>('[aria-pressed=true]')
    focus?.focus({preventScroll:true})
    if(focusNext&&focus&&focus.getBoundingClientRect().bottom>pane.getBoundingClientRect().bottom)focus.scrollIntoView({block:'nearest'})
  }
  nav.onclick=e=>{
    const key=(e.target as Element).closest('button')?.dataset.book
    if(key){current=key;if(key==='tutorial')markSeen();render()}
  }
  page.onclick=e=>{
    const b=(e.target as Element).closest('button')
    if(!b)return
    if(b.dataset.visit&&links){dialog.close();visit(b.dataset.visit as Fault);return}
    if(b.id==='finishLesson'){dialog.close();lesson=startLesson();return}
    if(b.id==='restartLesson')lesson=startLesson()
    else if(b.id==='nextLesson')lesson=nextLesson(lesson)
    else if(b.dataset.task!==undefined)lesson=advance(lesson,Number(b.dataset.task))
    render(true)
  }
  function open(key='general',atHome=false){
    if(dialog.open)return
    ticket=atHome?null:read()
    current=key
    const modal=document.querySelector('dialog[open]')
    links=!!ticket&&ticket.phase==='inspect'&&(!modal||modal.matches('#desk.paper'))
    if(key==='tutorial')markSeen()
    if(lesson.index===lessons.length)lesson=startLesson()
    dialog.showModal()
    render(key==='tutorial')
  }
  return open
}
