import { translate } from './language'
import * as T from 'three'
import type { Preferences } from './saves'
import { add,box,disk,group,label,material,panel,rim,type Parent } from './geometry'
import { off,parts,tools,type CameraState,type Slot,type Tool } from './simulation'
import { screwTravel } from './handling'
import { seeded } from './surface'

const steel=material(0xcad0d6,.86,.34),nickel=material(0xecf0f2,.87,.21)
const rubber=material(0x202327,.16,.64),brass=material(0xda9845,.75,.36)
const red=material(0xbd4922,.37,.39),blue=material(0x336583,.26,.42)
const tau=Math.PI*2
function rod(parent:Parent,m:T.Material,x:number,len:number,r:number,end=r){
  const part=add(parent,new T.Mesh(new T.CylinderGeometry(end,r,len,36),m),x,0,0)
  part.rotation.z=-Math.PI/2
  return part
}
function grip(p:Parent,x:number,r:number,len:number){
  rod(p,rubber,x,len,r)
  for(let i=0;i<16;i++)rod(p,steel,x+len*((i+.5)/16-.5),len/22,r+.32)
}
function tool(parent:Parent,id:Tool){
  const p=group(parent)
  const random=seeded(312)
  switch(id){
    case 'inspect':{
      rod(p,brass,-17,16,5)
      rod(p,rubber,-38,40,7)
      for(const x of [-58,-54,-21])rod(p,brass,x,2,7.3)
      const lens=material(0x548299,.6,.12)
      disk(p,lens,18,7,10,0,0)
      rim(p,brass,20,2.25,10,0,4)
      rim(p,nickel,17.7,.78,10,0,4)
      add(p,new T.Mesh(new T.TorusGeometry(14,1,6,28,1.34),nickel),10,0,4).rotation.z=1.73
      p.position.x=14
      break
    }
    case 'driver':
      rod(p,steel,-24,71,6.5)
      rod(p,rubber,-61,6,10)
      rod(p,red,-54,5,7.3)
      grip(p,-25,6.8,39)
      rod(p,nickel,12,12,7,3)
      rod(p,steel,37,40,2.3)
      box(p,nickel,10,5,1.1,60,0,0,.5)
      break
    case 'hand':
      for(const sign of [-1,1]){
        const arm=group(p,-7,sign*3.9,0)
        arm.rotation.z=sign*.066
        rod(arm,steel,0,104,2.6)
        rod(arm,nickel,60,18,2.6,.56)
        for(let i=0;i<12;i++)rod(arm,rubber,-38+i*2.6,.85,2.75)
      }
      box(p,steel,10,6,4,-57,0,0,2)
      break
    case 'clean':
      rod(p,red,-28,75,3.5,6)
      rod(p,brass,20,24,6,8)
      for(const x of [13,16,29])rod(p,steel,x,1.3,x===29?8:7)
      for(let i=0;i<34;i++){
        const bristle=group(p,30,random()*12-6,random()*5-2)
        bristle.rotation.z=bristle.position.y*.045
        rod(bristle,i%3?brass:steel,14,23+random()*10,1.7,.46)
      }
      break
    case 'oil':
      rod(p,blue,-26,68,9)
      rod(p,nickel,-57,8,9.5)
      for(const x of [-5,-1,3])rod(p,steel,x,1.4,9.3)
      rod(p,steel,15,15,8.5,3)
      rod(p,brass,27,11,4)
      rod(p,nickel,47,30,1.1)
      break
    case 'replace':
      for(const x of [-32,6,38]){
        const r=x<0?19:14
        disk(p,steel,r,6,x,0,0)
        disk(p,rubber,r-2,2,x,0,3)
        rim(p,nickel,r-1,1,x,0,4)
        if(x<0)for(const radius of [8,12])rim(p,brass,radius,1.5,x,0,5)
        else if(x===6)for(let i=0;i<7;i++)rim(p,nickel,4,.9,x-6+2*i,0,5).rotation.y=1.31
        else for(const y of [-5,5]){disk(p,brass,4,2,x,y,5);box(p,rubber,7,1,1,x,y,6)}
      }
      break
    case 'adjust':
      for(const y of [-4,4])rod(p,steel,0,120,2.6).position.y=y
      for(const x of [-32,32]){
        const jaw=group(p,x,0,0)
        box(jaw,steel,12,31,10,0,2,0,2)
        grip(jaw,0,6,12)
        box(jaw,nickel,4,9,3,0,-17,0,.5)
        disk(jaw,brass,4,4,0,10,5)
        box(jaw,rubber,6,1,1,0,10,7)
      }
  }
  return p
}

