import { defective } from './intake'
import { foldingFinder } from './finder'
import { distancePlate, settingsWindow } from './trim'
import { shutterLeaves } from './shutter'
import { settings,screwTravel,type Setting } from './handling'
import { fraction,selectorAngle,mountY,selectorRadius,high,low } from './travel'
import { interior } from './interior'
import { piece } from './geometry'
import * as T from 'three'
import { casting, machined, leather, enamel } from './finish'
import { material, ink, panel, group, box, add, disk, rim, label, type Parent } from './geometry'
import { chamber, type Motion } from './chamber'
import { makeDrive } from './helicoid'
import { angleAt, liftAt } from './drive'
import { counter as filmCounter } from './transport'
import { surface, seeded } from './surface'
import { coating, deposits, glassCap } from './optics'
import { slots, type CameraState, type Slot } from './simulation'

const pi=Math.PI
export function lettering(ctx: CanvasRenderingContext2D, text: string, r: number, start: number, end:number, size: number, color: string){
  ctx.save()
  ctx.translate(256,256)
  ctx.fillStyle=color
  ctx.textAlign='center'
  ctx.textBaseline='middle'
  ctx.font='600 '+size+'px sans-serif'
  Array.from(text).forEach((c,i)=>{
    ctx.save()
    ctx.rotate(start+(end-start)*i/(text.length-1))
    ctx.translate(0,-r)
    if(end<start)ctx.rotate(pi)
    ctx.fillText(c,0,0)
    ctx.restore()
  })
  ctx.restore()
}
export function createBody(){
  const root=new T.Group()
  const chrome=material(0xeef2f3,.95,.165)
  const satin=machined()
  const steel=material(0x484c51,.75,.42)
  const black=enamel()
  const flat=material(0x111211,.08,.76)
  const red=new T.MeshPhysicalMaterial({color:0x971e10,roughness:.2,metalness:.18,clearcoat:.7})
  const hide=leather()
  const parts:Record<string,T.Object3D>={}
  function action(p:Parent,key:string){
    p.userData.control=key
    parts[key]=p
    return p
  }
  function screw(p:Parent,x:number,y:number,z:number,r=.12){
    const owner=p
    p=piece(group(owner),'Body','Slotted screw')
    p.userData.screw=true
    disk(p,flat,r*1.13,.016,x,y,z-.01)
    rim(p,chrome,r*.89,.011,x,y,z+.019)
    disk(p,satin,r,.045,x,y,z)
    box(p,flat,r*1.5,.035,.012,x,y,z+.025).rotation.z=x*.9
  }
  function knurl(p:Parent,r:number,length:number,z:number,n=66) {
    const ticks=new T.InstancedMesh(new T.BoxGeometry(.042,.044,length),satin,n)
    const tmp=new T.Object3D()
    for(let i=0;i<n;i++){
      const a=2*pi*i/n
      tmp.position.set(Math.cos(a)*r,Math.sin(a)*r,z)
      tmp.rotation.z=a;tmp.updateMatrix()
      ticks.setMatrixAt(i,tmp.matrix)
    }
    p.add(ticks)
  }

  const turnGears=interior(root,black,satin)
  const filmPath=chamber(root,black,satin,chrome)
  piece(box(root,black,8.32,.45,7.75,0,-6.8,-.74,.2),'Body','Base plate')
  piece(box(root,chrome,8.29,.09,7.48,0,5.68,-.65),'Body','Top trim')
  piece(box(root,black,8.25,.65,7.58,0,5.98,-.65,.18),'Body','Top casting')
  const rear=filmPath.door
  piece(box(rear,hide,7.43,11.85,.09,0,0,0,.03),'Back','Rear leather')
  piece(disk(rear,chrome,1.39,.12,0,.48,.1),'Back','Dial bezel')
  piece(disk(rear,black,1.28,.1,0,.48,.19),'Back','Film reminder scale')
  const reminder=surface(512)
  lettering(reminder,'25  50  100  200  400  800',192,-2.6,2.6,40,'#e5dbbf')
  piece(label(rear,ink(reminder.canvas),2.48,2.48,0,.48,.245),'Back','Scale lettering')
  piece(disk(rear,satin,.76,.18,0,.48,.29),'Back','Reminder knob')
  piece(label(rear,panel(256,112,'ASA',64),.96,.42,0,.48,.39),'Back','Knob lettering')
  label(rear,panel(640,94,'FILM DAYS    •    120    •    6 × 6',36),4,.63,0,-4.65,.055)
  const bottom=piece(group(root,0,-7.03,-.75),'Body','Tripod mount')
  bottom.rotation.x=pi/2
  disk(bottom,satin,1.65,.13,0,0,0)
  piece(disk(bottom,flat,.45,.1,0,0,.055),'Body','Thread insert')
  piece(rim(bottom,chrome,.48,.065,0,0,.1),'Body','Socket collar')
  const scuff=surface(512,860)
  const rand=seeded(66)
  for(let j=0;j<12000;j++){
    scuff.fillStyle=j%2?'#d8baa01c':'#17090454'
    scuff.fillRect(rand()*512,rand()*860,rand()*4,rand()*3)
  }
  for(const [x,y] of [[15,129],[474,490],[40,603],[374,731],[290,120]] as const){
    scuff.beginPath();scuff.moveTo(x,y)
    for(let i=0;i<12;i++)scuff.lineTo(x+i*(x>330?-10:10)+rand()*11,y+rand()*22+i*8)
    scuff.lineWidth=7;scuff.strokeStyle='#1c0f09';scuff.stroke()
    scuff.lineWidth=1.4;scuff.strokeStyle='#c0a486';scuff.stroke()
  }

  for(const s of [-1,1]){
    const side=piece(group(root,s*4.1,-.51,-.65),'Body','Side plate')
    side.rotation.y=s*pi/2
    box(side,satin,7.36,12.28,.16,0,0,0,.08)
    piece(box(side,hide,7.07,11.99,.15,0,0,.055,.075),'Body','Side leather')
    piece(box(side,satin,3.7,1.14,.17,-s*1.33,5.45,.23,.15),'Body','Strap bracket')
    piece(disk(side,chrome,.56,.46,-s*1.35,5.46,.46),'Body','Strap lug')
    piece(disk(side,flat,.26,.03,-s*1.35,5.46,.7),'Body','Lug cap')
    for(const t of [-1,1]){
      screw(side,-s*1.33+t*1.35,5.45,.33,.18)
      screw(side,t*2.99,-5.52,.16)
      piece(box(bottom,black,.6,.64,.27,s*3.2,t*2.9,.06,.12),'Body','Foot')
    }
    if(s===1){
      for(const y of [-4.95,3.29]){
        const col=y<0?-1.03:2.2
        piece(disk(side,black,.9,.28,col,y,.28),'Back','Spool knob seat')
        piece(disk(side,satin,.76,.65,col,y,.71),'Back','Spool knob')
        piece(rim(side,chrome,.67,.075,col,y,1.04),'Back','Knob rim')
        piece(disk(side,black,.51,.02,col,y,1.05),'Back','Knob cap')
        const dial=piece(group(side,col,y,.72),'Back','Knob grip')
        knurl(dial,.77,.51,0,60)
      }
      piece(box(side,satin,2.1,2.24,.2,-2.37,2.95,.29),'Body','Accessory shoe')
      for(const y of [1.98,3.92])piece(box(side,chrome,2.18,.34,.36,-2.37,y,.49),'Body','Shoe rail')
      screw(side,-2.37,2.95,.43,.22)
    }
  }
  const side=piece(group(root,-4.26,-1.06,-.72),'Winder','Crank scale')
  side.rotation.y=-pi/2
  piece(disk(side,black,2.84,.24,0,0,.1),'Winder','Crank base')
  piece(rim(side,chrome,2.62,.045,0,0,.25),'Winder','Outer bezel')
  piece(disk(side,satin,1.5,.08,0,0,.27),'Winder','Hub plate')
  piece(disk(side,black,1.17,.1,0,0,.33),'Winder','Hub insert')
  const scale=surface(512)
  lettering(scale,'1    2    3    4    5    6    7    8    9    10    11    12',132,-2.85,2.85,15,'#171614')
  lettering(scale,'22  16  11  8  5.6  4  3.5  4  5.6  8  11  16  22',191,4.36,1.92,16,'#f5ead8')
  scale.strokeStyle='#e7dfcf';scale.lineWidth=4;scale.beginPath();scale.arc(256,256,206,-pi,-.18);scale.stroke()
  label(side,ink(scale.canvas),5.33,5.33,0,0,.39)
  for(const a of [-1,1]){
    scale.beginPath();scale.arc(256,256,221,-pi*.5,a>0?-.17:-pi+.17,a<0);scale.stroke()
    scale.beginPath();scale.moveTo(256+a*205,217);scale.lineTo(256+a*232,217);scale.lineTo(256+a*220,241)
    scale.fillStyle='#f4ecdc';scale.fill()
  }
  for(let i=0;i<23;i++){
    scale.save();scale.translate(256,256);scale.rotate(-1.06+i*.096)
    scale.fillStyle='#ddd6bf';scale.fillRect(0,148,1.6,i%2?9:19);scale.restore()
  }
  piece(rim(side,chrome,1.58,.048,0,0,.365),'Winder','Hub trim')
  const crank=piece(group(side,0,0,.5),'Winder','Crank grip')
  parts.crank=crank
  crank.userData.operation='crank'
  crank.userData.handle='cock'
  piece(disk(crank,chrome,.94,.44,0,0,0),'Winder','Crank hub')
  const arm=piece(box(crank,satin,.56,4.49,.31,0,2.2,0,.135),'Winder','Winding arm')
  piece(disk(crank,satin,.45,.32,0,4.42,0),'Winder','Grip pivot')
  disk(crank,chrome,.48,.85,0,4.42,.52)
  knurl(group(crank,0,4.42,0),.48,.74,.5,40)
  const cap=piece(group(crank),'Winder','Hub cap')
  disk(cap,satin,.68,.22,0,0,.29)
  rim(cap,chrome,.645,.037,0,0,.376)
  rim(cap,steel,.541,.014,0,0,.4)
  rim(cap,satin,.515,.009,0,0,.4)
  rim(crank,chrome,.439,.036,0,4.42,.933)
  disk(crank,satin,.397,.022,0,4.42,.947)
  rim(crank,steel,.206,.011,0,4.42,.956)
  for(const x of [-.33,.33])piece(disk(crank,flat,.047,.02,x,0,.41),'Winder','Hub pin')
  piece(box(side,satin,.8,1.67,.16,3,-5.15,-.02,.18),'Winder','Crank rest')
  for(const y of [-4.6,-5.39])screw(side,3,y,.09,.21)
  piece(disk(side,chrome,.32,.24,3,-5.89,.14),'Winder','Rest pin')
  for(const [x,y] of [[-2.17,2.33],[1.94,-2.55]] as const){
    piece(disk(side,satin,.36,.17,x,y,.03),'Winder','Drive washer')
    screw(side,x,y,.13,.19)
  }
  piece(disk(side,satin,.54,.13,2.17,3.03,.12),'Winder','Counter bezel')
  piece(disk(side,flat,.397,.15,2.17,3.03,.15),'Winder','Frame counter')
  const flag=piece(group(side,1.13,3.37,.21),'Winder','Interlock window')
  flag.userData.operation='release'
  disk(flag,satin,.198,.087,0,0,0)
  const loaded=piece(disk(flag,flat,.139,.05,0,0,.05),'Winder','Indicator flag')
  const counter=surface(128)
  const countMat=ink(counter.canvas)
  piece(label(side,countMat,.62,.62,2.17,3.03,.24),'Winder','Counter lettering')

  // Fixed fascia and hinged hood.
  piece(box(root,black,8.13,2.25,.88,0,5.65,3.15,.34),'Finder','Finder fascia')
  piece(box(root,chrome,7.68,1.82,.32,0,5.71,3.54,.16),'Finder','Badge surround')
  piece(box(root,black,7.56,1.68,.29,0,5.71,3.61,.14),'Finder','Nameplate')
  // Plain lettering on a chamfered enamel plaque, no logo artwork.
  const badge=surface(1200,260)
  const reflection=badge.createLinearGradient(0,0,490,260)
  reflection.addColorStop(0,'#e4edff38')
  reflection.addColorStop(.49,'#e4edff02')
  reflection.addColorStop(.58,'#e4edff10')
  reflection.addColorStop(.95,'#e4edff00')
  badge.fillStyle=reflection
  badge.beginPath();badge.roundRect(2,3,1196,254,40);badge.fill()
  badge.shadowColor='#000';badge.shadowBlur=5;badge.shadowOffsetY=4
  badge.strokeStyle='#c2c0b5';badge.lineWidth=9
  badge.beginPath();badge.roundRect(15,19,1170,222,110);badge.stroke()
  badge.font='500 134px sans-serif';badge.textAlign='center';badge.fillStyle='#eeeadd'
  badge.fillText('A U T O C O R D',600,178)
  badge.shadowBlur=0;badge.shadowOffsetY=0
  badge.globalCompositeOperation='source-atop'
  for(let i=0;i<1700;i++){
    badge.fillStyle=i%2?'#09080857':'#fff8ed26'
    badge.fillRect(rand()*1200,rand()*260,1+rand()*2,1+rand()*2)
  }
  piece(label(root,ink(badge.canvas),7.28,1.57,0,5.71,3.767),'Finder','Nameplate lettering')
  for(const x of [-1,1])for(const i of [0,1])piece(box(root,chrome,1.03-i*.48,.09,.05,x*(3.25+i*.22),-6.47+i*.32,3.098),'Body','Edge trim')
  const updateHood=foldingFinder(root,black,hide,satin,flat)

  const brass=satin.clone()
  brass.onBeforeCompile=satin.onBeforeCompile
  brass.color.setHex(0xc7964a)
  const std=group(root,0,0,3.1)
  const upper=1.92, lower=mountY, mid=-.72
  function plate(parent:Parent,m:T.Material,w:number,h:number,d:number,z:number,holes:number[][]=[]){
    return add(parent,new T.Mesh(casting(w,h,d,holes),m),0,mid,z)
  }
  function arc(parent:Parent,m:T.Material,r:number,width:number,depth:number,angle:number,length:number,z:number){
    const shape=new T.Shape()
    shape.absarc(0,0,r,angle,angle+length,false)
    shape.absarc(0,0,r-width,angle+length,angle,true)
    shape.closePath()
    const bevel=Math.min(.013,width*.09,depth*.18)
    const geom=new T.ExtrudeGeometry(shape,{depth,curveSegments:56,bevelEnabled:width>.08&&length<2*pi,bevelThickness:bevel,bevelSize:bevel,bevelSegments:3})
    return add(parent,new T.Mesh(geom,m),0,0,z)
  }
  // Both optical axes stay on the standard when the decorative cover lifts.
  const carrier=group(std)
  piece(plate(carrier,black,7.77,10.9,.53,.02,[[0,lower-mid,2.84]]),'Focus','Carrier casting')
  piece(plate(carrier,steel,7.47,10.6,.06,.56,[[0,lower-mid,2.84]]),'Focus','Carrier plate')
  const cut=group(std)
  cut.userData.cut=true
  box(cut,steel,7.37,4.15,.54,0,2.57,.28,.23)
  box(cut,black,2.37,1.41,.56,0,.12,.39)
  box(cut,steel,1.02,5.65,.51,-3.22,-2.31,.26,.13)
  // Stationary seat, guide pins and upper barrel remain on the body.
  const fixed=piece(group(root,0,lower,3.09),'Focus','Fixed seat')
  arc(fixed,steel,3.04,.39,.23,0,2*pi,0)
  piece(rim(fixed,satin,2.83,.069,0,0,.21),'Focus','Seat collar')
  piece(disk(root,black,1.86,1.62,0,upper,3.51),'Focus','Upper barrel')
  for(const x of [-1,1]){
    // Stop inside the carrier at infinity. The sleeve extends back to
    // keep the pin engaged even at full focus travel.
    piece(disk(root,chrome,.11,1.16,x*3.28,1.6,3.515),'Focus','Upper guide pin')
    piece(disk(fixed,satin,.113,1.21,x*3.17,-.93,.51),'Focus','Lower guide pin')
    piece(disk(fixed,steel,.21,.26,x*3.17,-.93,.11),'Focus','Guide bush')
  }
  // Bridge the controls to the carrier on either side of the cutaway.
  for(const x of [-1,1]){
    piece(box(cut,steel,.59,1.4,.72,x*3.19,-3.81,.6,.1),'Focus','Guide bridge')
    piece(box(cut,black,.68,1.06,.86,x*2.98,-4.34,1.12,.1),'Focus','Control support')
    piece(disk(cut,steel,.37,.69,x*3.17,-3.48,.59),'Focus','Bridge bush')
    screw(cut,x*3.17,-3.48,.95,.175)
    piece(box(cut,steel,.47,1.28,.64,x*2.56,-4.96,1.14,.09),'Focus','Brace').rotation.z=-x*.49
    piece(disk(cut,steel,.22,.595,x*3.28,1.6,.3975),'Focus','Upper bush')
    screw(cut,x*3.28,1.6,.72,.14)
  }
  const bare=piece(group(carrier),'Focus','Guide supports')
  bare.userData.always=true
  for(const x of [-1,1]){
    piece(box(bare,black,.14,7.86,.14,x*3.26,-.68,.69),'Focus','Guide rail')
    for(const y of [-3.93,.32,3.15])screw(bare,x*3.26,y,.79,.11)
  }
  const helicoid=action(group(std,0,lower,.68),'helicoid')
  helicoid.userData.family='Focus'
  const turnDrive=makeDrive(helicoid,brass,steel,satin)
  const drive=piece(arc(helicoid,brass,2.94,.34,.11,.17,.7,.25),'Focus','Drive sector')
  for(const a of [.23,.8])screw(helicoid,2.79*Math.cos(a),2.79*Math.sin(a),.37,.09)

  // A condensed service view with overlapping leaves, stacked rings and a
  // separate click mechanism. Shapes and access boundaries are illustrative.
  const shutter=piece(action(group(std,0,lower,.81),'shutter'),'Shutter','Shutter body')
  disk(shutter,black,2.48,.22,0,0,.11)
  piece(rim(shutter,satin,2.4,.06,0,0,.28),'Shutter','Shutter rim')
  piece(disk(shutter,steel,2.3,.15,0,0,.26),'Shutter','Timing plate')
  for(const [start,length] of [[-.54,1.66],[1.22,1.1],[2.59,1.75],[4.49,1.12]] as const){
    piece(arc(shutter,brass,2.22,.67,.095,start,length,.35),'Shutter','Timing sector')
    piece(arc(shutter,satin,2.09,.084,.022,start+.18,length*.66,.455),'Shutter','Sector guide')
    for(const a of [start+.12,start+length-.12])screw(shutter,1.94*Math.cos(a),1.94*Math.sin(a),.47,.115)
  }
  const timing:T.Group[]=[]
  for(let i=0;i<3;i++){
    const gear=piece(group(shutter,1.54+i*.18,-1.17+i*.42,.5),'Shutter','Timing wheel')
    timing.push(gear)
    const r=.31-i*.04
    disk(gear,brass,r,.11,0,0,0)
    rim(gear,steel,r*.74,.012,0,0,.06)
    for(let j=0;j<4;j++){
      const a=j*pi/2+.42
      disk(gear,black,r*.105,.02,r*.54*Math.sin(a),r*.54*Math.cos(a),.06)
    }
    for(let j=0;j<15;j++){
      const a=j*2*pi/15
      box(gear,brass,.055,.09,.09,r*Math.sin(a),r*Math.cos(a),0).rotation.z=-a
    }
    screw(gear,0,0,.08,.1)
  }
  // Retainer, spring wire and stepped seat around the timing train.
  piece(box(shutter,satin,.16,1.47,.062,1.76,-.77,.58),'Shutter','Gear retainer').rotation.z=-.46
  for(const [x,y] of [[1.46,-1.36],[2.08,-.14]] as const)screw(shutter,x,y,.626,.08)
  piece(arc(shutter,chrome,1.73,.031,.025,1.26,1.19,.48),'Shutter','Return wire')
  for(const a of [1.26,2.45])piece(disk(shutter,satin,.067,.125,1.72*Math.cos(a),1.72*Math.sin(a),.48),'Shutter','Wire post')
  for(const a of [3,3.26,3.53,4.17,5.1]){
    const x=1.83*Math.cos(a),y=1.83*Math.sin(a)
    piece(disk(shutter,flat,.062,.04,x,y,.46),'Shutter','Locator pin')
    piece(rim(shutter,chrome,.072,.009,x,y,.486),'Shutter','Pin bush')
  }
  const detent=piece(action(group(std,-1.55,lower+1.27,1.36),'detent'),'Shutter','Detent bracket')
  detent.rotation.z=.62
  box(detent,steel,.97,.42,.14,0,0,0,.06)
  piece(disk(detent,brass,.26,.16,-.45,0,.08),'Shutter','Detent seat')
  screw(detent,-.45,0,.17,.125)
  const spring=piece(group(detent,.06,0,.18),'Shutter','Detent spring')
  for(let i=0;i<9;i++)rim(spring,chrome,.127,.026,-.22+i*.073,0,0).rotation.y=pi/2
  piece(box(spring,brass,.46,.16,.15,.5,0,0),'Shutter','Index pin')
  piece(disk(shutter,black,1.5,.22,0,0,.45),'Shutter','Blade housing')
  for(let i=0;i<5;i++)piece(rim(shutter,i===4?satin:steel,1.49-i*.032,.025,0,0,.57+i*.016),'Shutter','Blade spacer')
  piece(disk(shutter,material(0x05080c,.32,.4),1.35,.03,0,0,.571),'Shutter','Rear mask')
  const sweep=shutterLeaves(shutter)
  const board=piece(action(group(std),'board'),'Cover','Front cover')
  const cutouts=[[0,upper-mid,1.91],[0,lower-mid,2.38]]
  plate(board,black,7.68,10.82,.16,1,cutouts)
  // Return the cover edges to the carrier so the guide channel is enclosed.
  for(const side of [-1,1])box(board,black,.18,9.45,.42,side*3.69,mid,.82,.045)
  piece(plate(board,satin,7.51,10.64,.065,1.16,cutouts),'Cover','Fascia plate')
  const leatherPanel=piece(action(group(std),'leather'),'Cover','Front leather')
  const leatherGeo=casting(7.09,10.22,.141,cutouts)
  add(leatherPanel,new T.Mesh(leatherGeo,hide),0,mid,1.251)
  // Contact shade where the raised bezels overhang the leather.
  for(const [y,r] of [[upper,2.27],[lower,2.62]] as const){
    const v=430-(y-mid)*860/10.22
    scuff.save()
    scuff.translate(258,v+4);scuff.scale(512/7.09,860/10.22)
    const shade=scuff.createRadialGradient(0,0,r-.16,0,0,r+.4)
    shade.addColorStop(0,'#060503ee');shade.addColorStop(.36,'#07050796');shade.addColorStop(1,'#08090a00')
    scuff.fillStyle=shade;scuff.fillRect(-3.5,-3.5,7,7)
    scuff.restore()
  }
  const leatherWear=ink(scuff.canvas)
  leatherWear.depthWrite=false
  const cracks=add(leatherPanel,new T.Mesh(leatherGeo,leatherWear),0,mid,1.255)
  cracks.userData.debris=true
  const helix=Array.from({length:145},(_,i)=>{
    const t=i/144,angle=2*Math.PI*6*t
    return new T.Vector3(.076*Math.cos(angle),.076*Math.sin(angle),-.477+.412*t)
  })
  let wrongHead:T.Group
  const thread=new T.TubeGeometry(new T.CatmullRomCurve3(helix),144,.014,6)
  for(const sign of [-1,1]){
    const bank=action(group(std,sign*3.08,3.03,1.26),sign<0?'left':'right')
    bank.userData.family='Cover'
    for(const y of [0,-6.22]){
      piece(disk(board,flat,.19,.033,sign*3.08,3.03+y,1.245),'Cover','Fastener seat')
      const fastener=group(bank,0,y,.018)
      screw(fastener,0,0,0,.16)
      const head=fastener.children[0]!
      if(sign<0&&y===0){
        wrongHead=group(head)
        wrongHead.userData.debris=wrongHead.userData.mismatch=true
        disk(wrongHead,brass,.194,.07,0,0,.063)
        rim(wrongHead,brass,.177,.012,0,0,.1)
        box(wrongHead,flat,.3,.045,.01,0,0,.101)
      }
      disk(head,material(0x969aa1,.68,.42),.074,.47,0,0,-.255)
      add(head,new T.Mesh(thread,satin),0,0,0)
    }
  }

  // Bright connected bezel with two unequal bayonet seats and a narrow waist.
  const waist=new T.Shape()
  waist.moveTo(-1.97,.87);waist.bezierCurveTo(-1.43,.19,-1.45,-.28,-2.08,-1.09)
  waist.lineTo(2.08,-1.09);waist.bezierCurveTo(1.45,-.28,1.43,.19,1.97,.87)
  waist.closePath()
  piece(add(board,new T.Mesh(new T.ExtrudeGeometry(waist,{depth:.12,bevelSize:.04,bevelThickness:.02}),satin),0,0,1.58),'Cover','Bridge bezel')
  const residueMap=deposits()
  const cleaningGlass=new T.Scene()
  let takingGlass:T.ShaderMaterial
  let updateSettings:ReturnType<typeof settingsWindow>
  for(const top of [true,false]){
    const y=top?upper:lower
    const ring=piece(group(board,0,y,1.4),'Cover','Lens surround')
    const r=top?2.17:2.51
    piece(arc(ring,black,r+.105,r-1.67,.19,0,2*pi,.012),'Cover','Mount base')
    piece(rim(ring,chrome,r,.034,0,0,.211),'Cover','Mount trim')
    arc(ring,satin,r-.075,r-1.8,.08,0,2*pi,.21)
    piece(rim(ring,chrome,r-.088,.018,0,0,.284),'Cover','Inner trim')
    if(top)updateSettings=settingsWindow(ring,satin,flat)
    else{
      const ctx=surface(1024)
      ctx.scale(2,2)
      // The slot, engraved ticks, handle and pick path share the same arc.
      for(const key of ['speed','aperture'] as const){
        const angle=key==='speed'?pi-high:low
        const rail=arc(ring,satin,selectorRadius+.115,.23,.32,angle-.046,high-low+.092,-.075)
        const slot=arc(ring,flat,selectorRadius+.061,.122,.014,angle-.025,high-low+.05,.248)
        for(const mesh of [rail,slot]){
          mesh.userData.handle=key
          mesh.userData.track=true
        }
        const marks=settings[key]
        ctx.save()
        ctx.translate(256,256)
        ctx.fillStyle='#191b1a'
        ctx.font='bold 13px sans-serif'
        ctx.textAlign='center'
        ctx.textBaseline='middle'
        marks.forEach((n,i)=>{
          const a=selectorAngle(key,i/(marks.length-1))
          ctx.save()
          ctx.rotate(-a)
          ctx.fillRect(234,-1,8,2)
          ctx.translate(219,0)
          ctx.rotate(a)
          ctx.fillText(String(n),0,0)
          ctx.restore()
        })
        ctx.restore()
      }
      lettering(ctx,'CITIZEN – MVL',224,3.90,2.39,16,'#201f1c')
      label(ring,ink(ctx.canvas),r*2,r*2,0,0,.299).userData.scaleMarks=true
    }
    const cell=piece(action(group(std,0,y,1.04),top?'viewing':'lens'),top?'Viewing lens':'Taking lens','Lens barrel')
    const family=top?'Viewing lens':'Taking lens'
    arc(cell,flat,1.77,.47,.72,0,2*pi,-.01)
    piece(arc(cell,black,1.31,.32,.31,0,2*pi,.31),family,'Inner barrel')
    piece(rim(cell,steel,1.035,.042,0,0,.594),family,'Element spacer')
    piece(disk(cell,material(0x1d2431,.75,.1),1.048,.11,0,0,.52),family,'Rear element')
    piece(arc(cell,flat,1.31,.25,.07,0,2*pi,.645),family,'Retaining seat')
    knurl(cell,1.755,.13,.58,114)
    const radius=top?1.22:1.118
    piece(arc(cell,chrome,1.78,.15,.14,0,2*pi,.685),top?'Viewing lens':'Taking lens','Bayonet ring')
    piece(rim(cell,satin,1.715,.055,0,0,.827),top?'Viewing lens':'Taking lens','Mount collar')
    const bezel=piece(group(cell),family,'Engraved ring')
    arc(bezel,black,1.65,1.65-radius,.152,0,2*pi,.70)
    rim(bezel,steel,1.627,.012,0,0,.852)
    rim(bezel,flat,1.59,.01,0,0,.85)
    rim(bezel,steel,radius+.091,.009,0,0,.854)
    for(const sign of [-1,1])box(bezel,flat,.136,.046,.014,sign*(radius+.186),0,.858,.004)
    for(let i=0;i<3;i++)piece(arc(cell,satin,1.78,.161,.08,i*pi*2/3+.36,.82,.835),top?'Viewing lens':'Taking lens','Bayonet lug')
    const type=surface(1024)
    type.scale(2,2)
    const engraving=top?225:218
    lettering(type,top?'VIEWING  ·  75 mm':'TAKING  ·  75 mm',engraving,-1.22,1.22,23,'#efe9d6')
    lettering(type,top?'1 : 3.2':'1 : 3.5',engraving,3.62,2.66,22,'#efe9d6')
    piece(label(cell,ink(type.canvas),3.25,3.25,0,0,.864),top?'Viewing lens':'Taking lens','Ring lettering')
    piece(rim(cell,steel,radius+.056,.019,0,0,.854),top?'Viewing lens':'Taking lens','Glass retainer')
    piece(rim(cell,flat,radius+.012,.028,0,0,.832),top?'Viewing lens':'Taking lens','Spacer ring')
    piece(rim(cell,steel,radius+.012,.012,0,0,.76),top?'Viewing lens':'Taking lens','Inner lip')
    const glass=piece(add(cell,new T.Mesh(glassCap(radius,top?.212:.154),coating(top,radius,residueMap.map)),0,0,.737),top?'Viewing lens':'Taking lens','Front glass')
    if(!top){
      // Share geometry, coating and the live dirt map with the cleaning dialog.
      takingGlass=glass.material
      const closeup=glass.clone()
      closeup.position.set(0,0,0)
      closeup.scale.setScalar(1/radius)
      cleaningGlass.add(closeup)
    }
  }
  const selectors={} as Record<Setting,T.Group>
  for(const s of [-1,1]){
    const key=s<0?'speed':'aperture'
    const pivot=group(board,0,lower,1.79)
    selectors[key]=pivot
    pivot.userData.handle=key
    const lever=piece(group(pivot,selectorRadius,0,0),'Controls','Setting lever')
    box(lever,satin,.47,.195,.072,-.155,0,-.042,.026)
    box(lever,red,.125,.044,.012,-.321,0,0,.005)
    disk(lever,steel,.092,.17,0,0,-.093)
    disk(lever,chrome,.259,.3,0,0,.12)
    rim(lever,satin,.225,.026,0,0,.265)
    rim(lever,steel,.174,.013,0,0,.285)
    knurl(lever,.25,.25,.12,28)
    const stud=piece(group(lever,0,0,.284),'Controls','Lever cap')
    add(stud,new T.Mesh(new T.SphereGeometry(.17,40,16),s<0?red:satin),0,0,0).scale.z=.24
  }
  // Flush witness marks are stationary, unlike the two knurled controls.
  for(const x of [-1.85,1.85]){
    const dot=piece(group(board,x,-3.98,1.696),'Cover','Index socket')
    dot.userData.fixed=true
    rim(dot,steel,.076,.012,0,0,0)
    disk(dot,flat,.076,.014,0,0,0)
    piece(disk(dot,satin,.057,.009,0,0,.008),'Cover','Index dot')
  }
  const fire=piece(group(std,-2.95,-4.34,1.44),'Controls','Release barrel')
  disk(fire,chrome,.54,.47,0,0,.17)
  knurl(fire,.53,.27,.23,48)
  const collar=piece(group(fire,0,0,.412),'Controls','Release lock')
  collar.userData.handle='catch'
  rim(collar,black,.467,.073,0,0,0)
  box(collar,chrome,.19,.245,.15,0,.551,0,.041)
  box(collar,red,.075,.112,.018,0,.56,.083)
  fire.userData.handle='catch'
  disk(fire,red,.037,.016,0,.391,.54)
  const release=piece(group(fire,0,0,.473),'Controls','Release button')
  release.userData.handle='press'
  rim(release,chrome,.346,.018,0,0,.113)
  rim(release,steel,.149,.012,0,0,.126)
  disk(release,satin,.355,.243,0,0,0)
  piece(disk(release,flat,.14,.032,0,0,.125),'Controls','Release insert')
  const socket=piece(group(std,2.95,-4.34,1.55),'Controls','Flash socket')
  disk(socket,chrome,.51,.35,0,0,0)
  rim(socket,satin,.477,.031,0,0,.16)
  rim(socket,steel,.39,.018,0,0,.175)
  piece(disk(std,black,.392,.15,2.95,-4.34,1.685),'Controls','Insulator')
  piece(rim(std,brass,.15,.039,2.95,-4.34,1.77),'Controls','Contact collar')
  distancePlate(std,black)
  const focus=piece(action(group(std,0,-2.24,1.4),'lever'),'Focus','Lever grip')
  piece(disk(focus,steel,.164,.88,0,-3.67,.032),'Focus','Lever pivot')
  piece(box(focus,chrome,.202,1.04,.22,0,-4.12,.45),'Focus','Focus arm')
  rim(focus,chrome,.298,.029,0,-4.63,1.082)
  disk(focus,chrome,.342,.83,0,-4.63,.66)
  knurl(group(focus,0,-4.63,0),.336,.62,.61,36)
  piece(disk(focus,satin,.286,.075,0,-4.63,1.09),'Focus','Grip cap')
  box(focus,steel,.143,.36,.55,0,-3.89,.79,.035)
  box(focus,red,.038,.234,.015,0,-3.886,1.08,.007)
  counter.fillStyle='#fff';counter.font='bold 80px monospace';counter.textAlign='center'
  let lastCounter=''
  crank.rotation.z=.35
  const rests=new Map(slots.map(id=>[id,parts[id]!.position.clone()]))
  function update(s:CameraState, press:number, travel:Record<Slot,number>,cycle:number,m:Motion,cutaway:boolean,showPath:boolean,opening=0,controls={speed:fraction('speed',s.handling),aperture:fraction('aperture',s.handling),catch:Number(!s.handling.locked)}) {
    const h=s.handling
    updateHood(s,opening)
    updateSettings(h)
    takingGlass.uniforms.opening!.value=cycle*Math.sqrt(3.5/h.aperture)
    collar.rotation.z=-controls.catch*pi/2
    release.position.z=.473-press*.125
    for(const key of ['speed','aperture'] as const)selectors[key].rotation.z=selectorAngle(key,controls[key])
    spring.rotation.z=s.renewed.includes('detent')?0:-.8
    spring.scale.x=s.renewed.includes('detent')?1:.53
    sweep(cycle,s.clear)
    drive.material=s.lubricated?chrome:brass
    wrongHead.visible=!!s.extra?.mismatch
    arm.material=defective(s.extra?.winding)?steel:satin
    cracks.visible=!s.renewed.includes('leather')
    residueMap.update(s.cleaned)
    timing.forEach((gear,i)=>gear.rotation.z=cycle*(i%2?-1:1)*(1+i*.3))
    for(const id of slots){
      const item=parts[id]!
      const t=travel[id]
      item.position.copy(rests.get(id)!)
      item.visible=t<1
      if(id==='left'||id==='right'){
        item.children.forEach((fastener,i)=>{
          const pose=screwTravel(t,i)
          fastener.rotation.z=pose.angle
          fastener.position.z=.018+pose.depth
          fastener.scale.setScalar(pose.scale)
        })
        continue
      }
      item.position.z+=t*4
      item.position.y+=t*.8
      item.rotation.z=(id==='detent'?.62:0)+t*(id==='lens'?1.45:.13)
      item.scale.setScalar(1-.98*t*t)
    }
    bare.visible=travel.board>0
    const section=s.station==='drive'&&cutaway
    cut.visible=section||(s.station!=='drive'&&travel.lens===1)
    carrier.visible=!cut.visible
    if(section){
      for(const id of ['board','leather','lens','left','right'])parts[id]!.visible=false
    }
    std.position.z=3.17+liftAt(m.lever)
    focus.rotation.z=angleAt(m.lever)
    turnDrive(focus.rotation.z,s.lubricated)
    turnGears(m.crank)
    crank.rotation.z=.35-m.crank
    loaded.material=s.film.stroke==='free'?flat:red
    filmPath.door.visible=!showPath
    filmPath.update(s.film,m,defective(s.extra?.seal),s.care)
    const reading=filmCounter(s.film)
    if(reading!==lastCounter){
      counter.clearRect(0,0,128,128)
      counter.fillText(reading,64,92)
      countMat.map!.needsUpdate=true
      lastCounter=reading
    }
    fire.position.z=1.44
  }
  return {root,parts,update,cleaningGlass}
}
