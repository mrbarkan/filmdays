import type { Preview } from './preview'
import { printBench } from './notebook'
import { frameMeter } from './frameRate'
import type { Slot } from './simulation'
import { lamp } from './optics'
import { photography } from './photography'
import { controlName, cycleTime, leafTravel, screwTime, type Control } from './handling'
import type { Preferences } from './saves'
import { workstation } from './workstation'
import { silentClickBody } from './silent'
import { catalog } from './catalog'
import { sandbox } from './sandbox'
import { setupPointer, type PointerMode } from './pointer'
import { probe,type Component } from './workspace'
import { cyclesShutter,change,type Failure } from './simulation'
import { fraction,scaleAt,projectedTrack,markedValue,type Track } from './travel'
import { liftAt } from './drive'
import * as T from 'three'
import { createBody } from './model'
import { filmPosition, operationName, type Operation } from './transport'
import type { Motion } from './chamber'
import { softboxes } from './bench'
import { parts, visible, slots, off, type Part, clamp, type Action, type CameraState } from './simulation'

const tau=Math.PI*2
const strokeAngle=3.95
const home={yaw:.47, pitch:.18, zoom:1}
export function mount(canvas: HTMLCanvasElement, read:()=>CameraState, dispatch:(a:Action)=>void,
                      reduced:()=>boolean, onBusy:(busy:boolean)=>void,
                      register:(units:Component[])=>void, assist:()=>boolean,
                      prefs:Preferences,savePreferences:()=>void,level:()=>string,record:(action:unknown,key?:string)=>void,detail:(id:'screen'|'dust'|'seal')=>void) {
  const meter=frameMeter()
  let preview:Preview|undefined
  let snapshot:((photo:string)=>void)|undefined
  document.addEventListener('bench-print',e=>{
    snapshot=(e as CustomEvent<(photo:string)=>void>).detail
    request()
  })
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
  renderer.setPixelRatio(clamp(devicePixelRatio,1.55,2))
  renderer.toneMapping=T.NeutralToneMapping
  renderer.toneMappingExposure=.92
  const scene=new T.Scene()
  const env=softboxes()
  scene.environment=env
  scene.environmentIntensity=1.14
  const camera=new T.PerspectiveCamera(28,1,.1,170)
  camera.position.z=51
  const expose=photography(renderer,scene,camera)
  const body=createBody()
  scene.add(body.root)
  const lensDialog=document.querySelector<HTMLDialogElement>('#lens')!
  const closeup=document.querySelector<HTMLCanvasElement>('#cleaningLens')!
  const context=closeup.getContext('2d')!
  const front=new T.OrthographicCamera(-1,1,1,-1,.01,10)
  front.position.z=3
  let lastWipe:CameraState['cleaned']|undefined
  const key=new T.DirectionalLight(0xfff4e5,2.45)
  key.position.set(-7,9,8)
  key.castShadow=true
  Object.assign(key.shadow.camera,{left:-11,right:11,top:11,bottom:-11,near:.1,far:30})
  key.shadow.mapSize.set(2048,2048)
  key.shadow.normalBias=.014
  key.shadow.bias=-.00013
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFSoftShadowMap
  body.root.traverse(node=>{
    if(node instanceof T.Mesh && node.material.transparent)node.material.depthWrite=false
    if(node instanceof T.Mesh && !node.material.transparent){
      node.castShadow=!node.userData.thin
      node.receiveShadow=true
    }
  })
  const edge=new T.DirectionalLight(0xcce2ff,1.52)
  edge.position.set(-6,3,-4)
  const fill=new T.DirectionalLight(0xe6edff,.56)
  fill.position.set(7,3,9)
  scene.add(key,edge,fill,new T.HemisphereLight(0xfff6ee,0xc9ad9e,.31))
  const shadow=document.querySelector<HTMLElement>('#shadow')!
  const hints=document.querySelectorAll<HTMLElement>('[data-anchor]')
  const sheet=document.getElementById('worksheet')!
  const sheetRows=document.getElementById('clipList')!
  const pose={...home}
  const target={...home}
  const neutral={...read(),lubricated:true,clear:true,renewed:['leather','detent'] as const}
  body.update(neutral,0,{left:0,right:0,board:0,lens:0,detent:0,leather:0},0,
    {door:0,crank:0,advance:0,feed:0,spool:1,load:0,lever:12},false,false)
  // The parts sandbox has its own demonstration pose, separate from a job.
  let demo:CameraState=neutral
  let demoCrank=0,demoHood=0,finger=0
  const physical=()=>read().station==='sandbox'?demo:read()
  const controls={speed:fraction('speed',neutral.handling),aperture:fraction('aperture',neutral.handling),catch:0}
  let handFraming:{opening:number,elevation:number}|undefined
  const furniture=workstation(renderer,env,body.parts,request,prefs,savePreferences)
  const primary=catalog(body.root,'',()=>prefs.highlight)
  const second=catalog(silentClickBody(),'F-',()=>prefs.highlight)
  let library=primary
  second.shell.visible=false
  register(library.units.map(({id,name,family})=>({id,name,family})))
  const rig=new T.Group()
  rig.add(primary.shell,second.shell)
  scene.add(rig)
  const pan=new T.Vector2()
  const hover=document.getElementById('hoverName')!
  const pct=document.getElementById('magnification')!
  const viewer=document.getElementById('glassPointer') as HTMLCanvasElement
  const magnifier=viewer.getContext('2d')!
  const bench=document.getElementById('bench') as HTMLCanvasElement
  const cursor=new T.Vector2()
  let inside=false, power=3,over='',lastOver=''
  const transportKeys=document.querySelectorAll<HTMLButtonElement>('#filmTools button,#filmNext')
  let busy=false
  function setBusy(moving:boolean){
    if(busy===moving)return
    busy=moving
    onBusy(moving)
    // Keep keyboard focus on the same control as it changes function.
    for(const key of transportKeys)key.setAttribute('aria-disabled',String(moving))
  }
  const motion:Motion={door:0,crank:0,advance:0,feed:0,spool:0,load:0,lever:read().position}
  let cutaway=true,showPath=false
  const windowButton=document.querySelector<HTMLButtonElement>('#pathView')!
  function pathView(value:boolean){
    showPath=value
    windowButton.setAttribute('aria-pressed',String(value))
    windowButton.textContent=value?'Show back':'Show film path'
  }
  windowButton.onclick=()=>{
    pathView(!showPath)
    preset(false)
  }
  let center=0, elevation=0, opening=0, wasOpen=false, cycleDuration=820, freeReturn=false
  const section=document.querySelector<HTMLButtonElement>('#section')!
  const frontView=document.querySelector<HTMLButtonElement>('#primaryView')!
  const sideView=document.querySelector<HTMLButtonElement>('#sideView')!
  const facingGate=(s:CameraState)=>s.station==='film'&&(s.film.open||showPath)
  let anchor:T.Vector3|undefined
  let specimen:T.Group|undefined
  const stageNode=document.getElementById('stage')!
  const study=document.getElementById('specimen')!
  const chooser=document.getElementById('studyPart') as HTMLSelectElement
  function studyPart(slot?:Slot){
    if(specimen)scene.remove(specimen)
    specimen=slot?furniture.specimen(slot,read()):undefined
    if(specimen)scene.add(specimen)
    study.hidden=!specimen
    stageNode.toggleAttribute('data-specimen',!!specimen)
    over=''
    homeView()
    if(slot)showLabels(false)
    canvas.focus({preventScroll:true})
  }
  document.getElementById('study')!.onclick=()=>{
    chooser.replaceChildren(...read().tray.map(id=>new Option(parts[id],id)))
    if(chooser.value)studyPart(chooser.value as Slot)
  }
  chooser.onchange=()=>studyPart(chooser.value as Slot)
  document.getElementById('endStudy')!.onclick=()=>studyPart()
  document.addEventListener('keydown',e=>{
    if(specimen&&e.key==='Escape'&&!document.querySelector('dialog[open]')){
      e.stopImmediatePropagation();studyPart()
    }
  },true)
  const preset=(side:boolean)=>{
    handFraming=undefined
    anchor=undefined
    const s=read()
    const rear=facingGate(s)
    const focusPose=side?{yaw:-.99,pitch:.135,zoom:1.74}:{yaw:0,pitch:0,zoom:1.66}
    const filmPose=side?{yaw:1.71,pitch:.05,zoom:1.08}:
      {yaw:rear?2.89:2.64,pitch:rear?.103:.16,zoom:s.film.open?.87:.98}
    const tracing=s.station==='sandbox'&&work.motion.tracing
    const detail=work.motion.id==='winder'?{yaw:.98,pitch:.15,zoom:1.07}:
      work.motion.id==='focus'?{yaw:-1.04,pitch:.14,zoom:1.18}:{yaw:.21,pitch:.12,zoom:1}
    const next=tracing?detail:s.station==='repair'||s.station==='sandbox'?home:s.station==='drive'?focusPose:filmPose
    pan.set(0,0)
    Object.assign(target,next)
    pose.yaw=next.yaw+Math.atan2(Math.sin(pose.yaw-next.yaw),Math.cos(pose.yaw-next.yaw))
    for(const b of [frontView,sideView])b.setAttribute('aria-pressed',String((b===sideView)===side))
    resetTarget=true
    request()
  }
  frontView.onclick=()=>preset(false)
  sideView.onclick=()=>{pathView(false);preset(true)}
  function setCutaway(value:boolean){
    cutaway=value
    section.setAttribute('aria-pressed',String(value))
    section.textContent=value?'Cutaway on':'Cutaway off'
    request()
  }
  section.onclick=()=>setCutaway(!cutaway)
  const travel={left:0,right:0,board:0,lens:0,detent:0,leather:0}
  let cycleAt=-Infinity,labels=true,macro=false,blend=0
  let lift=0,held=false,fireAt=-Infinity,raf=0,previous=0,resetTarget=false
  const ray=new T.Raycaster()
  const pointer=new T.Vector2()
  const offsets:Record<Part,[number,number,number]>={
    board:[1.24,.05,1.82],lens:[1.33,0,.88],viewing:[-1.5,0,.88],left:[0,-6.22,.1],right:[0,0,.1],
    detent:[0,0,.3],shutter:[.8,-.3,.65],helicoid:[2.36,1.54,.29],lever:[0,-3.92,1.08],leather:[-3.14,-.64,1.45],
  }
  const work=sandbox(primary,second,read,dispatch,request,()=>preset(false),()=>level()==='practice')
  const mouse=setupPointer(()=>request())
  function request(){
    if(!raf&&!document.hidden)raf=requestAnimationFrame(draw)
  }
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){
      cancelAnimationFrame(raf)
      raf=0
      meter.stop()
    }else request() // Draw the current state once, resuming any unfinished motion.
  })
  function hidden(key:Part){
    return !!specimen||mouse.current()==='interact'||mouse.current()==='loupe'||mouse.current()==='force'||mouse.current()==='pan'||read().station!=='repair' || !labels || !visible(read(),key) || read().complete || (macro && !['shutter','detent','lens','helicoid'].includes(key))
  }
  function draw(time:number){
    raf=0
    const title=!!preview||document.getElementById('lab')!.hasAttribute('data-title')&&!snapshot
    if(specimen)specimen.visible=!title
    const direction=prefs.angle*Math.PI/180
    key.position.set(10.63*Math.sin(direction),9,10.63*Math.cos(direction))
    lamp.set(Math.sin(direction)*.76,.63,Math.cos(direction)*.76)
    canvas.style.setProperty('--cast-x',(-22*Math.sin(direction)).toFixed(1)+'px')
    key.intensity=2.45*prefs.light/100
    key.color.setHex(0xfff4e5).lerp(new T.Color(prefs.warmth<0?0x91baff:0xff9c51),Math.abs(prefs.warmth)/100)
    renderer.toneMappingExposure=.92*Math.pow(prefs.light/100,.48)
    if(title){
      rig.visible=false
      body.root.visible=true
      body.update({...neutral,cleaned:[0,1,2,3,4,5]},0,{left:0,right:0,board:0,lens:0,detent:0,leather:0},0,
        {door:0,crank:0,advance:0,feed:0,spool:1,load:0,lever:12},false,false)
      if(preview){
        const turn=preview.frame(time)
        const {pitch,yaw,zoom}=preview.pose
        body.root.rotation.set(pitch,yaw+turn,0)
        camera.zoom=zoom*Math.min(1.13,camera.aspect*.91)
        furniture.draw(neutral,canvas.clientWidth,canvas.clientHeight,travel,false,true)
      }else{
        body.root.rotation.set(.2,.44,-.12)
        camera.zoom=Math.min(1.28,camera.aspect*.86)
      }
      body.root.position.set(0,.34,0)
      camera.updateProjectionMatrix()
      // Show the actual hover material on the taking lens. Clear it before
      // returning to the player's camera, even if a different model is active.
      if(preview)for(const u of primary.units)for(const mesh of u.meshes)
        primary.tint(mesh,false,u.family==='Taking lens')
      expose()
      if(preview)meter.painted(prefs.fps,preview.fps)
      else meter.stop()
      if(preview&&snapshot){snapshot(printBench(canvas));snapshot=undefined}
      return
    }
    const s=read()
    const free=s.station==='sandbox'
    const instant=reduced()
    const delta=Math.max(0,time-previous)
    const elapsed=Math.min(42,delta)
    const ease=instant?1:1-Math.exp(-elapsed/79)
    previous=time
    let again=false
    function toward(from:number,to:number){
      if(Math.abs(from-to)<.001||instant)return to
      again=true
      return from+(to-from)*ease
    }
    if(resetTarget){
      pose.pitch=toward(pose.pitch,target.pitch)
      pose.yaw=toward(pose.yaw,target.yaw)
      pose.zoom=toward(pose.zoom,target.zoom)
      if(pose.pitch===target.pitch && pose.yaw===target.yaw && pose.zoom===target.zoom)resetTarget=false
    }
    blend=toward(blend,Number(macro))
    lift=toward(lift,Number(held))
    const press=instant?1:clamp((time-fireAt)/200,0,1)
    if(press<1)again=true
    for(const id of slots){
      const goal=Number(off(s,id))
      const remaining=goal-travel[id]
      const inFlight=travel[id]>0&&travel[id]<1
      const step=(inFlight?delta:elapsed)/(id==='left'||id==='right'?screwTime:350)
      if(instant||Math.abs(remaining)<=step)travel[id]=goal
      else {
        travel[id]+=Math.sign(remaining)*step
        again=true
      }
    }
    const age=instant?Infinity:time-cycleAt
    const cycle=leafTravel(age,cycleDuration,freeReturn)
    if(age<cycleDuration)again=true
    canvas.dataset.shutter=cycle>=.99?'open':cycle>0?'moving':'closed'
    const f=s.film
    let winding=false
    function step(key:keyof Motion,goal:number,duration:number){
      const gap=goal-motion[key]
      if(instant||Math.abs(gap)<=elapsed/duration)motion[key]=goal
      else {
        winding=true
        motion[key]+=Math.sign(gap)*elapsed/duration
        again=true
      }
    }
    step('door',Number(f.open),420)
    step('spool',Number(f.spool==='bottom'),410)
    step('load',Number(f.roll!=='empty'),300)
    const pull=drag?.moved?drag.pull:undefined
    if(pull?.kind==='leader')motion.feed=pull.progress
    else step('feed',Number(f.roll==='threaded'||f.roll==='finished'),340)
    if(pull?.kind==='crank'){
      motion.crank=f.turns*tau+strokeAngle*(f.stroke==='forward'?1-pull.progress:pull.progress)
      motion.advance=filmPosition(f)+(f.stroke==='forward'?0:pull.progress)
    }else{
      step('advance',filmPosition(f),f.open||f.roll==='finished'?410:260)
      step('crank',f.turns*tau+(f.stroke==='forward'?strokeAngle:0),65)
    }
    setBusy(winding)
    const grip=drag?.grip
    const physicalState=physical().handling
    const pressed=drag?.mode==='interact'&&drag.part==='press'
    for(const k of ['speed','aperture','catch'] as const){
      const goal=k==='catch'?Number(!physicalState.locked):fraction(k,physicalState)
      controls[k]=grip?.key===k&&drag?.moved?grip.t:toward(controls[k],goal)
    }
    // A press under the pointer stays down. Only automated tests and panel
    // clicks play an entire press cycle on their own.
    if(!pressed)finger=toward(finger,0)
    const depth=Math.max(finger,Math.sin(Math.PI*press))
    motion.lever=grip?.key==='lever'?s.position:toward(motion.lever,s.position)
    opening=toward(opening,Number(s.handling.hood&&!free))
    if(!free)body.update(s,depth,travel,cycle,motion,cutaway,s.station==='film'&&showPath,opening,controls)
    rig.visible=free
    body.root.visible=!free&&!specimen
    body.root.rotation.set(pose.pitch*(1-blend),pose.yaw*(1-blend),-lift*.055*(1-blend))
    if(free){
      const {id,travel:t}=work.motion
      if(library===primary){
        const shutter=id==='shutter'?t:0
        demoHood=toward(demoHood,Number(demo.handling.hood))
        const gap=demo.film.turns*tau-demoCrank
        if(instant||Math.abs(gap)<=elapsed/65)demoCrank=demo.film.turns*tau
        else{demoCrank+=Math.sign(gap)*elapsed/65;again=true}
        body.update({...demo,film:{...demo.film,spool:'bottom'}},shutter||depth,
          {left:0,right:0,board:0,lens:0,detent:0,leather:0},shutter||cycle,
          {door:0,crank:t&&id==='winder'?t*strokeAngle:demoCrank,advance:0,feed:0,spool:1,load:0,lever:t&&id==='focus'?12+88*t:demo.position},false,false,demoHood,controls)
        body.root.position.set(0,0,0)
        body.root.rotation.set(0,0,0)
        body.root.updateMatrixWorld(true)
        body.root.rotation.set(pose.pitch,pose.yaw,0)
      }
      library.arrange(s.work,work.spread,work.selected,work.solo,work.flat,body.root.quaternion,work.motion,over)
    }
    if(free&&drag?.dest)library.byId.get(drag.uid)!.object.position.copy(drag.dest)
    const damage=Object.values(s.damage)
    for(const u of library.units){
      const hit=u.id===over||u.id===lastOver
      if(!free)for(const mesh of u.meshes)library.tint(mesh,damage.includes(u.id),hit&&over===u.id&&mouse.current()!=='loupe')
    }
    lastOver=over
    center=toward(center,s.station==='drive'?3.87:0)
    const tilt=Math.min(1,Math.abs(pose.pitch)/(Math.PI/2))
    const autoHood=handFraming?.opening??opening
    const hoodOffset=s.station==='repair'?autoHood*(2.94*(1-tilt)+1.18*tilt):0
    elevation=handFraming?.elevation??toward(elevation,s.station==='drive'?2.75:s.station==='film'&&f.open?1.65:off(s,'lens')&&s.station==='repair'?1.06:.54-hoodOffset)
    body.root.position.set(0,elevation*(1-blend)+lift*.22+2.43*blend,0)
    if(center)body.root.position.sub(new T.Vector3(0,0,center).applyQuaternion(body.root.quaternion))
    const ratio=canvas.clientWidth/canvas.clientHeight
    const stage=pose.zoom*(1.225+lift*.18*(1-autoHood))*(1-(s.station==='repair'?autoHood:0)*.31*(1-tilt))*Math.min(1,ratio*1.12)
    camera.zoom=stage*(1-blend)+2.82*blend*Math.min(1,ratio*1.14)
    if(specimen)camera.zoom=pose.zoom*1.25*Math.min(1,ratio)
    const allOut=free&&work.flat
    if(free){
      camera.zoom/=work.solo?1:1+work.spread*2.08
      if(allOut)camera.zoom=pose.zoom*Math.min(1.26,ratio*.84)
    }
    camera.updateProjectionMatrix()
    const worldPerPixel=2*51*Math.tan(14*Math.PI/180)/(camera.zoom*canvas.clientHeight)
    body.root.position.x+=pan.x*worldPerPixel
    body.root.position.y-=pan.y*worldPerPixel
    rig.rotation.copy(body.root.rotation)
    rig.position.copy(body.root.position)
    if(allOut)rig.position.y-=.54
    if(specimen){
      specimen.rotation.copy(body.root.rotation)
      specimen.position.set(pan.x*worldPerPixel,-pan.y*worldPerPixel,0)
    }else if(anchor){
      const group=free?rig:body.root
      group.position.copy(anchor).applyQuaternion(group.quaternion).negate()
      group.position.x+=pan.x*worldPerPixel
      group.position.y-=pan.y*worldPerPixel
    }
    pct.textContent=Math.round(camera.zoom/1.225*100)+'%'
    shadow.style.opacity=String((.92-.56*lift)*(1-blend))
    shadow.hidden=!!specimen||!!anchor||free||center>.4||tilt>.78
    shadow.style.transform='translate(calc(-50% + '+pan.x+'px),'+pan.y+'px) scale('+(stage*(1-.15*lift))+')'
    // Copy a straight-on view only when a wipe changes the glass. The normal
    // bench render replaces this pass on the same WebGL canvas before paint.
    if(lensDialog.open && lastWipe!==s.cleaned){
      renderer.render(body.cleaningGlass,front)
      context.clearRect(0,0,closeup.width,closeup.height)
      context.drawImage(canvas,0,0,closeup.width,closeup.height)
      lastWipe=s.cleaned
    }
    const {clientWidth:w,clientHeight:h}=canvas
    const rails=furniture.draw(s,w,h,travel,!!specimen||macro||pose.zoom>1.28||pose.pitch>1.15)
    // Keep the camera labels beside the docked inspection sheet when the tray is closed.
    if(!sheet.hidden&&!sheetRows.hidden&&!sheet.style.left&&sheet.offsetLeft>w/2)
      rails.right=Math.max(rails.right,w-sheet.offsetLeft)
    furniture.closeup(w,h,travel,s)
    // A second off-axis projection resolves detail at the pointer. Copy the
    // matching patch of the chosen mat before compositing the WebGL result.
    viewer.hidden=!(inside&&mouse.current()==='loupe')
    if(!viewer.hidden){
      const w=canvas.clientWidth,h=canvas.clientHeight,span=210/power
      const x=cursor.x-span/2,y=cursor.y-span/2
      viewer.style.left=cursor.x+'px'
      viewer.style.top=cursor.y+'px'
      const side=Math.min(420,canvas.width,canvas.height)
      const scale=side/renderer.getPixelRatio()
      camera.setViewOffset(w,h,x,y,span,span)
      renderer.setViewport(0,0,scale,scale)
      renderer.render(scene,camera)
      magnifier.fillStyle='#282c30'
      magnifier.fillRect(0,0,420,420)
      magnifier.drawImage(bench,x*bench.width/w,y*bench.height/h,span*bench.width/w,span*bench.height/h,0,0,420,420)
      const furnitureLayer=document.getElementById('furniture') as HTMLCanvasElement
      if(!furnitureLayer.hidden)magnifier.drawImage(furnitureLayer,x*canvas.width/w,y*canvas.height/h,span*canvas.width/w,span*canvas.height/h,0,0,420,420)
      magnifier.drawImage(canvas,0,canvas.height-side,side,side,0,0,420,420)
      magnifier.strokeStyle='#ffffffae'
      magnifier.lineWidth=2
      magnifier.beginPath()
      for(const n of [-1,1]){
        magnifier.moveTo(210+8*n,210);magnifier.lineTo(210+28*n,210)
        magnifier.moveTo(210,210+8*n);magnifier.lineTo(210,210+28*n)
      }
      magnifier.stroke()
      magnifier.fillStyle='#161b20'
      magnifier.fillRect(167,348,86,38)
      magnifier.fillStyle='white'
      magnifier.textAlign='center';magnifier.font='22px monospace'
      magnifier.fillText(power.toFixed(1)+'×',210,375)
      camera.clearViewOffset()
      renderer.setViewport(0,0,w,h)
    }
    expose()
    meter.painted(prefs.fps)
    if(snapshot){snapshot(printBench(canvas));snapshot=undefined}
    for(const el of hints){
      const key=el.dataset.anchor as Part
      const obj=body.parts[key]!
      const pos=obj.localToWorld(new T.Vector3(...offsets[key]))
      const normal=new T.Vector3(0,0,1).applyQuaternion(body.root.quaternion)
      const facing=normal.dot(camera.position.clone().sub(pos).normalize())
      pos.project(camera)
      el.hidden=hidden(key) || (key==='shutter'&&age<cycleDuration) || !!drag?.moved || Math.abs(pos.x)>.91 || Math.abs(pos.y)>.87 || facing<.055
      if(el.hidden)continue
      const x=(pos.x+1)*canvas.clientWidth/2
      el.style.left=x+'px'
      el.style.top=(1-pos.y)*50+'%'
      const left=el.classList.contains('west')
      const space=left?x:canvas.clientWidth-x
      const edge=left?rails.left:rails.right
      const labelWidth=(el.firstElementChild as HTMLElement).offsetWidth
      const distance=space-(edge?edge+Math.max(112,labelWidth+12):Math.max(left?172:134,canvas.clientWidth*.20))
      const max=space-labelWidth-18
      const min=edge?12:28
      el.style.setProperty('--line',clamp(distance,min,Math.max(min,max))+'px')
      el.classList.toggle('compact',max<28)
    }
    if(again)request()
  }
  new ResizeObserver(()=>request()).observe(sheet)
  new ResizeObserver(()=>{
    const {clientWidth:w,clientHeight:h}=canvas
    renderer.setSize(w,h,false)
    camera.aspect=w/h
    request()
  }).observe(canvas)
  const isHandle=(v:string):v is Control=>['hood','cock','catch','press','speed','aperture'].includes(v)
  type Pick=Part|Operation|Control
  let rail=false,scale:ReturnType<typeof scaleAt>
  let picked='',focusPoint:T.Vector3|undefined
  function pick(e:PointerEvent):Pick|undefined{
    picked=''
    rail=false
    scale=undefined
    const rect=canvas.getBoundingClientRect()
    pointer.set(2*(e.clientX-rect.left)/rect.width-1,1-2*(e.clientY-rect.top)/rect.height)
    ray.setFromCamera(pointer,camera)
    const free=read().station==='sandbox'
    const direct=mouse.current()==='interact'
    const seated=free&&direct&&library===primary&&!work.solo&&!work.flat&&!work.spread&&!work.motion.tracing&&!work.motion.travel
    const hit=ray.intersectObject(free?rig:body.root,true).find(item=>{
      if(!item.object.userData.uid&&!item.object.userData.operation&&item.object.userData.debris)return false
      let node:T.Object3D|null=item.object
      while(node){
        if(!node.visible)return false
        if(node instanceof T.Mesh && node.geometry.type==='PlaneGeometry'&&!node.parent?.userData.operation&&!(node.userData.detail&&read().care&&!free&&read().handling.hood)){
          if(!node.userData.scaleMarks||!item.uv||!(seated||direct&&read().station==='repair')||!scaleAt(item.uv))return false
        }
        node=node.parent
      }
      return true
    })
    picked=hit?.object.userData.uid??''
    focusPoint=hit?(free?rig:body.root).worldToLocal(hit.point.clone()):undefined
    if(hit?.object.userData.scaleMarks&&hit.uv)scale=scaleAt(hit.uv)
    rail=!!hit?.object.userData.track||!!scale
    if(free){
      if(!seated||
        read().work.loose[picked]||read().work.broken.includes(picked))return undefined
      return scale?.key??hit?.object.userData.grip as Pick|undefined
    }
    if(scale)return scale.key
    let node:T.Object3D|null=hit?.object??null
    while(node){
      const station=read().station
      if(node.userData.fixed)return undefined
      if(node.userData.handle&&station==='repair'&&(node.userData.handle!=='cock'||read().film.roll==='empty'))return node.userData.handle as Control
      if(node.userData.operation && station!=='drive')return node.userData.operation as Operation
      if(node.userData.control && visible(read(),node.userData.control) && (station==='repair'||station==='drive'&&node.userData.control==='lever'))return node.userData.control as Part
      node=node.parent
    }
    return undefined
  }
  function hold(next:boolean){
    held=next
    const button=document.querySelector<HTMLButtonElement>('#hold')!
    button.setAttribute('aria-pressed',String(held))
    button.querySelector('span')!.textContent=held?'Set down':'Pick up'
    request()
  }
  const zoom=(v:number)=>{setMacro(false);resetTarget=false;pose.zoom=clamp(pose.zoom+v,.28,5);request()}
  const labelButton=document.querySelector<HTMLButtonElement>('#labels')!
  function showLabels(active:boolean){
    labels=active
    labelButton.setAttribute('aria-pressed',String(labels))
    labelButton.textContent=labels?'Hide labels':'Show labels'
    request()
  }
  labelButton.onclick=()=>showLabels(!labels)
  const loupe=document.querySelector<HTMLButtonElement>('#macro')!
  function setMacro(active:boolean){
    if(macro===active)return
    stageNode.toggleAttribute('data-macro',active)
    macro=active
    loupe.setAttribute('aria-pressed',String(macro))
    loupe.textContent=macro?'Full view':'Macro'
    request()
  }
  loupe.onclick=()=>setMacro(!macro)
  const homeView=()=>{
    preset(read().station==='drive')
    setMacro(false)
    showLabels(true)
    hold(false)
  }
  function rotate(dx:number,dy:number){
    for(const b of [frontView,sideView])b.setAttribute('aria-pressed','false')
    resetTarget=false
    setMacro(false)
    pose.yaw=(pose.yaw+dx*prefs.rotation/100)%tau
    pose.pitch=clamp(pose.pitch+dy*prefs.rotation/100,-Math.PI/2,Math.PI/2)
    request()
  }
  document.querySelector<HTMLButtonElement>('#hold')!.onclick=()=>{setMacro(false);hold(!held)}
  document.querySelector<HTMLButtonElement>('#home')!.onclick=homeView
  document.querySelector<HTMLButtonElement>('#in')!.onclick=()=>zoom(.15)
  document.querySelector<HTMLButtonElement>('#out')!.onclick=()=>zoom(-.15)
  canvas.onwheel=e=>{
    e.preventDefault()
    if(drag?.mode==='interact')return
    if(mouse.current()==='loupe'){
      power=clamp(power-e.deltaY*.009*prefs.zoom/100,1.5,8)
      request()
    }else zoom(-e.deltaY*(e.ctrlKey?.008:.0016)*prefs.zoom/100)
    record({view:mouse.current()==='loupe'?'loupe':'zoom',power,zoom:pose.zoom},'wheel')
  }
  function handleAngle(e:PointerEvent){
    const hub=body.parts.crank!.getWorldPosition(new T.Vector3()).project(camera)
    const bounds=canvas.getBoundingClientRect()
    return Math.atan2(e.clientY-bounds.top-(1-hub.y)*bounds.height/2,
      e.clientX-bounds.left-(1+hub.x)*bounds.width/2)
  }
  type Pull={kind:'leader'|'crank',progress:number,angle:number}
  function point(e:PointerEvent){
    const bounds=canvas.getBoundingClientRect()
    cursor.set(e.clientX-bounds.left,e.clientY-bounds.top)
    inside=true
  }
  function hoverPart(id:string){
    // A text label or cursor change alone needs no lighting or shadow pass.
    if(mouse.current()==='loupe'||(id!==over&&prefs.highlight!=='off'))request()
    over=id
  }
  canvas.onpointerleave=()=>{inside=false;hoverPart('');hover.textContent=''}
  function manipulate(id:string,part:Pick|undefined,mode:PointerMode){
    const s=read()
    const u=library.byId.get(id)
    if(mode==='select'&&s.care&&!s.complete&&u){
      if(s.handling.hood&&u.name==='Focusing screen'){detail('screen');return}
      if(s.film.open&&s.film.roll==='empty'){
        if(u.name==='Door seal'){detail('seal');return}
        if(u.family==='Film gate'&&!part){detail('dust');return}
      }
    }
    if(part&&isHandle(part)&&mode!=='force'){
      operate({type:'handle',control:part})
      return
    }
    if(s.station==='sandbox'){
      if(!u)return
      work.select(id)
      if(mode==='select')record({view:'select',id})
      if(mode==='force')work.apply({type:'break',id})
      else if(mode==='interact')work.transfer(id)
      return
    }
    if(mode==='force'&&u){
      const failure:Failure=u.family==='Focus'?'focus':u.family==='Winder'||u.family==='Film gate'||u.family==='Back'?'transport':
        u.family==='Shutter'||u.family==='Controls'?'shutter':u.family.endsWith('lens')?'optics':'body'
      dispatch({type:'force',failure,id})
      return
    }
    if(!part){
      if(u&&!['technician','master'].includes(level())){
        hover.textContent=u.id+' · '+u.name
        if(s.station==='repair')document.getElementById('status')!.textContent=u.name+' · '+u.family+'. Open Sandbox for individual parts.'
      }
      return
    }
    if(isHandle(part))return
    if(!(part in parts)){
      if(s.station!=='film'&&mode!=='interact')dispatch({type:'station',station:'film'})
      dispatch({type:'transport',op:part as Operation,direct:mode==='interact'})
    }else if(s.station==='repair'){
      const p=part as Part
      if(mode==='interact'){
        // A fingertip never substitutes a driver, solvent or alignment tool.
        if(p==='lever'){hover.textContent=controlHint(p);return}
        if(s.tool!=='hand')dispatch({type:'select',tool:'hand'})
      }
      dispatch({type:'use',part:p})
    }
  }
  function operate(a:Extract<Action,{type:'handle'|'rack'}>){
    if(read().station!=='sandbox'){dispatch(a);return}
    const feedback=document.getElementById('sandStatus')!
    const mechanism=a.type==='rack'?'focus':a.control==='press'?'shutter':a.control==='cock'?'winder':undefined
    if(mechanism){
      const check=probe(read().work,library.units,mechanism)
      if(!check.passed){feedback.textContent=check.message;return}
    }
    const result=change(demo,a)
    demo=result.state
    if(result.cue!=='blocked'&&cyclesShutter(a,demo))startCycle(demo)
    feedback.textContent=result.message
    request()
  }
  function controlHint(part:Pick){
    const s=physical()
    if(part==='lever')return parts.lever
    if(isHandle(part))return controlName(part,s.handling)
    return part in parts?parts[part as Part]:operationName(s.film,part as Operation)
  }
  function gripAt(key:Track,e:PointerEvent,absolute=false){
    const s=physical(),h=s.handling
    const t=key==='lever'?s.position/100:key==='catch'?Number(!h.locked):scale?.t??fraction(key,h)
    const bounds=canvas.getBoundingClientRect()
    const matrix=(read().station==='sandbox'?rig:body.root).matrixWorld
    const locate=projectedTrack(key,t,{x:e.clientX,y:e.clientY},([x,y,z])=>{
      const depth=z+3.17+(key==='lever'?0:liftAt(s.position))
      const pt=new T.Vector3(x,y,depth).applyMatrix4(matrix).project(camera)
      return {x:bounds.left+(pt.x+1)*bounds.width/2,y:bounds.top+(1-pt.y)*bounds.height/2}
    },absolute&&!scale)
    return {key,t,locate,absolute,started:false}
  }
  function moveGrip(grip:ReturnType<typeof gripAt>,e:PointerEvent){
    const {key}=grip
    const t=grip.t=grip.locate(e.clientX,e.clientY)
    const s=physical()
    if(key==='lever'){
      if(Math.round(t*100)!==s.position)operate({type:'rack',position:t*100,strain:!assist()})
    }else if(key!=='catch'){
      const value=markedValue(key,t)
      if(value!==s.handling[key]){
        operate({type:'handle',control:key,value,drag:grip.started?'continue':'start'})
        grip.started=true
      }
    }
    request()
  }
  let drag:{grip?:ReturnType<typeof gripAt>;mode:PointerMode;uid:string;pan:T.Vector2;start?:T.Vector3;dest?:T.Vector3;pull?:Pull;id:number;x:number;y:number;part?:Pick;yaw:number;pitch:number;moved:boolean}|undefined
  // Let a drag on the projected lever marker reach the same control. Use
  // canvas capture so hiding the markers mid-gesture cannot lose pointerup.
  const leverMarker=document.querySelector<HTMLButtonElement>('#part-lever')!
  leverMarker.onpointerdown=e=>{
    if(e.button!==0||drag||e.target!==leverMarker)return
    e.preventDefault()
    point(e)
    canvas.setPointerCapture(e.pointerId)
    drag={grip:gripAt('lever',e),mode:'select',uid:'',pan:pan.clone(),id:e.pointerId,x:e.clientX,y:e.clientY,part:'lever',yaw:pose.yaw,pitch:pose.pitch,moved:false}
    request()
  }
  canvas.onpointerdown=e=>{
    if(drag || e.button>1)return
    point(e)
    if(specimen&&mouse.current()==='interact')return
    const mode=e.button===1?'pan':specimen?'orbit':mouse.current()
    if(mode==='loupe'){
      // A magnified click is always an inspection, even over a fastener.
      if(read().station==='repair'&&level()!=='practice'&&!read().complete){
        const target=pick(e)
        if(target&&target in parts){
          if(read().tool!=='inspect')dispatch({type:'select',tool:'inspect'})
          dispatch({type:'use',part:target as Part})
        }
      }
      return
    }
    canvas.setPointerCapture(e.pointerId)
    const part=specimen?undefined:pick(e),s=read(),f=s.film
    drag={mode,uid:picked,pan:pan.clone(),id:e.pointerId,x:e.clientX,y:e.clientY,part,yaw:pose.yaw,pitch:pose.pitch,moved:false}
    if(mode==='pan'||mode==='orbit'||mode==='force')return
    if(part==='speed'||part==='aperture'||part==='catch'||part==='lever'){
      drag.grip=gripAt(part,e,rail)
      if(rail)moveGrip(drag.grip,e)
      return
    }
    if(mode==='interact'&&part==='press'){
      finger=physical().handling.locked?.14:1
      operate({type:'handle',control:'press'})
      request()
      return
    }
    if(s.station==='sandbox'&&picked&&!part&&mode==='interact'&&!work.solo&&!work.flat){
      work.select(picked)
      drag.start=library.byId.get(picked)!.object.position.clone()
    }
    if((s.station==='film'||mode==='interact'&&s.station==='repair')&&!busy){
      if(part==='thread'&&f.roll==='loaded')drag.pull={kind:'leader',progress:0,angle:0}
      if(!s.damage.transport&&part==='crank'&&!f.open&&f.roll==='threaded'&&f.stroke!=='locked'&&f.frame<12&&Math.sin(pose.yaw)>.7){
        drag.pull={kind:'crank',progress:0,angle:handleAngle(e)}
      }
    }
  }
  canvas.onpointermove=e=>{
    point(e)
    if(!drag){
      if(specimen){canvas.title=mouse.current()==='interact'?'':'Drag to rotate';return}
      const key=pick(e)
      const conceal=read().station==='repair'&&['technician','master'].includes(level())
      const unit=conceal?undefined:library.byId.get(picked)
      const name=unit?unit.id+'  /  '+unit.name:''
      if(hover.textContent!==name)hover.textContent=name
      hoverPart(picked)
      const free=read().station==='sandbox'
      const movable=free&&unit&&!work.flat&&!work.solo
      const hand=key==='lever'?'ew-resize':key==='thread'||key==='speed'||key==='aperture'?'ns-resize':
        key?'pointer':movable?'move':free&&unit?'pointer':'default'
      const interaction=key==='lever'?'ew-resize':key==='thread'?'ns-resize':key||free&&unit?'pointer':unit?'zoom-in':'grab'
      canvas.title=conceal?'':key?controlHint(key):unit?.name??(mouse.current()==='interact'?'':'Drag to rotate')
      canvas.style.setProperty('--interaction',hand)
      canvas.style.cursor=movable?'pointer':interaction
      return
    }
    if(e.pointerId!==drag.id)return
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y
    if(Math.hypot(dx,dy)<4 && !drag.moved)return
    drag.moved=true
    canvas.style.cursor='grabbing'
    if(drag.mode==='pan'){pan.set(drag.pan.x+dx,drag.pan.y+dy);request();return}
    if(drag.mode==='orbit'){pose.pitch=drag.pitch;pose.yaw=drag.yaw;rotate(dx*.011,dy*.011);return}
    if(drag.mode==='force')return
    if(drag.grip){moveGrip(drag.grip,e);return}
    if(drag.start){
      const o=library.byId.get(drag.uid)!.object
      const z=51-o.getWorldPosition(new T.Vector3()).z
      const delta=new T.Vector3(dx,-dy,0).multiplyScalar(2*z*Math.tan(14*Math.PI/180)/(camera.zoom*canvas.clientHeight*library.shell.scale.x))
      o.position.copy(drag.start).add(delta.applyQuaternion(rig.quaternion.clone().invert()))
      const position=o.position.clone()
      request()
      drag.dest=position
      return
    }
    if(drag.pull){
      const pull=drag.pull
      if(pull.kind==='leader')pull.progress=clamp(dy/(canvas.clientHeight*camera.zoom*.285),0,1)
      else{
        const a=handleAngle(e),delta=a-pull.angle
        const direction=read().film.stroke==='forward'?-1:1
        pull.progress=clamp(pull.progress+direction*Math.atan2(Math.sin(delta),Math.cos(delta))/strokeAngle,0,1)
        pull.angle=a
      }
      request()
      return
    }
    if(drag.mode==='interact')return
    pose.pitch=drag.pitch;pose.yaw=drag.yaw
    rotate(dx*.011,dy*.011)
  }
  // Let a second Select click frame the actual hit point without operating it.
  let pending:{x:number,y:number,run:()=>void,timer:number}|undefined
  function cancelClick(){
    clearTimeout(pending?.timer)
    pending=undefined
  }
  function selectClick(uid:string,part:Pick|undefined,e:PointerEvent){
    const point=focusPoint
    if(!point)return
    if(pending&&Math.hypot(e.clientX-pending.x,e.clientY-pending.y)<7){
      cancelClick()
      if(read().station==='sandbox'&&uid)work.select(uid)
      setMacro(false)
      record({view:'center',uid})
      anchor=point
      pan.set(0,0)
      Object.assign(target,pose,{zoom:Math.min(4.8,Math.max(2.25,pose.zoom*1.65))})
      resetTarget=true
      showLabels(false)
      return
    }
    if(pending){const run=pending.run;cancelClick();run()}
    const run=()=>{pending=undefined;manipulate(uid,part,'select')}
    pending={x:e.clientX,y:e.clientY,run,timer:window.setTimeout(run,275)}
  }
  // Do not let a pending tap operate the camera under a modal.
  document.addEventListener('click',e=>{if(e.target!==canvas)cancelClick()},true)
  document.addEventListener('keydown',cancelClick,true)
  canvas.onpointerup=e=>{
    if(!drag || drag.id!==e.pointerId)return
    const {part,moved,pull,mode,uid,dest,grip}=drag
    drag=undefined
    if(grip?.key==='catch'&&moved&&(grip.t>.5)===physical().handling.locked)operate({type:'handle',control:'catch'})
    if(grip?.absolute||mode==='interact'&&part==='press'){request();return}
    if(pull&&pull.progress>.68)dispatch({type:'transport',op:pull.kind==='leader'?'thread':'crank',direct:mode==='interact'})
    if(dest){
      // A short drop over the actual seat snaps a loose part back into place.
      const seat=library.shell.localToWorld(library.byId.get(uid)!.center.clone()).project(camera)
      const dx=(seat.x+1)*canvas.clientWidth/2-cursor.x,dy=(1-seat.y)*canvas.clientHeight/2-cursor.y
      const refit=read().work.loose[uid]&&Math.hypot(dx,dy)<24&&!work.spread&&!work.motion.travel
      work.apply({type:'move',id:uid,position:refit?null:[dest.x,dest.y,dest.z]})
    }
    if(moved&&!pull&&!dest&&!grip&&(mode==='select'||mode==='orbit'||mode==='pan')){
      record({view:mode==='pan'?'pan':'orbit',...pose,x:pan.x,y:pan.y})
    }
    if(!moved&&(mode==='pan'||mode==='orbit')&&part&&read().station==='repair'&&!read().complete){
      const status=document.getElementById('status')!
      status.textContent='View mode. Choose a tool or press Q to use the current one.'
      status.classList.remove('warning')
    }
    if(!moved&&mode==='select'&&focusPoint&&uid)selectClick(uid,part,e)
    else if(!moved&&mode!=='orbit'&&mode!=='pan')manipulate(uid,part,mode)
    if(mode==='force')mouse.choose('select')
    request()
  }
  canvas.onlostpointercapture=e=>{if(drag?.id===e.pointerId){drag=undefined;request()}}
  canvas.onkeydown=e=>{
    const x=Number(e.key==='ArrowRight')-Number(e.key==='ArrowLeft')
    const y=Number(e.key==='ArrowDown')-Number(e.key==='ArrowUp')
    if(x||y){
      e.preventDefault()
      rotate(x*.15,y*.15)
      record({view:'orbit',...pose},'arrows')
    }
    if(e.key==='+'||e.key==='=')zoom(.1)
    if(e.key==='-')zoom(-.1)
    if(e.key==='Home')homeView()
  }
  function startCycle(s:CameraState){
    freeReturn=s.clear
    cycleAt=performance.now()
    fireAt=drag?.mode==='interact'&&drag.part==='press'?-Infinity:cycleAt
    cycleDuration=cycleTime(s.handling.speed,freeReturn,off(s,'lens'))
  }
  function resetDemo(){
    demo=neutral
    demoHood=demoCrank=finger=0
  }
  function lookDown(){
    setMacro(false)
    preset(false)
    Object.assign(target,{yaw:0,pitch:Math.PI/2,zoom:2.05})
  }
  document.getElementById('lookDown')!.onclick=lookDown
  let station=read().station
  return (a:Action|{type:'refresh'}|{type:'load'}|{type:'preview',session?:Preview})=>{
    if(a.type==='preview'){
      if(preview)for(const u of primary.units)for(const mesh of u.meshes)primary.tint(mesh,false,false)
      preview=a.session
      request()
      return
    }
    if(a.type!=='refresh'){
      cancelClick()
      if(specimen)studyPart()
    }
    if(a.type==='practice')a={type:'load'}
    if(a.type==='refresh'||a.type==='rack'||a.type==='tune'){request();return}
    const active=read().station==='sandbox'&&read().sandboxModel==='silent'?second:primary
    const changed=library!==active
    if(changed){
      library=active
      primary.shell.visible=library===primary
      second.shell.visible=!primary.shell.visible
      register(library.units.map(({id,name,family})=>({id,name,family})))
      canvas.setAttribute('aria-label','3D '+(library===primary?'Autocord':'Silent Click')+'. Drag or use arrows to rotate. Home resets the view.')
    }
    const restored=a.type==='edit'&&a.edit.type==='restore'
    work.update(assist(),restored||a.type==='reset'||a.type==='load')
    if(restored){resetDemo();homeView()}
    if(a.type==='load'){
      resetDemo()
      setBusy(false)
      cycleAt=fireAt=-Infinity
      mouse.choose('select')
      station=read().station
      drag=undefined
      over=''
      hover.textContent=''
      canvas.title=''
      pathView(false)
      setCutaway(true)
      homeView()
      const s=read(),f=s.film
      opening=Number(s.handling.hood)
      wasOpen=s.handling.hood
      if(wasOpen&&station==='repair')lookDown()
      for(const id of slots)travel[id]=Number(off(s,id))
      Object.assign(motion,{door:Number(f.open),spool:Number(f.spool==='bottom'),load:Number(f.roll!=='empty'),
        feed:Number(f.roll==='threaded'||f.roll==='finished'),advance:filmPosition(f),crank:f.turns*tau+(f.stroke==='forward'?strokeAngle:0),lever:s.position})
      Object.assign(pose,target)
      blend=lift=0
      request()
      return
    }
    if(changed||a.type==='reset'||a.type==='station'||a.type==='history'){
      hover.textContent=''
      if(changed||a.type!=='history'||station!==read().station){
        mouse.choose('select')
        homeView()
      }
      station=read().station
      over=''
      drag=undefined
    }
    const open=read().handling.hood
    const direct=a.type==='transport'?a.direct:mouse.current()==='interact'
    if(a.type==='handle'&&a.control==='hood'||a.type==='use'&&a.part==='lens'||a.type==='transport'&&a.op==='back'){
      if(direct)handFraming??={opening,elevation}
      else handFraming=undefined
    }
    if(open!==wasOpen&&read().station==='repair'&&!handFraming){
      if(open)lookDown()
      else{setMacro(false);preset(false)}
    }
    wasOpen=open
    if(a.type==='history'||a.type==='station'){
      fireAt=cycleAt=-Infinity
      for(const id of slots)travel[id]=Number(off(read(),id))
    }
    if(cyclesShutter(a,read()))startCycle(read())
    if(!direct && a.type==='use' && a.part==='board' && !off(read(),'board'))setMacro(false)
    if(a.type==='station')pathView(false)
    if(!reduced()&&read().extra?.winding==='found'&&(a.type==='transport'&&a.op==='crank'||a.type==='handle'&&a.control==='cock')){
      // A loose arm kicks back without moving the paper.
      motion.crank+=1.7
    }
    if(a.type==='transport'){
      const f=read().film
      drag=undefined
      setBusy(!reduced())
      if(a.op==='clear'||a.op==='unload'){
        motion.crank=0
        motion.advance=motion.feed=motion.load=0
        motion.spool=Number(f.spool==='bottom')
      }
      if(a.op==='back'||a.op==='clear'){
        pathView(false)
        if(!a.direct)preset(!f.open&&f.roll==='threaded')
      }
    }
    if(a.type==='reset'){
      resetDemo()
      fireAt=cycleAt=-Infinity
      setBusy(false)
      pathView(false)
      setCutaway(true)
      Object.assign(motion,{door:0,crank:0,advance:0,feed:0,spool:0,load:0,lever:read().position})
      drag=undefined
      for(const id of slots)travel[id]=0
      homeView()
    }
    // Immediately withdraw controls covered by this action, even before the
    // next WebGL frame. Newly exposed targets appear at their projected pose.
    for(const el of hints)if(hidden(el.dataset.anchor as Part))el.hidden=true
    request()
  }
}
