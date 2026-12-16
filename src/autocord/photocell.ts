// Virtual centre sensor. All times here are microseconds, independent of
// display frames, the deliberately slowed leaf animation and audio playback.
import { speeds,apertures,type Handling } from './handling'

export type Pulse={speed:number,aperture:number,cycle:number,us:number,stall:number}
export const capacity=20
export const nominal=(speed:number)=>1_000_000/speed
export const errorPercent=(p:Pulse)=>100*(p.us/nominal(p.speed)-1)
export const deviation=(p:Pulse)=>{
  const n=errorPercent(p)
  return (n>0?'+':'')+n.toFixed(1)+'%'
}
export const effective=(p:Pulse)=>p.us>=1_000_000?(p.us/1e6).toFixed(3)+' s':
  '1/'+Number((1e6/p.us).toFixed(p.us>100_000?2:p.us>10_000?1:0))

// Game parameters, not factory tolerances. A small repeatable variation
// allows repeat shots without relying on wall time or random save state.
// A smaller iris is uncovered sooner. Keep the area of the normalized
// pulse constant as the transition changes, including at the fastest speed.
const edgeTime=(p:Pulse)=>1200*Math.sqrt(3.5/p.aperture)
const level=.63
const jitter=[-.006,.009,-.012,.005,-.003,.012]
export function measure(h:Handling,clear:boolean):Pulse{
  const {speed,cycles:cycle}=h
  const target=nominal(speed)
  const base=target*(1+jitter[cycle%jitter.length]!)
  const stall=clear?0:Math.round((target*.16+1800)*(1+jitter[(cycle+2)%jitter.length]!))
  // The integral of each smooth edge is half its duration. The partially
  // open hold adds its duration times the remaining light fraction.
  return {speed,cycle,aperture:h.aperture,us:Math.round(base+level*stall),stall}
}
export function validLog(value:unknown):boolean{
  return Array.isArray(value)&&value.length<=capacity&&value.every(p=>p&&speeds.includes(p.speed)&&apertures.includes(p.aperture)&&
    Number.isSafeInteger(p.cycle)&&p.cycle>=0&&Number.isInteger(p.us)&&p.us>=1000&&p.us<=2e6&&
    Number.isInteger(p.stall)&&p.stall>=0&&p.stall<=2e5&&p.us-level*p.stall>=edgeTime(p))
}
const smooth=(x:number)=>x*x*(3-2*x)
export const duration=(p:Pulse)=>p.us+edgeTime(p)+(1-level)*p.stall
export function lightAt(p:Pulse,t:number){
  if(t<=0||t>=duration(p))return 0
  const edge=edgeTime(p)
  if(t<edge)return smooth(t/edge)
  const close=t-(p.us-level*p.stall)
  if(close<=0)return 1
  if(!p.stall)return 1-smooth(close/edge)
  const split=edge*(1-level)
  if(close<split)return 1-(1-level)*smooth(close/split)
  if(close<split+p.stall)return level
  return level*(1-smooth((close-split-p.stall)/(edge-split)))
}

export function exportLog(log:readonly Pulse[]){
  return ['cycle,nominal_denominator,nominal_us,effective_us,error_percent,f_number',
    ...log.map(p=>[p.cycle,p.speed,nominal(p.speed).toFixed(2),p.us,errorPercent(p).toFixed(2),p.aperture].join(','))
  ].join('\r\n')+'\r\n'
}
