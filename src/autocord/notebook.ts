import { release } from './release'
import './notebook.css'
import type { CameraState } from './simulation'
import { stageOf, type Ticket } from './orders'
import { glyph } from './pointer'
import { translate } from './language'

type Page={
  id:string,at:number,photo:string,note:string,camera:CameraState,ticket:Ticket|null,
  build?:string,stage:string,language:string,events:unknown[],performance:ReturnType<typeof metrics>,panel:string
}
const escapeText=(value:string)=>value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const clock=()=>new Date().toISOString()
let last=0
const frames:number[]=[]
function metrics(){
  const ms=frames.length?frames.reduce((a,b)=>a+b,0)/frames.length:0
  return {width:innerWidth,height:innerHeight,pixelRatio:devicePixelRatio,
    fps:ms?Math.round(1000/ms):null,averageMs:ms?Number(ms.toFixed(1)):null,samples:frames.length}
}
// Only count frames in continuous runs. The workbench sleeps when stationary.
export function frameMeter(){
  const output=document.getElementById('fps')!
  let updated=0,continuous=false
  return (time:number,enabled:boolean,continuing:boolean)=>{
    const gap=time-last
    last=time
    if(gap>0&&(continuous||gap<38)&&gap<500){
      frames.push(gap)
      if(frames.length>60)frames.shift()
    }
    continuous=continuing
    output.hidden=!enabled
    if(enabled&&(time-updated>300||!output.textContent)){
      updated=time
      output.textContent=(metrics().fps??'—')+' FPS'
    }
  }
}

