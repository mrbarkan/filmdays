import * as T from 'three'
import { grain, surface } from './surface'

// The still work surface is painted once per resize beneath the transparent 3D view.
export function paintBench(bench: HTMLCanvasElement,style:string) {
  const w=bench.clientWidth, h=bench.clientHeight
  const ratio=Math.min(devicePixelRatio,2)
  bench.width=w*ratio
  bench.height=h*ratio
  const c=bench.getContext('2d')!
  c.scale(ratio,ratio)
  if(!w||!h)return
  if(['white','grey','black'].includes(style)){
    c.fillStyle=style==='grey'?'#808080':style
    c.fillRect(0,0,w,h)
    return
  }
  const light=c.createRadialGradient(.46*w,.33*h,0,.48*w,.42*h,.82*w)
  const colors=style==='green'?['#326659','#183c36']:style==='blue'?['#38758c','#194256']:
    style==='graphite'?['#46494d','#212427']:['#b7bbbe','#65696f']
  light.addColorStop(0,colors[0]!)
  light.addColorStop(1,colors[1]!)
  c.fillStyle=light;c.fillRect(0,0,w,h)
  if(style!=='studio'){
    const step=24
    for(let d=0;d<2;d++){
      c.save()
      if(d){c.translate(w,0);c.rotate(Math.PI/2)}
      const length=d?h:w,depth=d?w:h
      c.font='10px monospace'
      for(let i=0;i<length/step;i++){
        const x=12+i*step
        c.fillStyle=i%5?'#def4f114':'#def4f12e'
        c.fillRect(x,0,1,depth)
        c.fillStyle='#def4f16a'
        if(!i)continue
        if(!(i%5))c.fillText(String(i),x+4,depth-6)
        for(let j=0;j<5;j++)c.fillRect(x+j*step/5,depth,1,j?-4:-10)
      }
      c.restore()
    }
  }
  grain(c,style==='studio'?4:10)
}

export function softboxes(){
  const env=surface(1024,512)
  const room=env.createLinearGradient(0,0,0,512)
  for(const [y,c] of [[0,'#b8c1ce'],[.24,'#69727c'],[.46,'#2d3032'],[.55,'#111315'],[.64,'#64594e'],[1,'#332e29']] as const)
    room.addColorStop(y,c)
  env.fillStyle=room;env.fillRect(0,0,1024,512)
  function panel(x:number,y:number,w:number,h:number,color:string){
    const roll=env.createLinearGradient(x,y,x+w*.14,y+h)
    roll.addColorStop(0,color);roll.addColorStop(.5,color+'eb');roll.addColorStop(1,color+'39')
    env.save()
    env.shadowColor=color+'5c';env.shadowBlur=14
    env.fillStyle=roll
    env.beginPath();env.roundRect(x,y,w,h,Math.min(6,w/4));env.fill()
    env.restore()
  }
  panel(11,94,132,204,'#fff7ea')
  panel(372,132,40,185,'#d5e4ff')
  panel(482,57,105,229,'#ccdef7')
  panel(658,55,148,233,'#fff4dc')
  panel(941,93,33,250,'#fffbf2')
  panel(193,116,17,201,'#fffefe')
  panel(839,169,61,144,'#fffefa')
  env.fillStyle='#131419';env.fillRect(74,82,9,240);env.fillRect(729,48,11,260)
  env.fillRect(656,228,150,7)
  // Dark flags and reflected strips along the sides of the light tents.
  for(const x of [44,359,465,613,826,973]){
    env.fillStyle='#101419';env.fillRect(x,100,10,238)
    env.fillStyle='#dddcd5';env.fillRect(x-5,100,3,210)
  }
  panel(811,286,166,16,'#ffefd9')
  panel(845,317,85,4,'#fbecd3')
  panel(257,118,10,145,'#fff9e7')
  // Convert to linear radiance. The diffusion panels need headroom above
  // display white, especially at grazing angles on the black enamel.
  const pixels=env.getImageData(0,0,1024,512).data
  const hdr=new Uint16Array(pixels.length)
  const linear=Array.from({length:256},(_,i)=>T.DataUtils.toHalfFloat((i/255)**2.2+2.5*(i/255)**10))
  for(let i=0;i<pixels.length;i+=4){
    for(let j=0;j<3;j++)hdr[i+j]=linear[pixels[i+j]!]!
    hdr[i+3]=15360 // 1.0 in binary16
  }
  const map=new T.DataTexture(hdr,1024,512,T.RGBAFormat,T.HalfFloatType)
  map.mapping=T.EquirectangularReflectionMapping
  map.minFilter=map.magFilter=T.LinearFilter
  map.flipY=true
  map.needsUpdate=true
  return map
}
