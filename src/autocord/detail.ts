import './detail.css'
import {inspection} from './inspection'
import {illustration} from './detailArt'
import {access,careIds,careNames,finished,implementsList,layers,plans,prismSwap,targets,type Area,type Care,type Method} from './care'
import type {Ticket,Fault} from './orders'
import type {CameraState,Action,Result} from './simulation'
import {icon} from '../ui/icons'

type Api={
  read:()=>{t:Ticket|null,s:CameraState}
  visit:(id:Fault)=>void
  act:(action:Action)=>Result|undefined
  quote:(id:Care)=>void
  order:()=>void
  motion:()=>boolean
}
const rowNames:Record<Fault,string>={
  leather:'Front leather',optics:'Taking lens',winding:'Film advance',selector:'Speed dial',shutter:'Shutter',
  drive:'Focus travel',focus:'Far target',parallax:'Near target',seal:'Light seal',mismatch:'Screws A',
}
const title=(id:Area)=>id==='prism'?'Prism practice':careNames[id][0]
const all:Area[]=[...careIds,'prism']
export function detailBench(api:Api){
  const stage=document.getElementById('stage')!
  const box=document.createElement('div')
  box.id='worksheet'
  box.innerHTML=`<div id="clipGrip"><span aria-hidden="true">⠿</span><button id="foldSheet" aria-controls="clipList"></button>
    <button id="detailEntry" title="Detail bench">${icon('tools')}Detail bench</button></div>
    <div id="clipList"></div>`
  stage.append(box)
  const panel=document.createElement('dialog')
  panel.id='detail'
  panel.setAttribute('aria-labelledby','careTitle')
  document.body.append(panel)
  const grip=box.querySelector<HTMLElement>('#clipGrip')!
  const fold=box.querySelector<HTMLButtonElement>('#foldSheet')!
  const list=box.querySelector<HTMLElement>('#clipList')!
  let collapsed=innerWidth<1440
  let tucked=false
  let held:{id:number,x:number,y:number}|undefined
  function place(x:number,y:number){
    box.style.left=Math.min(Math.max(0,stage.clientWidth-box.offsetWidth),Math.max(0,x))+'px'
    box.style.top=Math.min(Math.max(0,stage.clientHeight-box.offsetHeight),Math.max(0,y))+'px'
  }
  grip.onpointerdown=e=>{
    if(e.button!==0||(e.target as Element).closest('button'))return
    grip.setPointerCapture(e.pointerId)
    held={id:e.pointerId,x:e.clientX-box.offsetLeft,y:e.clientY-box.offsetTop}
  }
  grip.onpointermove=e=>{if(held?.id===e.pointerId)place(e.clientX-held.x,e.clientY-held.y)}
  grip.onlostpointercapture=()=>held=undefined
  const reposition=()=>{if(box.style.left&&!box.hidden)place(box.offsetLeft,box.offsetTop)}
  const observer=new ResizeObserver(reposition)
  observer.observe(stage)
  observer.observe(box)
  let last=''
  function update(){
    const {t,s}=api.read()
    box.hidden=!t&&s.station!=='sandbox'
    fold.hidden=!t
    list.hidden=collapsed||tucked||!t
    if(!t)return
    const rows=inspection(t)
    const count=rows.filter(r=>r.result).length
    const extras=t.discovered??[]
    const progress=t.extras?.filter(id=>!finished(s,id)).length??0
    const action=t.phase==='approved'&&progress?'Detail bench · '+progress:'Work order'
    const head=`Inspection sheet · ${count}/${rows.length} ${list.hidden?'＋':'−'}`
    const markup=rows.map((r,i)=>`<button data-row="${r.id}" title="${r.result||'Unchecked'}" ${t.phase!=='inspect'?'disabled':''}>
      <b>${String(i+1).padStart(2,'0')}</b><span>${rowNames[r.id]}${r.result?'<small>'+r.result+'</small>':''}</span><em class="${r.flagged?'bad':''}">${r.flagged?(t.selected.includes(r.id)?'! ✓':'!'):r.result?'✓':'○'}</em></button>`).join('')+
      extras.map(id=>`<button data-extra="${id}"><b>+</b><span>${title(id)}</span><em>${finished(s,id)?'✓':t.extras?.includes(id)?'●':'○'}</em></button>`).join('')+
      `<button id="clipOrder">${action} →</button>`
    const key=head+markup
    if(key===last)return
    last=key
    fold.textContent=head
    fold.setAttribute('aria-expanded',String(!list.hidden))
    list.innerHTML=markup
  }
  fold.onclick=()=>{collapsed=!list.hidden;tucked=false;update()}
  list.onclick=e=>{
    const b=(e.target as Element).closest('button')
    if(!b)return
    if(b.dataset.row){if(innerWidth<1440){collapsed=true;update()}api.visit(b.dataset.row as Fault);return}
    if(b.dataset.extra){open(b.dataset.extra as Care);return}
    const {t,s}=api.read()
    const job=t?.extras?.find(id=>!finished(s,id))
    if(t?.phase==='approved'&&job)open(job)
    else api.order()
  }
  let area:Area='dust',swap=false,method:Method|'inspect'='inspect'
  const training:Partial<Record<Area,number[]>>={}
  const practice=()=>!api.read().t||area==='prism'
  const plan=()=>area==='prism'&&swap?prismSwap:plans[area]
  const marks=()=>practice()?training[area]??[]:api.read().s.care?.[area as Care]??[]
  function select(id:Area){
    area=id
    const t=api.read().t
    method=practice()||t?.phase==='approved'?'air':'inspect'
    paint()
  }
  function open(id?:Area){
    const {t,s}=api.read()
    const todo=t?.phase==='approved'?t.extras?.find(k=>!finished(s,k)):undefined
    select(id??todo??(s.station==='film'?'dust':s.tray.includes('lens')?'cell':s.handling.hood?'screen':'dust'))
    panel.showModal()
  }
  box.querySelector<HTMLButtonElement>('#detailEntry')!.onclick=()=>open()
  function paint(message=''){
    const {t,s}=api.read()
    const demo=practice(),done=marks(),steps=plan(),active=targets(steps,done)
    const spot=steps[active[0]!],complete=!spot
    const check=!demo&&t!.phase==='inspect'
    const found=area!=='prism'&&t?.discovered?.includes(area)
    const included=area!=='prism'&&t?.extras?.includes(area)
    const why=demo||complete?'':access(t,s,area as Care,!included||check||t!.phase==='estimate')
    const tools=Array.from(new Set(steps.map(p=>p.tool)))
    const canWork=demo||included&&t?.phase==='approved'
    const choose=check&&!found&&!why
    const live=choose||canWork&&!why
    const action=check?'Inspect':spot?implementsList[spot.tool]:''
    const tip=complete?'Service complete.':why||(
      choose?'Inspect the highlighted area.':check&&found?careNames[area as Care][1]:
      !canWork?t?.phase==='approved'?'Outside the approved estimate.':'Add to the estimate and request approval first.':
      action+' · '+(area==='cell'&&layers.includes(spot!.label)?spot!.label:'Select a tool, then sweep or tap the marks.'))
    panel.innerHTML=`<div class="careTop"><div><small>${demo?'Practice only · Your job stays untouched':t!.id+' · Optional work'}</small>
      <h2 id="careTitle">Detail bench</h2></div><button data-exit>Back to bench ×</button></div>
      <div class="careTabs">${all.map(id=>`<button data-area="${id}" aria-pressed="${area===id}">${id!=='prism'&&t?.extras?.includes(id)?finished(s,id)?'✓ ':'● ':''}${title(id)}</button>`).join('')}</div>
      <div class="careLayout">
      <div id="partPlate">
        ${illustration(area,why==='No service needed.'?steps.map((_,i)=>i):done,swap)}
        ${live?active.slice(0,choose?1:active.length).map(i=>{
          const pt=steps[i]!
          return `<button data-point="${i}" aria-label="${choose?'Inspect':pt.label} ${i+1}" style="left:${pt.x}%;top:${pt.y}%"></button>`
        }).join(''):''}
      </div>
      <div class="careSide">
        <div class="careCount">${complete?'✓':check?'Inspect':done.length+' / '+steps.length}</div>
        <h3>${title(area)}</h3>
        ${area==='prism'?'<p>Loose training prism. The Autocord uses a mirror.</p><button data-switch>'+(swap?'Practice cleaning':'Practice replacement')+'</button>':''}
        <p id="careTip" role="status">${message||tip}</p>
        ${canWork&&!complete&&!why?`<div class="careTools">${tools.map(k=>`<button data-method="${k}" aria-pressed="${method===k}">${implementsList[k]}</button>`).join('')}</div>`:''}
        ${check&&found?`<button class="careCTA" data-propose>${included?'Remove from estimate':'Add to estimate'} · ${careNames[area as Care][2]}</button>`:''}
        ${demo?`<button data-again>Restart</button>`:why?`<button class="careCTA" data-access>Back to camera ↗</button>`:
         '<button data-order-link>Work order ↗</button>'}
      </div></div>`
    if(panel.open){
      const focus=panel.querySelector<HTMLElement>(message?'[data-method]':'[data-point],[data-propose],.careCTA,[data-again],[data-order-link]')
      focus?.focus({preventScroll:true})
    }
  }
  function apply(i:number){
    const step=plan()[i]!
    if(practice()){
      if(method!==step.tool){paint('Check the tool for this surface.');return}
      training[area]=[...marks(),i]
    }else{
      const result=api.act({type:'care',id:area as Care,index:i,tool:method})
      if(result?.cue==='blocked'){paint(result.message);return}
    }
    paint()
    if(method!=='inspect'&&api.motion()){
      const plate=panel.querySelector<HTMLElement>('#partPlate')!
      if(area==='cell'&&(method==='lift'||method==='seat')){
        const item=plate.querySelector<SVGGElement>('[data-moved]')
        if(item){
          const rect=plate.getBoundingClientRect()
          const dx=(step.x-35)*rect.width/100,dy=(step.y-50)*rect.height/100
          const old=method==='lift'?item.getBoundingClientRect():null
          const tx=old?rect.left+rect.width*.35-old.left-old.width/2:dx
          const ty=old?rect.top+rect.height*.5-old.top-old.height/2:dy
          item.style.transformOrigin='center'
          item.style.transformBox='fill-box'
          item.animate([{transform:'translate('+tx+'px,'+ty+'px) scale('+(old?2.5:.38)+')'}, {transform:'none'}],{duration:290,easing:'ease-out'})
        }
      }else{
        const mark=document.createElement('i')
        mark.className='careStroke '+method
        mark.style.left=step.x+'%'
        mark.style.top=step.y+'%'
        plate.append(mark)
        const move=method==='brush'?'translate(26px,-15px) rotate(-20deg)':method==='wipe'?'translateX(23px)':method==='air'?'scale(2.2)':'scale(.65)'
        mark.animate([{opacity:.9,transform:'none'},{opacity:0,transform:move}],{duration:320}).onfinish=()=>mark.remove()
      }
    }
  }
  panel.onclick=e=>{
    const b=(e.target as Element).closest('button')
    if(!b)return
    const d=b.dataset
    if(d.area)select(d.area as Area)
    if(d.method){
      method=d.method as Method
      paint()
    }
    if(d.point!==undefined)apply(Number(d.point))
    if('exit'in d)panel.close()
    if('access'in d){
      panel.close()
      const film=area==='dust'||area==='seal'
      document.getElementById(film?'mode-film':'mode-repair')!.click()
      document.getElementById(film?'film-back':area==='cell'?'choose-hand':'hand-hood')?.focus()
    }
    if('propose'in d){api.quote(area as Care);paint()}
    if('orderLink'in d){panel.close();api.order()}
    if('switch'in d||'again'in d){
      if('switch'in d)swap=!swap
      training[area]=[]
      select(area)
    }
  }
  // A sweep can clear multiple marks. Lifting and seating are discrete.
  panel.onpointermove=e=>{
    if(e.buttons!==1||!['air','brush','wipe'].includes(method))return
    const hit=document.elementFromPoint(e.clientX,e.clientY)?.closest<HTMLElement>('[data-point]')
    if(hit&&panel.contains(hit)){
      const i=Number(hit.dataset.point)
      if(plan()[i]?.tool===method)apply(i)
    }
  }
  return {update,open,makeRoom:(open:boolean)=>{tucked=open&&!box.style.left}}
}
