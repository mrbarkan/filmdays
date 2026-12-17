import * as T from 'three'
import { add, box, group, piece, texture, type Parent } from './geometry'
import { surface, seeded } from './surface'
import { finderReading } from './handling'
import type { CameraState } from './simulation'

// A fixed optical bench target seen through the upper lens. No scene capture.
function testGlass(){
  const chart=surface(512),out=surface(512),frost=surface(512)
  const map=texture(out.canvas)
  const rng=seeded(11)
  chart.fillStyle='#e5e1ca'
  chart.fillRect(0,0,512,512)
  chart.translate(256,256)
  chart.fillStyle=chart.strokeStyle='#222622'
  for(let i=0;i<48;i++){
    chart.beginPath()
    chart.moveTo(0,0)
    chart.arc(0,0,109,i*Math.PI/24,(i+.5)*Math.PI/24)
    chart.fill()
  }
  for(const r of [116,120]){
    chart.beginPath();chart.arc(0,0,r,0,Math.PI*2);chart.stroke()
  }
  for(const a of [-1,1]){
    chart.fillRect(-182,161*a,364,3)
    for(let j=0;j<8;j++){
      const x=a*(144+j*8)
      chart.fillRect(x,-92,4,184)
      for(const b of [-1,1])chart.fillRect(a*107,b*184+j*3-11,68*a,1.5)
    }
  }
  chart.textAlign='center'
  chart.font='600 19px monospace'
  chart.fillText('F I L M   D A Y S',0,-181)
  chart.font='bold 24px monospace'
  chart.fillText('10 FT',0,201)
  const shade=frost.createRadialGradient(230,205,35,256,256,335)
  shade.addColorStop(0,'#fffcd00e');shade.addColorStop(.56,'#52573822');shade.addColorStop(1,'#031011c9')
  frost.fillStyle=shade;frost.fillRect(0,0,512,512)
  for(let r=9;r<360;r+=2.7){
    frost.beginPath();frost.arc(256,256,r,0,Math.PI*2)
    frost.strokeStyle='#10201013';frost.stroke()
  }
  for(let i=0;i<55000;i++){
    frost.fillStyle=i%2?'#fff4':'#0d0c112e'
    frost.fillRect(rng()*512,rng()*512,1,1)
  }
  for(const a of [1,-1])for(const b of [1,-1]){
    frost.strokeStyle='#263328ab';frost.lineWidth=2
    frost.beginPath()
    frost.moveTo(256+178*a,256+127*b)
    frost.lineTo(256+178*a,256+178*b)
    frost.lineTo(256+127*a,256+178*b)
    frost.stroke()
  }
  out.fillStyle='#a2a596';out.fillRect(0,0,512,512);out.drawImage(frost.canvas,0,0)
  let last=''
  function refresh(s:CameraState){
    const {blur,offset}=finderReading(s.position,s.focus,s.parallax)
    const screen=s.care?.screen,mirror=s.care?.mirror
    const key=[blur,offset,screen?.length,mirror?.join('.')??'-'].join('/')
    if(last===key)return
    last=key
    out.fillStyle='#e5e1ca';out.fillRect(0,0,512,512)
    out.save()
    out.translate(512,offset);out.scale(-1,1)
    out.filter='blur('+blur+'px)'
    out.drawImage(chart.canvas,0,0)
    out.restore()
    out.drawImage(frost.canvas,0,0)
    if(screen?.length===0){
      out.strokeStyle='#463c2baa';out.lineWidth=3
      out.beginPath();out.moveTo(135,145);out.lineTo(214,199);out.lineTo(235,240);out.lineTo(313,292);out.stroke()
    }
    if(mirror)for(const [i,[x,y]] of ([[172,211],[354,332],[312,192],[186,320]] as const).entries()){
      if(!mirror.includes(i)){
        out.fillStyle='#473a2880';out.beginPath();out.arc(x,y,i+5,0,2*Math.PI);out.fill()
      }
    }
    map.needsUpdate=true
  }
  return {map,refresh}
}

export function foldingFinder(root:Parent,black:T.Material,hide:T.Material,satin:T.Material,flat:T.Material){
  const base=piece(group(root,0,6.33,-.64),'Finder','Hood base')
  box(base,flat,7.38,.16,7.17,0,0,0)
  const glass=testGlass()
  const screen=piece(group(base,0,.096,0),'Finder','Focusing screen')
  const face=add(screen,new T.Mesh(new T.PlaneGeometry(5.93,5.93),new T.MeshBasicMaterial({map:glass.map})),0,0,0)
  face.userData.detail=true
  face.rotation.x=-Math.PI/2
  for(const sign of [-1,1]){
    box(base,black,.4,.083,6.5,sign*3.15,.085,0)
    box(base,black,5.95,.083,.4,0,.085,sign*3.15)
    box(base,satin,.034,.041,5.91,sign*2.971,.117,0)
    box(base,satin,5.91,.041,.034,0,.117,sign*2.971)
  }
  const hood=piece(group(root,0,6.51,2.96),'Finder','Finder hood')
  hood.userData.handle='hood'
  box(hood,black,7.94,.45,7.27,0,.27,-3.58,.18)
  piece(box(hood,hide,7.49,.06,6.87,0,.51,-3.58),'Finder','Hood leather')
  piece(box(hood,black,5.49,.1,4.68,0,.565,-3.46,.1),'Finder','Sight flap')
  piece(box(hood,hide,5.27,.06,4.46,0,.62,-3.46),'Finder','Sight leather')
  piece(box(hood,satin,2.2,.19,.27,0,.45,-7.19),'Finder','Hood latch')
  box(hood,flat,6.4,.06,5.86,0,.04,-3.45)
  const wings=[-1,1].map(side=>{
    const panel=piece(group(base,side*3.33,.18,0),'Finder','Side blind')
    box(panel,black,.085,5.39,6.59,0,2.69,0)
    box(panel,flat,.14,.14,6.62,0,5.34,0)
    return {panel,side}
  })
  const rear=piece(group(base,0,.18,-3.34),'Finder','Rear blind')
  box(rear,flat,6.66,5.43,.095,0,2.7,0)
  box(rear,black,6.68,.13,.15,0,5.39,0)
  for(const panel of [rear,...wings.map(w=>w.panel)])panel.userData.handle='hood'
  return (s:CameraState,opening:number)=>{
    face.visible=s.care?.screen?.length!==1
    hood.rotation.x=opening*Math.PI/2
    const t=T.MathUtils.smoothstep(opening,.46,1)
    for(const {panel,side} of wings){
      panel.visible=opening>.46
      panel.rotation.z=side*(1-t)*Math.PI/2
    }
    rear.visible=opening>.27
    rear.rotation.x=(1-T.MathUtils.smoothstep(opening,.27,.86))*Math.PI/2
    if(opening>0)glass.refresh(s)
  }
}
