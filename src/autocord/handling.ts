// Workshop tests. Speeds index a deliberately slowed demonstration, never an exposure.
export const speeds=[1,2,4,8,15,30,60,125,250,500]
export const apertures=[3.5,4,5.6,8,11,16,22]
export const settings={speed:speeds,aperture:apertures}
export type Setting=keyof typeof settings
export type Control='hood'|'catch'|'cock'|'press'|Setting
export function atRest(){
  return {hood:false,locked:true,cocked:false,speed:125,aperture:8,cycles:0}
}
export type Handling=ReturnType<typeof atRest>
export const shutterDelay=(speed:number,free:boolean)=>Math.round(140+510/speed+(free?0:490))
export const speedName=(speed:number)=>speed===1?'1 s':'1/'+speed
export const controlName=(p:Control,h:Handling)=>({
  hood:h.hood?'Close finder':'Open finder',catch:h.locked?'Unlock release':'Lock release',
  cock:'Cock shutter',press:'Press release',speed:'Shutter speed',aperture:'Aperture',
})[p]
export function finderReading(position:number,focus:number,parallax:number){
  // The optical bench has a fixed target at a simulated ten feet.
  const error=Math.abs(position-35+focus)
  const blur=Math.min(12,error*.36)
  return {blur,offset:parallax*3,detail:error<2?'Sharp':error<8?'Slightly soft':'Out of focus'}
}

// Slow the open mechanism down enough to inspect the stroke and the hang-up.
// Times are illustrative. The final seat of the leaves coincides with the audio.
export const cycleTime=(speed:number,free:boolean,exposed:boolean)=>
  shutterDelay(speed,free)+(exposed?540:0)
export function leafTravel(ms:number,duration:number,free:boolean){
  if(ms<=0||ms>=duration)return 0
  const stroke=Math.min(192,(duration-(free?0:490))*.38)
  const ease=(x:number)=>x*x*(3-2*x)
  if(ms<stroke)return ease(ms/stroke)
  const remaining=duration-ms
  if(free)return remaining<stroke?ease(remaining/stroke):1
  // Drag stalls the return partway through, followed by a little slip.
  if(remaining<stroke)return .63*ease(remaining/stroke)
  return .63+.37*ease(Math.min(1,(remaining-stroke)/490))
}

export const screwTime=1320
export function screwTravel(progress:number,index:number){
  const t=Math.min(1,Math.max(0,progress*2-index))
  const lift=Math.min(1,Math.max(0,(t-.78)/.22))
  const turn=Math.min(1,t/.78)
  return {angle:turn*3*Math.PI*2,depth:turn*.206+lift*.86,scale:1-lift*lift}
}
