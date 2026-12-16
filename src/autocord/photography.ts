import * as T from 'three'

// Keep the isolated projections (tools, magnifier and wipes) independent.
// The main camera can use its depth buffer to darken fine contact points
// where the soft reflections would otherwise light both sides of a seam.
export function photography(renderer:T.WebGLRenderer,scene:T.Scene,camera:T.PerspectiveCamera){
  const direct=()=>renderer.render(scene,camera)
  if(!renderer.extensions.has('EXT_color_buffer_float'))return direct
  const buffer=new T.WebGLRenderTarget(1,1,{
    type:T.HalfFloatType,depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType),
  })
  const uniforms={
    plate:{value:buffer.texture},depth:{value:buffer.depthTexture},
    pixel:{value:new T.Vector2()},focal:{value:1},nearFar:{value:new T.Vector2(camera.near,camera.far)},
    gain:{value:1},
  }
  const pass=new T.ShaderMaterial({
    depthTest:false,depthWrite:false,toneMapped:false,uniforms,
    vertexShader:`
      varying vec2 vUv;
      void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`
      uniform sampler2D plate,depth;
      uniform vec2 pixel,nearFar;
      uniform float focal,gain;
      varying vec2 vUv;
      float distanceAt(vec2 p){
        float z=texture2D(depth,p).r;
        return nearFar.x*nearFar.y/mix(nearFar.y,nearFar.x,z);
      }
      // Estimate the horizon in opposing directions. The two slopes cancel
      // on a flat, tilted surface. Ignore depth jumps to unrelated objects.
      float horizon(float dz,float radius){
        return dz*inversesqrt(dz*dz+radius*radius)*(1.-smoothstep(.65,2.8,abs(dz)));
      }
      float shade(float z){
        float units=z/focal;
        float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
        vec2 dir=vec2(cos(noise*3.14159),sin(noise*3.14159));
        float occlusion=0.;
        for(int i=0;i<9;i++){
          float t=(float(i)+noise)/9.;
          float r=units*1.3+.83*t*t;
          vec2 offset=dir*pixel*r/units;
          float a=horizon(z-distanceAt(vUv+offset)-.003,r);
          float b=horizon(z-distanceAt(vUv-offset)-.003,r);
          occlusion+=clamp(a+b-.035,0.,1.65);
          dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
        }
        return exp(-occlusion*.142);
      }
      void main(){
        vec4 p=texture2D(plate,vUv);
        if(p.a<.001){gl_FragColor=vec4(0.);return;}
        float z=distanceAt(vUv);
        vec3 c=p.rgb/p.a*gain;
        // Modest optical spread at the pixel scale, including the thin
        // bright edges on knurling. Preserve the canvas silhouette.
        vec4 soft=texture2D(plate,vUv+pixel*vec2(.78,.35))+texture2D(plate,vUv-pixel*vec2(.78,.35))
                 +texture2D(plate,vUv+pixel*vec2(.35,-.78))+texture2D(plate,vUv-pixel*vec2(.35,-.78));
        c=mix(c,min(vec3(1.8),gain*soft.rgb/max(.01,soft.a)),.21);
        c*=shade(z);
        // Slightly lifted toe and a smooth shoulder for polished metal.
        c=c*(.62+.38*smoothstep(.0,.13,c))+.00135;
        vec3 shoulder=max(vec3(0.),c-.5);
        c=min(c,vec3(.5))+.5*(1.-exp(-2.*shoulder));
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
        gl_FragColor*=p.a;
      }`,
  })
  const screen=new T.Mesh(new T.PlaneGeometry(2,2),pass)
  const ortho=new T.OrthographicCamera(-1,1,1,-1,0,1)
  return ()=>{
    const {width:w,height:h}=renderer.domElement
    if(!w||!h||w*h>8000000)return direct()
    if(w!==buffer.width||h!==buffer.height){
      buffer.samples=w*h<=2200000?Math.min(4,renderer.capabilities.maxSamples):0
      buffer.setSize(w,h)
      uniforms.pixel.value.set(1/w,1/h)
    }
    uniforms.focal.value=h*.5*camera.projectionMatrix.elements[5]!
    uniforms.gain.value=renderer.toneMappingExposure
    renderer.setRenderTarget(buffer)
    direct()
    renderer.setRenderTarget(null)
    renderer.render(screen,ortho)
  }
}