const wells=[
  ['leather','SKIN',-47,116,135],['board','COVER',47,116,135],
  ['left','SET A',-47,0,87],['right','SET B',47,0,87],
  ['lens','LENS',-47,-111,125],['detent','DETENT',47,-111,125],
] as const

export function workstation(renderer:T.WebGLRenderer,env:T.Texture,source:Record<string,Parent>,refresh:()=>void,preferences:Preferences,save:()=>void){
  const scene=new T.Scene()
  scene.environment=env
  scene.environmentIntensity=1.34
  const front=new T.OrthographicCamera(-1,1,1,-1,.1,800)
  front.position.z=400
  const key=new T.DirectionalLight(0xfff3e1,3.2)
  key.position.set(-350,530,950)
  const fill=new T.DirectionalLight(0xc2dafa,1.6)
  fill.position.set(4,-1,3)
  scene.add(key,fill)
  const enamel=material(0x464d51,.57,.46),felt=material(0x22272b,.04,.88)
  const rack=group(scene),tray=group(scene)
  const stage=document.getElementById('stage')!
  const toggle=document.getElementById('equipment')!
  const canvas=document.getElementById('furniture') as HTMLCanvasElement
  const ctx=canvas.getContext('2d')!
  const targets=document.getElementById('equipmentTargets')!
  const traySlots=document.getElementById('traySlots')!
  let signature=''
  toggle.onclick=()=>{preferences.equipment=!preferences.equipment;save();refresh()}
  function target(name:string,action:string,title:string,x:number,y:number,w:number,h:number){
    const b=document.createElement('button')
    b.id='physical-'+name
    b.dataset.organizer=action.startsWith('tray-')?'tray':'rack'
    b.title=title
    b.setAttribute('aria-label',title)
    b.onclick=()=>document.getElementById(action)!.click()
    targets.append(b)
    return {b,place:(cx:number,cy:number,k:number)=>{
      b.style.cssText='left:'+(cx+k*(x-w/2))+'px;top:'+(cy-k*(y+h/2))+'px;width:'+w*k+'px;height:'+h*k+'px'
    }}
  }
  function shell(p:Parent,w:number,h:number){
    box(p,rubber,w+1,h+1,13,1,-3,-9,6)
    box(p,enamel,w,h,11,0,0,-5,5)
    for(const x of [-1,1])for(const y of [-1,1]){
      disk(p,steel,2.6,1,x*(w/2-7),y*(h/2-7),1)
      box(p,rubber,3.4,1,.5,x*(w/2-7),y*(h/2-7),1.6)
    }
  }
  function recess(p:Parent,w:number,h:number){
    box(p,steel,w,h,3,0,-1,1,1.5)
    box(p,rubber,w,h,3,0,0,1.5,1.5)
    box(p,felt,w-5,h-5,2,0,-1,2.4,1)
  }
  shell(rack,170,420)
  shell(tray,204,395)
  const equipment=(Object.keys(tools) as Tool[]).map((id,i)=>{
    const y=(3-i)*56
    const row=group(rack,0,y)
    recess(row,152,51)
    const holder=group(row,5,0,15)
    tool(holder,id)
    label(row,panel(64,80,String(i+1),52,'#dadeda','transparent'),12,15,-67,14,5)
    return {id,holder,...target(id,'choose-'+id,tools[id]+' ('+(i+1)+')',0,y,152,51)}
  })
  const compartments=wells.map(([id,title,x,y,h])=>{
    const well=group(tray,x,y)
    recess(well,90,h)
    const plate=label(well,panel(240,60,title,40,'#bcc5c7','transparent'),58,14,0,-h/2+12,5)
    const holder=group(well,0,8,8)
    const obj=source[id]!.clone()
    obj.position.setScalar(0)
    obj.rotation.set(0,0,0)
    obj.traverse(n=>{n.castShadow=n.receiveShadow=false})
    if(id==='left'||id==='right')obj.children.forEach((part,i)=>{
      part.position.set(i?.25:-.25,0,0)
      part.rotation.set(-.91,.18,i?.45:-.39)
    })
    const bounds=new T.Box3().setFromObject(obj)
    const size=bounds.getSize(new T.Vector3())
    obj.position.sub(bounds.getCenter(new T.Vector3()))
    holder.add(obj)
    holder.scale.setScalar(Math.min(72/size.x,(h-34)/size.y))
    holder.position.z+=size.z*holder.scale.x/2
    holder.rotation.x=-.13
    holder.rotation.z=id==='detent'?.41:-.04
    return {id,holder,plate,title,...target(id,'tray-'+id,parts[id]+' in tray',x,y,90,h)}
  })
  // Keep static hardware on its own transparent mat layer. It uses the same
  // renderer and light probe, without redrawing hundreds of parts on orbit.
  let lastLocale=''
  function draw(s:CameraState,w:number,h:number,travel:Record<Slot,number>,detail:boolean,preview=false){
    const {equipment:enabled,light,angle,warmth}=preferences
    const azimuth=angle*Math.PI/360
    key.position.set(1010*Math.sin(azimuth),530,1010*Math.cos(azimuth))
    key.intensity=3.2*light/100
    key.color.setHex(0xfff3e1).lerp(new T.Color(warmth<0?0x91baff:0xff9c51),Math.abs(warmth)/100)
    threadKey.position.copy(key.position)
    threadKey.color.copy(key.color)
    threadKey.intensity=key.intensity
    const k=preview?Math.min(1.25,(h-100)/420,w/950):Math.min(1.4,(h-130)/420,(w-530)/440)
    const rackScale=Math.max(.5,k*.6)
    const trayScale=Math.min(k,(h-166)/395)
    const bench=s.station==='repair'&&!detail&&k>=.61
    const showRack=enabled&&(preview||bench)
    const showTray=!preview&&bench&&!traySlots.hidden
    toggle.hidden=preview||!bench
    if(toggle.getAttribute('aria-pressed')!==String(enabled)){
      toggle.setAttribute('aria-pressed',String(enabled))
      toggle.textContent=enabled?'Hide tools':'Show tools'
    }
    targets.hidden=preview||!bench||(!showRack&&!showTray)
    canvas.hidden=(!showRack&&!showTray)||k<=0
    if(canvas.hidden)return {left:0,right:0}
    const left=(preview?14:78)+85*rackScale,right=w-17-102*trayScale
    const bounds={left:showRack?left+85*rackScale:0,right:showTray?w-right+102*trayScale:0}
    const visible=showTray?compartments.filter(({id})=>travel[id]===1&&off(s,id)):[]
    if(lastLocale!==preferences.language){
      lastLocale=preferences.language
      for(const {plate,title} of compartments){
        const old=plate.material as T.MeshBasicMaterial
        const local=translate(title).toLocaleUpperCase(lastLocale)
        plate.material=panel(240,60,local,Math.min(40,Math.floor(320/local.length)),'#bcc5c7','transparent')
        old.map?.dispose()
        old.dispose()
      }
    }
    const hash=[lastLocale,preview,w,h,light,angle,warmth,renderer.domElement.width,renderer.domElement.height,
      showRack,showTray,showRack?s.tool:'',s.complete,
      ...(showTray?[s.extra?.mismatch,...visible.map(v=>v.id),...s.renewed,s.cleaned.length]:[])].join('/')
    if(hash===signature)return bounds
    signature=hash
    for(const {id,holder,b,place} of equipment){
      b.hidden=!showRack
      place(left,h/2,rackScale)
      const picked=s.tool===id
      b.setAttribute('aria-pressed',String(picked))
      b.disabled=s.complete
      holder.rotation.z=picked?.072:0
      holder.position.z=picked?22:15
    }
    for(const entry of compartments){
      const {holder,b,place}=entry
      b.hidden=!showTray
      place(right,h/2+14,trayScale)
      b.disabled=!(holder.visible=visible.includes(entry))
      holder.traverse(n=>{
        if(n.userData.debris)n.visible=n.userData.mismatch?!!s.extra?.mismatch:!s.renewed.includes('leather')
        if(n.userData.piece?.name==='Detent spring'){
          const fresh=s.renewed.includes('detent')
          n.rotation.z=fresh?0:-.8
          n.scale.x=fresh?1:.53
        }
      })
    }
    rack.position.x=left-w/2
    tray.position.set(right-w/2,-14,0)
    rack.visible=showRack
    tray.visible=showTray
    rack.scale.setScalar(rackScale)
    tray.scale.setScalar(trayScale)
    Object.assign(front,{left:-w/2,right:w/2,top:h/2,bottom:-h/2})
    front.updateProjectionMatrix()
    renderer.render(scene,front)
    canvas.width=renderer.domElement.width
    canvas.height=renderer.domElement.height
    ctx.drawImage(renderer.domElement,0,0)
    return bounds
  }

  const detail=new T.Scene()
  detail.environment=env
  detail.environmentIntensity=1.7
  const threadKey=key.clone()
  detail.add(threadKey,fill.clone())
  key.castShadow=true
  key.shadow.mapSize.set(2048,1024)
  Object.assign(key.shadow.camera,{left:-1050,right:1050,top:660,bottom:-660,near:10,far:2300})
  key.shadow.normalBias=.6
  key.shadow.bias=-.0002
  for(const p of [rack,tray])p.traverse(n=>{
    if(n instanceof T.Mesh&&!n.material.transparent)n.castShadow=n.receiveShadow=true
  })
  const threadCam=new T.OrthographicCamera(-.49,.49,.49,-.49,.1,6)
  threadCam.position.set(1.75,.88,1.68)
  threadCam.up.set(0,0,1)
  threadCam.lookAt(0,0,0)
  const thread=source.left!.children[0]!.clone()
  detail.add(thread)
  const driver=group(thread)
  box(driver,nickel,.24,.034,.23,0,0,.138,.012)
  disk(driver,steel,.105,.79,0,0,.636)
  disk(detail,enamel,1.8,.76,0,0,-.66)
  disk(detail,rubber,.17,.025,0,0,-.28)
  rim(detail,nickel,.18,.014,0,0,-.275)
  const inset=document.createElement('canvas')
  inset.id='threadDetail'
  inset.width=inset.height=320
  inset.hidden=true
  inset.setAttribute('aria-hidden','true')
  stage.append(inset)
  const lens=inset.getContext('2d')!
  function closeup(w:number,h:number,travel:Record<Slot,number>,s:CameraState){
    const id=(['left','right'] as const).find(key=>travel[key]>0&&travel[key]<1)
    inset.hidden=!id||s.station!=='repair'
    if(!id||inset.hidden)return
    const t=travel[id]
    const step=screwTravel(t,t>.5?1:0)
    thread.traverse(n=>{if(n.userData.mismatch)n.visible=id==='left'&&t<.5&&!!s.extra?.mismatch})
    thread.position.set(0,0,-.23+step.depth)
    thread.rotation.z=step.angle
    const span=320/renderer.getPixelRatio()
    renderer.setViewport(0,0,span,span)
    renderer.render(detail,threadCam)
    lens.fillStyle='#30363d'
    lens.fillRect(0,0,320,320)
    lens.drawImage(renderer.domElement,0,renderer.domElement.height-320,320,320,0,0,320,320)
    renderer.setViewport(0,0,w,h)
  }
  function specimen(id:Slot,s:CameraState){
    const object=compartments.find(v=>v.id===id)!.holder.children[0]!.clone()
    object.visible=true
    object.traverse(n=>{
      if(n.userData.debris)n.visible=n.userData.mismatch?!!s.extra?.mismatch:!s.renewed.includes('leather')
      if(n.userData.piece?.name==='Detent spring'){
        const fresh=s.renewed.includes('detent')
        n.rotation.z=fresh?0:-.8
        n.scale.x=fresh?1:.53
      }
    })
    const size=new T.Box3().setFromObject(object).getSize(new T.Vector3())
    const group=new T.Group()
    group.add(object)
    group.scale.setScalar(12/Math.max(size.x,size.y,size.z))
    return group
  }
  return {draw,closeup,specimen}
}
