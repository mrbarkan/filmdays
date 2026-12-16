import './tester.css'
import { speeds,speedName,cycleTime } from './handling'
import { off,type Action,type CameraState,type Result } from './simulation'
import { nominal,lightAt,duration,deviation,effective,errorPercent,exportLog,type Pulse } from './photocell'
import { glyph } from './pointer'

const wave='M1 15h5l2-9 3 14 3-17 3 12h6'
export const meterButton=`<button id="openTester" aria-label="Shutter speed tester" aria-controls="tester" aria-pressed="false" aria-keyshortcuts="M" title="Shutter speed tester (M)">${glyph(wave)}<span>Speed tester</span><kbd>M</kbd></button>`
const key=(id:string,path:string)=>`<button id="meter${id}"><span></span><i>${glyph(path)}</i></button>`
const pageSize=5
const device=`<div id="meterGrip" title="Drag to move the tester">
    ${glyph(wave)}<strong translate="no">FD <b>ST–01</b></strong><i></i>
    <button id="meterClose" aria-label="Close tester" title="Close tester">${glyph('M5 5l14 14M5 19 19 5')}</button>
  </div>
  <div class="meterBezel"><div id="meterDisplay" tabindex="-1" role="status" aria-live="polite" aria-atomic="true"></div></div>
  <div id="meterKeys">
    ${key('Prev','M14.5 6l-6 6 6 6')}${key('Next','M9.5 6l6 6-6 6')}
    ${key('Mode','M4 5h16M4 12h16M4 19h16')}${key('Fire','M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5')}
  </div>
  <div class="meterPrint"><i></i><span>Shutter speed tester</span><i></i></div>
  <div class="meterCable" aria-hidden="true"></div>`

function graph(speed:number,aperture:number,p?:Pulse){
  const ref={speed,aperture,us:nominal(speed),stall:0,cycle:0}
  const span=Math.max(duration(ref),p?duration(p):0)
  // Eight divisions, with a pre-trigger margin and room after the pulse.
  const div=[500,1000,2000,5000,10000,20000,50000,100000,200000].find(n=>n*6.5>=span)??400000
  const path=(pulse:Pulse)=>{
    const end=duration(pulse)
    const samples=Array.from({length:241},(_,i)=>{
      const t=i*end/240
      return ((.75+t/div)*30).toFixed(2)+' '+(77-65*lightAt(pulse,t)).toFixed(2)
    })
    return 'M0 77L'+samples.join(' ')+'H240'
  }
  return `<svg id="meterGraph" viewBox="0 0 240 88" preserveAspectRatio="none" aria-hidden="true">
    <defs><pattern id="meterGrid" width="30" height="22" patternUnits="userSpaceOnUse"><path d="M0 22V0H30" stroke="#5494bb" stroke-dasharray="2 3" fill="none"/></pattern></defs>
    <rect width="240" height="88" fill="url(#meterGrid)"/>
    <path class="meterReference" d="${path(ref)}"/>
    ${p?`<g class="meterSweep"><path class="meterLight" d="${path(p)}V87H0Z"/><path class="meterSignal" d="${path(p)}"/></g>`:'<path class="meterSignal" d="M0 77H240"/>'}
  </svg><div class="meterLegend"><span>Reference</span><span translate="no">${div/1000} ms/div</span></div>`
}
function trace(s:CameraState){
  const {speed,aperture}=s.handling
  const p=[...(s.readings??[])].reverse().find(sample=>sample.speed===speed&&sample.aperture===aperture)
  return `<div class="meterLine"><strong>Leaf · SIM</strong><b translate="no">${speedName(speed)} · ${Math.round(nominal(speed))} µs</b></div>
    ${graph(speed,aperture,p)}
    ${p?`<div class="meterResult" data-late="${errorPercent(p)>5}">
      <div><span>Last reading</span><b id="meterTime" translate="no">${p.us} µs</b></div>
      <div><strong id="meterRate" translate="no">${effective(p)}</strong><b id="meterError" translate="no">${deviation(p)}</b></div>
    </div>`:'<div class="meterAwait"><b>Sensor ready</b><span>Press Test or fire the shutter.</span></div>'}`
}
function logView(log:readonly Pulse[],page:number){
  const rows=[...log].reverse().slice(page*pageSize,(page+1)*pageSize)
  return `<div class="meterLine"><strong>Summary</strong><b>${page+1} / ${Math.max(1,Math.ceil(log.length/pageSize))}</b></div>
    <table><thead><tr><th>Speed</th><th>ƒ</th><th>µs</th><th>Δ %</th></tr></thead>
    <tbody>${rows.map(p=>`<tr data-late="${errorPercent(p)>5}" translate="no"><td>${speedName(p.speed)}</td><td>${p.aperture}</td><td>${p.us}</td><td>${deviation(p)}</td></tr>`).join('')}</tbody></table>
    ${log.length?'':'<div class="meterAwait">No readings yet.</div>'}`
}

