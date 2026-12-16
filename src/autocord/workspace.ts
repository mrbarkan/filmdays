// Stable model identifiers, separate from mesh references and display labels.
export type Family='Body'|'Finder'|'Controls'|'Focus'|'Viewing lens'|'Taking lens'|'Shutter'|'Winder'|'Back'|'Film gate'|'Cover'
export type Component={id:string,name:string,family:Family}
export type Position=readonly [number,number,number]
export type Assembly={flat?:boolean,loose:Record<string,Position>,broken:readonly string[]}
export type Edit={type:'move',id:string,position:Position|null}|{type:'break'|'replace',id:string}|{type:'strip'|'fit'|'restore'}
export const assembled=():Assembly=>({loose:{},broken:[]})
export function trayGrid(count:number){
  const columns=Math.ceil(Math.sqrt(count*1.46)),rows=Math.ceil(count/columns)
  return {columns,rows,pitch:Math.min(24/columns,15.5/rows)}
}
export function location(index:number,count:number):Position{
  const {columns,rows,pitch}=trayGrid(count)
  return [(index%columns-(columns-1)/2)*pitch,((rows-1)/2-Math.floor(index/columns))*pitch,0]
}

export function edit(work:Assembly,parts:readonly Component[],a:Edit):Assembly{
  if(a.type==='restore')return assembled()
  if(a.type==='strip')return {...work,flat:true,loose:Object.fromEntries(parts.map(({id},i)=>[id,location(i,parts.length)]))}
  if(a.type==='fit')return {...work,flat:false,loose:{}}
  if(!('id' in a)||!parts.some(p=>p.id===a.id))return work
  if(a.type==='break')return work.broken.includes(a.id)?work:{...work,broken:[...work.broken,a.id]}
  if(a.type==='replace')return {...work,broken:work.broken.filter(id=>id!==a.id)}
  if(a.type!=='move')return work
  const loose={...work.loose}
  if(a.position===null)delete loose[a.id]
  else if(a.position.every(Number.isFinite))loose[a.id]=work.flat?location(parts.findIndex(p=>p.id===a.id),parts.length):a.position
  else return work
  return {...work,flat:work.flat&&Object.keys(loose).length>0,loose}
}

export const functionOf:Record<Family,string>={
  Body:'The casting holds the lens carrier and film gate in alignment.',
  Finder:'The mirror folds the viewing path up to the focusing screen.',
  Controls:'These controls transmit motion to the shutter and aperture.',
  Focus:'The lever turns the threaded sleeve. The carrier slides along guides.',
  'Viewing lens':'The upper lens feeds the finder independently of the film gate.',
  'Taking lens':'The lower lens sits in front of the shutter and film gate.',
  Shutter:'The leaves gate the light path. The timing train controls their return.',
  Winder:'The crank advances the roll. The counter indexes on the return stroke.',
  Back:'The pressure plate keeps the film seated against the guides.',
  'Film gate':'The rails guide the backing paper from the upper roll to the lower spool.',
  Cover:'The fascia protects the mechanism and carries the setting scales.',
}
export function checkAssembly(work:Assembly,parts:readonly Component[]){
  const missing=Object.keys(work.loose).length
  const failed=parts.filter(p=>work.broken.includes(p.id)||work.loose[p.id])
  if(!failed.length)return 'Assembly complete. All modeled parts are seated and intact.'
  const families=[...new Set(failed.map(p=>p.family))]
  return missing+' removed · '+work.broken.length+' damaged. Check '+families.slice(0,3).join(', ')+(families.length>3?'…':'.')
}

// Save one snapshot per physical gesture, independent of pointer event rate.
export function timeline<T>(){
  const past:T[]=[],future:T[]=[]
  let group:string|undefined
  function stop(){group=undefined}
  return {
    push(previous:T,gesture?:string){
      if(!gesture||gesture!==group)past.push(previous)
      group=gesture
      future.length=0
    },
    stop,
    get canUndo(){return past.length>0},
    get canRedo(){return future.length>0},
    step(now:T,redo=false){
      stop()
      const from=redo?future:past,to=redo?past:future
      if(!from.length)return now
      to.push(now)
      return from.pop()!
    },
  }
}

