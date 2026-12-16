import type { CaseState, Feedback, Stage, ToolId, Verb } from '../engine/types'
import type { nextStep } from '../engine/engine'

export const tools: Record<ToolId, string> = {
  inspect: 'Inspect', release: 'Release', hand: 'Hand', adjust: 'Adjust',
}
export const stages: Record<Exclude<Stage, 'complete'>, string> = {
  inspection: 'Inspection', disassembly: 'Disassembly', diagnosis: 'Diagnosis',
  repair: 'Repair', reassembly: 'Reassembly', testing: 'Final test',
}
const hints: Record<Verb | 'diagnose', [string, string]> = {
  inspect: ['Select Inspect to examine the camera.', 'Inspect the camera to begin.'],
  unlock: ['Choose Release to free the locks.', 'Select a brass lock to release it.'],
  remove: ['Choose Hand to lift the cover.', 'Lift off the front cover.'],
  diagnose: ['Choose Inspect to examine the link.', 'Inspect the brass trigger link.'],
  adjust: ['Choose Adjust to align the link.', 'Fit the link into the dashed outline.'],
  attach: ['Choose Hand to replace the cover.', 'Select the front cover in the tray.'],
  lock: ['Choose Release to refit the locks.', 'Select a lock in the tray to refit it.'],
}

export function guidance(next: ReturnType<typeof nextStep>, state: CaseState) {
  if (next.type === 'complete') return 'Service order complete'
  if (next.type === 'test') return state.aligned ? 'Test the click to finish.' : 'Test the click to confirm the fault.'
  const key = next.type === 'inspect' && next.parts.includes('linkage') ? 'diagnose' : next.type
  return hints[key][state.tool === next.tool ? 1 : 0]
}

export const messages: Record<Feedback, string> = {
  start: 'Read the service order, then examine the camera.',
  selected: 'Tool selected.',
  guided: 'Guidance on. Follow the highlighted targets.',
  unguided: 'Guidance off. The service order and tools are still available.',
  failed: 'No click. Check what’s behind the front cover.',
  passed: 'Click! The link is aligned and both locks are secure.',
  inspect: 'Both locks are secure. Let’s check the reported symptom.',
  unlock: 'Lock released and placed in the tray.',
  remove: 'Cover removed. The trigger link is visible.',
  adjust: 'The link fits its outline. You can close the camera.',
  attach: 'Front cover fitted. Return the locks from the tray.',
  lock: 'Lock secured.',
  inspectFirst: 'Use Inspect on the camera body before testing or opening it.',
  testFirst: 'Run the click test before opening the camera.',
  stillLocked: 'The cover is held in place. Release both locks first.',
  coverFirst: 'Return the front cover before fitting the locks.',
  hidden: 'That part is still inside the camera.',
  diagnoseFirst: 'Inspect the trigger link before adjusting it.',
  repairFirst: 'The link needs to fit its slot before the cover can go back.',
  wrongTool: 'Choose the correct tool for this part.',
  unavailable: 'That part can’t move there.',
  open: 'Test blocked. The front cover is off.',
  loose: 'Test blocked. Both locks must be fitted.',
  silent: 'Still silent. The fault is inside the camera.',
  finished: 'Service complete. Both locks are secure and the click test passed.',
  alreadyInspected: 'You’ve already inspected this part.',
  aligned: 'The link is already aligned.',
}
export const toolHelp: Record<ToolId, string> = {
  inspect: 'Examine the camera or a visible trigger link.',
  release: 'Select a lock on the camera to release it, or in the tray to refit it.',
  hand: 'Select the front cover to move it between the camera and tray.',
  adjust: 'Select the inspected link to move it into its slot.',
}
