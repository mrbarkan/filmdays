import { piece } from './geometry'
import * as T from 'three'
import { box, disk, group, ink, label, material, panel, rim } from './geometry'
import { surface, grain } from './surface'
import type {CareState} from './care'
import type { Film } from './transport'

export type Motion={door:number, crank:number, advance:number, feed:number, spool:number, load:number, lever:number}
const pi=Math.PI
const top=4.56, bottom=-4.56
const rollRadius=(fraction:number)=>Math.sqrt(.35**2+fraction*(1.04**2-.35**2))

// Local +Z points out of the rear. Keep the pressure plate on the door,
// independent of both the fixed rails and moving paper.
export function chamber(root:T.Group,black:T.Material,satin:T.Material,chrome:T.Material){
  const back=piece(group(root,0,-.47,-4.05),'Film gate','Film gate')
  back.rotation.y=pi
  const dark=material(0x09090a,.08,.88),steel=material(0x343639,.66,.36)
  const red=material(0xee3620,.18,.35),brass=material(0xbb8752,.54,.44)
  const hinge=group(back,0,-6.16,.18)
  const door=piece(group(hinge,0,6.16,.41),'Back','Back shell')
  door.userData.operation='back'
  box(door,black,8.02,12.54,.48,0,0,-.245,.21)
  piece(box(door,steel,6.55,6.51,.105,0,0,-.49),'Back','Pressure spring')
  const pressure=piece(group(door),'Back','Pressure plate')
  box(pressure,dark,6.25,6.22,.14,0,0,-.59)
  for(let j=-9;j<=9;j++)box(pressure,black,5.98,.026,.015,0,j*.29,-.666)
  const split=group(door,3.69,2.4,-.56)
  split.userData.debris=true
  for(let i=0;i<6;i++){
    const chip=box(split,i%3?brass:dark,.15,.31,.07,Math.sin(i*3.7)*.052,i*.29,0)
    chip.rotation.z=.45*Math.cos(i*2.4)
  }
  for(const sign of [-1,1]){
    piece(box(door,steel,.13,11.84,.13,sign*3.69,0,-.47),'Back','Door seal')
    piece(box(door,satin,.14,5.8,.085,sign*3.27,0,-.565),'Back','Plate clip')
    piece(box(door,black,6.92,1.7,.15,0,sign*4.61,-.48,.07),'Back','Roll shield')
    piece(disk(hinge,steel,.21,2.86,sign*2.14,0,0),'Back','Hinge sleeve').rotation.set(0,0,pi/2)
  }
  piece(disk(back,satin,.18,7.67,0,-6.16,.18),'Back','Hinge pin').rotation.set(0,0,pi/2)
  piece(box(back,dark,7.6,12.24,.2,0,0,-2.66),'Film gate','Rear casting')
  // Light baffles, rails and fixed square gate.
  for(let j=0;j<5;j++){
    const r=2.84-j*.32
    for(const s of [-1,1]){
      piece(box(back,black,.36,r*2,.44,s*r,0,-.6-j*.41),'Film gate','Side baffle')
      piece(box(back,black,r*2+.34,.36,.44,0,s*r,-.6-j*.41),'Film gate','Gate baffle')
    }
  }
  piece(disk(back,steel,1.31,.07,0,0,-2.45),'Film gate','Rear lens seat')
  piece(rim(back,brass,1.14,.034,0,0,-2.36),'Film gate','Rear retainer')
  piece(disk(back,material(0x0b111c,.44,.17),1.09,.12,0,0,-2.39),'Film gate','Rear glass')
  for(const s of [-1,1]){
    piece(box(back,black,.51,12.38,2.93,s*3.81,0,-1.24,.14),'Film gate','Chamber wall')
    piece(box(back,black,7.45,.6,2.84,0,s*6.02,-1.27,.12),'Film gate','Chamber crossbar')
    piece(box(back,steel,.76,6.49,.6,s*3.22,0,-.38),'Film gate','Rail support')
    piece(box(back,satin,.20,6.29,.105,s*3.11,0,-.036),'Film gate','Film guide')
    piece(box(back,chrome,.063,6.33,.106,s*2.9,0,-.04),'Film gate','Inner rail')
    piece(box(back,black,.43,11.99,.21,s*3.57,0,-.13),'Film gate','Outer rail')
    piece(box(back,steel,.09,11.98,.06,s*3.79,0,.04),'Film gate','Edge strip')
    piece(disk(back,red,.122,.035,s*3.33,0,.047),'Film gate','Start dot')
    for(const y of [-5.42,-2.87,2.87,5.42]){
      const screw=piece(group(back),'Film gate','Rail screw')
      disk(screw,satin,.114,.05,s*3.58,y,.01)
      box(screw,dark,.17,.035,.013,s*3.58,y,.039).rotation.z=y
    }
    for(const y of [top,bottom]){
      piece(disk(back,brass,.28,.5,s*3.27,y,-1.16),'Film gate','Spool pin').rotation.set(0,0,pi/2)
      piece(box(back,steel,.39,.53,1.69,s*3.44,y,-1.05),'Film gate','Spindle bracket')
    }
    piece(disk(back,chrome,.177,6.42,0,s*3.14,-.115),'Film gate','Guide roller').rotation.set(0,0,pi/2)
    for(const t of [-1,1])piece(disk(back,black,.242,.18,t*3.21,s*3.14,-.115),'Film gate','Roller end cap').rotation.set(0,0,pi/2)
  }
  const latch=piece(group(back,0,6.06,.07),'Back','Latch')
  latch.userData.operation='back'
  box(latch,satin,1.88,.36,.2,0,0,0)
  piece(box(latch,black,1.14,.14,.22,0,0,.01),'Back','Latch insert')
  const paper=material(0xc98336,.05,.67)
  function spool(y:number){
    const g=piece(group(back,0,y,-1.16),'Film gate','Spool shaft')
    disk(g,steel,.35,6.16,0,0,0).rotation.set(0,0,pi/2)
    box(g,dark,5.62,.124,.073,0,0,.33)
    for(const x of [-1,1]){
      piece(disk(g,black,1.14,.17,x*3.04,0,0),'Film gate','Spool flange').rotation.set(0,0,pi/2)
      piece(disk(g,steel,1.07,.06,x*2.94,0,0),'Film gate','Spool rim').rotation.set(0,0,pi/2)
      piece(box(g,brass,.1,.16,.52,x*3.04,.31,.83),'Film gate','Spool key')
    }
    const roll=disk(g,paper,1,5.82,0,0,0)
    roll.userData.debris=true
    roll.rotation.set(0,0,pi/2)
    return {g,roll}
  }
  const supply=spool(top),takeup=spool(bottom)
  const upper=piece(group(back,0,top,-1.55),'Film gate','Supply seat')
  upper.userData.operation='load'
  box(upper,black,6.21,2.16,.19,0,0,0)
  label(upper,panel(512,98,'120    /    SUPPLY',45,'#c6bba4','#151619'),4.8,.91,0,0,.105)
  // Backing paper scrolls past the fixed start dots. Offset follows the
  // winding stroke. The paper bends back from each roller to the roll.
  // The leader takes two short strokes. Each full frame then passes a
  // different printed number under the viewing cutaway.
  const span=6.48, lengthOfPaper=span*18
  const ctx=surface(320,6480)
  ctx.scale(320/512,360/574)
  const rowAt=(n:number)=>(15.5-n)*574
  ctx.fillStyle='#ecac50';ctx.fillRect(0,0,512,18*574)
  ctx.fillStyle='#4c2b18';ctx.textAlign='center'
  ctx.font='bold 104px sans-serif';ctx.fillText('120',256,rowAt(-1))
  ctx.font='bold 23px monospace';ctx.fillText('F I L M   D A Y S',256,rowAt(-1)+42)
  ctx.save()
  ctx.translate(0,rowAt(0))
  ctx.fillRect(36,-6,440,12)
  for(const s of [-1,1]){
    ctx.beginPath();ctx.moveTo(256+s*245,0);ctx.lineTo(256+s*177,-46);ctx.lineTo(256+s*177,46);ctx.fill()
  }
  ctx.font='bold 54px sans-serif';ctx.fillText('START',256,-29)
  ctx.font='bold 23px monospace';ctx.fillText('6 × 6    /    12',256,67)
  ctx.restore()
  for(let frame=1;frame<=13;frame++){
    const y=rowAt(frame)
    ctx.font='bold 108px monospace'
    ctx.fillText(frame===13?'END':String(frame),256,y+32)
    ctx.font='bold 24px monospace'
    ctx.fillText('F I L M   D A Y S',256,y-91)
    for(let k=1;k<4;k++){
      ctx.beginPath();ctx.arc(256,y+52+k*30,12-2*k,0,pi*2);ctx.fill()
    }
  }
  for(let y=0;y<18*574;y+=48)for(const x of [18,488])ctx.fillRect(x,y,6,18)
  grain(ctx,11)
  const paperMap=ink(ctx.canvas).map!
  paperMap.wrapT=T.ClampToEdgeWrapping
  const stock=material(0xffffff,0,.86)
  stock.map=paperMap
  stock.side=T.DoubleSide
  const web=group(back)
  web.userData.debris=true
  web.userData.operation='thread'
  const sheet=label(web,stock,5.78,6.28,0,0,.076)
  function end(y:number){
    const mat=stock.clone()
    mat.map=paperMap.clone()
    mat.map.needsUpdate=true
    const mesh=label(web,mat,5.78,1,0,y,0)
    return (radius:number,offset:number,show=true)=>{
      mesh.visible=show
      const depth=1.236-radius
      const height=Math.abs(y)-3.14
      mesh.position.set(0,Math.sign(y)*(3.14+height/2),.076-depth/2)
      mesh.scale.y=Math.hypot(height,depth)
      mesh.rotation.x=-Math.sign(y)*Math.atan2(depth,height)
      mat.map!.repeat.y=height/lengthOfPaper
      mat.map!.offset.y=offset+(y>0?3.14:-3.14-height)/lengthOfPaper
    }
  }
  const feedIn=end(top),feedOut=end(bottom)
  const lint=material(0xd6bc89,.12,.92)
  const flecks=[[-2.3,2.8],[2.2,2.85],[1.1,-2.83],[-3.1,.2],[3.1,-1.8],[-2.4,-2.85]].map(([x,y],i)=>{
    const speck=group(back,x!,y!,(i===3||i===4) ? .04 : -.34)
    speck.userData.debris=true
    for(let j=0;j<6;j++){
      const flake=box(speck,lint,.036,.081,.019,.092*Math.sin(j*4),.126*Math.cos(j*5),0)
      flake.userData.debris=true
      flake.rotation.z=j*1.3
    }
    return speck
  })
  function update(f:Film,m:Motion,leak:boolean,care?:CareState){
    flecks.forEach((g,i)=>g.visible=!!care?.dust&&!care.dust.includes(i)&&f.open&&f.roll==='empty')
    split.visible=leak
    hinge.rotation.x=m.door*1.645
    const fraction=m.advance/16
    const a=rollRadius(1-fraction),b=rollRadius(fraction)
    supply.g.visible=m.load>0
    supply.g.position.z=-1.16+2.4*Math.sin(pi*m.load)
    // Conservation of stock area makes the take-up grow, while angular
    // velocity for the same length of paper falls as its radius increases.
    const wound=span*(m.advance<=2?m.advance/2:m.advance-1)
    supply.g.rotation.x=-2*wound/(1.04+a)
    supply.g.userData.operation=f.roll==='loaded'?'thread':'crank'
    supply.roll.visible=m.load>0&&m.advance<16
    supply.roll.scale.set(a,1,a)
    takeup.g.visible=true
    takeup.g.position.set(0,top+(bottom-top)*m.spool,-1.16+3.15*Math.sin(pi*m.spool))
    takeup.g.rotation.x=-2*wound/(.35+b)-(f.roll==='empty'&&f.spool==='bottom'?m.crank:0)
    takeup.g.userData.operation=f.spool==='top'?'spool':f.roll==='finished'?'unload':f.roll==='loaded'?'thread':'crank'
    takeup.roll.visible=m.advance>0
    takeup.roll.scale.set(b,1,b)
    web.visible=m.load>0&&m.advance<16
    const offset=(2.5+(m.advance-2)*(m.advance<=2?.5:1))/18
    const length=.54+5.74*m.feed
    sheet.scale.y=length/6.28
    sheet.position.y=3.14-length/2
    paperMap.repeat.y=length/lengthOfPaper
    paperMap.offset.y=offset+(3.14-length)/lengthOfPaper
    feedIn(a,offset)
    feedOut(b,offset,m.feed>.99)
    web.userData.operation=f.roll==='threaded'?'crank':'thread'
  }
  return {door,update}
}
