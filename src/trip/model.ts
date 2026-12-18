import * as T from 'three'
import {box,group,label,panel,ink,disk,rim,material} from '../autocord/geometry'
import {softboxes} from '../autocord/bench'
import {leather,machined} from '../autocord/finish'
import {surface} from '../autocord/surface'
import {jobFor,reading,type Trip,type Action} from './game'
import type {Preferences} from '../autocord/saves'

const pi=Math.PI
function cell(){
  const c=surface(1024)
  c.translate(512,512)
  for(let j=0;j<3;j++){
    const n=48+j*8,r=322+j*65
    c.save()
    for(let i=0;i<n;i++){
      c.rotate(2*pi/n)
      const glow=Math.cos(i*2*pi/n+.7)
      const g=c.createLinearGradient(-29,-r-29,29,-r+29)
      for(const [t,l] of [[0,91],[.14,46],[.47,18],[.58,26],[.85,67],[1,31]] as const)
        g.addColorStop(t,'hsl(193 9% '+(l+glow*13)+'%)')
      c.fillStyle=g
      c.beginPath();c.roundRect(-19-j,-r-30,38+j*2,60,10);c.fill()
    }
    c.restore()
  }
  c.font='bold 34px sans-serif'
  c.textAlign='center'
  const title='40 mm   1 : 2.8'
  for(let i=0;i<title.length;i++){
    c.save();c.rotate((i-title.length/2)*.089);c.fillStyle='#faf2df'
    c.fillText(title[i]!,0,-226);c.restore()
  }
  return ink(c.canvas)
}

