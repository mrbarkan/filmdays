// Positions in front-standard coordinates. These arcs describe our game
// casting, not measurements of a particular Autocord variant.
import { angleAt,liftAt } from './drive'
import { settings,type Setting,type Handling } from './handling'

export type Track=Setting|'catch'|'lever'
export const mountY=-2.55
export const selectorRadius=2.69
export const high=.6,low=-.32
export const selectorAngle=(key:Setting,t:number)=>{
  const a=high+(low-high)*t
  return key==='speed'?Math.PI-a:a
}
export const fraction=(key:Setting,h:Handling)=>settings[key].indexOf(h[key])/(settings[key].length-1)
export const markedValue=(key:Setting,t:number)=>{
  const values=settings[key]
  return values[Math.round(Math.max(0,Math.min(1,t))*(values.length-1))]!
}

// Only the two printed scales on the annular decal accept a direct tap.
// Measure in local UV space so a mark still works at an oblique angle.
export function scaleAt(uv:{x:number,y:number}){
  const x=uv.x-.5,y=uv.y-.5
  const radius=Math.hypot(x,y),angle=Math.atan2(y,Math.abs(x))
  if(radius<.385||radius>.483||angle>high+.048||angle<low-.048)return
  return {key:x<0?'speed' as const:'aperture' as const,t:Math.max(0,Math.min(1,(high-angle)/(high-low)))}
}

export function trackPoint(key:Track,t:number):[number,number,number]{
  if(key==='lever'){
    const a=angleAt(t*100)
    return [4.63*Math.sin(a),-2.24-4.63*Math.cos(a),2.49+liftAt(t*100)]
  }
  if(key==='catch'){
    const a=t*Math.PI/2
    return [-2.95+.55*Math.sin(a),-4.34+.55*Math.cos(a),1.94]
  }
  const angle=selectorAngle(key,t)
  return [selectorRadius*Math.cos(angle),mountY+selectorRadius*Math.sin(angle),2.05]
}

// Freeze a short projected path on pointer-down. Keep the original offset
// between the cursor and grip, even at oblique angles and in the macro view.
type Pixel={x:number,y:number}
export function projectedTrack(key:Track,start:number,down:Pixel,project:(xyz:[number,number,number])=>Pixel,absolute=false){
  const at=(t:number)=>project(trackPoint(key,t))
  const grip=at(start),steps=64
  const path=Array.from({length:steps+1},(_,i)=>at(i/steps))
  return (x:number,y:number)=>{
    if(!absolute){x+=grip.x-down.x;y+=grip.y-down.y}
    let best=Infinity,value=start
    for(let i=0;i<steps;i++){
      const a=path[i]!,b=path[i+1]!,dx=b.x-a.x,dy=b.y-a.y
      const length=dx*dx+dy*dy
      if(length<1e-6)continue
      const u=Math.max(0,Math.min(1,((x-a.x)*dx+(y-a.y)*dy)/length))
      const distance=(a.x+dx*u-x)**2+(a.y+dy*u-y)**2
      if(distance<best){best=distance;value=(i+u)/steps}
    }
    return value
  }
}
