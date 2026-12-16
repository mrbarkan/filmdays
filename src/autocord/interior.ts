import * as T from 'three'
import { group, piece, box, disk, material, rim } from './geometry'

// Illustrative geometry inside the model. No dimensions or tooth counts are
// specifications for a physical camera.
export function interior(root:T.Group,black:T.Material,satin:T.Material){
  const steel=material(0x454748,.58,.46)
  const brass=material(0xca9e55,.74,.34)
  const shell=piece(group(root),'Body','Main casting')
  for(const side of [-1,1]){
    box(shell,black,.32,12.82,4.42,side*3.92,-.47,.845,.145)
    box(shell,black,7.89,.34,4.44,0,side*6.22-.47,.845,.14)
    piece(box(root,steel,.16,11.95,4.1,side*3.45,-.44,.79),'Body','Inner side wall')
  }
  piece(box(root,black,7.67,11.9,.29,0,-.46,2.925,.14),'Body','Front bulkhead')
  piece(box(root,black,7.45,.25,4.3,0,.14,.77),'Finder','Mirror box floor')
  const mirror=piece(box(root,material(0xc7d3da,1,.045),5.7,.078,5.5,0,2.84,.8),'Finder','Reflex mirror')
  mirror.rotation.x=-Math.PI/4
  for(const side of [-1,1]){
    piece(box(root,satin,.22,.18,5.6,side*2.92,2.85,.82),'Finder','Mirror clip').rotation.x=mirror.rotation.x
    piece(box(root,black,5.6,.13,3.69,0,5.48+side*.16,.78),'Finder',side<0?'Screen support':'Retaining frame')
    piece(box(root,steel,.14,5.8,4.06,side*2.97,-3.08,.72),'Body','Light tunnel wall')
  }
  // Gear wheels, bridges and axes behind the winding plate.
  const gears=group(root,-3.61,-1.06,-.72)
  gears.rotation.y=-Math.PI/2
  const train:T.Group[]=[]
  for(const [x,y,r,n] of [[0,0,1.24,36],[-1.42,-1.26,.7,20],[-1.03,-2.77,.88,25],[-1.7,-3.98,.55,16]] as const){
    const wheel=piece(group(gears,x,y,0),'Winder','Transfer wheel')
    train.push(wheel)
    disk(wheel,brass,r-.065,.132,0,0,0)
    rim(wheel,satin,r*.74,.026,0,0,.066)
    for(let i=0;i<n;i++){
      const a=i*Math.PI*2/n
      box(wheel,brass,.147,.115,.119,r*Math.cos(a),r*Math.sin(a),0,.012).rotation.z=a
    }
    piece(disk(gears,steel,.16,.29,x,y,0),'Winder','Axle')
    piece(disk(gears,satin,.22,.038,x,y,.116),'Winder','Thrust washer')
  }
  return (angle:number)=>train.forEach((wheel,i)=>{
    wheel.rotation.z=angle*(i%2?1:-1)*36/[36,20,25,16][i]!
  })
}
