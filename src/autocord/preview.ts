import { clamp } from './simulation'
import type { Preferences } from './saves'

// Borrow the bench canvases for the duration of the dialog. All input belongs
// to the preview surface, so it can't pick a tool or edit the player's camera.
export function cameraPreview(d:HTMLDialogElement,prefs:Preferences,refresh:()=>void){
  const field=d.querySelector<HTMLElement>('#previewField')!
  const fps=d.querySelector<HTMLElement>('#previewFPS')!
  const percent=d.querySelector<HTMLElement>('#previewScale')!
  const model=document.getElementById('model')!
  const furniture=document.getElementById('furniture')!
  const parent=model.parentElement!,after=model.nextSibling
  model.inert=true
  field.append(furniture,model)
  const home={pitch:.19,yaw:.43,zoom:1}
  const pose={...home}
  let start:typeof home|undefined,at=0
  let drag:{id:number,x:number,y:number}|undefined
  function rotate(x:number,y:number){
    start=undefined
    pose.yaw=(pose.yaw+x*prefs.rotation/100)%(Math.PI*2)
    pose.pitch=clamp(pose.pitch+y*prefs.rotation/100,-Math.PI/2,Math.PI/2)
    refresh()
  }
  function zoom(by:number){
    start=undefined
    pose.zoom=clamp(pose.zoom+by*prefs.zoom/100,.55,2.4)
    refresh()
  }
  function reset(){
    const delta=pose.yaw-home.yaw
    start={...pose,yaw:home.yaw+Math.atan2(Math.sin(delta),Math.cos(delta))}
    at=performance.now()
    refresh()
  }
  field.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return
    field.focus({preventScroll:true})
    field.setPointerCapture(e.pointerId)
    drag={id:e.pointerId,x:e.clientX,y:e.clientY}
  }
  field.onpointermove=e=>{
    if(!drag||e.pointerId!==drag.id)return
    rotate((e.clientX-drag.x)*.011,(e.clientY-drag.y)*.011)
    drag.x=e.clientX;drag.y=e.clientY
  }
  field.onlostpointercapture=()=>{drag=undefined}
  field.onwheel=e=>{
    e.preventDefault()
    zoom(-e.deltaY*(e.ctrlKey?.008:.0016))
  }
  field.onkeydown=e=>{
    if(e.metaKey||e.ctrlKey||e.altKey)return
    switch(e.key){
      case 'ArrowLeft':rotate(-.16,0);break
      case 'ArrowRight':rotate(.16,0);break
      case 'ArrowUp':rotate(0,-.16);break
      case 'ArrowDown':rotate(0,.16);break
      case '+':case '=':zoom(.15);break
      case '-':zoom(-.15);break
      case 'Home':reset();break
      default:return
    }
    e.preventDefault()
  }
  d.querySelector<HTMLButtonElement>('#previewOut')!.onclick=()=>zoom(-.15)
  d.querySelector<HTMLButtonElement>('#previewIn')!.onclick=()=>zoom(.15)
  d.querySelector<HTMLButtonElement>('#previewReset')!.onclick=reset

  // Sample a short run when FPS is enabled, then let the renderer sleep.
  let last=0,samples=0,elapsed=0,warmup=0
  let demo=0
  return {
    pose,
    showMotion(){demo=performance.now()},
    frame(time:number){
      const duration=clamp((time-demo)/560,0,1)
      if(!prefs.motion||duration===1)demo=0
      if(start){
        const t=prefs.motion?Math.pow(1-clamp((time-at)/320,0,1),3):0
        for(const k of ['pitch','yaw','zoom'] as const)pose[k]=home[k]+(start[k]-home[k])*t
        if(t===0)start=undefined
      }
      const scale=Math.round(pose.zoom*100)+'%'
      if(percent.textContent!==scale)percent.textContent=scale
      if(fps.hidden&&prefs.fps){warmup=10;last=samples=elapsed=0}
      fps.hidden=!prefs.fps
      if(prefs.fps){
        const gap=time-last
        if(last&&gap>0&&gap<250){
          samples++;elapsed+=gap
          if(samples>=8){
            fps.textContent=Math.round(1000*samples/elapsed)+' FPS'
            elapsed=samples=0
          }
        }else samples=elapsed=0
        last=time
        if(warmup)warmup--
      }
      if(start||demo||prefs.fps&&warmup)refresh()
      return demo?.19*Math.sin(Math.PI*duration)**2:0
    },
    close(){
      parent.insertBefore(furniture,after)
      parent.insertBefore(model,after)
      model.inert=false
    },
  }
}
export type Preview=ReturnType<typeof cameraPreview>
