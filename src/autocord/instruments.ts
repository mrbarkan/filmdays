import { cycleTime, speedName } from './handling'
import { clickRestored, off, type Action, type CameraState, type Result } from './simulation'
import { examined, guidance, type Ticket } from './orders'
import { glyph, modes } from './pointer'

const instruments={
  shutter:{name:'Cycle timer',action:{type:'test',shutterOnly:true},symbol:'M2 16h5V7h10v9h5'},
  selector:{name:'Speed dial',action:{type:'handle',control:'speed'},symbol:'M3 17a10 10 0 0 1 18 0M12 16l5-6M5 14h2M12 8v2'},
  drive:{name:'Travel gauge',action:{type:'rack',position:100},symbol:'M2 7h20v10H2ZM6 7v5m4-5v3m4-3v5m4-5v3'},
  focus:{name:'Far target',action:{type:'chart',gauge:'focus'},symbol:'M3 12h18M6 9v6m12-6v6M12 3v6m0 6v6'},
  parallax:{name:'Near target',action:{type:'chart',gauge:'parallax'},symbol:'M12 3v18M9 6h6M9 18h6M3 12h6m6 0h6'},
} as const
type Instrument=keyof typeof instruments
const keys=Object.keys(instruments) as Instrument[]
const trace=(d:string,reference=false)=>`<path d="${d}" class="${reference?'nominal':'measured'}"/>`

// All traces use the same state as the mechanical controls. The timer
// measures the slowed demonstration, including macro's extra viewing time.
function reading(id:Instrument,s:CameraState){
  if(id==='shutter'){
    const interval=(free:boolean)=>cycleTime(s.handling.speed,free,off(s,'lens'))
    const target=interval(true),actual=interval(s.clear)
    const pulse=(ms:number,y:number)=>`M15 ${y}H42V${y-37}H${42+ms*310/(target+550)}V${y}H385`
    return {plot:trace(pulse(target,64),true)+trace(pulse(actual,138)),value:actual+' ms',ref:target+' ms',
      text:speedName(s.handling.speed)+' · Slowed cycle. '+(actual>target?'The second click trails the reference.':'The two intervals match.')}
  }
  if(id==='drive'){
    const stop=28+3.4*s.position
    return {plot:trace('M28 117H368V35',true)+trace(`M28 117H${stop}V35`),
      value:s.position+'%',ref:'100%',text:s.position<100?'Resistance stops the lever early.':'The lever reaches the near stop freely.'}
  }
  if(id==='selector'){
    const click=clickRestored(s)
    const pulse=(y:number)=>`M16 ${y}H164l6 -12 6 22 5 -40 7 54 5 -38 7 14H384`
    return {plot:trace(pulse(56),true)+trace(click?pulse(126):'M16 126H384'),value:click?'1 click':'Silent',ref:'1 click',
      text:'Advanced the speed dial to '+speedName(s.handling.speed)+'. '+(click?'The stop engaged.':'The dial moved without a click.')}
  }
  const far=id==='focus',offset=s[id]
  const x=200+(far?offset*14:0),y=80+(far?0:offset*8)
  return {plot:trace('M24 80H376M200 10V150M179 59h42v42h-42Z',true)+
      trace(`M${x-12} ${y}h24M${x} ${y-12}v24M${x-6} ${y-6}h12v12h-12Z`),
    value:(offset>0?'+':'')+offset+' div',ref:'0 div',
    text:(far?'Far chart · Horizontal focus error. ':'Near chart · Vertical framing error. ')+
      (offset?'The marks are separated.':'The marks coincide.')}
}

