import * as T from 'three'
import { seeded, surface } from './surface'
import { spots } from './simulation'

// The convex surface stops at the retaining lip. Use a spherical cap so the
// reflection still has a gentle slope right up to the edge of the glass.
export function glassCap(radius:number, rise:number) {
  const curvature=(radius*radius+rise*rise)/(2*rise)
  const angle=Math.asin(radius/curvature)
  const cap=new T.SphereGeometry(curvature,96,24,0,2*Math.PI,0,angle)
  cap.rotateX(Math.PI/2)
  cap.translate(0,0,rise-curvature)
  return cap
}

// Store the residue on the glass, so it follows the surface at oblique angles.
// One transparent patch per wipe target, regenerated only as cleaning changes.
export function deposits(){
  const ctx=surface(512)
  const map=new T.CanvasTexture(ctx.canvas)
  let last=-1
  function update(cleaned:readonly number[]){
    const mask=cleaned.reduce((bits,i)=>bits|(1<<i),0)
    if(mask===last)return
    last=mask
    ctx.clearRect(0,0,512,512)
    spots.forEach(([x,y],i)=>{
      if(mask&(1<<i))return
      const random=seeded(120+i)
      ctx.save()
      ctx.translate(x*5.12,y*5.12)
      ctx.rotate(random()*Math.PI)
      ctx.scale(.75+random()*.45,.53+random()*.4)
      const smear=ctx.createRadialGradient(0,0,0,0,0,126)
      smear.addColorStop(0,'#ffffff40')
      smear.addColorStop(1,'#ffffff00')
      ctx.fillStyle=smear
      ctx.fillRect(-126,-126,252,252)
      for(let j=0;j<170;j++){
        const a=random()*2*Math.PI,r=random()*112
        ctx.fillStyle='rgba(255,255,255,'+(.1+random()*.47)+')'
        ctx.beginPath()
        ctx.ellipse(Math.cos(a)*r,Math.sin(a)*r,.5+random()**4*3,.4+random(),a,0,Math.PI*2)
        ctx.fill()
      }
      ctx.restore()
    })
    map.needsUpdate=true
  }
  return {map,update}
}

