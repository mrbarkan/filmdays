import * as T from 'three'
import {add,group,piece,rim,type Parent} from './geometry'
import {grain,seeded,surface} from './surface'

// A set of burnished, blued leaves. Score marks follow the sweep of the pin.
// Map coordinates stay on the steel even as a leaf slips behind the housing.
function finish(worn=false,seed=0){
  const ctx=surface(768), random=seeded(821)
  const g=ctx.createLinearGradient(0,150,600,750)
  for(const [stop,color] of [[0,'#51565b'],[.32,'#8a8d8e'],[.46,'#62676b'],[.74,'#4c535b'],[1,'#363c42']] as const)g.addColorStop(stop,color)
  ctx.fillStyle=g
  ctx.fillRect(0,0,768,768)
  ctx.translate(384,384);ctx.scale(240,-240)
  for(let i=0;i<1900;i++){
    const a=random()*1.52-.49,r=random()*2.8
    ctx.strokeStyle=i%3?'#10171e30':'#cedaf528'
    ctx.lineWidth=.0006+.003*random()
    ctx.beginPath();ctx.arc(-1.4,.36,r,a,a+random()*.38);ctx.stroke()
  }
  if(worn){
    const random=seeded(5294+seed*3113)
    for(let i=0;i<84;i++){
      ctx.lineWidth=.002+random()*.033;ctx.strokeStyle=i%7?'#412b1e36':'#bd955831'
      const start=random()*.47-.14
      ctx.beginPath();ctx.arc(-1.4,.36,1.08+random()*.94,start,start+random()*.29);ctx.stroke()
    }
    for(let i=0;i<7;i++){
      const x=random()*1.6-.98,y=.17+random()*.69,r=.012+random()*.05
      const stain=ctx.createRadialGradient(x,y,0,x,y,r)
      stain.addColorStop(0,'#46382668');stain.addColorStop(.74,'#4a341f72')
      stain.addColorStop(.86,'#bf874c8a');stain.addColorStop(1,'#40281800')
      ctx.fillStyle=stain;ctx.fillRect(x-r,y-r,2*r,2*r)
    }
  }
  for(const [width,color] of [[.035,'#141c24'],[.018,'#bec7cc'],[.007,'#f1f3ef']] as const){
    ctx.lineWidth=width;ctx.strokeStyle=color
    ctx.beginPath();ctx.moveTo(-1.425,.25);ctx.quadraticCurveTo(.28,-.9,.88,1.18);ctx.stroke()
  }
  grain(ctx,16)
  const map=new T.CanvasTexture(ctx.canvas)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  return map
}

export function shutterLeaves(parent:Parent){
  const shape=new T.Shape()
  shape.moveTo(-1.425,.25)
  shape.quadraticCurveTo(.28,-.9,.88,1.18)
  shape.bezierCurveTo(.36,1.69,-1.24,1.62,-1.425,.25)
  const geo=new T.ShapeGeometry(shape,64)
  const uv=geo.attributes.uv!
  for(let i=0;i<uv.count;i++)uv.setXY(i,.5+uv.getX(i)/3.2,.5+uv.getY(i)/3.2)
  const fresh=finish()
  const rotation=new T.Vector2(1,0)
  const leaves=Array.from({length:5},(_,i)=>{
    const base=piece(group(parent,0,0,.64+i*.0004),'Shutter','Shutter leaf')
    base.rotation.z=i*Math.PI*.4
    const steel=new T.MeshStandardMaterial({color:0xbec4ce,metalness:.74,roughness:.52,map:fresh,bumpMap:fresh,bumpScale:.006})
    // Occlude the swept ends under the annular mask. Derive the radius in
    // the housing's frame so the same clipping works at any inspection angle.
    steel.onBeforeCompile=shader=>{
      shader.uniforms.turn={value:rotation}
      shader.fragmentShader='uniform vec2 turn;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
        #include <map_fragment>
        vec2 pin=vec2(-1.4,.36);
        vec2 p=(vMapUv-.5)*3.2;
        vec2 q=mat2(turn.x,turn.y,-turn.y,turn.x)*(p-pin)+pin;
        float r=length(q);
        if(r>1.35)discard;
        float sweep=dot(normalize(p-pin),vec2(.92,.39));
        diffuseColor.rgb*=1.-.68*smoothstep(1.13,1.35,r);
        diffuseColor.rgb*=.83+.38*pow(max(sweep,0.),38.);
      `)
    }
    const leaf=add(base,new T.Mesh(geo,steel),0,0,0)
    leaf.userData.thin=true
    // Tiny deviations in the surface normal catch different softboxes.
    leaf.rotation.y=-.019
    return {leaf,dirty:finish(true,i)}
  })
  // Recessed edges visible inside the opening.
  for(const r of [1.21,1.16,1.12])rim(parent,new T.MeshStandardMaterial({color:0x343a42,metalness:.72,roughness:.46}),r,.011,0,0,.599)
  return (progress:number,clear:boolean)=>{
    const a=progress*1.41,c=Math.cos(a),s=Math.sin(a)
    rotation.set(c,s)
    for(const {leaf,dirty} of leaves){
      leaf.material.map=clear?fresh:dirty
      leaf.rotation.z=a
      leaf.position.x=-1.4*(1-c)+.36*s
      leaf.position.y=.36*(1-c)+1.4*s
    }
  }
}