function cameraBody(scene:T.Scene){
  const root=group(scene),metal=machined(),hide=leather(),black=material(0x121315),dark=material(0x28282a,.6)
  const gold=material(0xbd8336,.7),glass=material(0x142a36,.68,.08),red=material(0xde3718)
  box(root,black,11.6,6.8,3.95,0,0,0,.56)
  box(root,hide,11.64,4.79,4.02,0,-.57,0,.39)
  const satin=material(0xd7d6d4,.54,.43)
  box(root,satin,11.72,1.78,4.05,0,2.58,0,.36)
  box(root,satin,11.68,.5,4.03,0,-3.22,0,.2)
  box(root,metal,6.1,5.02,.32,.35,-.61,2,.15)
  box(root,black,5.88,4.86,.36,.35,-.61,2.03,.12)
  label(root,panel(460,110,'TRIP  35',81,'#191d21','#0000'),2.55,.61,-3.96,2.57,2.04)
  box(root,black,2.95,1.34,.17,3.82,2.59,2.05,.09)
  box(root,glass,1.7,1.06,.18,4.32,2.59,2.09,.06)
  box(root,metal,.79,1.02,.15,2.92,2.59,2.09)
  for(let i=0;i<10;i++)box(root,dark,.024,1,.02,2.59+.073*i,2.59,2.17)
  box(root,black,1.55,1.1,.34,4.3,2.59,-2.07)
  box(root,glass,1.16,.83,.34,4.3,2.59,-2.12)
  for(const k of [-1,1]){
    box(root,metal,.31,.32,.84,k*5.86,1.42,0)
    rim(root,metal,.29,.07,k*6.09,1.42,0)
    disk(root,dark,.102,.1,k*5.22,-2.72,1.97)
  }
  const top=group(root,0,3.46,0)
  top.rotation.x=-pi/2
  for(const [x,r] of [[4.25,1.01],[-3.15,.54],[-4.74,.46]] as const){
    disk(top,black,r,.1,x,0,.04);disk(top,metal,r*.93,.28,x,0,.21)
    rim(top,dark,r*.77,.025,x,0,.35)
  }
  box(top,dark,1.48,.32,.1,4.25,0,.39)
  disk(top,black,.32,.1,-3.15,0,.38).userData.action='test'
  disk(top,glass,.36,.01,-4.74,0,.36)
  box(top,dark,2.2,2.12,.18,.43,.1,.07)
  for(const k of [-1,1])box(top,metal,.42,2.1,.28,.43+k*.95,.1,.2)
  disk(top,metal,.22,.06,.43,0,.18)
  const rear=group(root,0,-.62,-2.02)
  rear.rotation.y=pi
  const door=group(rear)
  door.userData.action='back'
  box(door,hide,10.85,4.61,.46,0,0,.18,.14)
  box(door,dark,.31,4.5,.49,5.15,0,.19)
  box(rear,black,10.46,4.56,.14,0,0,.02)
  for(const k of [-1,1]){
    box(rear,metal,6.22,.14,.1,0,k*1.44,.12)
    box(rear,dark,1.5,3.44,.34,k*4,0,.13,.17)
    for(let i=0;i<7;i++)box(rear,black,.048,3.32,.05,k*4+(i-3)*.16,0,.3)
  }
  box(rear,dark,4,2.73,.1,0,0,.12)
  box(rear,black,3.66,2.4,.11,0,0,.13)
  const strips=[1,-1].map((k,i)=>{
    const o=box(rear,gold,9.75,.33,.12,0,k*1.98,.16)
    o.userData.action=i?'second':'first'
    return o
  })
  const barrel=group(root,.35,-.55,2.2)
  for(const [z,r,m] of [[.03,2.78,metal],[.27,2.72,black],[.64,2.62,metal],[.94,2.55,dark],[1.28,2.55,black],[1.58,2.54,metal],[1.81,2.49,black]] as const)
    disk(barrel,m,r,.36,0,0,z)
  for(let i=0;i<92;i++){
    const a=i*2*pi/92
    box(barrel,dark,.083,.085,.66,2.55*Math.sin(a),2.55*Math.cos(a),1.13,.01).rotation.z=-a
  }
  disk(barrel,gold,1.92,.12,0,0,2)
  disk(barrel,black,1.64,.14,0,0,2.02)
  for(let i=0;i<8;i++){
    const a=i*pi/4
    disk(barrel,dark,.11,.08,1.79*Math.sin(a),1.79*Math.cos(a),2.08)
  }
  const blades=[-1,1].map((k,i)=>{
    const blade=box(barrel,metal,1.22,1.9,.16,k*.64,0,2.19,.08)
    blade.userData.action=i?'second':'first'
    return blade
  })
  const needle=group(barrel,0,0,2.35)
  box(needle,red,.09,1.92,.04,0,.95,0)
  disk(needle,gold,.23,.14,0,0,0)
  const front=group(barrel,0,0,2.48)
  front.userData.action='front'
  disk(front,black,2.5,.45,0,0,-.19)
  rim(front,metal,2.47,.075,0,0,.04)
  label(front,cell(),5,5,0,0,.055)
  rim(front,metal,1.4,.045,0,0,.065)
  for(let i=0;i<5;i++)rim(front,dark,1.02-.048*i,.025,0,0,.066+i*.023)
  const lens:T.Mesh=disk(front,glass,.82,.25,0,0,.055)
  lens.geometry.dispose()
  lens.geometry=new T.SphereGeometry(.82,56,32)
  lens.scale.y=.28
  rim(front,black,.81,.055,0,0,.16)
  rim(front,material(0x485c6f,.6),.5,.017,0,0,.24)
  disk(front,material(0x101321,.42,.2),.37,.035,0,0,.315)
  disk(front,material(0x90ada9),.077,.02,-.19,.19,.344)
  disk(front,red,.077,.08,0,1.74,.082)
  const fixed=material(0x438875)
  return {root,update(s:Trip){
    const f=jobFor(s).fault
    door.visible=!s.open||f!=='seal'
    front.visible=!s.open||f==='seal'
    needle.visible=f==='meter'
    needle.rotation.z=-reading(s).offset*.17
    strips.forEach((strip,i)=>strip.material=s.parts&(1<<i)?fixed:gold)
    blades.forEach((blade,i)=>{
      const done=s.parts&(1<<i)
      blade.position.x=(i?1:-1)*(done?1.06:.64)
      blade.material=done?fixed:metal
      blade.visible=f==='flag'
    })
  }}
}