// These requirements describe the two game mechanisms. A missing cosmetic
// part does not prevent a movement test with the casing open.
export const mechanisms={
  focus:{name:'Focus drive',requires:['Threaded sleeve','Fixed seat','Carrier casting','Lever pivot','Drive arm','Focus arm','Arm rivet','Guide rail','Lever grip']},
  shutter:{name:'Shutter',requires:['Shutter body','Blade housing','Shutter leaf','Return wire','Wire post','Timing wheel','Timing plate','Release button']},
  winder:{name:'Winder',requires:['Winding arm','Crank hub','Crank grip','Transfer wheel','Axle','Spool shaft','Spool pin','Spool key']},
  trigger:{name:'Trigger link',requires:['Plunger','Link guide','Trigger link','Star wheel','Guide spindle','Link pin','Link seat']},
  reel:{name:'Film advance',requires:['Winding dial','Reel','Spool flange','Dial screw']},
  aperture:{name:'Aperture',requires:['Lens barrel','Aperture leaf','Engraved ring']},
}
export type Probe=keyof typeof mechanisms
export function inMechanism(part:Component,id:Probe){
  if(mechanisms[id].requires.includes(part.name))return true
  switch(id){
    case 'focus':return part.family==='Focus'&&!['Carrier plate','Upper barrel','Distance scale'].includes(part.name)
    case 'winder':return ['Grip pivot','Hub cap','Hub pin','Thrust washer','Spool flange','Spool rim'].includes(part.name)
    case 'shutter':return part.family==='Shutter'||['Release barrel','Release insert'].includes(part.name)
    case 'trigger':return ['Click indicator','Link seat','Plunger collar'].includes(part.name)
    case 'aperture':return ['Barrel trim','Ring pin','Glass retainer'].includes(part.name)
    case 'reel':return part.family==='Winder'
  }
}
export function probe(work:Assembly,parts:readonly Component[],test:Probe){
  const {name,requires}=mechanisms[test]
  for(const item of requires){
    const matches=parts.filter(p=>p.name===item)
    if(!matches.length)return {passed:false,message:name+' unavailable.'}
    const fault=matches.find(p=>work.loose[p.id]||work.broken.includes(p.id))
    if(fault)return {passed:false,message:name+' blocked · '+fault.name+' '+fault.id+(work.loose[fault.id]?' removed.':' damaged.')}
  }
  return {passed:true,message:name+' ready · Move the slider to test travel.'}
}

const notes:Record<string,string>={
  'Release lock':'Turning the release collar locks the button independently of the cocking mechanism.',
  'Focusing screen':'The screen shows the view from the upper lens. A change in focus moves the sharp point on the test target.',
  'Settings window':'The two windows show the selected shutter speed and aperture.',
  'Trigger link':'The plunger slides this link between the guides. Its two pins transmit the stroke.',
  'Star wheel':'The link rotates this wheel as the plunger moves.',
  'Click indicator':'The indicator shows the simulated trigger stroke.',
  'Aperture leaf':'The blades move together to vary the opening in the lens.',
  'Threaded sleeve':'Turning the sleeve advances the carrier. Watch its orange index move against the seat.',
  'Guide rail':'The rails let the lens carrier move forward without twisting.',
  'Shutter leaf':'Five overlapping leaves move together to uncover the light path.',
  'Transfer wheel':'Adjacent wheels turn in opposite directions. Smaller wheels turn faster.',
  'Detent spring':'The spring pushes the pin into the selector to give each setting a positive click.',
  'Pressure plate':'The plate holds the film flat at the gate when the back closes.',
}
export function describe(part:Component,silent:boolean){
  if(notes[part.name])return notes[part.name]!
  if(silent)switch(part.family){
    case 'Controls':return 'The release moves the trigger link along two guides.'
    case 'Finder':return 'A separate sighting tube frames the scene above the lens.'
    case 'Cover':return 'Two quarter-turn locks secure the cover over the trigger link.'
    case 'Winder':case 'Film gate':return 'The top dials turn the reels inside the body.'
    case 'Taking lens':return 'The lens barrel sits on the cover above the trigger link.'
    case 'Back':return 'The rear shell shields the film compartment from light.'
  }
  return functionOf[part.family]
}
