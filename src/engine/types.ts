export type PartId = 'shell' | 'fastener_a' | 'fastener_b' | 'linkage' | 'indicator'
export type ToolId = 'inspect' | 'release' | 'hand' | 'adjust'
export type Verb = 'inspect' | 'unlock' | 'remove' | 'adjust' | 'attach' | 'lock'
export type Stage = 'inspection' | 'disassembly' | 'diagnosis' | 'repair' | 'reassembly' | 'testing' | 'complete'

export interface PartDefinition {
  id: PartId
  kind: 'cover' | 'token' | 'tile' | 'indicator'
  label: string
  actions: readonly Verb[]
  // Predecessors must be in the tray to remove this part. Reverse for assembly.
  dependsOn: readonly PartId[]
  hiddenBy?: PartId
}
export interface ToolDefinition {
  id: ToolId
  actions: readonly Verb[]
}
export interface CaseDefinition {
  id: string
  title: string
  symptom: string
  parts: readonly PartDefinition[]
  tools: readonly ToolDefinition[]
}
export interface CaseState {
  readonly tool: ToolId
  readonly guided: boolean
  readonly inspected: boolean
  readonly initialTest: boolean
  readonly removed: readonly PartId[]
  readonly diagnosed: boolean
  readonly aligned: boolean
  readonly complete: boolean
}
export type PartAction = { type: Verb; part: PartId }
export type Action = PartAction
  | { type: 'selectTool'; tool: ToolId }
  | { type: 'toggleGuidance' } | { type: 'reset' } | { type: 'test' }

export type Feedback = Verb | 'start' | 'selected' | 'guided' | 'unguided' | 'failed'
  | 'passed' | 'inspectFirst' | 'testFirst' | 'stillLocked' | 'coverFirst'
  | 'hidden' | 'diagnoseFirst' | 'repairFirst' | 'wrongTool' | 'unavailable'
  | 'open' | 'loose' | 'silent' | 'finished' | 'alreadyInspected' | 'aligned'
export interface ActionResult {
  state: CaseState
  accepted: boolean
  feedback: Feedback
}
