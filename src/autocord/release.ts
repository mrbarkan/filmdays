import { version,playtestBuild } from '../../package.json'

// Increment the public build for a release, never for local test compiles.
export const release='v'+version+' · #'+String(playtestBuild).padStart(3,'0')

export const repository='https://github.com/mrbarkan/filmdays'
export const changelog=[
  {build:'v0.7.2 · #011',changes:[
    'Use the illustrated parts tray in the sidebar. Click Camera controls to fold or expand them.',
  ]},
  {build:'v0.7.1 · #010',changes:[
    'Smaller tool rack. Click Parts tray on the right to show or hide the tray.',
  ]},
  {build:'v0.7.0 · #009',changes:[
    'Use the floating inspection sheet in every difficulty. Inspect extra wear and quote optional work on the detail bench.',
  ]},
  {build:'v0.6.0 · #008',changes:[
    'Practice an inspection and consult the repair manuals from the main menu or Manual.',
  ]},
  {build:'v0.5.11 · #007',changes:[
    'Choosing a tool returns to Select. Master gives clearer feedback on exposed shutter blades.',
  ]},
  {build:'v0.5.10 · #006',changes:[
    'The bench and Settings preview show 0 FPS at rest and skip unnecessary redraws.',
  ]},
  {build:'v0.5.9 · #005',changes:[
    'Measure shutter speed with a virtual light sensor. Compare traces and export the last 20 readings.',
  ]},
  {build:'v0.5.8 · #004',changes:[
    'Interact keeps the camera still. Drag the levers along their tracks or tap a marked setting.',
  ]},
  {build:'v0.5.7 · #003',changes:[
    'The pointer toolbar now uses Q, W, E, A, S and D from top to bottom.',
  ]},
  {build:'v0.5.6 · #002',changes:[
    'Rotate and zoom the Autocord in Settings. Watch the light, lens highlight and tools change as you adjust them.',
    'Updated dropdowns and added the About screen.',
  ]},
  {build:'v0.5.5 · #001',changes:[
    'First shared playtest with repair orders, the sandbox and the F8 notebook.',
    'Added local save backups, imports and recovery after updates.',
  ]},
]
