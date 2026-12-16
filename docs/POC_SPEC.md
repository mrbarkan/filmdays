# Film Days: Workshop — POC v0.1

## Product intent
A small browser-first camera repair puzzle in the Film Days universe. A single workbench, a single camera, a satisfying cycle of inspect → disassemble → diagnose → repair → reassemble → test. The long-term Film Days shop game for macOS and Windows remains a separate future project. The prototype is a way to validate the interaction loop, the appetite for technical photography games and the audience's response to transparent AI-assisted production. It should be enjoyable without prior camera knowledge. It is not a real-world repair guide or professional qualification.

### Decisions and assumptions
- User direction: Holga first, Olympus Trip 35 second, more intricate cameras later; optional AR-like visual guidance; production with AI and limited human time.
- Prototype assumption (reversible): start with an unbranded fictional toy medium-format camera inspired by the simplicity of a Holga. It must not be presented as an accurate Holga repair. The first fault is a displaced fictional linkage, not a sourced defect. Real camera modules need source research, rights assessment and qualified review before being represented as authentic.
- Prototype assumption: web-native implementation rather than Godot for this isolated experiment; eventual full game engine remains undecided. Prefer portable data schemas and pure state logic. No promise that a future port is automatic.
- English-first UI, localization-ready strings; desktop keyboard and mouse first. Aim for a 5–10 minute guided case; tune with testing.

## Screen and feel
A single responsive screen designed around a 1280×720 desktop viewport, with a central camera, a subdued green cutting mat, warm wood, analog workbench details, parts tray, tool selection and service card. Use `references/workbench.png` as mood reference only. The camera must be a composition of independent interactive vector layers rather than a flat generated picture. Art should be coherent and tactile, not hyperrealistic. Keep clickable targets legible at smaller desktop sizes. Support keyboard traversal, visible focus, textual alternatives to color, mute, reduced motion and reset. UI states should never be conveyed solely by sound.

Zones:
- Header: Film Days / Workshop, case ID, help mode, sound toggle, restart.
- Center: camera layers and context-sensitive inspection view; zoom if needed.
- Left: fictional tool selector and service notes.
- Right: parts tray and optional guidance, with explicit status.
- Footer: case stage, inspect/test actions and short feedback.

## First case: FD-001 — The Silent Click
Customer symptom: “It doesn't make the usual click.” All parts, names and relationships below are fictional puzzle abstractions, not a Holga diagram or real mechanical sequence.

| ID | Purpose | Initial state |
|---|---|---|
| shell | Removable outer cover layer | attached |
| fastener_a | Abstract locking token A | locked |
| fastener_b | Abstract locking token B | locked |
| linkage | Fictional trigger-link puzzle tile | displaced / hidden |
| indicator | Virtual test indicator | fails |

Interaction progression (virtual only):
1. Inspect the object, trigger an abstract click test, see failure and read service notes.
2. Select a virtual release tool, unlock both fastener tokens in either order; move tokens into tray with simple animation.
3. Select/remove the now-accessible cover layer; reveal interior and expose linkage.
4. Inspect the linkage, compare its two possible states; use a virtual adjust action to snap the displaced tile into a matching slot. No real-world tool technique is taught.
5. Reattach the cover and both locking tokens from tray; order between tokens remains free.
6. Run final virtual test. Success requires fixed linkage, all parts returned and all locks engaged. Show completed order, time, hints used and optional replay.

Wrong tool or blocked part must never corrupt state. Provide plain feedback; invalid actions do not advance the case. Use reversible actions where possible; no timer pressure in guided mode. Final testing fails with a helpful reason if case is incomplete. Do not automatically solve a case for the player.

### Guidance modes
- Guided: highlight next eligible targets, show virtual tool and one-line action; optional motion arrows.
- Assisted: no continuous arrows; on-demand hint exposes category or area, then specific target. Track hint usage.
- Technician (later milestone): symptom and notes only, manual-like fictional diagram, no automatic highlights. No punitive damage simulation in POC. Mode changes preserve progress.

### Interaction feedback
Use hover, focus, selected state, blocked state, subtle micro-animation and original synthesized audio (optional). Parts tray must reflect actual removed state. Clicking a blocked object explains what is required without breaking state. Support keyboard selection and activation; do not make precise drag gestures mandatory.

## Simulation architecture
Keep a pure data-driven state engine (no DOM dependencies) with typed PartDefinition, ToolDefinition, CaseDefinition, CaseState, Action, ActionResult. Suggested action names: inspect, selectTool, unlock, remove, adjust, attach, lock, test, requestHint, reset. Parts have IDs, display metadata, visibility conditions, permitted actions and dependencies. Derived selectors determine allowed actions, visible parts, tray contents, next guidance and completion. Validate case schemas and references; avoid circular dependencies. No arbitrary code evaluation in case JSON. Keep UI copy separate from mechanics. Prevent action races during animation. Start with one case definition; avoid building a generic physics engine or excessive abstraction.

Suggested structure:
```
 src/
   engine/          # pure state, validation, transitions, selectors
   cases/           # fictional case definitions
   ui/              # workbench, camera layers, tools, tray, HUD
   assets/          # original vector and synthesized audio assets
   styles/
 tests/             # unit and browser tests
 docs/              # spec, roadmap, dev log, asset provenance
 references/        # concept art only
```
Use local storage only for optional preferences, not required to play. No tracking or external calls. Document commands in README. Static build should run on a standard local server or static host, including a subpath deployment; never rely on a live API. Future desktop packaging is an option, not part of this build.

## Definition of success
- A new player can reach completion in one uninterrupted session; all virtual parts visibly change state and tray counts remain consistent.
- A wrong action cannot skip dependencies, duplicate parts, or prematurely pass the final test.
- Reset and replay work reliably; help can be toggled without losing progress.
- All core controls work with keyboard and pointer, with clear feedback and no console errors in the tested browser.
- `npm run test`, `npm run build` and the documented browser test command pass (or failures explicitly reported).
- Playtest target, not measured yet: at least 4 of 5 new players finish guided mode unassisted by a facilitator and understand the loop. Ask about satisfaction, clarity, willingness to play another camera, and perceptions of AI-assisted production; obtain consent for any feedback collection.

## Out of scope
Full shop, customer narrative, economy, inventory system beyond tray, real service documentation, 3D, live AR, electrical or chemical procedures, soldering instructions, mobile optimization, Steam integration, online accounts, achievements and multiple cameras. Later real-camera representations should have per-claim references, original artwork, rights review and technical reviewer approval. Maintain an asset and AI-use provenance log. No fabricated citations or claims of mechanical accuracy.
