import type { CameraState, Action } from './simulation'

// Optional walk-in condition. A replacement needs a physical check before sign-off.
export type Condition='bad'|'found'|'new'|'ok'
export type Intake={seal:Condition,winding:Condition,mismatch:boolean}
export const defective=(c?:Condition)=>c==='bad'||c==='found'
export const procedures={probe:'Check light seal',seal:'Fit new seal',winding:'Replace arm'} as const
export type Procedure=keyof typeof procedures

export function filmAdvice(s:CameraState,inspecting=false):{action:Action,label:string,text:string}|undefined{
  const e=s.extra
  if(!e)return
  const f=s.film
  const back={action:{type:'transport',op:'back'} as const,label:f.open?'Close back':'Open back'}
  const crank={action:{type:'transport',op:'crank'} as const,label:'Wind crank'}
  const task=(op:Procedure,text:string)=>({action:{type:'maintain',op} as const,label:procedures[op],text})
  if(f.roll!=='empty')return {action:{type:'transport',op:'clear'},label:'Reset film',text:'Reset the practice roll for a dry check. Repairs are kept.'}
  if(e.winding==='bad')return {...crank,text:'Turn the empty crank and check for slip.'}
  if(e.seal==='bad'&&!f.open)return task('probe','Check for light around the closed back.')
  if(inspecting&&e.seal!=='new'&&e.winding!=='new'){
    if(f.open)return {...back,text:'Latch the back to finish the inspection.'}
    if(e.seal==='found'||e.winding==='found')return {action:{type:'station',station:'repair'},label:'Repair bench',text:'Findings recorded. Return to Repair to complete the diagnosis.'}
  }
  if(e.seal==='found'||e.winding==='found'){
    if(!f.open)return {...back,text:'Open the empty chamber for service.'}
    if(e.seal==='found')return task('seal','Replace the leaking seal along the back.')
    return task('winding','Exchange the slipping winding arm.')
  }
  if(f.open)return {...back,text:'Latch the back before testing.'}
  if(e.seal!=='ok')return task('probe','Check the closed back for light.')
  if(e.winding==='new')return {...crank,text:'Turn the crank to verify the new arm.'}
  return {action:{type:'station',station:'repair'},label:'Repair bench',text:'Film checks clear. Return to Repair or try the practice roll.'}
}