export const lamp=new T.Vector3(-.48,.63,.58)
export function coating(upper:boolean,radius:number,grime:T.Texture){
  return new T.ShaderMaterial({
    uniforms:{
      lamp:{value:lamp}, opening:{value:0}, selected:{value:0}, fracture:{value:false}, viewing:{value:upper}, radius:{value:radius}, grime:{value:grime},
    },
    vertexShader:`
      varying vec3 toViewer;
      varying vec3 n;
      varying vec2 local;
      uniform float radius;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        toViewer=isOrthographic?vec3(0.,0.,1.):-p.xyz;
        n=normalMatrix*normal;
        local=position.xy/radius;
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`
      varying vec3 toViewer;
      varying vec3 n;
      varying vec2 local;
      uniform vec3 lamp;
      uniform bool viewing;
      uniform bool fracture;
      uniform float opening;
      uniform float selected;
      uniform sampler2D grime;
      float panel(vec2 p,vec2 halfSize,float blur){
        vec2 d=abs(p)-halfSize;
        return 1.-smoothstep(-blur,blur,max(d.x,d.y));
      }
      // A wide diffuser, its seams, and two narrower reflected lights.
      // The front reflection follows the surface normal. Virtual images
      // deeper in the lens use their own curvature and coating colours.
      vec3 studio(vec3 ray){
        vec2 p=ray.xy/max(.25,.55+.45*ray.z);
        p=mat2(.975,.222,-.222,.975)*p;
        vec2 q=p-vec2(-.41,.26);
        float window=panel(q,vec2(.29,.33),.011);
        float frame=panel(vec2(q.x+.065,0.),vec2(.011,1.),.005)
                   +panel(vec2(0.,q.y-.182),vec2(1.,.008),.005);
        vec3 light=vec3(.54,.74,1.)*window*max(0.,1.-frame)*(.19+.51*q.y);
        light+=vec3(.91,.95,1.)*.92*panel(q-vec2(.01,.268),vec2(.23,.009),.008);
        q=p-vec2(.93,-.19);
        q.x+=.14*q.y;
        light+=vec3(.42,.66,.95)*.16*panel(q,vec2(.185,.50),.028)*smoothstep(-.53,.4,q.y);
        light+=vec3(.97,.99,1.)*1.25*panel(q+vec2(.158,.051),vec2(.009,.282),.006);
        light+=vec3(1.,.78,.48)*.34*panel(p-vec2(.43,-.534),vec2(.26,.009),.007);
        float spot=max(0.,dot(ray,normalize(lamp)));
        light+=vec3(1.,.94,.81)*(2.4*pow(spot,640.)+.16*pow(spot,28.));
        return light*smoothstep(-.32,.26,ray.z);
      }
      void main(){
        vec3 N=normalize(n), V=normalize(toViewer);
        vec3 R=reflect(-V,N);
        float r=length(local);
        float grazing=1.-clamp(dot(V,N),0.,1.);
        vec2 inside=local+.22*R.xy;
        vec3 base=vec3(.0024,.0032,.0047);
        if(!viewing){
          // The leaf pack is closed at rest. A curved, low-contrast seam
          // between each pair of blades is visible through the front cell.
          float t=atan(inside.y,inside.x)*.795775+.52*length(inside);
          float blade=fract(t);
          float seam=smoothstep(0.,.026,blade)*(1.-smoothstep(.985,1.,blade));
          float iris=smoothstep(.79*opening,.79*opening+.015,length(inside));
          base+=vec3(.013,.012,.011)*iris*seam*(.72+.28*cos(floor(t)*1.256637));
        }
        vec3 tint=viewing?vec3(.015,.049,.094):vec3(.063,.022,.039);
        vec3 col=base+tint*(.035+.25*smoothstep(-.7,.8,inside.x+inside.y));
        vec2 offset=local+(viewing?.36:.22)*R.xy;
        float bevel=length(offset)-.852;
        float arc=smoothstep(.0,.8,offset.x-offset.y);
        col*=1.-.69*smoothstep(.78,.9,length(offset));
        col+=vec3(.22,.26,.28)*arc*(.27*exp(-abs(bevel)*31.)+.54*exp(-abs(bevel+.031)*164.));
        col+=vec3(.8,.49,.23)*.32*exp(-abs(bevel-.042)*98.)*smoothstep(.57,.97,-offset.y);
        vec3 front=studio(R);
        col+=front*(viewing?vec3(.56,.79,.97):vec3(.89,.67,.72))*(.67+grazing);
        // Smaller inverted copies of the same light sources visible in
        // reflection at the glass/air interfaces behind the front cap.
        vec2 center=R.xy-(viewing?1.22:.98)*local;
        vec2 ghost=local-(viewing?.24:-.24)*center;
        vec3 innerRay=normalize(vec3(-ghost*(viewing?3.1:5.9)+.52*center,1.));
        col+=studio(innerRay)*vec3(.47,.25,.57)*smoothstep(.55,.86,innerRay.z);
        vec2 back=local+(viewing?.32:-.36)*center;
        vec3 rearRay=normalize(vec3(8.4*back-.6*center,1.));
        col+=studio(rearRay)*vec3(.16,.43,.24)*smoothstep(.39,.93,rearRay.z);
        col+=vec3(.17,.26,.46)*pow(grazing,2.5);
        if(!viewing){
          float haze=texture2D(grime,local*.5+.5).a;
          col=mix(col,vec3(.53,.50,.43),.31*haze);
        }
        col*=1.-.83*smoothstep(.92,1.,r);
        if(selected>0.)col+=selected>1.?vec3(.008,.065,.14):vec3(.048,.019,.002);
        if(fracture){
          vec2 q=local-vec2(.23,-.15);
          float d=length(q);
          float a=atan(q.y,q.x);
          float z=sin(a*4.+sin(a*3.)*.7+sin(d*31.)*.13+sin(d*9.)*.3)*d;
          float line=1.-smoothstep(.002,.017,abs(z));
          float branch=abs(d-.23-.10*cos(a*3.)-.012*sin(a*19.));
          col+=vec3(.72,.77,.86)*(.7*line+.35*(1.-smoothstep(.001,.009,branch)));
        }
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`
  })
}