export function instrumentPanel(read:()=>{ticket:Ticket|null,camera:CameraState},dispatch:(a:Action)=>Result|undefined,openTester:()=>void){
  const panel=document.createElement('dialog')
  panel.id='instruments'
  panel.setAttribute('aria-labelledby','instrumentTitle')
  panel.innerHTML=`
    <div class="eyebrow"><i></i>Film Days &nbsp; / &nbsp; Diagnostic bench</div>
    <h2 id="instrumentTitle">Instruments</h2>
    <button class="close" aria-label="Close instruments">${glyph('M5 5l14 14M5 19 19 5')}</button>
    <div class="instrumentBody">
      <div class="probes" role="group" aria-label="Run a measurement">
        ${keys.map(k=>`<button id="probe-${k}" aria-pressed="false">${glyph(instruments[k].symbol)}${instruments[k].name}<span></span></button>`).join('')}
      </div>
      <div class="scope">
        <div class="scopeLabel" id="instrumentName"></div>
        <svg aria-hidden="true" viewBox="0 0 400 160" id="plot"></svg>
        <div class="scopeValues"><div>Reference<b id="refValue"></b></div><div>Measured<b id="reading"></b></div></div>
      </div>
    </div>
    <p id="probeFeedback" role="status"></p>
    <div class="probeLinks"><button id="meterLink">${glyph('M2 14h5l2-9 4 14 3-10 2 5h4')} Speed tester</button>
      <button id="useLoupe">${glyph(modes.loupe[2])} Loupe</button>
      <button id="openFilm">${glyph('M3 5h18v14H3zM7 5v14M17 5v14')} Film transport</button>
      <button id="toOrder">Work order →</button></div>`
  document.body.append(panel)
  const byId=(id:string)=>panel.querySelector<HTMLElement>('#'+id)!
  const probe=(id:Instrument)=>byId('probe-'+id)
  function labels(active?:Instrument){
    const {ticket:t,camera:s}=read()
    if(!t)return
    const tip=t.level==='apprentice'?guidance(t,s).instrument:undefined
    for(const id of keys){
      const b=probe(id)
      b.setAttribute('aria-pressed',String(id===active))
      const checked=examined(t).includes(id)
      b.querySelector('span')!.textContent=checked?'✓':tip===id?'→':''
      b.setAttribute('aria-label',instruments[id].name+(checked?', checked':tip===id?', suggested':''))
    }
  }
  function screen(title:string,text:string,data?:ReturnType<typeof reading>){
    byId('instrumentName').textContent=title
    byId('plot').innerHTML=data?.plot??trace('M16 80H384',true)
    byId('refValue').textContent=data?.ref??'—'
    byId('reading').textContent=data?.value??'—'
    byId('probeFeedback').textContent=text
  }
  for(const id of keys)probe(id).onclick=()=>{
    const result=dispatch(instruments[id].action)
    if(!result)return
    labels(id)
    const title=instruments[id].name
    if(result.cue==='blocked'){screen(title,result.message);return}
    const data=reading(id,result.state)
    screen(title,data.text,data)
  }
  panel.querySelector('button')!.onclick=()=>panel.close()
  function link(id:string,to:string){
    byId(id).onclick=()=>{panel.close();document.getElementById(to)!.click()}
  }
  byId('meterLink').onclick=()=>{panel.close();openTester()}
  byId('useLoupe').onclick=()=>{
    panel.close()
    document.getElementById('pointer-loupe')!.click()
    document.getElementById('status')!.textContent='Click a part to inspect under the loupe. Press Q to return.'
    document.getElementById('status')!.classList.remove('warning')
  }
  link('openFilm','mode-film')
  link('toOrder','orderSheet')
  return ()=>{
    const {ticket:t,camera:s}=read()
    if(!t||s.complete||s.station!=='repair')return
    labels()
    const suggestion=t.level==='apprentice'?guidance(t,s).instrument:undefined
    screen('Ready · Simulated readings',suggestion?'Try the '+instruments[suggestion].name.toLowerCase()+'. Compare the orange reading with the dashed reference.':
      'Select a test to take a reading. Check the crank and back in Film transport. Use Inspect to record visual clues.')
    panel.showModal()
    probe(suggestion??'shutter').focus({preventScroll:true})
  }
}
