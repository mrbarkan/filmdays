// A reusable 120 training roll. The brake and interlock are tested without
// exposing film. Stroke lengths and the two leader increments are illustrative.
export const operations={
  back:'Open back', spool:'Move spool', load:'Load 120', thread:'Thread leader',
  crank:'Wind crank', release:'Test interlock', unload:'Remove roll', clear:'Reset film',
} as const
export type Operation=keyof typeof operations
export type Film={
  open:boolean
  roll:'empty'|'loaded'|'threaded'|'finished'
  spool:'top'|'bottom'
  marks:0|1|2
  frame:number
  stroke:'free'|'forward'|'locked'
  turns:number
  passed:boolean
}

export function emptyFilm():Film{
  return {open:false,roll:'empty',spool:'top',marks:0,frame:0,stroke:'free',turns:0,passed:false}
}
export const counter=(f:Film)=>f.open?'0':f.roll==='finished'?'◎':f.frame?String(f.frame):f.roll==='threaded'?'△':'0'
export const operationName=(f:Film,k:Operation)=>k==='back'&&f.open?'Close back':
  k==='crank'&&f.stroke==='forward'?'Return crank':
  k==='crank'&&f.stroke==='free'&&f.frame===12?'Wind off':operations[k]

type Instruction={op:Operation,text:string}
export function transportGuide(f:Film):Instruction{
  if(f.roll==='finished')return f.open?{op:'unload',text:'Lift the wound roll out of the lower chamber.'}:
    {op:'back',text:'The tail is clear. Open the back to retrieve the roll.'}
  if(f.roll==='empty'){
    if(!f.open)return {op:'back',text:'Open the back to check the film path.'}
    if(f.spool==='top')return {op:'spool',text:'Move the empty spool to the lower take-up chamber.'}
    return {op:'load',text:'Seat the 120 practice roll in the upper chamber.'}
  }
  if(f.roll==='loaded')return {op:'thread',text:'Feed the paper leader down into the take-up slot.'}
  if(f.open)return f.marks===2?{op:'back',text:'The arrows meet the red dots. Close the back.'}:
    {op:'crank',text:'Wind until the start arrows meet the red dots.'}
  if(f.stroke==='forward')return {op:'crank',text:'The forward stop caught. Return the handle to its rest.'}
  if(f.stroke==='locked')return {op:'release',text:'Test the interlock to free the crank without exposing film.'}
  return {op:'crank',text:f.frame===12?'Wind the last of the paper onto the lower spool.':'Wind forward to the next frame stop.'}
}

export function operate(f:Film,k:Operation){
  const ok=(patch:Partial<Film>,message:string)=>({film:{...f,...patch},message,blocked:false})
  const block=(message:string)=>({film:f,message,blocked:true})
  switch(k){
    case 'clear':return ok(emptyFilm(),'Practice roll reset. Repair progress kept.')
    case 'back':
      if(f.open){
        if(f.roll==='loaded')return block('The leader is loose. Thread it first.')
        if(f.roll==='threaded'&&f.marks!==2)return block('Match the arrows to the red dots first.')
        return ok({open:false},'Back latched. Pressure plate seated.')
      }
      if(f.roll==='threaded')return block('Roll in transit. Finish winding or reset the practice roll.')
      return ok({open:true,frame:0},'Back open. Counter reset.')
    case 'spool':
      if(!f.open)return block('Open the back to reach the spool.')
      if(f.spool!=='top'||f.roll!=='empty')return block('Take-up spool already seated.')
      return ok({spool:'bottom'},'Empty spool seated below.')
    case 'load':
      if(!f.open)return block('Open the back to load film.')
      if(f.roll!=='empty')return block('A roll is already in the camera.')
      if(f.spool==='top')return block('Move the empty spool down first.')
      return ok({roll:'loaded'},'120 roll seated. Leader free.')
    case 'thread':
      if(!f.open||f.roll!=='loaded')return block('Open the back and seat a fresh roll first.')
      return ok({roll:'threaded'},'Leader engaged in the lower slot.')
    case 'crank':
      if(f.roll==='empty')return ok({turns:f.turns+1},'Free rotation. No film to engage the frame stop.')
      if(f.roll==='loaded')return block('The take-up spool has no grip on the leader.')
      if(f.roll==='finished')return block('End of roll. The tail is free.')
      if(f.open){
        if(f.marks===2)return block('Start marks aligned. Close the back.')
        return ok({turns:f.turns+1,marks:f.marks===0?1:2},f.marks?'Start marks aligned.':'Leader taut. Keep winding.')
      }
      if(f.stroke==='locked')return block('Crank locked. Test the interlock first.')
      if(f.stroke==='forward')return ok({stroke:'locked',frame:f.frame+1},'Handle home. Frame '+(f.frame+1)+' locked.')
      if(f.frame===12)return ok({roll:'finished',turns:f.turns+2},'Tail wound. Tension released.')
      return ok({stroke:'forward'},'Frame stop engaged.')
    case 'release':
      if(f.stroke!=='locked')return block('Wind forward and return the handle first.')
      return ok({stroke:'free',passed:true},'Interlock passed. Advance released.')
    case 'unload':
      if(!f.open)return block('Open the back first.')
      if(f.roll==='empty')return block('No film to remove.')
      if(f.roll==='finished')return ok({...emptyFilm(),open:true,passed:f.passed},'Full roll removed. Empty spool above.')
      return ok({...emptyFilm(),open:true,spool:'bottom',passed:f.passed},'Practice roll removed. Take-up spool below.')
  }
}

// Shared by the crank, paper, spool diameters and the transport diagram.
export function filmPosition(f:Film){
  if(f.roll==='finished')return 16
  if(f.roll!=='threaded')return 0
  return f.marks+f.frame+Number(f.stroke==='forward')
}