export function setupTester(read:()=>CameraState,dispatch:(a:Action)=>Result|undefined,motion:()=>boolean){
  const stage=document.getElementById('stage')!
  const toggle=document.getElementById('openTester')!
  const meter=document.createElement('section')
  meter.hidden=true
  meter.id='tester'
  meter.setAttribute('aria-label','Shutter speed tester')
  meter.innerHTML=device
  stage.append(meter)
  const get=(id:string)=>meter.querySelector<HTMLElement>('#meter'+id)!
  const display=get('Display')
  const keys=['Prev','Next','Mode','Fire'].map(id=>get(id) as HTMLButtonElement)
  let summary=false,page=0,warning='',last='',timer:number|undefined
  function stop(){
    clearTimeout(timer)
    timer=undefined
    meter.classList.remove('sampling')
  }
  function setOpen(on:boolean){
    meter.hidden=!on
    toggle.setAttribute('aria-pressed',String(on))
    stop()
    warning=last=''
    summary=false
    if(on){
      meter.style.left=meter.style.top=''
      render()
      // Opening the instrument should never prime Space to fire a test.
      display.focus({preventScroll:true})
    }else if(meter.contains(document.activeElement))toggle.focus({preventScroll:true})
  }
  toggle.onclick=()=>setOpen(meter.hidden)
  get('Close').onclick=()=>setOpen(false)
  function render(){
    if(meter.hidden)return
    const s=read(),log=s.readings??[],speed=s.handling.speed
    if(s.station!=='repair'){setOpen(false);return}
    page=Math.min(page,Math.max(0,Math.ceil(log.length/pageSize)-1))
    const locked=off(s,'board')||s.complete
    const labels=summary?['Newer','Older','Trace','CSV']:['Slower','Faster','Log','Test']
    const titles=summary?['Newer readings','Older readings','Show pulse','Export readings as CSV']:
      ['Slower shutter speed','Faster shutter speed','Show readings','Test shutter speed']
    const disabled=summary?[!page,(page+1)*pageSize>=log.length,false,!log.length]:
      [locked||speed===speeds[0],locked||speed===speeds.at(-1),false,s.complete]
    keys.forEach((b,i)=>{
      b.disabled=!!disabled[i]
      b.title=titles[i]!
      b.querySelector('span')!.textContent=labels[i]!
    })
    keys[3]!.setAttribute('aria-disabled',String(!!disabled[3]||(!summary&&timer!==undefined)))
    const blocked=s.film.open||s.film.roll!=='empty'?'Use an empty camera with the back closed.':s.damage.shutter?'Displaced shutter leaf. Replace or undo.':warning
    meter.dataset.summary=String(summary)
    const content=summary?logView(log,page):blocked?
      `<div class="meterLine"><strong>Leaf · SIM</strong></div><div class="meterAwait"><b>No signal</b><span>${blocked}</span></div>`:trace(s)
    if(content!==last){
      last=content
      display.innerHTML=content
    }
  }
  function step(direction:number){
    if(summary){page+=direction;render();return}
    const value=speeds[speeds.indexOf(read().handling.speed)+direction]
    if(value!==undefined)dispatch({type:'handle',control:'speed',value})
  }
  keys[0]!.onclick=()=>step(-1)
  keys[1]!.onclick=()=>step(1)
  keys[2]!.onclick=()=>{summary=!summary;page=0;warning='';render()}
  keys[3]!.onclick=()=>{
    if(!summary&&timer!==undefined)return
    if(!summary){dispatch({type:'test',shutterOnly:true});return}
    const a=document.createElement('a')
    a.download='Film-Days-shutter.csv'
    a.href=URL.createObjectURL(new Blob([exportLog(read().readings??[])],{type:'text/csv'}))
    a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),30000)
  }

  // Keep a draggable physical target on the mat. Capturing the title strip
  // prevents drag gestures from propagating to the camera.
  const grip=get('Grip')
  let held:{id:number,x:number,y:number}|undefined
  function place(x:number,y:number){
    meter.style.left=Math.max(0,Math.min(x,stage.clientWidth-meter.offsetWidth))+'px'
    meter.style.top=Math.max(0,Math.min(y,stage.clientHeight-meter.offsetHeight))+'px'
  }
  grip.onpointerdown=e=>{
    if(e.button!==0||held||(e.target as Element).closest('button'))return
    grip.setPointerCapture(e.pointerId)
    held={id:e.pointerId,x:e.clientX-meter.offsetLeft,y:e.clientY-meter.offsetTop}
  }
  grip.onpointermove=e=>{if(held?.id===e.pointerId)place(e.clientX-held.x,e.clientY-held.y)}
  grip.onlostpointercapture=()=>{held=undefined}
  new ResizeObserver(()=>{
    if(!meter.hidden&&meter.style.left)place(meter.offsetLeft,meter.offsetTop)
  }).observe(stage)

  return {
    get enabled(){return !meter.hidden},
    restore(){stop();warning='';render()},
    open:()=>setOpen(true),
    close:()=>setOpen(false),
    update(a:Action,result:Result){
      if(meter.hidden)return
      warning=''
      if(a.type==='reset'){stop();summary=false}
      if(a.type==='handle'&&(a.control==='speed'||a.control==='aperture'))stop()
      if((a.type==='test'||a.type==='handle'&&a.control==='press')&&a.meter){
        stop()
        summary=false
        if(result.cue==='blocked')warning=result.message
        else if(motion()&&!result.state.film.open&&result.state.film.roll==='empty'){
          const s=result.state
          const ms=cycleTime(s.handling.speed,s.clear,off(s,'lens'))
          meter.style.setProperty('--sweep',ms+'ms')
          meter.classList.add('sampling')
          timer=window.setTimeout(()=>{stop();render()},ms)
        }
        last=''
      }
      render()
    },
  }
}
