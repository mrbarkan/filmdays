import { controlName, settings, speedName, type Control, type Setting } from './handling'
import { distanceAt } from './drive'
import { off, type Action, type CameraState } from './simulation'
import { glyph } from './pointer'

const button=(id:string,label:string,path:string)=>`<button id="hand-${id}">${glyph(path)}<span>${label}</span></button>`
const dial=(key:Setting,label:string)=>`<label>${label}<select id="${key}">${settings[key].map(n=>`<option value="${n}">${key==='speed'?speedName(n):'ƒ / '+n}</option>`).join('')}</select></label>`
export const controls=`<section id="physical">
  <h2><button id="toggleControls" aria-expanded="true" aria-controls="cameraControls">Camera controls <span id="shutterState" role="status"></span>${glyph('M6 9l6 6 6-6')}</button></h2>
  <div id="cameraControls">
    <div class="handleRow">
      ${button('hood','Open finder','M3 5h18v15H3zM3 9h18M7 14h4m-2-2v4m6-2h2')}
      ${button('cock','Cock shutter','M5 5a9 9 0 1 1-2 8M5 1v6h6M12 12l4-3')}
      ${button('catch','Unlock release','M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0M12 14v3')}
      ${button('press','Press release','M3 12a9 9 0 1 1 18 0 9 9 0 1 1-18 0M8 12a4 4 0 1 1 8 0 4 4 0 1 1-8 0')}
    </div>
    <div class="dialRow">${dial('speed','Speed')}${dial('aperture','Iris')}</div>
    <label class="leverRow">Focus<input id="handRack" type="range" min="0" max="100"><output id="handDistance"></output></label>
  </div>
</section>`
const get=(id:string)=>document.getElementById(id)!
function expandControls(open:boolean){
  get('cameraControls').hidden=!open
  get('toggleControls').setAttribute('aria-expanded',String(open))
}
// Worksheet and detail links must reveal their target before focusing it.
export function revealControl(id:string){
  const target=get(id)
  if(get('cameraControls').hidden&&get('cameraControls').contains(target))expandControls(true)
  return target
}
export function setupControls(dispatch:(a:Action)=>void){
  get('toggleControls').onclick=()=>expandControls(get('cameraControls').hidden)
  const buttons:Control[]=['hood','cock','catch','press']
  const dials:Setting[]=['speed','aperture']
  const lever=get('handRack') as HTMLInputElement
  for(const id of buttons)get('hand-'+id).onclick=()=>dispatch({type:'handle',control:id})
  for(const key of dials){
    const select=get(key) as HTMLSelectElement
    select.onchange=()=>dispatch({type:'handle',control:key,value:Number(select.value)})
  }
  lever.oninput=()=>dispatch({type:'rack',position:lever.valueAsNumber})
  function position(s:CameraState){
    const distance=distanceAt(s.position)
    if(get('handDistance').textContent!==distance)get('handDistance').textContent=distance
    if(lever.valueAsNumber!==s.position)lever.value=String(s.position)
    lever.style.setProperty('--level',s.position+'%')
    lever.setAttribute('aria-valuetext',distance)
  }
  return (s:CameraState,focusOnly=false)=>{
    position(s)
    if(focusOnly)return
    const h=s.handling
    get('lookDown').hidden=!h.hood
    for(const id of buttons){
      const b=get('hand-'+id)
      b.querySelector('span')!.textContent=controlName(id,h)
      b.classList.toggle('engaged',id==='hood'&&h.hood||id==='press'&&h.cocked&&!h.locked)
      if(id==='hood')b.setAttribute('aria-pressed',String(h.hood))
    }
    for(const key of dials){
      const select=get(key) as HTMLSelectElement
      select.value=String(h[key])
      select.disabled=off(s,'board')
    }
    get('shutterState').textContent=(h.cocked?'Cocked':'At rest')+' · '+(h.locked?'Locked':'Unlocked')
  }
}