export function mountTrip(canvas:HTMLCanvasElement,prefs:Preferences,action:(a:Action)=>void){
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
  renderer.setPixelRatio(Math.min(2,devicePixelRatio))
  renderer.toneMapping=T.NeutralToneMapping
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(29,1,.1,100)
  scene.environment=softboxes()
  const key=new T.DirectionalLight(0xfff5e4,2)
  key.position.set(-4,7,6)
  const edge=new T.DirectionalLight(0xd6e5ff,1.5)
  edge.position.set(3,5,-4)
  scene.add(key,edge,new T.HemisphereLight(0xfff6ee,0xc9ad9e,.36))
  const model=cameraBody(scene)
  let rearService=false,canOpen=false
  let yaw=.39,pitch=.24,zoom=1
  function draw(){
    const w=canvas.clientWidth,h=canvas.clientHeight
    if(!w||!h)return
    camera.aspect=w/h
    camera.position.z=Math.max(23,31/camera.aspect)/zoom
    camera.updateProjectionMatrix()
    model.root.rotation.set(pitch,yaw,0,'XYZ')
    renderer.render(scene,camera)
  }
  const size=new ResizeObserver(()=>{
    renderer.setSize(canvas.clientWidth,canvas.clientHeight,false)
    draw()
  })
  size.observe(canvas)
  function pose(side:string){
    yaw=side==='back'?pi:side==='front'?0:.39
    pitch=side==='home' ? .24 : 0
    zoom=1
    draw()
  }
  function adjust(x:number,y:number,z=0){
    yaw+=x*prefs.rotation/100
    pitch=T.MathUtils.clamp(pitch+y*prefs.rotation/100,-pi/2,pi/2)
    zoom=T.MathUtils.clamp(zoom+z*prefs.zoom/100,.65,2.25)
    draw()
  }
  let start:{x:number,y:number,moved:boolean}|undefined
  canvas.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return
    canvas.setPointerCapture(e.pointerId)
    start={x:e.clientX,y:e.clientY,moved:false}
  }
  canvas.onpointermove=e=>{
    if(!start||!canvas.hasPointerCapture(e.pointerId))return
    const x=e.clientX-start.x,y=e.clientY-start.y
    if(!start.moved&&Math.hypot(x,y)<4)return
    adjust(x*.01,y*.01)
    start={x:e.clientX,y:e.clientY,moved:true}
  }
  canvas.onlostpointercapture=()=>{start=undefined}
  canvas.onpointerup=e=>{
    if(!start||start.moved)return
    const r=canvas.getBoundingClientRect(),ray=new T.Raycaster()
    ray.setFromCamera(new T.Vector2(2*(e.clientX-r.left)/r.width-1,1-2*(e.clientY-r.top)/r.height),camera)
    let part:T.Object3D|undefined|null=ray.intersectObject(model.root).find(hit=>{
      for(let p:T.Object3D|null=hit.object;p;p=p.parent)if(!p.visible)return false
      return true
    })?.object
    while(part&&!part.userData.action)part=part.parent
    if(part){
      const id=part.userData.action
      if(id==='back'||id==='front'){
        if(!canOpen||((id==='back')===rearService))action('open')
        else pose(rearService?'back':'front')
      }else action(id)
    }
  }
  canvas.onwheel=e=>{e.preventDefault();adjust(0,0,-e.deltaY*.0015)}
  canvas.onkeydown=e=>{
    if(e.key==='Home')pose('home')
    else if(e.key==='ArrowLeft'||e.key==='ArrowRight')adjust(e.key==='ArrowLeft'?-.18:.18,0)
    else if(e.key==='ArrowUp'||e.key==='ArrowDown')adjust(0,e.key==='ArrowUp'?-.18:.18)
    else if(['+','=','-'].includes(e.key))adjust(0,0,e.key==='-'?-.12:.12)
    else return
    e.preventDefault()
  }
  return {pose,update(s:Trip){
    rearService=jobFor(s).fault==='seal'
    canOpen=s.phase==='approved'&&!s.open
    model.update(s)
    key.intensity=(1.1+s.lamp*.022)*prefs.light/100
    draw()
  },dispose(){
    size.disconnect()
    scene.environment?.dispose()
    scene.traverse(o=>{
      if(!(o instanceof T.Mesh))return
      o.geometry.dispose()
      if(o.material===leather())return
      for(const v of Object.values(o.material))if(v instanceof T.Texture)v.dispose()
      o.material.dispose()
    })
    renderer.dispose()
    renderer.forceContextLoss()
  }}
}
