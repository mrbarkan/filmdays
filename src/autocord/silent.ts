import * as T from 'three'
import { add, box, disk, group, label, material, panel, piece, rim, ink } from './geometry'
import { machined, leather } from './finish'
import { coating, glassCap } from './optics'
import { surface } from './surface'
import { lettering } from './model'

// An independent 3D interpretation of the original Workshop vector drawing.
// Like FD-001, this assembly is fictional and has no real service sequence.
export function silentClickBody(){
  const root=new T.Group()
  const alloy=machined(),black=material(0x18191c,.32,.37),steel=material(0x424546,.76,.38)
  const brass=material(0xbf9459,.71,.31),red=material(0xcd4424,.21,.37)
  const hide=leather()
  const glass=material(0x21374a,.66,.08)
  piece(box(root,black,15.4,9.27,4.9,0,0,0,.6),'Body','Main casting')
  piece(box(root,alloy,15.53,2.25,5.05,0,3.58,0,.38),'Body','Top deck')
  piece(box(root,alloy,15.42,.8,4.99,0,-4.33,0,.25),'Body','Bottom plate')
  piece(box(root,steel,14.96,6.05,.28,0,-.57,-2.48,.14),'Back','Back shell')
  piece(box(root,hide,14.63,5.71,.15,0,-.57,-2.64),'Back','Rear leather')
  piece(box(root,steel,3.28,1.63,5.37,4.47,3.61,0,.16),'Finder','Finder tube')
  for(const s of [-1,1]){
    piece(box(root,glass,2.86,1.22,.15,4.47,3.61,s*2.7,.07),'Finder','Finder window')
    const wheel=piece(group(root,5.6*s,4.97,0),'Winder',s<0?'Rewind dial':'Winding dial')
    wheel.rotation.x=-Math.PI/2
    disk(wheel,black,1.22,.64,0,0,0)
    for(let j=0;j<48;j++){
      const a=j*Math.PI/24
      box(wheel,steel,.14,.105,.51,1.22*Math.cos(a),1.22*Math.sin(a),0).rotation.z=a
    }
    piece(disk(wheel,alloy,.95,.08,0,0,.33),'Winder','Dial cap')
    piece(disk(wheel,steel,.18,.08,0,0,.4),'Winder','Dial screw')
    piece(rim(root,alloy,.64,.095,s*7.8,2.17,0),'Body','Strap loop')
    const reel=piece(group(root,s*5.76,-.58,2.85),'Film gate','Reel')
    reel.rotation.x=-Math.PI/2
    disk(reel,black,.46,5.29,0,0,0)
    for(const end of [-1,1])piece(disk(reel,steel,.76,.17,0,0,end*2.58),'Film gate','Spool flange')
    const l=piece(group(root,s*5.48,-.43,4.06),'Cover',s<0?'Lock A':'Lock B')
    disk(l,alloy,.65,.17,0,0,.12)
    box(l,black,1.04,.095,.03,0,0,.21).rotation.z=.63
    piece(rim(root,steel,.76,.085,s*5.48,-.43,4.09),'Cover','Lock socket')
    label(l,panel(96,96,s<0?'A':'B',72),.61,.61,0,-1.49,-.05)
    piece(box(root,alloy,.9,.92,.1,s*7.14,2,3.98,.08),'Cover','Corner cap')
    const rail=piece(group(root,3.61*s,-1.12,2.97),'Controls','Link guide')
    box(rail,alloy,1.97,.29,.19,-.94*s,0,0)
    box(rail,alloy,.29,1.39,.19,0,-.68*s,0)
    const star=piece(group(rail,0,-1.34*s,.14),'Controls','Star wheel')
    disk(star,brass,.55,.19,0,0,0)
    for(let i=0;i<10;i++){
      const a=i*Math.PI/5
      box(star,brass,.19,.21,.16,.55*Math.cos(a),.55*Math.sin(a),0).rotation.z=a
    }
    piece(disk(star,alloy,.17,.14,0,0,.12),'Controls','Guide spindle')
    for(const y of [1.89,-3.07])piece(disk(root,alloy,.12,.19,s*7.14,y,2.59),'Body','Case pin')
  }
  piece(box(root,alloy,2.53,.45,1.78,0,4.85,0,.12),'Body','Accessory shoe')
  piece(box(root,steel,2.07,.25,1.68,0,5.17,0),'Body','Shoe insert')
  piece(disk(root,steel,.74,.23,-2.72,4.8,.71),'Controls','Plunger collar').rotation.x=0
  piece(disk(root,red,.57,.44,-2.72,5.1,.71),'Controls','Plunger').rotation.x=0
  piece(disk(root,black,.39,.18,1.99,3.6,2.53),'Controls','Lamp seat')
  piece(disk(root,red,.27,.18,1.99,3.6,2.61),'Controls','Click indicator')
  const plate=piece(box(root,black,2.39,1.04,.06,-2.8,3.58,2.55),'Body','Format plate')
  label(plate,panel(320,124,'6 × 6',72),2.35,1,0,0,.035)
  const badge=piece(group(root,-6.4,3.56,2.55),'Body','Enamel badge')
  for(const [i,color] of [0xc84929,0xf38b32,0xe8b03f,0x277764].entries())
    box(badge,material(color),.426,.84,.068,i*.43,0,0).rotation.z=-.13
  piece(box(root,alloy,8.55,5.5,.22,0,-.56,2.59),'Controls','Link housing')
  piece(box(root,black,8.02,5.12,.23,0,-.56,2.77),'Controls','Link recess')
  piece(box(root,steel,3.41,1.34,.14,0,-1.12,2.97),'Controls','Link seat')
  const link=piece(group(root,0,-1.12,3.11),'Controls','Trigger link')
  box(link,brass,3.09,.86,.19,0,0,0,.09)
  for(const x of [-1.2,1.2])piece(disk(link,alloy,.16,.131,x,0,.13),'Controls','Link pin')
  for(let i=-2;i<3;i++)box(link,steel,.045,.38,.02,i*.16,0,.1)
  piece(box(root,black,15.38,6.29,.33,0,-.63,3.73,.16),'Cover','Front cover')
  piece(box(root,hide,15.05,5.91,.1,0,-.63,3.92),'Cover','Front leather')
  const lens=piece(group(root,0,-.49,4),'Taking lens','Lens barrel')
  disk(lens,black,4,.93,0,0,.41)
  piece(rim(lens,alloy,3.92,.074,0,0,.89),'Taking lens','Barrel trim')
  for(let j=0;j<128;j++){
    const a=j*Math.PI/64
    box(lens,steel,.17,.085,.64,4*Math.cos(a),4*Math.sin(a),.5).rotation.z=a
  }
  const name=piece(group(lens,0,0,.99),'Taking lens','Engraved ring')
  disk(name,black,3.59,.24,0,0,0)
  const letters=surface(512)
  lettering(letters,'OPTICAL LENS',209,-.78,.78,21,'#e5e3db')
  lettering(letters,'60 mm  ·  1 : 8',209,4.04,2.24,22,'#e5e3db')
  label(name,ink(letters.canvas),7,7,0,0,.13)
  for(const x of [-2.98,2.98])piece(disk(lens,brass,.124,.16,x,0,1.06),'Taking lens','Ring pin')
  piece(rim(lens,steel,2.37,.13,0,0,1.22),'Taking lens','Glass retainer')
  for(let i=0;i<8;i++){
    const leaf=piece(group(lens,0,0,1.15+i*.003),'Shutter','Aperture leaf')
    leaf.rotation.z=i*Math.PI/4
    box(leaf,material(0x626469,.48,.41),1.48,.98,.035,.32,1.16,0,.016).rotation.z=-.36
  }
  piece(add(lens,new T.Mesh(glassCap(2.22,.34),coating(true,2.22,new T.Texture())),0,0,1.21),'Taking lens','Front glass')
  root.traverse(node=>{
    if(node instanceof T.Mesh&&!node.material.transparent)node.castShadow=node.receiveShadow=true
  })
  return root
}