// Store photos apart from the small synchronous game saves.
function archive(){
  const db=new Promise<IDBDatabase>((resolve,reject)=>{
    const req=indexedDB.open('film-days-notebook',2)
    req.onupgradeneeded=()=>{
      for(const name of ['entries','notes']){
        if(!req.result.objectStoreNames.contains(name))req.result.createObjectStore(name,{keyPath:'id'})
      }
    }
    req.onsuccess=()=>{
      req.result.onversionchange=()=>req.result.close()
      resolve(req.result)
    }
    req.onerror=req.onblocked=()=>reject()
  })
  async function transaction<T>(name:string,mode:IDBTransactionMode,fn:(store:IDBObjectStore)=>IDBRequest<T>){
    const database=await db
    return new Promise<T>((resolve,reject)=>{
      const tx=database.transaction(name,mode)
      const req=fn(tx.objectStore(name))
      tx.oncomplete=()=>resolve(req.result)
      tx.onabort=tx.onerror=()=>reject()
    })
  }
  return {
    // A keystroke writes only the caption, never the whole photograph.
    count:()=>transaction('entries','readonly',s=>s.count()),
    async load(){
      const [photos,notes]=await Promise.all([
        transaction<Page[]>('entries','readonly',s=>s.getAll()),
        transaction<Pick<Page,'id'|'note'>[]>('notes','readonly',s=>s.getAll()),
      ])
      const captions=new Map(notes.map(n=>[n.id,n.note]))
      for(const p of photos)p.note=captions.get(p.id)??p.note
      return photos.sort((a,b)=>a.at-b.at)
    },
    put:(p:Page,photo:boolean)=>photo?transaction('entries','readwrite',s=>s.put(p)):
      transaction('notes','readwrite',s=>s.put({id:p.id,note:p.note})),
  }
}
function exportBook(pages:Page[]){
  const content=pages.map(({photo,note,...record},index)=>`
    <article><div><img src="${photo}"><p>#${index+1} · ${new Date(record.at).toLocaleString(document.documentElement.lang)}</p></div>
    <div><h2>${record.ticket?.id??'Film Days'} · ${translate('Bench notes')}</h2><pre>${escapeText(note)}</pre>
    <details><summary>${translate('Session details')}</summary><pre>${escapeText(JSON.stringify(record,null,2))}</pre></details></div></article>`).join('')
  const html=`<!doctype html><html lang="${document.documentElement.lang}"><meta charset="utf-8"><title>Film Days · ${translate('Notebook')}</title>
    <style>body{margin:4%;background:#193631;color:#242a2d}article{break-inside:avoid;display:grid;grid-template-columns:1fr 1fr;gap:6%;background:#f7efdc;padding:4%;margin:3% auto;max-width:1060px}img{width:92%;border:10px solid white;border-bottom-width:38px;box-shadow:1px 3px 8px #0003;transform:rotate(-2deg)}pre{white-space:pre-wrap;overflow-wrap:anywhere;font:16px/1.7 monospace}details pre{font-size:12px}summary{cursor:pointer}div{min-width:0}</style>${content}`
  const link=document.createElement('a')
  link.download='Film-Days-'+clock().slice(0,10)+'.html'
  link.href=URL.createObjectURL(new Blob([html],{type:'text/html'}))
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}
export function notebook(read:()=>{camera:CameraState,ticket:Ticket|null},active:()=>boolean){
  const book=document.createElement('dialog')
  book.id='notebook'
  book.setAttribute('aria-labelledby','noteTitle')
  book.innerHTML=`<div class="bookBar"><strong id="noteTitle">${glyph('M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14')} Notebook</strong>
    <button id="prevNote" aria-label="Previous page">←</button><output id="pagination"></output><button id="nextNote" aria-label="Next page">→</button>
    <button id="downloadBook">Export notebook</button><button id="closeBook" aria-label="Close notebook">✕</button></div>
    <div class="binding"><section class="printPage">
      <div class="folio"><span>Film Days</span><span id="entryDate"></span></div>
      <figure><img id="print" alt="Workbench snapshot"><figcaption><b id="printTitle"></b><span id="printCode"></span></figcaption></figure>
      <div class="folio"><span id="frameInfo"></span><button id="details">Session details ↗</button></div>
    </section><section class="notesPage"><div class="folio"><span>Bench notes</span><span id="pageNo"></span></div>
      <textarea id="observation" placeholder="What did you notice?" aria-label="Bench notes"></textarea>
      <div class="folio"><span id="noteStatus" role="status"></span><button id="finishNote">Done ✓</button></div>
    </section></div>
    <dialog id="recordView"><button id="closeDetails">Close</button><pre translate="no"></pre></dialog>`
  document.body.append(book)
  const el=(key:string)=>book.querySelector<HTMLButtonElement>('#'+key)!
  const note=book.querySelector('textarea')!
  const details=book.querySelector('dialog')!
  const print=book.querySelector('img')!
  const pages:Page[]=[]
  let index=0,opening=false,volatile=false
  const store=archive()
  let loaded=false,saving=0
  const events:{at:string,action:unknown}[]=[]
  let gesture=''
  const stop=()=>{gesture=''}
  window.addEventListener('pointerup',stop,true)
  window.addEventListener('keyup',stop,true)
  function record(action:unknown,key=''){
    if(key&&key===gesture)events.pop()
    clicked=''
    gesture=key
    events.push({at:clock(),action})
    if(events.length>20)events.shift()
  }
  // Supplement simulation outcomes with UI-only actions. Ignore typed content.
  let clicked=''
  document.addEventListener('click',e=>{
    const b=(e.target as Element).closest<HTMLButtonElement>('button')
    clicked=active()&&b&&!book.open&&b.id!=='instant'&&b.id!=='journal'?b.id||b.dataset.piece||'':''
  },true)
  document.addEventListener('click',()=>{if(clicked)record({button:clicked});clicked=''})
  document.addEventListener('change',e=>{
    const s=e.target
    if(active()&&!book.open&&s instanceof HTMLSelectElement&&s.id)record({control:s.id,value:s.value})
  },true)
  function status(){el('noteStatus').textContent=saving?'Saving…':volatile?'Session only · Export to keep':'Saved locally'}
  async function save(p:Page,photo=false){
    saving++
    status()
    try{await store.put(p,photo)}catch{volatile=true}
    saving--
    status()
  }
  function show(i:number){
    index=i
    const p=pages[i]!
    const {camera:s,ticket:t,performance:m}=p
    print.src=p.photo
    note.value=p.note
    el('printTitle').textContent=s.station==='sandbox'&&s.sandboxModel==='silent'?'FD–001 · Silent Click':'Minolta Autocord'
    el('printCode').textContent=t?t.id+(t.seed?' #'+t.seed:''):'Practice'
    el('entryDate').textContent=new Date(p.at).toLocaleString(document.documentElement.lang,{dateStyle:'medium',timeStyle:'short'})
    el('frameInfo').textContent=(p.build?p.build.split(' · ')[1]+' · ':'')+m.width+' × '+m.height+'   /   '+(m.fps??'—')+' FPS'
    el('pagination').textContent=(i+1)+' / '+pages.length
    el('pageNo').textContent='№ '+String(i+1).padStart(3,'0')
    el('prevNote').disabled=i===0
    el('nextNote').disabled=i===pages.length-1
    status()
    if(!book.open)book.showModal()
    note.focus()
  }
  note.oninput=()=>{const p=pages[index]!;p.note=note.value;void save(p)}
  el('prevNote').onclick=()=>show(index-1)
  el('nextNote').onclick=()=>show(index+1)
  el('downloadBook').onclick=()=>exportBook(pages)
  el('details').onclick=()=>{
    const {note,photo,...record}=pages[index]!
    details.querySelector('pre')!.textContent=JSON.stringify(record,null,2)
    details.showModal()
  }
  el('closeDetails').onclick=()=>details.close()
  el('closeBook').onclick=el('finishNote').onclick=()=>book.close()
  async function open(capture=false){
    if(opening||book.open)return
    opening=true
    try{
      const ready=loaded?Promise.resolve():store.load().then(entries=>{pages.push(...entries);loaded=true}).catch(()=>{volatile=true;loaded=true})
      if(!capture)await ready
      if(capture||!pages.length){
        if(!active())return
        const panel=document.querySelector<HTMLDialogElement>('dialog[open]')
        const {ticket,camera}=structuredClone(read())
        const stage=ticket?stageOf(ticket,camera):camera.station
        const entry={build:release,id:crypto.randomUUID(),at:Date.now(),note:'',ticket,camera,stage,language:document.documentElement.lang,events:events.slice(),
          performance:metrics(),panel:panel?.id??''}
        const photo=await new Promise<string>(resolve=>document.dispatchEvent(new CustomEvent('bench-print',{detail:resolve})))
        const p={...entry,photo}
        await ready
        pages.push(p)
        document.body.dataset.hasNotes=''
        void save(p,true)
      }
      show(pages.length-1)
    }finally{opening=false}
  }
  document.getElementById('journal')!.onclick=()=>open()
  document.getElementById('instant')!.onclick=()=>open(true)
  window.addEventListener('keydown',e=>{
    if(e.key==='F8'&&active()){
      e.preventDefault()
      if(!e.repeat)void open(true)
    }
  })
  void store.count().then(n=>{if(n)document.body.dataset.hasNotes=''}).catch(()=>{volatile=true})
  return {record,open,clear:()=>{stop();events.length=0}}
}

