import * as T from 'three'
import { inMechanism, trayGrid, type Probe, type Component, type Family, type Assembly } from './workspace'

type Unit=Component & {rest:T.Matrix4,object:T.Group,center:T.Vector3,radius:number,axis:T.Vector3,meshes:T.Mesh[]}
const textOwners:Record<string,string>={
  'Ring lettering':'Engraved ring','Scale lettering':'Film reminder scale',
  'Knob lettering':'Reminder knob','Counter lettering':'Frame counter','Nameplate lettering':'Nameplate',
}
const prefixes:Record<Family,string>={
  Body:'BD',Finder:'VF',Controls:'CT',Focus:'FC','Viewing lens':'VL','Taking lens':'TL',
  Shutter:'SH',Winder:'WD',Back:'BK','Film gate':'FG',Cover:'CV',
}

// Flatten the assembled pose once. Each unit gets its own pivot at its bounds,
// with all of its engravings, teeth, surface details and screw slots attached.
export function catalog(root:T.Group,prefix='',style=()=> 'amber'){
  const shell=new T.Group()
  const owners=new Map<T.Object3D,Unit>()
  const units:Unit[]=[]
  const counts=new Map<Family,number>()
  root.updateMatrixWorld(true)
  function visit(node:T.Object3D,owner?:T.Object3D,family:Family='Body',section=false){
    const meta=node.userData
    if(meta.debris)return
    if(meta.cut){section=true;family='Focus'}
    if(meta.family)family=meta.family
    if(meta.piece){
      if(!meta.screw)family=meta.piece.family
      owner=node
    }
    if(node instanceof T.Mesh){
      if(!owner&&section)return // alternate cut surface of the same carrier
      if(!owner)throw Error('Unassigned physical mesh '+node.geometry.type+' at '+node.position.toArray())
      const name=owner.userData.piece.name as string
      const parent=textOwners[name]
      let unit=parent?units.find(o=>o.family===family&&o.name===parent):owners.get(owner)
      if(!unit){
        const n=(counts.get(family)??0)+1
        counts.set(family,n)
        const id=prefix+prefixes[family]+'-'+String(n).padStart(3,'0')
        const object=new T.Group()
        shell.add(object)
        unit={id,name,family,object,rest:node.matrixWorld.clone().invert(),meshes:[],center:new T.Vector3(),radius:0,axis:new T.Vector3()}
        owners.set(owner,unit)
        units.push(unit)
      }
      node.userData.uid=unit.id
      // Preserve control ownership when flattening the service model.
      for(let parent:T.Object3D|null=node;parent;parent=parent.parent){
        const grip=parent.userData.handle??parent.userData.control
        if(['speed','aperture','press','catch','lever','cock','hood'].includes(grip)){
          node.userData.grip=grip
          break
        }
      }
      const clone=node.clone(false)
      clone.visible=true
      node.matrixWorld.decompose(clone.position,clone.quaternion,clone.scale)
      // Sandbox materials share geometry and bitmap data but not damage/hover state.
      if(clone.material instanceof T.ShaderMaterial){
        clone.material=clone.material.clone()
        const clean=new T.DataTexture(new Uint8Array(4),1,1)
        clean.needsUpdate=true
        clone.material.uniforms.grime.value=clean
      }
      if(name==='Frame counter'||name==='Counter lettering'){
        const old=clone.material as T.MeshBasicMaterial
        if(old.map){
          const c=document.createElement('canvas')
          c.width=(old.map.image as HTMLCanvasElement).width
          c.height=(old.map.image as HTMLCanvasElement).height
          c.getContext('2d')!.drawImage(old.map.image as CanvasImageSource,0,0)
          clone.material=old.clone()
          clone.material.map=new T.CanvasTexture(c)
          clone.material.map.colorSpace=old.map.colorSpace
        }
      }
      unit.meshes.push(node)
      unit.object.add(clone)
    }
    for(const child of node.children)visit(child,owner,family,section)
  }
  visit(root)
  const byId=new Map(units.map(unit=>[unit.id,unit]))
  const {pitch}=trayGrid(units.length)
  const damaged=new T.MeshStandardMaterial({color:0x8f3826,roughness:.72,metalness:.38})
  const normals=new WeakMap<T.Mesh,T.Material>()
  const highlight=new WeakMap<T.Material,T.Material>()

  for(const unit of units){
    const {object,center,axis}=unit
    const bounds=new T.Box3().setFromObject(object)
    bounds.getCenter(center)
    const size=bounds.getSize(new T.Vector3())
    unit.radius=Math.max(.08,Math.max(size.x,size.y,size.z)/1.65)
    object.position.copy(center)
    for(const child of object.children)child.position.sub(center)
    const {x,y,z}=center
    const dir=unit.family==='Finder'?new T.Vector3(0,1,0):unit.family==='Winder'?new T.Vector3(-1,0,0):
      unit.family==='Back'||unit.family==='Film gate'?new T.Vector3(0,0,-1):
      unit.family==='Body'?center.clone().normalize():new T.Vector3(0,0,1)
    axis.copy(dir).multiplyScalar(3+Math.abs(dir.dot(center))*1.5)
    axis.add(new T.Vector3(x*.58,y*.53,z*.41))
  }
  function tint(mesh:T.Mesh,broken:boolean,active:boolean){
    const ice=style()==='ice'
    active=active&&style()!=='off'
    const saved=normals.get(mesh)
    if(saved&&(mesh.material===damaged||mesh.material===highlight.get(saved)))mesh.material=saved
    if(mesh.material instanceof T.ShaderMaterial&&mesh.material.uniforms.fracture){
      mesh.material.uniforms.fracture.value=broken
      mesh.material.uniforms.selected!.value=active&&!broken?(ice?2:1):0
      return
    }
    if(!active&&!broken){normals.delete(mesh);return}
    const original=mesh.material as T.Material
    if(original.transparent)return
    normals.set(mesh,original)
    if(broken){mesh.material=damaged;return}
    if(!highlight.has(original)){
      if(original instanceof T.MeshStandardMaterial){
        const lit=original.clone()
        lit.onBeforeCompile=original.onBeforeCompile

        highlight.set(original,lit)
      }else highlight.set(original,new T.MeshStandardMaterial({metalness:.52,roughness:.32}))
    }
    const lit=highlight.get(original) as T.MeshStandardMaterial
    if(original instanceof T.MeshStandardMaterial)lit.emissive.setHex(ice?0x0b3657:0x321d0b)
    else lit.color.setHex(ice?0x8edff8:0xed932b)
    mesh.material=lit
  }
  // Reuse the service model's physical pivots for a partial assembly. Express
  // each seated component's movement relative to its original neutral pose.
  const delta=new T.Matrix4()
  function move(u:Unit,id:Probe,t:number){
    const o=u.object
    if(!prefix){
      delta.multiplyMatrices(u.meshes[0]!.matrixWorld,u.rest)
      o.position.applyMatrix4(delta)
      o.quaternion.setFromRotationMatrix(delta)
    }else if(id==='trigger'){
      if(u.name==='Plunger')o.position.y-=.32*t
      if(['Trigger link','Link pin'].includes(u.name))o.position.x+=.85*t
      if(u.name==='Star wheel')o.rotation.z=t*Math.sign(u.center.x)*1.34
      if(u.name==='Click indicator')o.position.z+=.22*t
    }else if(id==='reel'&&['Winding dial','Rewind dial','Reel','Spool flange','Dial screw','Dial cap'].includes(u.name)){
      o.rotation.y=Math.PI*2*t
    }else if(id==='aperture'&&u.name==='Aperture leaf'){
      o.rotation.z=t*.54
      o.position.x*=1+t*.65
      o.position.y+=(u.center.y+.49)*t*.65
    }
  }
  // Keep a fixed centre throughout the stroke, even after removing a part.
  const frames=new Map<Probe,{center:T.Vector3,radius:number}>()
  function frame(id:Probe){
    if(!frames.has(id)){
      const bounds=new T.Box3()
      for(const unit of units)if(inMechanism(unit,id)){
        const ext=new T.Vector3().setScalar(unit.radius*.825)
        bounds.expandByPoint(unit.center.clone().sub(ext))
        bounds.expandByPoint(unit.center.clone().add(ext))
      }
      const size=bounds.getSize(new T.Vector3())
      frames.set(id,{center:bounds.getCenter(new T.Vector3()),radius:Math.max(size.x,size.y,size.z)/2})
    }
    return frames.get(id)!
  }
  const offset=new T.Vector3()
  function arrange(work:Assembly,spread:number,selection:string,isolate:boolean,flat:boolean,rotation:T.Quaternion,motion:{id:Probe,travel:number,tracing:boolean},hover=''){
    const undo=rotation.clone().invert()
    for(const u of units){
      const o=u.object,position=work.loose[u.id],broken=work.broken.includes(u.id)
      o.visible=isolate?selection===u.id:motion.tracing?inMechanism(u,motion.id)&&u.name!=='Carrier casting'&&!position:flat?!!position:!work.flat||!position
      if(!o.visible)continue
      const bent=broken&&u.name!=='Front glass'
      o.rotation.set(bent?.21:0,0,bent?-.22:0)
      o.scale.set(1,bent?.7:1,1)
      if(position)o.position.fromArray(position)
      else{
        o.position.copy(u.center)
        if(!broken&&(motion.travel||!prefix))move(u,motion.id,motion.travel)
        o.position.addScaledVector(u.axis,spread)
      }
      if(flat){
        o.position.applyQuaternion(undo)
        o.scale.multiplyScalar(.45*pitch/u.radius)
      }
      for(const mesh of o.children)tint(mesh as T.Mesh,broken,!isolate&&(hover||selection)===u.id)
    }
    const target=byId.get(selection)
    if(isolate&&target)offset.copy(target.object.position).multiplyScalar(-1)
    else offset.set(0,0,0)
    shell.position.copy(offset)
    shell.scale.setScalar(1)
    if(motion.tracing){
      const {center,radius}=frame(motion.id)
      const factor=6.9/radius
      shell.scale.setScalar(factor)
      shell.position.copy(center).multiplyScalar(-factor)
    }
    if(isolate&&target){
      const factor=6/target.radius
      shell.scale.setScalar(factor)
      shell.position.multiplyScalar(factor)
    }
  }
  return {units,byId,shell,arrange,tint}
}
export type Catalog=ReturnType<typeof catalog>
