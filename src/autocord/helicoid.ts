import { piece } from './geometry'
import * as T from 'three'
import { lead } from './drive'
import { add, box, disk, group, material, rim } from './geometry'

// Multi-start brass thread. Build the flanks as one indexed mesh, clipping
// every helix to the same axial bounds. The lever drives its rotation.
function thread(){
  const xyz:number[]=[],indices:number[]=[]
  const pitch=2*Math.PI*lead/24
  const profile=[[0,2.553],[.19,2.557],[.46,2.652],[.72,2.652],[1,2.553]] as const
  const n=profile.length
  for(let start=0;start<24;start++){
    const base=xyz.length/3
    for(let i=0;i<=96;i++){
      for(const [offset,r] of profile){
        const z=Math.min(.074,Math.max(-1.83,-2+i*.022+offset*pitch))
        const a=start*Math.PI/12+(z-offset*pitch)/lead
        xyz.push(r*Math.cos(a),r*Math.sin(a),z)
      }
      if(i>0)for(let j=0;j<n-1;j++){
        const k=base+(i-1)*n+j
        indices.push(k,k+n,k+1,k+1,k+n,k+n+1)
      }
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
}

export function makeDrive(parent:T.Object3D,brass:T.Material,steel:T.Material,satin:T.Material){
  const rotating=piece(group(parent),'Focus','Threaded sleeve')
  const dark=material(0x33281e,.43,.44)
  const screw=material(0xd69a4e,.73,.32)
  const packed=material(0x6c451c,.28,.54)
  // The sleeve and index collar share a clear bore through the optical axis.
  function annulus(mat:T.Material,outer:number,inner:number,depth:number,z:number){
    const face=new T.Shape()
    face.absarc(0,0,outer,0,Math.PI*2,false)
    const bore=new T.Path()
    bore.absarc(0,0,inner,0,Math.PI*2,true)
    face.holes.push(bore)
    const geo=new T.ExtrudeGeometry(face,{depth,curveSegments:64,bevelEnabled:false})
    return add(rotating,new T.Mesh(geo,mat),0,0,z-depth/2)
  }
  annulus(dark,2.556,2.23,1.89,-.88)
  for(let i=0;i<8;i++)rim(rotating,steel,2.24,.027,0,0,-.11-i*.218)
  add(rotating,new T.Mesh(thread(),screw),0,0,0)
  piece(annulus(brass,2.77,2.23,.17,.14),'Focus','Index collar')
  piece(rim(rotating,steel,2.755,.038,0,0,.212),'Focus','Sleeve collar')
  piece(rim(rotating,satin,2.528,.032,0,0,.226),'Focus','Bearing ring')
  for(let i=0;i<36;i++){
    const a=i*Math.PI/18
    const tick=box(rotating,i%3?dark:satin,i%3?.076:.144,.042,.017,2.635*Math.cos(a),2.635*Math.sin(a),.23)
    tick.rotation.z=a
  }
  // Index inlay and lever coupling on the rotating collar.
  const enamel=material(0xf05226,.14,.29)
  box(rotating,enamel,.27,.14,.04,2.63,0,.24)
  box(rotating,enamel,.026,.14,.18,2.773,0,.14)
  // A short witness mark stays on a crest, making rotation readable even
  // while the turns of the screw stay registered with the fixed seat.
  for(let i=0;i<7;i++){
    const a=i*.018
    box(rotating,enamel,.022,.059,.053,2.652*Math.cos(a),2.652*Math.sin(a),-.4+a*lead).rotation.z=a
  }
  piece(box(rotating,brass,.42,.96,.22,0,-3.05,.19),'Focus','Drive arm')
  piece(disk(rotating,steel,.15,.072,0,-3.39,.31),'Focus','Arm rivet')
  const grease=group(rotating)
  grease.userData.debris=true
  for(let i=0;i<17;i++){
    const a=-.87+i*.15
    const smear=box(grease,packed,.034,.29,.074,2.658*Math.cos(a),2.658*Math.sin(a),-.27-i%4*.129)
    smear.rotation.set(.2,0,a,'ZXY')
  }
  return (angle:number,free:boolean)=>{
    rotating.rotation.z=angle
    grease.visible=!free
  }
}
