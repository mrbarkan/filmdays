import { cycleTime,screwTime } from './handling'
import { cyclesShutter,off,type Action,type Result } from './simulation'
import { seeded } from './surface'

// Short resonant impacts and longer friction strokes share one sample clock.
// Time and decay are in ms. A single buffer keeps a train of ticks in sync.
type Voice={at:number,hz:number,decay:number,level:number,rub?:boolean}
const tap=(at:number,hz=740,decay=12,level=.16):Voice=>({at,hz,decay,level})
const rub=(at:number,decay:number,hz=1350,level=.1):Voice=>({at,hz,decay,level,rub:true})
function shutter(free:boolean,delay:number){
  return [
    tap(0,1640,8,.18),tap(6,442,14,.21),tap(17,2590,7,.12),rub(2,46,3100,.13),
    ...free?[]:[rub(delay-429,315,790,.044),tap(delay-116,1120,8,.046)],
    rub(delay-27,36,2600,.12),tap(delay,1270,12,.22),tap(delay+5,318,21,.24),
    tap(delay+14,2270,11,.11),tap(delay+26,610,8,.06),
  ]
}
function crank(returning:boolean){
  const n=returning?6:13,duration=returning?201:349
  const voices=[rub(0,duration,940,.13)]
  for(let i=0;i<n;i++){
    const u=i/n
    voices.push(tap(duration*(.7*u+.3*u*u),returning?842:1150+105*Math.cos(i*4),7,i%3?.1:.15))
  }
  return [...voices,tap(duration,257,20,.24),tap(duration+9,1980,9)]
}
export function score(a:Action,{cue,state:s}:Result,motion=true):Voice[]{
  if(cue==='blocked')return [tap(0,174,19,.11),tap(17,296,8,.08)]
  if(cue==='failed'&&s.extra?.winding==='found'&&(a.type==='handle'&&a.control==='cock'||a.type==='transport'&&a.op==='crank'))
    return [rub(0,106,940),tap(18,780),tap(42,730),tap(70,680),tap(117,207,20,.2)]
  if(cyclesShutter(a,s)){
    return shutter(s.clear,cycleTime(s.handling.speed,s.clear,off(s,'lens')))
  }
  if(a.type==='handle'){
    if(a.control==='cock')return crank(false)
    if(a.control==='hood')return [tap(0,768),rub(5,136,850),tap(140,327,18,.25),tap(151,1431)]
    if(a.control==='catch')return [rub(0,52),tap(50,1370),tap(60,450)]
    if(cue==='lock')return [rub(0,36,900,.06),tap(29,a.control==='speed'?1890:2380,8),tap(34,560,12,.1)]
    if(cue==='selected')return [rub(0,66,750,.052)]
  }
  if(a.type==='edit'){
    switch(a.edit.type){
      case 'strip':case 'fit':return Array.from({length:11},(_,i)=>tap(i*22,540+((i*743)%1800),9+(i%3)*5,.075))
      case 'break':return [rub(0,48,710),tap(39,240,17,.22),tap(51,3100,13)]
      case 'replace':return [tap(0,640),tap(62,1500),tap(74,450)]
      case 'move':return a.edit.position?[rub(0,72,920),tap(77,1850),tap(85,504)]:[tap(0,430),tap(10,2160),tap(18,280)]
    }
  }
  if(a.type==='transport'){
    if(a.op==='crank')return crank(s.film.stroke==='locked')
    if(a.op==='thread')return [rub(0,285,2700,.17),rub(44,125,1680),tap(282,940)]
    if(a.op==='spool')return [tap(0,1280),tap(48,708),rub(52,143),tap(215,335),tap(230,1367)]
    if(a.op==='back'&&!s.film.open)return [rub(0,180,540),tap(182,162,22,.27),tap(201,2100),tap(210,625)]
    if(a.op==='back')return [tap(0,1930),rub(6,246,615),tap(249,198,30,.27),tap(261,598)]
    return [rub(0,211,2450,.18),tap(197,352)]
  }
  if(a.type==='rack')return [rub(0,96,s.lubricated?450:1120,s.lubricated?.052:.096)]
  if(a.type==='care'){
    if(a.tool==='air')return [rub(0,162,4500,.09)]
    if(a.tool==='brush'||a.tool==='wipe')return [rub(0,118,a.tool==='brush'?3100:1450,.09)]
    if(a.tool!=='inspect')return [tap(0,580),tap(48,1440)]
  }
  if(a.type==='wipe')return [rub(0,175,2350,.18)]
  if(a.type==='select')return [tap(0,347,11,.094),tap(15,1350,8,.074)]
  if(a.type==='use'&&cue!=='inspect'){
    if(a.part==='left'||a.part==='right'){
      const voices=[tap(0,1950)]
      const duration=motion?screwTime:242
      for(const i of [0,1]){
        const start=duration*i*.5
        for(let j=0;j<3;j++){
          const t=start+duration*(.02+j*.124)
          voices.push(rub(t,duration*.11,1520+234*j,.115),tap(t,1320,7,.074))
        }
        voices.push(tap(start+duration*.46,cue==='lock'?671:2360,16),tap(start+duration*.47,478))
      }
      return voices
    }
    if(s.tool==='replace')return [tap(0,1620),tap(44,710),tap(57,2310)]
    if(a.part==='leather')return [rub(0,295,1380,.21),rub(85,128,3300,.12),tap(293,201)]
    if(a.part==='lens')return [rub(0,199,890),tap(216,2410,27),tap(227,319,22,.22)]
    if(a.part==='detent')return [tap(0,2280,24),tap(96,3480,19,.107),tap(108,907)]
    if(s.tool==='oil')return [rub(0,130,1100),tap(127,650,9)]
  }
  if(cue==='remove'||cue==='attach')return [tap(0,550),rub(0,173),tap(194,246,25,.23),tap(208,1590)]
  if(cue==='failed')return [tap(0,224,16),tap(28,312)]
  return [tap(0,cue==='inspect'?550:1340,10,.12),tap(8,380,11,.084)]
}

