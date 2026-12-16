import * as T from 'three'
import { add, group, box, ink, label, material, piece, type Parent } from './geometry'
import { surface } from './surface'
import { angleAt } from './drive'
import type { Handling } from './handling'

// One face for engraved numbers, graduations and the edge of the segment.
// The marks are centred at the same angles as the distance readout.
export function distancePlate(std:Parent,black:T.Material){
  const dial=piece(group(std,0,-2.24,1.33),'Focus','Distance scale')
  const sector=(r:number,inner:number,width:number,depth:number,z:number,mat:T.Material)=>{
    const shape=new T.Shape()
    const mid=1.5*Math.PI
    shape.absarc(0,0,r,mid-width,mid+width,false)
    shape.absarc(0,0,inner,mid+width,mid-width,true)
    shape.closePath()
    add(dial,new T.Mesh(new T.ExtrudeGeometry(shape,{depth,curveSegments:90,bevelThickness:.017,bevelSize:.022,bevelSegments:3}),mat),0,0,z)
  }
  sector(4.52,3.77,.704,.38,-.34,black)
  sector(4.46,3.86,.686,.03,.066,material(0x161718,.25,.4))
  const c=surface(2048)
  c.scale(2048/9.2,2048/9.2)
  c.translate(4.6,4.6)
  c.fillStyle='#e0dcc6'
  for(let i=0;i<=40;i++){
    c.save();c.rotate(-angleAt(i*2.5));c.fillRect(-.009,3.91,.018,i%5?.066:.132);c.restore()
  }
  c.font='600 43px sans-serif'
  c.textAlign='center';c.textBaseline='middle'
  for(const distance of [Infinity,30,15,10,7,6,5,4,3.5]){
    c.save()
    c.rotate(-angleAt(350/distance))
    c.translate(0,4.207)
    c.scale(.005,.005)
    c.fillStyle='#e3e5bc'
    if(distance===Infinity){
      c.strokeStyle=c.fillStyle;c.lineWidth=5
      c.beginPath();c.moveTo(0,0)
      c.bezierCurveTo(29,-35,29,35,0,0)
      c.bezierCurveTo(-29,-35,-29,35,0,0)
      c.stroke()
    }else c.fillText(String(distance),0,0)
    c.restore()
  }
  label(dial,ink(c.canvas),9.2,9.2,0,0,.117)
}

// The two masks sit inside a rounded metal lip on the top of the lens surround.
export function settingsWindow(ring:Parent,satin:T.Material,flat:T.Material){
  const bezel=piece(group(ring,0,2.307,.174),'Cover','Settings window')
  box(bezel,satin,2.06,.478,.26,0,0,0,.106)
  const displays=([-1,1] as const).map(side=>{
    const c=surface(384,144)
    const cell=group(bezel,.485*side,0,.132)
    cell.userData.handle=side<0?'speed':'aperture'
    box(cell,flat,.923,.343,.032,0,0,0,.045)
    const window=ink(c.canvas)
    label(cell,window,.845,.316,0,0,.018)
    let last=0
    return (h:Handling)=>{
      const n=side<0?h.speed:h.aperture
      if(n===last)return
      last=n
      c.clearRect(0,0,384,144)
      c.font='600 110px sans-serif';c.fillStyle='#e7e2c9';c.textAlign='center'
      c.fillText(String(n),192,111)
      window.map!.needsUpdate=true
    }
  })
  return (h:Handling)=>displays.forEach(refresh=>refresh(h))
}
