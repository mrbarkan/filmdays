export const modes={
  select:['Q','Select','M5 3l14 10-7 1-4 7z'],
  orbit:['W','Orbit','M4 12a8 4 0 1 1 16 0 8 4 0 1 1-16 0M12 3a4 9 0 1 1 0 18 4 9 0 1 1 0-18'],
  interact:['E','Interact','M8 11V4a1.6 1.6 0 0 1 3.2 0v6-2a1.6 1.6 0 0 1 3.2 0v3-2a1.6 1.6 0 0 1 3.2 0v3-1a1.6 1.6 0 0 1 3.2 0v5l-3 5H9l-6-7a1.8 1.8 0 0 1 2-2l3 2z'],
  pan:['A','Pan','M12 2v20M2 12h20M9 5l3-3 3 3M5 9l-3 3 3 3M9 19l3 3 3-3M19 9l3 3-3 3'],
  loupe:['S','Loupe','M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6M7 10h6M10 7v6'],
  force:['D','Force · can break parts','M13 2L4 14h7l-1 8 10-13h-8z'],
} as const
export type PointerMode=keyof typeof modes
export const modeIds=Object.keys(modes) as PointerMode[]
export const glyph=(path:string)=>`<svg aria-hidden="true" viewBox="0 0 24 24" class="icon" stroke="currentColor" stroke-width="1.65" fill="none" stroke-linejoin="round" stroke-linecap="round"><path d="${path}"/></svg>`
export const pointerBar=`<div id="pointerBar" role="group" aria-label="Pointer modes">${modeIds.map(k=>{
  const [key,label,path]=modes[k]
  return `<button id="pointer-${k}" aria-keyshortcuts="${key}" aria-label="${label}" title="${label} (${key})">${glyph(path)}<small>${key}</small></button>`
}).join('')}</div>
<canvas id="glassPointer" width="420" height="420" aria-hidden="true" hidden></canvas>
<div id="pointerInfo" hidden></div>
<div id="faults" hidden></div>`
export function setupPointer(change:(mode:PointerMode)=>void){
  let chosen:PointerMode='select',active=chosen as PointerMode
  const buttons=modeIds.map(id=>document.getElementById('pointer-'+id)!)
  function set(mode:PointerMode){
    active=mode
    for(const [i,b] of buttons.entries())b.setAttribute('aria-pressed',String(mode===modeIds[i]))
    const stage=document.getElementById('stage')!
    stage.dataset.pointer=mode
    stage.toggleAttribute('data-temporary',mode!==chosen)
    document.getElementById('modeName')!.textContent=modes[mode][1]
    change(mode)
  }
  const choose=(mode:PointerMode)=>{chosen=mode;set(mode)}
  for(const [i,b] of buttons.entries())b.onclick=()=>choose(modeIds[i]!)
  // Rack clicks and number shortcuts also activate the toolbar buttons.
  // Internal selections by Interact and the loupe must retain their mode.
  document.getElementById('repairTools')!.addEventListener('click',e=>{
    if(e.target instanceof Element&&e.target.closest('button')&&active!=='select')choose('select')
  },true)
  function keys(e:KeyboardEvent){
    const down=e.type==='keydown'
    const typing=e.target instanceof HTMLElement&&(
      e.target.matches('input:not([type=range]), textarea, select')||e.target.isContentEditable
    )
    if(!typing&&!document.querySelector('dialog[open]')&&down&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!e.shiftKey){
      const mode=modeIds.find(id=>modes[id][0]===e.key.toUpperCase())
      if(mode){choose(mode);return}
      if(e.key==='Escape'&&chosen!=='select'){choose('select');e.stopImmediatePropagation();return}
    }
    if(typing||document.querySelector('dialog[open]')){if(!down&&active!==chosen)set(chosen);return}
    const mode=e.altKey?'loupe':e.shiftKey?'pan':e.metaKey||e.ctrlKey?'interact':chosen
    if(mode!==active)set(mode)
  }
  document.addEventListener('keydown',keys,true)
  document.addEventListener('keyup',keys,true)
  window.addEventListener('blur',()=>{if(active!==chosen)set(chosen)})
  choose('select')
  return {current:()=>active,choose}
}