// Keep the impacts on the animation clock, varying friction, damping and force.
export function variation(voices:Voice[],seed:number){
  const rand=seeded(Math.imul(seed,2654435761))
  const strength=.85+.28*rand(),pitch=.95+.1*rand()
  return voices.map(v=>({...v,hz:v.hz*(v.rub?.82+.36*rand():pitch),
    level:v.level*strength*(.89+.22*rand()),decay:v.decay*(v.rub?1:.8+.4*rand())}))
}

export function synthesize(voices:Voice[],rate:number,seed:number){
  const random=seeded(seed)
  const end=Math.max(...voices.map(v=>v.at+v.decay*(v.rub?1:6)))
  const samples=new Float32Array(Math.ceil(rate*end/1000))
  for(const {at,hz,decay,level,rub} of voices){
    const start=Math.floor(rate*at/1000),n=Math.floor(decay*rate/1000*(rub?1:6))
    let low=0,high=0
    const freq=hz*(.97+.06*random())
    const a=1-Math.exp(-6.28*freq/rate),b=1-Math.exp(-18.84*freq/rate)
    for(let j=0;j<n;j++){
      const i=start+j,t=j/rate,u=j/n,phase=6.283185*freq*t
      const noise=random()*2-1
      low+=a*(noise-low)
      high+=b*(noise-high)
      const body=.41*Math.sin(phase)+.27*Math.sin(phase*2.31)+.12*Math.sin(phase*3.78)
      const sample=rub?(high-low)*Math.sin(Math.PI*u)*(.83+.17*Math.sin(29*u)):
        Math.min(1,t*4000)*Math.exp(-6*u)*(body+1.7*(high-low)+.34*noise)
      samples[i]=samples[i]!+level*sample
    }
  }
  for(let i=0;i<samples.length;i++)samples[i]=.78*Math.tanh(samples[i]!*1.85)
  return samples
}

export function createFoley(unavailable:()=>void){
  let context:AudioContext|undefined,lastRack=-Infinity,seed=340
  const playing=new Map<AudioBufferSourceNode,string>()
  function stop(channel?:string){
    for(const [node,group] of playing)if(!channel||channel===group){
      node.stop()
      playing.delete(node)
    }
  }
  function play(voices:Voice[],channel=''){
    try{
      const ctx=context??=new AudioContext({latencyHint:'interactive'})
      if(ctx.state==='suspended')void ctx.resume().catch(unavailable)
      if(channel)stop(channel)
      const data=synthesize(variation(voices,seed),ctx.sampleRate,seed++)
      const node=ctx.createBufferSource()
      node.buffer=ctx.createBuffer(1,data.length,ctx.sampleRate)
      node.buffer.getChannelData(0).set(data)
      node.connect(ctx.destination)
      playing.set(node,channel)
      node.onended=()=>{playing.delete(node);node.disconnect()}
      node.start()
    }catch{unavailable()}
  }
  return {stop,preview:()=>play([tap(0),tap(11,390)]),
    returnTest:(free:boolean)=>play(shutter(free,cycleTime(125,free,false)),'shutter'),
    respond(a:Action,r:Result,motion:boolean){
      if(a.type==='reset'||a.type==='station'){stop();return}
      if(a.type==='tune'||a.type==='edit'&&a.edit.type==='move'&&r.cue==='blocked')return
      if(a.type==='rack'){
        if(performance.now()-lastRack<80)return
        lastRack=performance.now()
      }
      const channel=cyclesShutter(a,r.state)?'shutter':
        a.type==='use'?a.part:a.type==='select'?'tools':''
      play(score(a,r,motion),r.cue==='blocked'?'blocked':channel)
    }}
}
