import type { CaseDefinition } from '../engine/types'

export const silentClick: CaseDefinition = {
  id: 'FD-001',
  title: 'The Silent Click',
  symptom: '“It doesn’t make the usual click.”',
  parts: [
    { id: 'fastener_a', kind: 'token', label: 'Lock A', actions: ['unlock', 'lock'], dependsOn: [] },
    { id: 'fastener_b', kind: 'token', label: 'Lock B', actions: ['unlock', 'lock'], dependsOn: [] },
    { id: 'shell', kind: 'cover', label: 'Front cover', actions: ['inspect', 'remove', 'attach'],
      dependsOn: ['fastener_a', 'fastener_b'] },
    { id: 'linkage', kind: 'tile', label: 'Trigger link', actions: ['inspect', 'adjust'],
      dependsOn: [], hiddenBy: 'shell' },
    { id: 'indicator', kind: 'indicator', label: 'Click test', actions: [], dependsOn: [] },
  ],
  tools: [
    { id: 'inspect', actions: ['inspect'] },
    { id: 'release', actions: ['unlock', 'lock'] },
    { id: 'hand', actions: ['remove', 'attach'] },
    { id: 'adjust', actions: ['adjust'] },
  ],
}
