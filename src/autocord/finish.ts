import * as T from 'three'
import {seeded,surface} from './surface'

// Concentric turning marks and scattered hairlines on the plated surfaces.
export function machined(){
  const ctx=surface(512),random=seeded(384)
  ctx.fillStyle='#888';ctx.fillRect(0,0,512,512)
  for(let i=0;i<2400;i++){
    const shade=90+random()*88
    ctx.strokeStyle='rgba('+shade+','+shade+','+shade+',.68)'
    ctx.lineWidth=.32+random()*.74
    ctx.beginPath();ctx.arc(256,256,random()*366,0,Math.PI*2);ctx.stroke()
  }
  for(let i=0;i<320;i++){
    const x=random()*512,y=random()*512
    ctx.strokeStyle=i%2?'#0003':'#fff5';ctx.beginPath();ctx.moveTo(x,y)
    ctx.lineTo(x+random()*27,y+random()*15-8);ctx.stroke()
  }
  const map=new T.CanvasTexture(ctx.canvas)
  map.anisotropy=8
  const metal=new T.MeshStandardMaterial({color:0xebeae6,roughness:.49,metalness:.85,roughnessMap:map,bumpMap:map,bumpScale:.024})
  // Subtle directional sheen on flat machined faces. Using object position
  // avoids texture seams between cutouts and the surrounding ring.
  metal.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 lathePosition;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nlathePosition=position;')
    shader.fragmentShader='varying vec3 lathePosition;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec2 q=lathePosition.xy;
      float radius=length(q);
      float a=atan(q.y,q.x)+.78*normal.x+normal.y*.29;
      float rings=sin(radius*138.)*.027+sin(radius*39.)*.024;
      float sheen=.34*pow(abs(cos(a-.58)),10.)+.23*pow(abs(sin(a+.06)),15.);
      float fleck=fract(sin(dot(floor(q*186.),vec2(54.13,23.17)))*1024.);
      outgoingLight*=.84+sheen+rings+.085*fleck;
      outgoingLight+=sheen*diffuseColor.rgb*.59;
      #include <opaque_fragment>`)
  }
  return metal
}

// Curved casting with a crowned shoulder, tapered corners and bowed lower edge.
export function casting(w:number,h:number,d:number,holes:number[][]=[]){
  const b=w/2,v=h/2,s=new T.Shape()
  s.moveTo(-b,v-.82)
  s.bezierCurveTo(-b,v+.22,b,v+.22,b,v-.82)
  s.lineTo(b,-v+1.08)
  s.bezierCurveTo(b,-v-.32,-b,-v-.32,-b,-v+1.08)
  s.closePath()
  for(const [x=0,y=0,r=1] of holes){
    const ring=new T.Path()
    ring.absarc(x,y,r,0,Math.PI*2,false)
    s.holes.push(ring)
  }
  const geometry=new T.ExtrudeGeometry(s,{depth:d,curveSegments:32,bevelSegments:3,bevelSize:.025,bevelThickness:.026})
  const uv=geometry.attributes.uv!
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/w+.5,uv.getY(i)/h+.5)
  return geometry
}

// Irregular pressed grain. The distance to the second-nearest cell defines
// a narrow crease. Height and albedo are separate so the sheen follows light.
let hide:T.MeshStandardMaterial|undefined
export function leather(){
  if(hide)return hide
  const w=512,h=768,random=seeded(913)
  const color=surface(w,h),height=surface(w,h)
  const dye=color.createImageData(w,h),relief=height.createImageData(w,h)
  const keys=Array.from({length:132*164},()=>[random(),random(),random()] as const)
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const u=x/5+.16*Math.sin(y*.37+x*.26),v=y/4.9+.14*Math.cos(x*.21-y*.23)
    let near=10,next=10,shade=0
    for(let j=Math.floor(v)-1;j<=Math.floor(v)+1;j++){
      for(let i=Math.floor(u)-1;i<=Math.floor(u)+1;i++){
        const k=keys[(j+2)*132+i+2]!
        const d=(u-i-k[0])**2+(v-j-k[1])**2
        if(d<near){next=near;near=d;shade=k[2]}
        else if(d<next)next=d
      }
    }
    const crown=Math.min(1,Math.sqrt((next-near)*3))*(1-.32*near)
    const fuzz=random()*3
    const g=13+crown*24+shade*17+fuzz,r=42+148*crown+28*shade+5*fuzz
    const offset=(w*y+x)*4
    dye.data.set([g,g+.5,g,255],offset)
    relief.data.set([r,r,r,255],offset)
  }
  // Precompute a tangent-space normal map instead of differentiating the
  // height image after minification. Preserve a little shade inside creases.
  const normal=height.createImageData(w,h)
  const sample=(x:number,y:number)=>relief.data[4*(w*((y+h)%h)+(x+w)%w)]!
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const u=(sample(x-1,y)-sample(x+1,y))*.004
    const v=(sample(x,y+1)-sample(x,y-1))*.004
    const scale=127/Math.hypot(u,v,1)
    const i=(y*w+x)*4
    normal.data.set([128+u*scale,128+v*scale,128+scale,255],i)
  }
  color.putImageData(dye,0,0)
  height.putImageData(normal,0,0)
  const map=new T.CanvasTexture(color.canvas),normalMap=new T.CanvasTexture(height.canvas)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=normalMap.anisotropy=8
  hide=new T.MeshStandardMaterial({map,normalMap,roughness:.69,envMapIntensity:.48,color:0xdcdeda})
  return hide
}

// A shallow clear coat over black paint. Fine variation breaks up the
// otherwise perfect strip reflections along the rolled edges of the shell.
export function enamel(){
  const field=surface(512),random=seeded(271)
  const pixels=field.createImageData(512,512)
  for(let i=0;i<pixels.data.length;i+=4){
    const x=i/4%512,y=Math.floor(i/2048)
    const v=122+random()*54+11*Math.sin(x*.05+Math.sin(y*.038))+6*Math.sin(.06*y)
    pixels.data.set([v,v,v,255],i)
  }
  field.putImageData(pixels,0,0)
  for(let i=0;i<175;i++){
    const x=random()*512,y=random()*512
    field.strokeStyle=i%2?'#fff7':'#2d25194a'
    field.lineWidth=.34+random()*.48
    field.beginPath();field.moveTo(x,y)
    field.lineTo(x+random()*32-16,y+random()*24-12);field.stroke()
  }
  const surfaceMap=new T.CanvasTexture(field.canvas)
  surfaceMap.wrapS=surfaceMap.wrapT=T.RepeatWrapping
  surfaceMap.anisotropy=4
  return new T.MeshPhysicalMaterial({
    color:0x101215,metalness:.26,roughness:.53,roughnessMap:surfaceMap,
    clearcoat:.27,clearcoatRoughness:.32,clearcoatRoughnessMap:surfaceMap,
    bumpMap:surfaceMap,bumpScale:.007,
  })
}
