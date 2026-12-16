import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { surface } from './surface'
const pi=Math.PI
export function material(color: number, metalness=.15, roughness=.48) {
  return new T.MeshStandardMaterial({color,metalness,roughness})
}
export function texture(image: HTMLCanvasElement) {
  const map=new T.CanvasTexture(image)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  return map
}
export function ink(image: HTMLCanvasElement) {
  return new T.MeshBasicMaterial({map:texture(image),transparent:true,depthWrite:false})
}
export function panel(w:number,h:number,text:string,size:number,fg='#fff4db',bg='#141412'){
  const ctx=surface(w,h)
  ctx.fillStyle=bg;ctx.fillRect(0,0,w,h)
  ctx.font='600 '+size+'px sans-serif';ctx.fillStyle=fg;ctx.textAlign='center'
  ctx.fillText(text,w/2,h/2+size*.34)
  return ink(ctx.canvas)
}
export type Parent=T.Object3D
export function add<P extends Parent>(parent:Parent, part:P,x:number,y:number,z:number){
  part.position.set(x,y,z)
  parent.add(part)
  return part
}
export function group(parent:Parent,x=0,y=0,z=0){return add(parent,new T.Group(),x,y,z)}
export function box(p:Parent,m:T.Material,w:number,h:number,d:number,x:number,y:number,z:number,r=.04){
  return add(p,new T.Mesh(new RoundedBoxGeometry(w,h,d,2,r),m),x,y,z)
}
export function disk(p:Parent,m:T.Material,r:number,d:number,x:number,y:number,z:number){
  const obj=add(p,new T.Mesh(new T.CylinderGeometry(r,r,d,64),m),x,y,z)
  obj.rotation.x=pi/2
  return obj
}
export function rim(p:Parent,m:T.Material,r:number,t:number,x:number,y:number,z:number){
  return add(p,new T.Mesh(new T.TorusGeometry(r,t,8,80),m),x,y,z)
}
export function label(p:Parent,m:T.Material,w:number,h:number,x:number,y:number,z:number){
  return add(p,new T.Mesh(new T.PlaneGeometry(w,h),m),x,y,z)
}


// Tag an entire physical piece, including any markings and surface details.
// A nested tag starts a new independently removable part.
export function piece<P extends Parent>(mesh:P,family:import('./workspace').Family,name:string):P{
  mesh.userData.piece={family,name}
  return mesh
}