// Called in the WebGL paint task, before the browser discards its back buffer.
export function printBench(model:HTMLCanvasElement){
  const paper=document.createElement('canvas')
  paper.width=1200
  paper.height=Math.round(1200*model.clientHeight/model.clientWidth)
  const ctx=paper.getContext('2d')!
  const bounds=model.getBoundingClientRect()
  const scale=paper.width/bounds.width
  ctx.fillStyle='#223b36'
  ctx.fillRect(0,0,paper.width,paper.height)
  const layers=model.closest('#previewField')?['furniture','model']:['bench','furniture','model','threadDetail','glassPointer']
  for(const id of layers){
    const layer=document.getElementById(id) as HTMLCanvasElement
    if(!layer||layer.hidden)continue
    const b=layer.getBoundingClientRect()
    if(!b.width)continue
    const x=(b.left-bounds.left)*scale,y=(b.top-bounds.top)*scale,w=b.width*scale,h=b.height*scale
    ctx.save()
    if(id==='model'||id==='furniture'){
      ctx.shadowColor='#060b10a3';ctx.shadowBlur=14;ctx.shadowOffsetX=6;ctx.shadowOffsetY=14
    }else if(id!=='bench'){
      ctx.beginPath();ctx.arc(x+w/2,y+h/2,w/2,0,2*Math.PI);ctx.clip()
    }
    ctx.drawImage(layer,x,y,w,h)
    ctx.restore()
  }
  return paper.toDataURL('image/jpeg',.9)
}
