import { translate } from './language'
import type { Catalog } from './catalog'
import { checkAssembly, describe, inMechanism, mechanisms, probe, type Probe, type Edit } from './workspace'
import type { Action, CameraState, Model } from './simulation'
import { faults,services,type Fault } from './orders'
import { glyph } from './pointer'

export const inspector=`<aside id="sandbox" hidden>
  <select id="assemblyModel" aria-label="Sandbox camera"><option value="autocord">Minolta Autocord</option><option value="silent">FD-001 · Silent Click</option></select>
  <div class="boxTitle"><h2>Parts</h2><button id="setFaults">Faults</button><button id="trayView" hidden>Tray</button><span id="sandCount"></span></div>
  <div id="filter"><input type="search" id="search" aria-label="Find part" placeholder="Find part or ID">
  <select id="filterState" aria-label="Assembly status"><option value="All">All</option><option value="Installed">Installed</option><option value="Removed">Removed</option><option value="Damaged">Damaged</option></select></div>
  <div id="inventory" role="group" aria-label="Model parts"></div>
  <p id="noParts" hidden>No matching parts</p>
  <div id="selection"><div class="eyebrow" id="pieceFamily"></div><h2 id="pieceName"></h2>
    <p id="pieceRole"></p><p id="sandStatus" role="status"></p></div>
  <div class="actions"><button id="isolate" aria-pressed="false">Isolate</button><button id="detach" class="active">Remove</button></div>
</aside>`
export const sandboxShelf=`<footer id="sandTools" hidden>
  <div><label for="spread">Exploded view</label><input type="range" id="spread" min="0" max="100" value="0"></div>
  <div><select id="probe" aria-label="Test mechanism"></select><input type="range" id="stroke" aria-label="Test travel" min="0" max="100" value="0"></div>
  <button id="stress">${glyph('M13 2L4 14h7l-1 8 10-13h-8z')}Force</button>
  <button id="swap">Replace</button>
  <button id="stripAll">Disassemble all</button>
  <button id="fitAll">Refit all</button>
  <button id="assess">Check assembly</button>
</footer>`
const el=(id:string)=>document.getElementById(id)!
const btn=(id:string)=>el(id) as HTMLButtonElement
export function sandbox(primary:Catalog,second:Catalog,read:()=>CameraState,dispatch:(a:Action)=>void,request:()=>void,resetView:()=>void,practice:()=>boolean){
  const setup=document.createElement('dialog')
  setup.id='sandboxSetup'
  setup.setAttribute('aria-labelledby','setupTitle')
  setup.innerHTML=`<h2 id="setupTitle">Fault lab</h2>
    <p>Disable a component in the selected mechanism. Test its travel, find the fault and replace the part.</p>
    <div class="faultButtons"><select id="mechanismFault" aria-label="Mechanism"></select><button id="inject">Add fault</button>
    <button id="restoreModel">Restore camera</button></div>
    <div class="practiceSet"><h3>Autocord · Practice</h3>
    <p>Choose faults for a fresh repair camera. Leave all unchecked for a working camera. This replaces your practice repair only.</p>
    <div class="faultGrid">${faults.map(f=>`<label><input type="checkbox" value="${f}">${services[f][0]}</label>`).join('')}</div></div>
    <div class="faultButtons"><button id="startDrill">Start repair</button><button id="closeSetup">Close</button></div>`
  document.body.append(setup)
  const fault=el('mechanismFault') as HTMLSelectElement
  btn('setFaults').onclick=()=>{
    fault.replaceChildren(...Array.from(test.options,o=>new Option(mechanisms[o.value as Probe].name,o.value)))
    fault.value=test.value
    setup.querySelector<HTMLElement>('.practiceSet')!.hidden=btn('startDrill').hidden=!practice()
    setup.showModal()
  }
  btn('closeSetup').onclick=()=>setup.close()
  btn('startDrill').onclick=()=>{
    const chosen=Array.from(setup.querySelectorAll<HTMLInputElement>('input:checked'),e=>e.value as Fault)
    setup.close()
    dispatch({type:'practice',faults:chosen})
  }
  btn('inject').onclick=()=>{
    setup.close()
    test.value=fault.value
    const id=test.value as Probe
    const candidates=lib.units.filter(u=>mechanisms[id].requires.includes(u.name)&&!read().work.broken.includes(u.id)&&!read().work.loose[u.id])
    const hit=candidates[Math.floor(Math.random()*candidates.length)]
    if(hit)apply({type:'break',id:hit.id})
    if(tracing)showDrive(true)
    runTest(true)
  }
  btn('restoreModel').onclick=()=>{setup.close();apply({type:'restore'});runTest(true)}
  let lib=primary
  const chooser=el('assemblyModel') as HTMLSelectElement
  chooser.onchange=()=>dispatch({type:'model',model:chooser.value as Model})
  const trace=btn('traceDrive')
  let tracing=false
  function showDrive(enabled:boolean){
    tracing=enabled
    trace.setAttribute('aria-pressed',String(enabled))
    trace.textContent=enabled?'Show camera':'Show mechanism'
    if(enabled){
      solo=false
      slider.value='0'
      slider.style.setProperty('--level','0%')
      search.value=''
      filter.selectedIndex=0
    }
    resetView()
    refresh()
    if(enabled)runTest(true)
  }
  trace.onclick=()=>showDrive(!tracing)
  const test=el('probe') as HTMLSelectElement
  const stroke=el('stroke') as HTMLInputElement
  let travel=0
  function runTest(show:boolean){
    const id=test.value as Probe
    const result=probe(read().work,lib.units,id)
    if(!result.passed)stroke.value='0'
    travel=stroke.valueAsNumber/100
    stroke.style.setProperty('--level',stroke.value+'%')
    if(show)el('sandStatus').textContent=result.passed&&travel?mechanisms[id].name+' · '+stroke.value+'% travel':result.message
    request()
  }
  test.onchange=()=>{stroke.value='0';if(tracing)showDrive(true);else runTest(true)}
  stroke.oninput=()=>runTest(true)
  const rows=new Map<string,HTMLButtonElement>()
  const scroll=el('inventory')
  const search=el('search') as HTMLInputElement
  const filter=el('filterState') as HTMLSelectElement
  const slider=el('spread') as HTMLInputElement
  let selected=lib.units.find(p=>p.name==='Front leather')!.id
  let solo=false,guided=true,tray=true
  const groups=new Map<string,HTMLElement>()
  function select(id:string,reveal=true){
    if(!lib.byId.has(id))return
    selected=id
    if(read().work.flat)tray=!!read().work.loose[id]
    if(reveal){
      search.value=''
      filter.selectedIndex=0
    }
    refresh()
    if(reveal)rows.get(id)?.scrollIntoView({block:'nearest'})
    request()
  }
  function build(){
    rows.clear()
    groups.clear()
    scroll.replaceChildren()
    selected=lib.units.find(p=>p.name==='Front leather')!.id
    const choices:Probe[]=lib===primary?['focus','shutter','winder']:['trigger','reel','aperture']
    test.replaceChildren(...choices.map(id=>new Option(mechanisms[id].name,id)))
    for(const u of lib.units){
      let group=groups.get(u.family)
      if(!group){
        group=document.createElement('section')
        const h=document.createElement('h3')
        h.textContent=u.family
        group.append(h)
        scroll.append(group)
        groups.set(u.family,group)
      }
      const row=document.createElement('button')
      row.dataset.piece=u.id
      row.innerHTML=`<span>${u.id}</span>${u.name}<i></i>`
      row.onclick=()=>select(u.id,false)
      row.ondblclick=()=>isolate(true)
      group.append(row)
      rows.set(u.id,row)
    }
  }
  build()
  function refresh(){
    const work=read().work
    trace.disabled=!!work.flat
    if(work.flat&&tracing){showDrive(false);return}
    btn('trayView').hidden=!work.flat
    btn('trayView').textContent=tray?'See body':'See tray'
    const query=search.value.toLowerCase().trim()
    for(const unit of lib.units){
      const row=rows.get(unit.id)!
      const removed=!!work.loose[unit.id],broken=work.broken.includes(unit.id)
      const location=removed?'Removed':'Installed'
      const status=broken?'Damaged':location
      row.hidden=tracing&&!inMechanism(unit,test.value as Probe)||!(unit.name+' '+unit.family+' '+unit.id+' '+translate(unit.name)+' '+translate(unit.family)).toLowerCase().includes(query)||
        (filter.value!=='All'&&filter.value!==location&&filter.value!==status)
      row.setAttribute('aria-pressed',String(unit.id===selected))
      row.dataset.condition=status
      row.setAttribute('aria-label',unit.name+' '+unit.id+' · '+location+(broken?', damaged':''))
      row.title=row.getAttribute('aria-label')!
    }
    for(const group of groups.values())group.hidden=!group.querySelector('button:not([hidden])')
    el('noParts').hidden=!!scroll.querySelector('section:not([hidden])')
    if(tracing&&!inMechanism(lib.byId.get(selected)!,test.value as Probe)){
      const first=lib.units.find(p=>p.name===mechanisms[test.value as Probe].requires[0])!
      selected=first.id
      for(const [id,b] of rows)b.setAttribute('aria-pressed',String(id===selected))
    }
    const unit=lib.byId.get(selected)!
    const removed=!!work.loose[selected],broken=work.broken.includes(selected)
    el('sandCount').textContent=Object.keys(work.loose).length+' / '+rows.size+' out'
    el('pieceFamily').textContent=unit.family+'  /  '+selected
    el('pieceName').textContent=unit.name
    el('pieceRole').textContent=guided?describe(unit,lib===second):''
    el('sandStatus').textContent=(removed?'Removed':'Seated')+' · '+(broken?'Damaged':'Intact')
    btn('isolate').setAttribute('aria-pressed',String(solo))
    btn('isolate').textContent=solo?'Show all':'Isolate'
    btn('detach').textContent=removed?'Refit':'Remove'
    btn('swap').disabled=!broken
    btn('stress').disabled=broken
    btn('fitAll').disabled=!Object.keys(work.loose).length
    btn('stripAll').disabled=!!work.flat&&Object.keys(work.loose).length===rows.size
    runTest(travel>0)
  }
  btn('trayView').onclick=()=>{tray=!tray;isolate(false)}
  const apply=(edit:Edit)=>dispatch({type:'edit',edit})
  function isolate(value:boolean){
    if(tracing)showDrive(false)
    solo=value
    resetView()
    refresh()
    request()
  }
  function transfer(id:string){
    const unit=lib.byId.get(id)!
    const loose=read().work.loose[id]
    const count=Object.keys(read().work.loose).length
    apply({type:'move',id,position:loose?null:[(count%2?1:-1)*(7+unit.radius*.42),4.5-3*(Math.floor(count/2)%4),3]})
  }
  search.oninput=filter.onchange=refresh
  slider.oninput=()=>{
    if(tracing)showDrive(false)
    if(solo)isolate(false)
    slider.style.setProperty('--level',slider.value+'%')
    request()
  }
  btn('isolate').onclick=()=>isolate(!solo)
  btn('detach').onclick=()=>transfer(selected)
  btn('stress').onclick=()=>apply({type:'break',id:selected})
  btn('swap').onclick=()=>apply({type:'replace',id:selected})
  btn('stripAll').onclick=()=>{tray=true;isolate(false);apply({type:'strip'})}
  btn('fitAll').onclick=()=>{isolate(false);slider.value='0';slider.style.setProperty('--level','0%');apply({type:'fit'})}
  btn('assess').onclick=()=>{el('sandStatus').textContent=checkAssembly(read().work,lib.units)}
  document.addEventListener('keydown',e=>{
    if(read().station!=='sandbox'||e.target===search||e.target instanceof HTMLSelectElement||e.metaKey||e.ctrlKey||e.altKey||e.repeat||document.querySelector('dialog[open]'))return
    if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();transfer(selected)}
    if(e.key.toLowerCase()==='i')isolate(!solo)
    if(e.key==='Escape'&&solo){e.stopImmediatePropagation();isolate(false)}
  },true)
  return {
    get motion(){return {id:test.value as Probe,travel,tracing}},
    get flat(){return !!read().work.flat&&tray&&!solo},get selected(){return selected},get solo(){return solo},get spread(){return slider.valueAsNumber/100},
    select,transfer,apply,isolate,
    update(assist:boolean,reset:boolean){
      guided=assist
      const active=read().station==='sandbox'
      trace.hidden=el('sandbox').hidden=el('sandTools').hidden=!active
      const chosen=read().sandboxModel==='silent'?second:primary
      if(lib!==chosen){
        lib=chosen
        chooser.value=read().sandboxModel
        reset=true
        build()
      }
      if(reset){
        slider.value=stroke.value='0'
        slider.style.setProperty('--level','0%')
        solo=false;search.value='';filter.selectedIndex=0;tray=true
        scroll.scrollTop=0
        if(tracing)showDrive(false)
      }
      if(active){el('phase').textContent=(lib===second?'FD–001':'AC–01')+'  /  Sandbox';refresh()}
    },
  }
}
