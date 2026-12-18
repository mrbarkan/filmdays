# Development log

## v0.1 — handoff
Planning package only; no code has been written or tested. Web-native POC stack and fictional first case are provisional decisions. Reference illustration generated with AI; not a factual camera diagram. Record milestone changes and actual test output here.

## 2026-12-13 — M1 · Playable Graybox

### Implementation decisions

- Built only FD-001, The Silent Click. Kept the service order visible throughout. Selecting the body with Inspect records the initial examination. The first click test then confirms the symptom and opens disassembly. Later unsuccessful tests give reasons without advancing the puzzle.
- Used TypeScript and Vite with plain DOM buttons, inline SVG layers and CSS. Kept case data, pure transitions, selectors and presentation separate. Typed definitions hold the part labels, permitted actions, virtual tool mappings, layer visibility and dependencies. Startup checks the supported schema, references, duplicates and dependency cycles. This engine deliberately targets the single camera structure in the spec.
- Used one list of removed IDs for both the tray and camera. Reverse dependencies protect reassembly. Locks can move independently in either order, including refitting one early. The cover stays off until the repair. Inspecting the exposed link reveals its matching outline. Adjust snaps the tile into place. The test requires the diagnosis, alignment, cover and both locks before marking the order complete.
- Chose four tools. Inspect examines, Release moves locks in either direction, Hand moves the cover and Adjust fits the link. No drag gesture or timing requirement. Repeated or blocked actions preserve state. Changes are immediate with no animation queue. The lamp and service card show the last actual test result until a new test succeeds.
- Guided mode defaults on. The switch hides the prompt and highlights while keeping the same puzzle and progress. There is no separate difficulty mode. Restart asks for confirmation and keeps the guidance preference. A reload clears all state. Completion freezes the order until restart.
- Used native buttons, keyboard shortcuts, focus outlines, text alongside color, a live feedback area and a native restart dialog. Focus moves to a remaining control when a part leaves the camera or tray. The layout targets 1280×720 desktop. The reference informed the green grid, warm bench and camera placement only.
- Bundled all runtime resources locally with relative paths. No network APIs, telemetry, persistence, backend or publishing. Local testing used loopback addresses only.

### Files and provenance

| Files | Purpose and origin |
| --- | --- |
| `package.json`, `package-lock.json`, `tsconfig.json`, `vite.config.ts`, `playwright.config.ts`, `.gitignore`, `index.html` | Local app scaffold, scripts, pinned dependency tree and browser test configuration |
| `src/cases/silentClick.ts`, `src/engine/types.ts`, `src/engine/engine.ts` | Fictional case data, validation, state transitions, action guards and selectors |
| `src/main.ts`, `src/ui/workbench.ts`, `src/ui/copy.ts`, `src/ui/icons.ts`, `src/styles/workshop.css` | Event handling, UI, instructions, original outlined icons and layout |
| `src/assets/camera.svg`, `src/assets/wood.svg` | Original geometric SVG layers and repeating line pattern written for the game. The supplied AI-generated `references/workbench.png` was inspected for mood only and is excluded from the build. No external photographs, branded logos, manuals or sounds were used. |
| `public/licenses/DM-Sans.txt`, `public/licenses/IBM-Plex-Mono.txt` | SIL Open Font License 1.1 notices copied from the respective Fontsource packages. DM Sans by the DM Sans Project Authors and IBM Plex Mono by IBM are loaded from the local bundle. |
| `tests/engine.test.ts`, `tests/browser/workshop.spec.ts` | Vitest simulation checks and Playwright browser checks |
| `README.md`, `docs/DEV_LOG.md` | Replaced starter setup directions with play and verification instructions. Preserved the handoff entry above. |

Codex assisted with the implementation, original SVG markup, UI copy, tests and documentation. All dimensions, lens markings, fault behavior and interactions are illustrative game choices. No claim of real mechanical accuracy or technical review is made. The prototype never calls an AI service.

### Verification

Tested on macOS with Node 26.3.0 and npm 11.17.0. Production output is generated in `dist/`. Dependencies, generated output and test artifacts are ignored.

| Check | Final result |
| --- | --- |
| `npm run test` | **12 passed** in Vitest. Includes malformed cases, dependency cycles, early tests, wrong tools, repeated actions, hidden parts, tray consistency, all four lock-order combinations, reversible moves, reset, guidance changes and following guidance from every reachable gameplay configuration with guidance on. |
| `npm run build` | **Passed** strict TypeScript checking and Vite production bundling. Both font licenses were present in the build. |
| `npm run test:browser` | **3 passed** in headless Google Chrome via Playwright against the production preview. Full pointer and keyboard completions, blocked moves, guidance changes, restart after completion, mixed inputs and cancel/confirm mid-case. No page exceptions, browser console errors or nonlocal requests detected in these runs. |
| `npm run dev` | **Passed** local startup and interaction check at localhost port 5173. Inspected browser renders at 1280×720, 1440×900 and 1024×700 during development. |

Initial checks exposed a TypeScript action narrowing error and a preview conflict with a manually running Vite preview. Split the action variants and stopped the extra preview. A mixed-input test then caught the focused cover intercepting lock clicks after keyboard shortcuts. Removed focus-based layer reordering and reran the suite. Also tightened the service-order heading at smaller widths and simplified the tool prompts. The terminal emitted a nonfatal Node color-setting warning during Playwright runs.

### Limits and stopping point

M1 ends after one guided fictional case with reset. No audio, animated transfers, final artwork, hint ladder, other modes, time or hint metrics, replay summary, additional cameras or deployment. The game needs a local HTTP server and installed assets for offline play. No saved sessions. Mobile, other browsers and a full accessibility review remain unverified. No independent player study was conducted, so completion time, clarity and enjoyment are unmeasured.

## 2026-12-13 — M2 · Tactile art and feedback

### Scope and decisions

- Followed the request to develop step 2 as approval to proceed with the roadmap’s second milestone. Kept FD-001, the same controls and the complete M1 puzzle. No changes to simulation state, action rules, case data, tool requirements or the existing tests.
- Illustrated the chassis, knurled dials, lamp, leather panels, lens, locks, reels, gears and link as separate vector groups. Kept the lock centers and camera coordinate system aligned with the existing button targets. Reused the actual lock and cover drawings for the tray and transfers. The exposed link now sits farther above its matching outline to make the before/after positions easier to read.
- Borrowed the warm light, wood, grid, loose film and bench materials from the mood of the supplied reference. Added a taped and ruled service slip, enamel tool buttons with individual illustrations, a recessed parts tray, a textured mat and a small strip of landscape frames. The strip is decorative and ignores input.
- Rendered the authoritative state immediately. Temporary noninteractive SVG copies move for 245 ms per lock and 305 ms for the cover. Reversing the same part cancels its previous flight. Separate locks can travel concurrently. Reset, resizing, hiding the page or turning motion off clears effects. No simulation updates depend on animation completion. Other short effects include inspection glints, a link snap, shutter press, test light and iris response.
- Added keyboard-operable Sound and Motion switches with on/off labels and switch semantics. Sound defaults on after interaction, with no startup audio. The browser’s reduced motion setting starts motion off and live system changes are respected. Manual opt-in is available. Only these two preferences use optional local storage. No case or usage data is stored. Blocked storage, muted sound and missing Web Audio leave visual and text feedback available.
- Web Audio generates short impacts from layered decaying tones and filtered noise. Failed tests produce a dull response. Successful tests have a two-part shutter sound. Muting stops current playback. No microphone, external audio, backend or runtime downloads.

### Changes and provenance

| Files | Changes |
| --- | --- |
| `src/assets/camera.svg`, `tools.svg`, `frames.svg`, `texture.svg`, `wood.svg` | Original vector drawings, landscape frames, patterns and procedural surface textures. No raster artwork from the supplied reference was embedded. |
| `src/main.ts`, `src/ui/workbench.ts`, `src/ui/icons.ts`, `src/styles/workshop.css` | Feedback hookup, switches, SVG instances, controls, workbench styling and motion-aware hover states |
| `src/ui/feedback.ts`, `src/ui/motion.ts`, `src/ui/sound.ts` | Presentation preferences, cancellable animations and original synthesized sound cues |
| `tests/browser/feedback.spec.ts` | Six new browser checks for audio, accessible fallback, rapid input, cancellation and desktop visuals |
| `README.md`, `docs/DEV_LOG.md`, `docs/previews/m2-workshop.png`, `docs/previews/m2-link.png` | Startup and settings documentation, implementation record and local browser captures |

Codex assisted with the artwork, implementation, synthesis, checks and documentation. The PNG previews are screenshots of the running game. The M1 font licenses still apply. No new dependencies, external images or sound libraries were added. The interior and its sounds remain fictional.

### Verification

| Command or check | Result |
| --- | --- |
| `npm run test` | **12 passed** in Vitest, including alternate orders, blocked moves, reset and reachability. |
| `npm run build` | **Passed** strict TypeScript and Vite production build, 17 modules transformed. |
| `npm run test:browser` | **9 passed** against the production preview in headless Google Chrome. All three M1 tests remain intact. |
| Desktop artwork | Front and interior viewport checks at **1024×700**, **1280×720** and **1440×900** passed. Verified visible layers, accessible button centers, no viewport overflow, separation of art and labels, slot position and occupied tray drawings. PNGs are captured for human review. Inspected the camera, open puzzle, transfers and final iris response in Chrome. |
| Feedback | Observed nonzero audio buffers and distinct failed/successful durations, no new buffers during muted play, saved switch choices, system motion changes, play without audio or storage, and cleanup of paused transfers on reversal, motion disable and restart. |
| Local startup | The running Vite dev server returned HTTP 200 at localhost port 5173 and served both saved previews. |

During development, two full-page screenshot attempts timed out. Viewport captures at the target desktop sizes succeeded. A paused-animation review found that animating the iris inside a referenced SVG definition did not update the visible lens. Placed the live lens in the camera layer and reused its artwork in the tray, then verified the moving iris. Corrected a TypeScript type error in the new audio test before the successful build. The existing terminal color-setting warning remained nonfatal.

### Limitations and stopping point

The automated sound check observes generated Web Audio samples, not physical speaker volume or subjective sound quality. The visual tests check layout and capture screenshots without pixel-by-pixel baselines. Chrome desktop only. No independent user study or mobile validation. The prototype still needs a local server for offline play. No M3 modes, hint ladder, replay metrics, extra cameras, publishing or deployment.

## 2026-12-14 — Autocord v0.2 · separate 3D handling experiment

### Scope and implementation decisions

The request to build the real-camera concept led to a separate browser entry at `/autocord/`. The original M1/M2 fictional repair case still runs at `/`. This experiment introduces 3D for the new page only and leaves the Workshop roadmap and M3 untouched. It tests the experience of operating a camera before considering disassembly or additional camera models.

- Built the camera from independently modeled Three.js geometry and Canvas textures. WebGL 2 supports direct interaction with the rotating camera, hinged hood, magnifier, movable twin-lens panel, focus and exposure controls, counter, crank and release. Rendering updates on demand. No Blender, Unreal, remote viewer or camera permission is needed.
- Paired direct manipulation with labeled buttons, sliders, shortcut keys and a help dialog. Pick up changes the viewing distance. Dragging rotates the camera in inspection and reframes the scene in the finder. Viewfinder opens the hood and moves the eye above it. Magnifying the reversed focusing screen leaves the saved composition unchanged.
- Kept camera state and film rules in pure TypeScript. Focus uses inverse distance with half-step input. One wind prepares one exposure. Each shot stores its settings and composition. A full roll blocks further exposures. New roll retains camera settings, reset restores defaults and both request confirmation if there are photos.
- Drew a single alpine lake scene in layers at 1.4 m, 8 m and infinity. Defocus depends on distance and aperture. The finder uses the fixed f/3.2 viewing lens independently of the taking lens. The virtual meter assumes ISO 100, with f/8 at 1/125 second as its reference. Print brightness, depth of field, grain and vignette are simulated. The contact sheet holds up to twelve 960×960 PNGs in memory for immediate review and optional local saving.
- Used synthesized mechanical cues, a mute toggle, motion control and the reduced-motion preference. Camera settings and photos last only for the current page. The simulation needs a local HTTP server after installation and makes no external runtime requests.

### Changed files and provenance

| Files | Purpose |
| --- | --- |
| `autocord/index.html`, `vite.config.ts`, `package.json`, `package-lock.json`, `public/licenses/Three.txt` | Second Vite entry, Vitest coverage, Three.js 0.181.2, TypeScript definitions and MIT notice |
| `src/autocord/simulation.ts`, `film.ts` | Camera rules, exposure, original procedural landscape, viewing screen and prints |
| `src/autocord/model.ts`, `view.ts`, `bench.ts` | Camera meshes, materials, picking, animation, viewpoints and illustrated bench |
| `src/autocord/main.ts`, `style.css`, `src/ui/sound.ts` | Controls, accessible feedback, review, download and shared synthesized effects |
| `tests/autocord.test.ts`, `tests/browser/autocord.spec.ts` | Five new logic tests and three production browser scenarios |
| `README.md`, `docs/AUTOCORD_REFERENCES.md`, `docs/DEV_LOG.md`, `docs/previews/autocord*.png` | Local instructions, evidence, decisions and three browser captures |

Codex assisted with research, modeling, procedural artwork, implementation, testing and documentation. [Reference notes](AUTOCORD_REFERENCES.md) separate observations from design choices. The operating manual and Lordcolus photographs were consulted for visual and operating details. No third-party photos, manual content, logos, recordings or prebuilt camera assets were bundled. Existing font licenses still apply. The [camera](previews/autocord.png), [finder](previews/autocord-finder.png) and [print](previews/autocord-print.png) previews are captures of the running prototype.

### Verification

| Check | Result |
| --- | --- |
| `npm run test` | **17 passed** across two Vitest files. Includes finder transitions, focus and aim limits, exposure, independent viewing optics, shot settings, winding, capacity, reload and reset. |
| `npm run build` | **Passed** strict TypeScript and Vite. Both HTML entries and license files exist in `dist/`. Vite warned about the separate 539.01 kB minified Autocord chunk (144.26 kB gzip). The Workshop entry does not load it. |
| `npm run test:browser` | **12 passed** in headless Chrome against the production preview. All nine existing checks passed. The three Autocord scenarios exercised 3D input, controls, reset, finder, magnification, keyboard, relative print brightness, PNG download, full roll, reduced motion and reload. No external requests or page errors were observed in those scenarios. |
| Local review | Opened the simulator, inspected the exterior and finder, and took a test shot. Checked desktop layouts at 1024×700, 1280×720 and 1440×900. Both local routes responded on port 5173. |

An intermediate build referenced the stylesheet before it existed. Adding the stylesheet resolved it. An early browser run passed 11 of 12 checks. The lever test tried to hover before the reset pose was drawn. Verified the lever target and waited for the anchored crank marker to reappear before dragging. Repeated the new scenarios and reran the full suite after matching the viewing blur to the f/3.2 model marking. The terminal color-setting warning remained nonfatal.

### Known limits

This is an exterior handling study. Exact variant, dimensions, mechanical travel and optical calibration have not been checked against the owner's Autocord. The single landscape uses approximate depth planes. Shutter speed affects brightness only. There is no subject motion, timed shutter simulation, physical film loading or internal repair. Download any photos before refreshing, resetting or changing rolls. Desktop WebGL 2 is required. Mobile devices, other browser engines and assistive technologies have not been comprehensively tested. Difficulty levels, community schematic imports and real repair procedures remain outside this experiment. No publishing or deployment.

## 2026-12-14 — AC–01 · Autocord repair bench

### Correction and scope

The earlier handling experiment misunderstood the goal. The Autocord at `/autocord/` is now a repair-only game. Removed the photo scene, active finder, winding and exposure commands, capture, film state, contact sheet, downloads and related shortcuts. The exterior retains decorative controls. A bench test produces diagnostic feedback only. The earlier finder and print previews are historical files outside the game. The original Workshop case at `/` is unchanged. No new roadmap milestone, deployment or publication.

### Decisions and changed files

- `src/autocord/simulation.ts` replaces photography state with pure typed transitions. The player inspects the lens board, confirms a failure and works on five checks. The tray holds two locks, the board, the cam and the leather. Both lock orders work. Inspection of the exposed shutter diagnoses contamination, a dry pivot and a chipped return cam. Access, tool, cleaning and reassembly checks prevent skipped repairs and duplicate parts. Early reassembly is reversible. A final test requires an empty tray, clean glass, a serviced shutter with its new cam, fitted replacement leather and zero offset on both axes.
- `src/autocord/model.ts` and `view.ts` retain the original Three.js exterior and add damaged surfaces, dust, a removable board, lock pins, stylized gears, shutter, residue and pivot. Mesh picking and projected buttons trigger the same actions. Five removable parts move out and back over roughly 230 ms with motion enabled. Geometry follows simulation state and animation never gates a repair. The focus lever and board move with the virtual adjustment.
- `autocord/index.html`, `src/autocord/main.ts`, `style.css` and `kit.svg` provide an order, checklist, parts tray, seven tools, guidance switch, manual, test, restart and completion stamp. Six lens marks accept wiping or individual activation. Partial work persists between visits to the close-up. Two independent sliders position the calibration ring against a fixed crosshair. Both axes include numeric and textual feedback. The keyboard shortcuts, motion preference, optional sound and alternate controls are documented in the README.
- Replaced `src/autocord/film.ts` with `surface.ts` containing just drawing utilities. Simplified `bench.ts` to the gridded mat and studio lighting. Removed the winding effect from `src/ui/sound.ts`. Reused the original synthesized Workshop cues and illustrations in `src/assets/tools.svg`. New cleaning, oil and spare-part icons, materials and service geometry are original. Codex assisted with design, modeling, code, tests and documentation. No new dependencies or imported media.
- Replaced the obsolete photography checks in `tests/autocord.test.ts` and `tests/browser/autocord.spec.ts`. Retained all original Workshop checks. Updated `README.md` and [reference notes](AUTOCORD_REFERENCES.md). Captured the running game at 1280×720 in [the workbench](previews/autocord.png), [open camera](previews/autocord-open.png), [lens close-up](previews/autocord-glass.png), [optical bench](previews/autocord-alignment.png) and [completed case](previews/autocord-complete.png).

### Verification

| Check | Result |
| --- | --- |
| `npm run test` | **18 passed** across two Vitest files, including six AC–01 checks for prerequisites, hidden parts, disassembly order, rework, replacements, unique deposits, independent adjustment axes, guided recovery, sign-off and reset. |
| `npm run build` | **Passed** strict TypeScript and Vite, 29 modules transformed. The separate 3D entry is 540.96 kB minified and 144.34 kB gzip. Vite's 500 kB size warning remains visible. |
| `npm run test:browser` | **12 passed** in Chrome on the production preview, including nine original tests and three AC–01 scenarios. Exercised a full repair, a failed parallax-only retest, actual mesh picking, rotation and zoom, blocked actions, reset and cancel, partial cleaning, disabled photography controls, keyboard input, guidance switching and reduced motion at 1024×700. The Autocord tests found no remote requests or page errors. Node's terminal color warning was nonfatal. |
| Local playthrough | Both routes returned HTTP 200 on localhost port 5173. A separate desktop playthrough reached the passing test after service and reassembly. |

During the changeover the old photography tests referenced removed types until replaced. Visual review also caught reused SVG identifiers shadowing the tool buttons. Gave buttons separate IDs and checked the pressed state in Playwright. Moved the completion stamp to a corner so the restored camera stays visible. Rebuilt and repeated all tests after the final changes.

### Limits

AC–01 is a single fixed fictional service order. The reference images support exterior styling only. The removable assemblies, damaged parts, combined shutter service and unitless optical alignment puzzle have no variant-specific technical validation. The game simulates no chemical process, actual optical measurement or detailed real-world disassembly. Hardware-accelerated WebGL 2 and a local HTTP server are needed. Refreshing loses progress. Only desktop Chrome was tested for this change. Other browsers, touch devices, full assistive technology coverage and independent player feedback remain unverified.

## 2026-12-14 — AC–01 · Research, model detail and customer case

### Evidence and design decisions

Reworked the same Autocord repair case in response to the request for parts research, a higher-fidelity render, a more educational game and a written customer report. No photography mode or second Autocord case. The [research dossier](AUTOCORD_RESEARCH.md) maps the service literature, variant differences, disassembly photographs, part identifiers, teaching points and limits. The earlier repair entry describes the previous iteration.

- Compared the matching Lordcolus Type I front, crank, opposite-side and lens-detail photographs to the model. Consulted the operating manual, the CdS III service document, a collector register, the MXV, Model III and CdS accounts, This Old Camera’s helicoid discussion and Mike Eckman's 1958 repair. Inspected Model III teardown photographs. The independent accounts disagree on cover hardware. Kept the non-metered visual reference and grouped access into two screw sets. Part IDs in the research dossier are scoped to the documented CdS III.
- Replaced the invented upper gear train and chipped return cam with a service cutaway around the taking lens. The skin conceals fasteners, the front cover carries the scales, both cells remain on the moving standard and the lower cell can go to the tray separately. The upper cell stays on the camera for inspection. Components lift and refit independently. The newly visible controls are projected onto their actual poses.
- Rebuilt the curved casting, waist, bayonet seats, threaded rings, hub, focusing scale and side fittings. Added orientation-dependent reflections on convex glass, procedural finish and machining marks, leather damage, key-light shadows and cooler edge lighting. The shutter view includes overlapping leaves, nested metal sectors, timing train and spring detent. Loupe centers the lower mechanism. Hide labels gives an unobstructed view. The synthesized return comparison uses two time-expanded impulses and equivalent traces.
- Rosa's intake letter ties two distinct noises, the print-shop sign, Dad's camera and the preservation request together. The player compares three illustrated causes of a missing click, can retry with an explanation, and repairs the selector separately from freeing the shutter. The focus drive receives the abstract lubrication action. Cleaning the glass works on the camera or in its tray. The near and far sign exercise separates focus from parallax through a simulated bench overlay. Only a fully assembled camera with all six checks can pass. The report accumulates observations and includes a reply for collection after sign-off.

### Changed files and provenance

| Files | Work |
| --- | --- |
| `src/autocord/simulation.ts`, `report.ts` | Component access, diagnostics, cleaning and calibration rules, recovery prompts, original fictional letter, evidence cards, notes and return note |
| `src/autocord/model.ts`, `finish.ts`, `view.ts`, `bench.ts` | Original geometry, materials, glass shader, light rig, 3D movement, labels, loupe and picking |
| `src/autocord/main.ts`, `style.css`, `src/ui/sound.ts` | Six-part tray, service record, diagnosis, controls, sign targets, comparison traces and generated audio |
| `tests/autocord.test.ts`, `tests/browser/autocord.spec.ts` | Updated simulation and browser coverage for the revised case. Original Workshop tests retained. |
| `README.md`, `docs/AUTOCORD_REFERENCES.md`, `docs/AUTOCORD_RESEARCH.md`, `docs/DEV_LOG.md`, `docs/previews/autocord*.png` | Controls, research, change record and captures of the working game |

Codex assisted with source review, English interpretation of Japanese accounts, code, modeling, shader design, illustrations, writing and verification. The referenced photographs and scans were studied only. No external assets, licensed logos, fonts, dependencies or sound recordings were added. All new previews are Playwright captures of the local app. Historical finder and print previews remain outside the build.

### Verification and iteration

| Check | Observed result |
| --- | --- |
| `npm run test` | **19 passed** in two files. The seven repair simulations cover tool and layer guards, alternate orders, independent faults, wrong diagnosis and retry, cleaning in the tray, calibration gates, premature tests, recovery and reset. |
| `npm run build` | **Passed** strict TypeScript and Vite with 31 modules. Autocord entry 586.65 kB minified, 159.79 kB gzip. Vite retained its nonfatal size warning. |
| `npm run test:browser` | **13 passed** against the production preview, four Autocord scenarios and nine original Workshop checks. Tested the letter through final return, early and partial retesting, incorrect diagnosis, loupe, mesh picking with labels off, assembly, keyboard use, reset, near and far sign, guidance, reduced motion, real audio buffers and mute. Tested 1024×700, 1280×720 and 1440×900. No console errors or external requests in the Autocord checks. |
| Visual and runtime review | Both routes returned HTTP 200 locally. Played through the dev build and recorded [intake](previews/autocord-letter.png), [exterior](previews/autocord-detail.png), [front cover removed](previews/autocord-cover.png), [mechanism](previews/autocord-open.png), [loupe](previews/autocord-loupe.png), [differential diagnosis](previews/autocord-diagnosis.png), [alignment](previews/autocord-alignment.png) and [completed report](previews/autocord-release.png). |

The first integrated browser run passed 11 of 12 scenarios. A keyboard test targeted the newly exposed screws before their controls were projected. The compact screenshot also showed overlapping labels. Moved the anchors, withdrew covered controls synchronously, waited for both new buttons and added a label intersection assertion. All three Autocord scenarios then passed twice in succession. Added the audio and large-desktop scenario before the final green run. Visual review corrected the misplaced focus scale, excessive side glare and the collection note's scroll position. The terminal color-setting warning remained nonfatal.

### Boundaries

The exterior is a visual reconstruction. Interior placement, blade motion, contact surfaces, donor parts, relative timings, selector fault and access dependencies remain illustrative. No complete matching Type I service documentation, measured body or technician validation was available. Parallax is a distance-dependent framing lesson, not an adjustable fault attributed to an actual camera. The benchmark for enjoyment and learning still requires independent player feedback. Only desktop Chrome was tested. WebGL 2 and local HTTP are required, progress is in memory and runtime stays offline. No account, publishing or deployment.

## 2026-12-14 — AC–01 · Autocord lens rendering

The supplied close-up showed a black pupil and concentric colored bands on each lens. Reworked the glass while preserving the repair sequence, part selection, keyboard controls and six wipe targets.

- In `src/autocord/finish.ts`, `optics.ts` and `model.ts`, replaced the radial coating effect with recessed convex glass of two curvatures. The window, lamp and faint secondary reflections shift with the viewing angle. The lower glass shows subdued closed shutter seams. Moved the engraved markings clear of the glass and replaced raised white specks with six reproducible patches of haze and fine particles.
- In `src/autocord/main.ts`, `style.css` and `view.ts`, replaced the separate gradient in the cleaning dialog with a straight-on view of the same geometry, material and dirt texture. The existing WebGL renderer draws the close-up on demand. Accessible buttons remain over the corresponding marks.
- Added a rendered pixel check in `tests/browser/autocord.spec.ts`. It samples the glass under two targets and checks that removing one deposit leaves the distant patch unchanged.
- Updated preview links in `README.md`. Reviewed the [workbench](previews/autocord.png), [angled view](previews/autocord-detail.png), [cleaned glass](previews/autocord-lenses.png) and [cleaning dialog](previews/autocord-glass.png) using local Playwright captures. Codex assisted with the original procedural artwork, implementation and tests. The supplied image served as feedback only. No external assets, dependencies or services were added.

### Verification and limitations

`npm run test` passed all 19 tests. `npm run build` passed TypeScript and Vite with 32 modules. The 589.33 kB Autocord chunk (160.85 kB gzip) still triggers Vite’s nonfatal 500 kB warning. `npm run test:browser` passed all 14 tests against the production preview in desktop Chrome, including the new cleaning check and the complete repair. The local development route returned HTTP 200.

Reflections, coating colors and blade seams are artistic approximations. The pixel check verifies localized cleaning only. Visual fidelity was reviewed manually in Chrome. No publishing or deployment.

## 2026-12-15 — AC–01 · Working helicoid and film transport

Kept Rosa’s existing repair, guidance and six checks. Added two optional mechanical views on the same camera. The repair remains playable without loading film. All three views share the parts, lubrication state, focus position and practice roll. Film transport tests never make an image. The original Workshop case is unchanged.

### Decisions and files

- `src/autocord/simulation.ts`, `drive.ts` and `transport.ts` hold the pure state transitions, mechanical travel and transport guide. Rotation and axial displacement use the same screw lead. A fictional stiff stop limits travel to 55% until the existing lubrication repair. Travel is independent of optical calibration. A loaded or open back prevents the separate repair bench test. Reset film clears the chamber without clearing service work.
- `src/autocord/geometry.ts`, `helicoid.ts`, `chamber.ts` and `model.ts` share the original mesh primitives. Replaced decorative rings and the static rear panel with a threaded sleeve, fixed seat, moving carrier and guides, hinged door and pressure plate, gate, rollers, spools, numbered backing paper, crank, counter and indicator. The leader crosses the gate from top to bottom. Film transfer changes spool radii and rotation. Only the forward stroke advances paper. Returning the crank indexes the counter and locks the next stroke. Test interlock releases it without photography. The roll ends after 12 positions, with wind-off, counter reset, removal and reloading.
- `src/autocord/main.ts`, `stations.ts`, `view.ts`, `style.css` and `src/ui/sound.ts` add view selection, projected picking, direct lever and paper drags, crank rotation, damped motion, stop and return sounds, keyboard alternatives and reduced motion. Cutaway hides parts for inspection without moving them into the tray. Removing the lens exposes the mechanism and a quick slider in Repair. Show film path hides the latched door without opening it or resetting the counter. During an animated transport stroke, input waits for the mechanism to settle and film reset stays available.
- Updated `README.md` and [research notes](AUTOCORD_RESEARCH.md#mechanical-studies--15-december-2026) with controls, references and boundaries. The [operating manual](https://www.cameramanuals.org/minolta_pdf/minolta_autocord-02.pdf#page=22) informed film direction, registration, stop, return and counter behavior. [This Old Camera](https://oldcam.wordpress.com/2013/12/28/minolta-autocord-focus-helicoid-and-lever-3/) informed the focus fault. Codex assisted with source review, original procedural meshes, artwork, sound synthesis, code, writing and tests. No manual pages, photographs, third-party assets or dependencies were added.
- Playwright previews in `docs/previews/` show the [bench](previews/autocord.png), [lens removed](previews/autocord-open.png), [helicoid](previews/autocord-helicoid.png), [start marks](previews/autocord-roll.png), [crank](previews/autocord-winder.png) and [film path](previews/autocord-transport.png).

### Verification

| Check | Observed result |
| --- | --- |
| `npm run test` | 23 passed in two files. Added four cases in `tests/autocord.test.ts` for lead and travel, guard conditions, full roll and reload, view changes and reset scope. |
| `npm run build` | Strict TypeScript and Vite passed, 38 modules. Autocord chunk 613.76 kB minified, 169.82 kB gzip. The nonfatal 500 kB warning remains. |
| `npm run test:browser` | 18 passed in 30.6 seconds in desktop Chrome against the production preview. Four new `tests/browser/autocord.spec.ts` scenarios exercise actual 3D dragging, lubrication and travel, a 12-frame guided cycle, empty winding, lockout, double input and reset during motion. Existing complete service, sound, keyboard, reduced motion and Workshop checks all passed. No console errors or external requests in Autocord checks. |
| Local review | Development route returned HTTP 200. Checked 1280 × 720 and 1024 × 700 layouts, including the pressure plate, loading, angular travel and frame counter. Adjusted the open-door view to fit the mat and added supports to the cutaway. |

The first TypeScript build caught a missing texture import after extracting geometry helpers. The first two drag checks sampled the preceding frame. Verified projected positions in Chrome and allowed the model to paint after a view change. Both tests then passed individually and in the full suite. Added a separate animated test to catch rapid input even when reduced motion is disabled.

### Limits

The 3D assemblies are visual and kinematic approximations across variants. Thread geometry, distance scale, travel limit, leader increments, paper graphics, gear ratios and interlock release are illustrative. There is no real shutter exposure, film chemistry, tension solver, simulated damage or measured calibration. The spools seat as a unit and individual retaining knobs are decorative. The two extra views are optional diagnostics, with no new scored faults. Desktop Chrome with WebGL 2 was tested. Progress remains in memory. No publication or deployment.

## 2026-12-15 — 3D simulator · tools, damage and sandbox

### Scope and decisions

- Continued the 3D work at `/autocord/`. Kept the existing fictional puzzle at `/`, Rosa’s repair, the operating focus cutaway and the reusable 120 transport test. The new sandbox starts with two separate, intact models. Removing a component in it cannot silently alter the customer's case. Switching models preserves both assemblies. No photography, backend, publishing or deployment.
- `src/autocord/main.ts`, `stations.ts` and `studio.css` implement the desktop workbench, inspector, shortcut strip, Assist and manual. The new stylesheet follows the existing base styles. The neutral dark interface leaves a large central viewport. Assist hides or shows instructional text, highlights and recommended actions. Mechanical status remains visible. `surfaces.ts` and `bench.ts` paint the studio, three gridded mats and exact white, medium grey and black. Only the surface preference requires storage, and the UI still works when storage is unavailable.
- `pointer.ts` and `view.ts` handle Q select, W orbit, E interact, P pan, L loupe and X single-use force. Shift, Command or Control, and Option or Alt temporarily select pan, interact and magnify. Number keys still select repair tools. The 1.5–8× cursor loupe uses a second cropped camera projection over a matching patch of the bench. Pointer picking uses the visible model. Dragging with Interact lifts a sandbox piece in a view-parallel plane. Clicking with Interact or using the inspector seats it. A drop near its seat also snaps it back in the neutral assembled view.
- `workspace.ts` contains assembly edits, tray placement, a grouped undo/redo timeline, six sets of required components, functional notes and checks. `simulation.ts` keeps both sandbox assemblies, film and case damage in the simulation, independent of WebGL. Navigation and tool changes consume no steps. State history includes removal, service, film, damage and reset, and coalesces a continuous lever gesture. Undo can return to the station or camera where the change was made.
- X can cause an optics, shutter, focus, transport or fastener fault in the service case, blocking sign-off. The winder and focus arm also block their respective movements. Assist limits a stiff lever drag. With Assist off, dragging past 90 simulated units against the 55-unit stop can bend the arm. These thresholds are fictional. Sandbox Force damages individual parts. Refit preserves damage, while Replace and Undo allow recovery.
- `geometry.ts`, `model.ts`, `chamber.ts`, `helicoid.ts`, `interior.ts` and `silent.ts` define named physical units. The Autocord has 369 and the fictional FD-001 has 69. Details such as teeth, markings, head slots, coatings and surface grain belong to the part. Consumable paper, faults and alternate cut surfaces are outside the inventory. `catalog.ts` constructs an independent sandbox scene from the neutral pose and rejects unassigned physical meshes. It reuses geometry and lens textures, separates damage and selection, and derives movement from the original pivots. The focus sleeve has an open bore. The shutter leaves pivot, the timing wheels turn and adjacent winder gears counter-rotate.
- `sandbox.ts` supplies the searchable inventory, condition filters, isolated component view, exploded spacing, individual and bulk actions and normalized-size tray. Show mechanism temporarily hides surrounding parts, including the carrier wall over the threads. A slider drives the Autocord focus, shutter and winder or the Silent Click trigger, film advance and aperture. A required missing or damaged part stops its group and identifies the fault. This lets the player inspect the mechanism at any point without autoplay. Check assembly evaluates the full inventory.
- `finish.ts` and `optics.ts` implement seeded pressed leather with separate height and colour maps, metal finishes, curved glass, moving reflections, coating highlights and fracture shading. Lighting and tone mapping were adjusted in `view.ts`. The loupe and lens cleaning close-up remain separate. No new dependencies.

### Art, provenance and access

Codex assisted with the original procedural geometry, shaders, interface, writing and tests. The project’s own FD-001 vector drawing informed the second 3D body. The supplied lens screenshot, existing [Autocord studies](AUTOCORD_RESEARCH.md) and [front-view reference](https://commons.wikimedia.org/wiki/File:Minolta_Autocord_Type_I_(front_view).jpg) informed appearance. No external models, photographs, logos or manual pages were incorporated. All previews below are local browser captures.

[Workbench](previews/autocord.png) · [Moving loupe](previews/autocord-magnified.png) · [Exploded camera](previews/autocord-exploded.png) · [Tray](previews/autocord-strip.png) · [Helicoid](previews/autocord-path-focus.png) · [Shutter](previews/autocord-path-shutter.png) · [Silent Click](previews/autocord-silent.png)

Run `npm run dev` from the project directory and open the local address with `/autocord/` appended. The [README](../README.md) covers setup, shortcuts, operation and verification.

### Verification

| Check | Result |
| --- | --- |
| `npm run test` | 29 passed across two Vitest files. Six new cases in `tests/autocord.test.ts` cover gesture history, invalid edits, unique tray locations, mechanism dependencies, station separation and damage. |
| `npm run build` | Strict TypeScript and Vite passed, 46 modules. The 3D bundle is 656.79 kB minified and 185.09 kB gzip. Vite issued a nonfatal warning above 500 kB. |
| `npm run test:browser` | 23 passed in 48.3 seconds against the production preview in desktop Chrome. The 14 simulator checks include five new scenarios in `tests/browser/autocord.spec.ts`. All nine original Workshop checks passed. |
| Interaction coverage | Exercised each of 438 unique part rows through individual removal and refit. Also checked bulk disassembly, undo/redo, model switching, glass extraction and placement by pointer, fault recovery, lever overtravel, film history, Assist, keyboard modifiers, magnification, mat pixel values and preference persistence. For all six mechanisms, compared the rendered viewport before and after movement and exercised broken and absent dependencies. The simulator harness also checks browser errors and nonlocal requests. |
| Local review | The development route returned HTTP 200. Reviewed desktop captures at 1280 × 720 and the compact layout at 1024 × 700. Verified state changes and inspected the exploded body, component tray, moving glass, focus thread and shutter opening. |

During development three of nine existing simulator browser checks initially failed after the viewport size and W shortcut changed. Updated the projected pointer coordinates and explicitly returned to Q for ordinary picking. All three passed on rerun and in the full suite. Strict checking also caught a possibly undefined component note. The first disassembly view extended beyond the canvas. It now uses a count-dependent grid with individual isolation. An early shutter motion let blade tips cross the retaining rim, so the blades now swing about local pivots.

### Known limits

- These are visual and kinematic studies. There is no calibrated photographic match, measured parts list or validated real service sequence. Counts cover the authored models only. The FD-001 is fictional. Dimensions, gear trains, faults and operating limits are illustrative.
- The sandbox deliberately permits unrestricted removal, including hidden parts. It does not solve collisions, dropped-part physics, torque, spring tension, real optical paths or material stress. Loose parts may overlap in free placement. Use the list, isolation or full tray to recover them. The tray rescales each piece for legibility.
- State and undo history last for the page session. The surface preference persists when browser storage works. Desktop Chrome with WebGL 2 was verified. Other engines, mobile and physical input devices beyond simulated browser events remain unverified. No real camera, photo capture, Blender or Unreal installation is needed.

## 2026-12-15 — Free inspection and close-up detail

### Implementation and provenance

- Removed the intake gate from the 3D Repair station. `src/autocord/simulation.ts` allows immediate handling, bench testing, cleaning and disassembly. The optional diagnosis still teaches the difference between a selector fault and dragging shutter leaves. A player can also infer the fault and replace the part directly. Mechanical access, alignment prerequisites, a latched empty chamber and all six final checks still matter. The original 2D case at `/` is unchanged.
- `handling.ts`, `controls.ts`, `main.ts`, `stations.ts`, `report.ts`, `studio.css` and `view.ts` connect the 3D controls and keyboard-accessible panel to the same state and history. The finder, lock and cocked state are independent. A locked press preserves the charge. A successful press consumes it. The crank works in Repair with an empty camera. A loaded roll shares the Film transport frame stop and interlock. The case report is available on demand and timing comparisons unlock after an actual shutter cycle or bench test.
- `finder.ts`, `model.ts`, `interior.ts`, `optics.ts` and `src/ui/sound.ts` add an articulated hood, side and rear blinds, a mirrored ground-glass target, moving collar, separate plunger, coupled settings levers, a visible shutter cycle and speed-dependent synthetic return sounds. A fixed 10 ft bench chart responds to focus travel and calibration. The closer the simulated alignment is to correct, the closer peak sharpness is to the indicated distance.
- `trim.ts` and `model.ts` address the three reported close-ups. The curved focus scale has a backing, fine graduations and individually placed marks derived from the lever arc. A metal housing seats two live indicator windows above the viewing lens. The lifted leather lip bends out of the surface with a thin backing. Plate and covering thicknesses close the old gap. `finish.ts`, `bench.ts`, `view.ts` and `model.ts` add a seeded leather normal map, contact shading, graduated softbox reflections, revised key and fill light and a 2048² shadow map. `catalog.ts` separates live screen and dial textures from the sandbox. `workspace.ts` adds component explanations. The three blinds, lock and indicator housing bring the Autocord inventory to 374. FD-001 remains at 69.
- The supplied close-ups informed visual corrections. See the [handling research note](AUTOCORD_RESEARCH.md#free-handling-study--15-december-2026) for the operating manual reference and interpretation. Codex assisted with original procedural geometry, material and chart creation, code, tests and documentation. No third-party assets or new dependencies. Local browser captures show the [panel](previews/autocord.png), [open hood](previews/autocord-upright.png), [test chart](previews/autocord-sharp.png), [scale](previews/autocord-trim.png), [windows](previews/autocord-window.png) and [leather edge](previews/autocord-edge.png). The [README](../README.md) includes local startup and handling instructions.

### Verification

| Check | Observed result |
| --- | --- |
| `npm run test` | 32 Vitest checks passed across two files. New cases in `tests/autocord.test.ts` exercise both lock/wind orders, blocked and repeated presses, loaded transport integration and a complete alternate service with no intake test or required quiz. |
| `npm run build` | TypeScript and Vite passed, 50 modules. The 3D bundle is 670.71 kB minified and 190.34 kB gzip. Vite's nonfatal chunk-size warning remains. |
| `npm run test:browser` | 25 passed in 44.9 seconds in desktop Chrome against the production preview. `tests/browser/autocord.spec.ts` adds direct 3D picking and compact-panel scenarios. The checks compare blurred and focused screen pixels, exercise the lock, crank, settings, lever, release and history and cover all 443 sandbox parts. |
| Local review | Verified the development route returned HTTP 200 and inspected the three close-ups, the raised hood and finder. The initial service panel fits at 1024 × 700, 1280 × 720 and 1440 × 900. |

The first direct-control scenario exposed a focus marker intercepting lever drags after resetting the view. The marker now sits over the stem and passes drags through to the same lever operation. Its targeted rerun and the full suite passed. Visual checks caught a report link overlapping the heading, an upside-down target, the raised hood leaving the viewport and vertical overflow at desktop sizes. Corrected the layout, chart orientation and framing before the final run.

### Limits

The close-ups use procedural materials and dynamic studio lighting. Accurate surface matching would require measured geometry, calibrated reference images and lighting data. The bench chart, blur, frame offset, lock, speed choices and stretched sound intervals illustrate game behavior. There is no photography, scene capture or optical ray tracing. The simulator has physical access rules and models a subset of controls. It cannot validate an actual camera or substitute for service documentation. Verified on desktop Chrome with WebGL 2. No publication or deployment.

## 2026-12-15 — Guide pin visible through front leather

At infinity focus the end of each fixed upper guide extended past the face of the fully retracted standard. Reproduced the user's oblique view in Chrome with labels off and confirmed the bright oval picked as an upper guide pin. The brown strip was a separate wear mesh. The earlier leather change had left the pin intersection in place.

- In `src/autocord/model.ts`, shortened both upper pins from the front while retaining their rear mounting position. Extended their bushings back so they stay engaged at full travel. Added side returns to the existing cover to close the sightline through the guide channel.
- Removed the extra lifted edge mesh from `src/autocord/trim.ts` and its use in the model. Surface cracks still indicate wear and disappear after replacement. Updated `report.ts` and `simulation.ts` to describe the cracks. No repair rules or inventory counts changed.
- Added oblique picking checks at infinity for both sides in `tests/browser/autocord.spec.ts`. Replaced the [leather edge preview](previews/autocord-edge.png) with a local capture of the corrected geometry. Codex assisted with code and visual verification against the supplied screenshot. Dimensions are illustrative game units. No external assets or deployment.

Verification passed with 32 Vitest tests, a strict TypeScript and Vite production build, and 26 Playwright tests in desktop Chrome (48.2 seconds). The new test hit front leather on both sides at infinity. The 3D bundle measured 670.32 kB minified and 190.18 kB gzip, with the existing nonfatal Vite size warning. Local development returned HTTP 200.

## 2026-12-15 — Autocord workstation and exposed shutter tests

### Decisions and files

- In `src/autocord/simulation.ts` and `main.ts`, T and the test button run a shutter-only check while the tray contains anything, even all six groups. A displaced shutter leaf, loaded film or an open back still prevents this dry test. It releases a cocked shutter, records a cycle for Rosa’s report and reports a delayed or crisp return. It leaves the other checks and the tray alone. Full sign-off still requires assembly, no damage, an empty closed camera and six successful checks. The bench check bypasses the lock for diagnosis. Manual winding and release still respect the collar and winding state.
- In `handling.ts`, `shutter.ts`, `model.ts` and `view.ts`, a shared clock drives a five-leaf opening, dwell and return. The exposed stroke is slowed further for inspection. Dirty leaves hesitate during their return. Procedural brushed steel, scoring, separate wear patterns and polished edges move with the leaves around offset pivots. A circular mask hides the swept ends. The shutter label steps aside during a cycle. Reduced motion leaves a still model with text feedback.
- In `workstation.ts`, `studio.css`, `view.ts` and `main.ts`, seven modeled tools and six labeled wells call the same controls as the existing toolbar and icon tray. The trays use copies of the actual assembly meshes, scaled to fit. Equipment shares the WebGL renderer and lighting environment. A cached orthographic layer keeps it stationary when the camera moves. Clear bench hides the hardware. Narrow stages, high zoom, Macro and the overhead finder view automatically make room for the camera.
- Each front screw turns around its own axis and moves along a modeled helical thread. A second projection shows a driver in the slot and an enlarged screw rising from its seat. Refit reverses the movement. The simulation commits the action immediately. Undo, reset and station changes restore settled geometry.
- `foley.ts` synthesizes mechanical impacts, friction, ratchets, cleaning strokes, tool pickup, fasteners, film and the shutter. Return impacts use the animation timing. Independent sounds can overlap. Mute, undo and reset stop playback. The 2D puzzle retains its own sound engine. No audio samples, microphone, remote assets or new dependencies were used.
- `README.md` documents the controls and links to local Chrome captures in `docs/previews/autocord-workstation.png`, `autocord-screw.png` and `autocord-leaves.png`. Codex assisted with original procedural geometry, textures, synthesis, code, tests and review. The user’s screenshot supplied the visual context and the blocked-test example.

### Scope and limits

The rack and tray are fixed on the mat. The tool models are selectable and the wells accept clicks. They cannot be freely carried around a room. The illustrated thread pitch, friction, shutter timing, pin positions and sound are game approximations. The timing comparison is deliberately exaggerated. Physical speaker playback and fidelity to a specific camera were not measured. The larger game menu and difficulty progression are deferred pending a full repair playtest with Assist on and off. No publication or deployment.

### Verification

Added Vitest cases in `tests/autocord.test.ts` for partial assembly, film and damage guards, cycle timing, finite audio samples and screw sequence. Added Playwright coverage in `tests/browser/autocord.spec.ts` for both trays, tool selection, reverse screw motion, reduced motion and a visible open/closed stroke before sign-off. Replaced the old expectation that a partially disassembled bench test must fail.

The first visual pass showed a blurred equipment layer at startup and rear rings showing through one shutter leaf. The cache key now includes the renderer resolution and the rings sit behind the leaves. Reviewed the workstation, trays, screw inset and exposed shutter in local Chrome. After counting assembled cycles too, one logic assertion assumed no intake cycle had occurred. Corrected it to check the increment. An initial combined browser run passed 27 of 28 checks. The pointer-mode test read a temporarily hidden label before the next frame. It now waits for visibility before measuring the pan.

Final run on this Mac passed all 35 Vitest tests, strict TypeScript and the Vite production build, then all 28 Playwright tests against the production preview in desktop Chrome (59.3 s). Vite reported the existing nonfatal size warning for the 3D bundle at 685.71 kB minified, 196.59 kB gzip. The local development route returned HTTP 200. Run `npm run dev` from the project directory and open [the Autocord bench](http://localhost:5173/autocord/).

## 2026-12-15 — The Workshop, game interface and customer service

### Scope and decisions

Implemented the requested first three steps for the existing 3D simulator at `/autocord/`. The original puzzle at `/` remains separate. The customer flow and local saves extend the original POC scope at the owner’s request. Kept the Autocord as the only customer model. Recorded the three-body, two-lens release shortlist in `docs/ROADMAP.md` as future work. No external services, downloads, real transactions, photographs, publication or deployment.

- `autocord/index.html`, `src/autocord/desk.ts` and `desk.css` provide a title screen with the live 3D camera, new game and resume controls, a practice sandbox, a pause menu, settings, intake, diagnosis, estimate, collection receipt and replay. The interface uses existing local typefaces, original vector icons and a bench grid. Dialogs handle keyboard focus and Escape. Motion respects the selected preference.
- `orders.ts` holds the customer records, initial conditions, work-order transitions, simulated service prices, damage policies and observations. Chose three authored Autocord jobs so the intake choices affect the mechanics immediately. Rosa needs a complete overhaul, Theo needs optical work and Mei has a second issue beyond the shutter. The player can approach parts and tests freely. A valid diagnosis requires some inspection or testing. An approved estimate and a successful assembled retest are required for collection. A correct estimate receives simulated approval immediately. No score penalty for hints or elapsed time.
- `main.ts`, `simulation.ts` and `stations.ts` connect order status, inspection evidence, gear identification, hints, damage limits, the report, tool selection and test results to the shared bench. Apprentice provides suggested tools and protects the customer camera. Technician reveals names on inspection and offers a two-step hint, with a single damage limit. Master keeps numbered locations, manual tool selection, service notes and full damage. Existing damage stays after changing difficulty. The unrestricted practice assemblies retain their own behavior.
- `saves.ts` keeps versioned, validated local snapshots for each customer and for practice. Saved fields include camera state, film, tray, station, sandbox assemblies, difficulty, observations, diagnosis selections, approval, receipt and metrics. Actions save immediately. Bench time is also saved every ten active seconds and on page exit. Closing the title or returning to an order restores a settled model. Transient animations, open dialogs, undo history and the viewing angle are session details. If local storage is unavailable, the menu and footer indicate session-only play.
- `view.ts` and `workstation.ts` share lighting settings between the model, hardware and screw inset. The title uses the existing renderer in a separate pose. Changing brightness, direction or warmth updates the live preview. Equipment visibility, sound, motion and lighting persist along with the existing surface choice.
- Updated `README.md` with local launch, customer flow, difficulty, settings, save and practice instructions. Added original desktop Chrome captures under `docs/previews/` as `workshop-menu.png`, `workshop-intake.png`, `workshop-play.png` and `workshop-diagnosis.png`. Codex assisted with implementation, writing, test design and visual review. No new asset or package dependency.

### Verification and adjustments

Added `tests/orders.test.ts` to the `package.json` unit command. It checks all nine combinations of work order and difficulty, early repairs, delayed approval, false diagnoses, revision, return guards, damage, hint counting and invalid or unavailable storage. Updated `tests/browser/autocord.spec.ts` to enter the preserved free bench through Sandbox and Repair. Added `tests/browser/orders.spec.ts` for three complete customer playthroughs, switching difficulty, damage limits and reset, revision and replay, stored settings, live scene changes, resume at multiple stages, separate customer and practice saves and session-only fallback.

Reviewed local screens at 1024×700, 1280×720 and 1440×900. Fixed an old practice diagnosis prompt that could repeat in a customer job, stale order numbers on the mechanism stations, a blurred-looking lower lens in the title pose and 13 px of service panel overflow at 1440×900. The final layout check reported 745 px of content in a 745 px panel there.

### Limits

The case list and prices are authored game data. There is no business economy, procedurally generated job pool or customer negotiation. The simulated checks and simplified geometry cannot establish real mechanical accuracy. Local saves are specific to the browser profile and origin, without synchronization or conflict handling between simultaneous tabs. The local practice case and assemblies are separate from customer progress. Desktop Chrome with WebGL 2 is the verified environment. Other browsers, touch layouts and new-player usability remain unmeasured.

Final verification passed with `npm run test` (47 Vitest tests), `npm run build` (strict TypeScript and Vite), then `npm run test:browser` (35 Playwright tests in desktop Chrome against the production build, 1.3 minutes). Vite retained its nonfatal chunk size warning for the 3D bundle at 711.72 kB minified and 205.78 kB gzip. The local development route returned HTTP 200. Run `npm run dev` in the project directory and open [Film Days Workshop](http://localhost:5173/autocord/).

## 2026-12-15 · Sprint 4 · Repeatable Autocord repairs and lighting

Completed the next Autocord sprint and local demo checks. The original fictional camera at `/` stays separate. No publication, deployment, new packages or external services.

### Decisions and files

- Added AC–04 as a rotating walk-in slot. `src/autocord/orders.ts` generates a reproducible customer, partial complaint, two to five faults and calibration offsets from a number between 1 and 9999. Different numbers can share fault combinations. Only a fresh preview or Shuffle uses randomness. The generator and fault ordering are part of the save format. `saves.ts` validates the additional fields and retains the three story slots and practice save. Receiving a different walk-in replaces the previous walk-in receipt. Replay and reset retain the number.
- `intake.ts` and `simulation.ts` model the seal, winding arm and previous repair alongside the original seven problems. Slippage prevents cocking and paper travel. A light check needs an empty, closed chamber. Service buttons require a detected fault and open, empty back. Both repairs need retesting. Set A can be inspected and exchanged in the tray. Walk-ins have nine checks. Original cases keep six. The guide separates diagnosis and service while allowing early repairs. These are invented puzzle interactions, prices and customer records.
- Updated `desk.ts`, `desk.css`, `stations.ts`, `studio.css` and `main.ts` for intake, keyboard preview, service controls, live totals, receipts, warning contrast and compact layouts. Corrected Escape opening and immediately dismissing the pause dialog. `chamber.ts`, `model.ts`, `workstation.ts`, `view.ts` and `foley.ts` show wear, a mismatched brass head in both tray and screw detail, and a slipping crank with a synthesized sound and short kickback.
- `bench.ts`, `finish.ts`, `geometry.ts`, `optics.ts`, `model.ts`, `view.ts` and new `photography.ts` implement a procedural high dynamic range environment, coated enamel, beveled fittings, curved caps, different front and internal lens reflections, directional bench shadows and a depth-based contact shadow pass with highlight compression. Disabled depth writes on transparent markings after macro review showed false rectangular shadows. The pass uses the existing on-demand renderer. The magnifier, tray and cleaning projection render independently. A direct render fallback avoids a large offscreen buffer above eight million pixels or when floating-point color attachments are unavailable. Multisampling of this buffer is limited to 2.2 million pixels.
- Updated `README.md`, added `docs/DEMO_CHECKLIST.md` and saved local Chrome captures in `docs/previews/` as `sprint4-menu.png`, `sprint4-walk-in.png`, `sprint4-bench.png` and `sprint4-glass.png`. Compare the [earlier title](previews/workshop-menu.png) and [new title](previews/sprint4-menu.png). Codex assisted with code, procedural materials, sound, writing, checks and review. All new graphics are original procedural work in the existing Three.js scene. No photos, third-party lighting maps, sampled sounds, AI-generated image assets or new logo artwork were imported.

### Verification

- `npm run test` passed all 50 Vitest tests. Added generator coverage over 9,999 numbers, 400 guided repair playthroughs, case stability, invalid saves, slipping under load, service guards and repeat verification in `tests/orders.test.ts`.
- `npm run build` passed strict TypeScript and Vite. Corrected a stray parenthesis and a material initialization error during development. The 3D chunk still triggers a size warning at 730.96 kB minified, 212.88 kB gzip.
- `npm run test:browser` finished with 37 passed and one skipped in 1.4 minutes. Desktop Chrome exercised case 0327 through collection, mid-service reload and next case in `tests/browser/orders.spec.ts`. New `tests/browser/demo.spec.ts` mounted the built assets under a simulated local /demo/ prefix with requests outside the prefix blocked. Both routes loaded. The keyboard check initially caught the Escape issue and passed after the fix. With reduced motion at 1024×700 the measured panels had no horizontal overflow. One local navigation measured 512 ms with six resource entries. This is a single sample, not a frame rate or performance guarantee. Playwright WebKit was unavailable and its check was skipped.
- Verified the local development route returned HTTP 200 and captured the menu, case preview, bench, macro lens and open chamber in Chrome at 1440×900. Run `npm run dev` and open [the simulator](http://localhost:5173/autocord/). Choose New game, AC–04, enter 327 and press Enter for all three new faults.

### Limits

The model is an interactive approximation. The optical reflections, shutter, chamber wear and service actions are illustrative. The geometry has not been matched against a measured camera or scan. Screen-space shading can miss hidden geometry, and rendering quality varies by graphics hardware. Performance on low-end hardware, touch interaction, WebKit and independent player feedback remain unverified. The checklist is for future manual review.

## 2026-12-15 · Sprint 5 · Diagnosis and performance

Focused on discovering the cause of a complaint on the Autocord. Left the rendering pipeline, original puzzle, practice case, cameras and progression scope in place. The local build remains offline-capable with no external account, added dependency, publication or deployment.

### Gameplay and design decisions

- Reproduced the prior issue on AC–04, case 327. In Technician the assembly checklist gave away the three suspect systems on arrival. In Master, T listed the same three and a guessed list could reach an estimate after a single test.
- In `src/autocord/simulation.ts` and `orders.ts`, customer intake now restricts T to a shutter cycle. The assembled test is available after approval and the exposed shutter can still be tested independently. Introduced separate far and near chart actions with access checks. Customers describe symptoms, with a clue about prior work when a hidden screw issue might otherwise be missed. Existing case numbers, fault sets and prices remain stable.
- Added a record of which systems have been examined alongside the original observations. Intake notes include normal results and persist after repairs, undo and reload. A new quote requires evidence for each line and coverage of all incoming problems. Players can inspect, operate controls or start repairs before the quote. A repair or adjustment itself can provide evidence. The chart, travel, selector and timing checks are independent. Apprentice suggests specific measurements, Technician uses optional hints, Master has no automatic suggestions. No timer, score or hint penalties. `saves.ts` accepts earlier tickets without the extra field. Existing observations and prepared estimates remain usable.
- Added `instruments.ts` and `instruments.css`. The panel shows a measured orange trace alongside a dashed reference and accessible text. The timer uses the existing slowed mechanical cycle, including speed and exposed mechanism timing. The dial advances one speed, the travel gauge moves the lever toward the near stop without forcing it and the charts show signed offsets. Current readings are separate from the intake notes. `stations.ts` adds detector and crank readouts to the walk-in film station, including a retest state. `view.ts` handles inspecting a part through the loupe on customer jobs.
- In `desk.ts` and `main.ts`, the diagnostic log takes the place of the pre-approval checklist. The instrument button moves into the check heading once the full list appears. This avoided 36 px of service-panel overflow during compact testing. Adjusted the film controls after spotting 16 px of overflow. Rechecked both panels at 1024×700, 1280×720 and 1440×900. The tested content fit vertically at each size. Updated the in-game manual, `README.md` and `docs/DEMO_CHECKLIST.md`.
- Original SVG traces use the simulated data. No third-party images, audio or technical measurements were added. Codex assisted with the implementation, interface, writing, instrumentation and tests. Screenshots under `docs/previews/` show the [bench](previews/sprint5-bench.png), [timer](previews/sprint5-timer.png), [chart](previews/sprint5-chart.png), [intake notes](previews/sprint5-notes.png) and [film sensors](previews/sprint5-film.png).

### Performance

- `main.ts`, `controls.ts`, `orders.ts` and `view.ts` avoid rebuilding the work order, sandbox controls, tool list and panel for intermediate focus samples. New findings, damage and hint changes still trigger a full refresh. A continuous focus or adjustment gesture updates the simulation immediately and commits to storage on release, change, cancellation, pause, page exit or 250 ms of inactivity. Other actions still save immediately. A sudden process termination during a drag can lose that last fraction of a second.
- A scripted 55-input sweep in isolated Chrome on this Apple M4 Pro at a 1440×900 viewport went from 55 storage writes to 1 and from 825 service-panel child-list mutations to 56. Sampled rotation and focus callbacks averaged 60 FPS at both tested device scales. This measures browser animation callback cadence over short synthetic gestures. It cannot establish sustained GPU throughput or performance on other machines. Added `tests/bench-performance.mjs` to repeat the sample against the local development server.

### Verification and limitations

Updated `tests/orders.test.ts`, `tests/browser/orders.spec.ts` and `tests/browser/demo.spec.ts` for the new test scope. Coverage includes 400 guided case runs, all three difficulty levels, blocked chart readings, unsupported guesses, partial intake and reload, performing work early, comparing instrument readings before and after service, loupe inspection and a storage/DOM regression check. The first logic run exposed a practice-only prompt that could recur in Rosa’s approved job. Fixed the guidance handoff and reran the cases.

Final verification on this Mac passed 54 Vitest tests with `npm test`, strict TypeScript and the Vite production build with `npm run build`, and 41 desktop Chrome tests with `npm run test:browser` in 1.5 minutes. One optional WebKit check was skipped because its browser executable is absent. Vite still warns about the 3D bundle size at 740.18 kB minified and 216.09 kB gzip. A final `node tests/bench-performance.mjs` run reproduced 1 write, 56 mutations and a 16.7 ms median frame interval for the focus sweep at each scale. The local Autocord route returned HTTP 200.

The readings are simulated. Milliseconds represent slowed playback, the two chart axes are isolated and the detector and crank show categorical results. An original note describes intake condition even after the camera has been fixed. The instrument plots are immediate snapshots. The case generator remains deterministic and only some symptom descriptions changed. No human playtest or low-end hardware benchmark was performed.

Run `npm run dev` in the project directory and open [the local game](http://localhost:5173/autocord/). Try AC–03 in Technician and press I for Instruments. For the original spoiler case, try AC–04 number 327 in Master.

## 2026-12-16 · Sprint 5.5 · Playtest edition

### Scope and implementation decisions

The changes target the current Autocord game at `/autocord/`. Run `npm run dev` in the project folder and open [the game](http://localhost:5173/autocord/). The earlier standalone fictional puzzle at the root is unchanged. No publishing, accounts, remote translation service, webcam capture, radio, ambience or photography mode.

- **Feedback notebook.** `src/autocord/notebook.ts`, `notebook.css`, `main.ts`, `desk.ts` and `view.ts` implement [a two-page notebook](previews/playtest-notebook.png). F8 and the bottom shortcut request a single paint, combining the actual mat, organizers, model, screw detail and magnifier into a JPEG print on the left. This keeps WebGL's normal buffer disposal. The right page accepts free text. Each entry freezes the camera, ticket, stage, language, active dialog ID, recent frame timing and up to 20 recent actions. Repeated focus and adjustment samples within a gesture count once. Browser keyboard text and search contents are excluded from the action log. The job clock pauses in the book.
- **Storage.** Photos and note edits use separate IndexedDB stores. The title checks the entry count and leaves photos unloaded until the book opens. A storage error keeps entries in memory with a warning. Export creates one offline HTML file containing all spreads and expandable diagnostic records. The download stays local. It includes any private observations the player writes. See `README.md` and `docs/DEMO_CHECKLIST.md`.
- **View and interaction.** [Settings](previews/playtest-settings.png) persist through `saves.ts`. `catalog.ts`, `optics.ts`, `view.ts`, `workstation.ts` and `playtest.css` keep materials untinted by default, with ice blue and the earlier amber available on glass and metal. Damage and guided markers keep their separate cues. The pointer changes over movable parts and controls. Wheel zoom and orbit sensitivity are separate. Optional FPS uses recent active paints without an idle redraw loop. Select waits up to 275 ms for a second tap on a 3D component before operating it. A double click centers its hit point for orbit and zoom. Labels and panel buttons remain immediate. [Examine](previews/playtest-part.png) displays a separate 3D instance of a removed assembly and supports changing pieces, orbit, zoom and Escape without changing the tray.
- **Sound.** `foley.ts` adds distinct synthesized cues for selector stops, closing the back, threading paper, moving the spool and handling sandbox parts. A seeded variation in resonance, strength and decay keeps the original impact times. The lost click fault remains audible as a difference.
- **Sandbox.** [Faults](previews/playtest-faults.png) in `sandbox.ts` disrupts a working component of the chosen mechanism on either model. The existing travel tests check the actual component state. Restore repairs and seats the current assembly in one undoable action. `workspace.ts`, `orders.ts`, `simulation.ts`, `stations.ts` and `saves.ts` keep the two unrestricted assemblies separate from the service camera. From the main-menu Sandbox, choose any combination of ten simulated faults for a fresh repair drill, including none. It replaces the practice repair only. A drill bypasses Rosa's quiz and uses its own condition report. A customer ticket cannot be overwritten through the drill action.
- **Languages.** `language.ts` and `locales/{workshop,parts,guide}.txt` provide offline English, [Brazilian Portuguese](previews/playtest-portuguese.png), [Spanish](previews/playtest-spanish.png) and [Japanese](previews/playtest-japanese.png). English stays the initial language. The title and pause settings switch in place. Text, titles, accessible labels and the tray artwork are translated independently of the engine, part IDs and saved values. Both English and localized part searches work. An initial compact check caught mixed hints, wrapped controls and a translated product name. Added full sentences, adjusted sizing and protected Film Days. No new third-party assets or packages. Codex assisted with code, original CSS, synthesis, translation, tests and documentation. Preview images are actual local game captures with sample notes.

### Checks and limits

`tests/autocord.test.ts` covers each individual practice condition, a clean camera, customer isolation, restoration, sound variations with fixed event timing, catalog rows and named parts. `tests/browser/playtest.spec.ts` exercises real captures, page history, undo in the note editor, reload, HTML export with escaped notes, unavailable storage, double-click targeting, isolated parts, both assemblies, a seal repair, highlight rendering, saved settings, pointer modes and live language changes. A separate Chrome layout pass visited Sandbox, Film transport, Focus drive, a custom repair and a technician order in each language at 1024×700, 1280×720 and 1440×900. It found no overflow of the tested panels or control bars. Projected label leader lines intentionally extend beyond their anchor buttons. The first layout script ran into an already saved order when cycling back to English. Selecting the unused walk-in slot let all four passes finish.

The initial 41 Chrome regressions passed and the first eight new browser checks passed together. The next full run exposed a race in a ninth check. It sampled the pointer before the first sandbox frame was rendered. Waiting for the first paint in the test fixed the timing issue, and the targeted check passed twice. An additional offline check exported a Japanese session after switching to Portuguese. In a disconnected page the 1200 × 939 JPEG decoded, the mixed-language note stayed literal including angle brackets, and the expandable record retained the original language and station.

`node tests/bench-performance.mjs` measured 60 callback frames per second on average with 16.7 ms median intervals for rotation and focus in Chrome on this Mac at both scale factors. The 55-step focus sweep still produced one save and 56 service-panel child-list changes. This benchmark samples active rendering at 1440×900. It does not measure input latency or promise performance on slower devices.

Known limits include local storage quotas, loading all saved pages in memory once the book is opened, and a single HTML export of the whole notebook. The print captures the rendered work surface only. Diagnostic values and logs can reveal puzzle state. The meter shows the last sampled active rate, with a dash until enough frames arrive. The two model assemblies remain independent of repair drills, and the practice reset still clears both assemblies after confirmation. Translations are AI-assisted and have not had native-speaker review. Technical diagnostic JSON, product markings and shortcuts retain their original identifiers. Future UI text will need matching catalog entries. Audio timing and generated waveforms are tested, but perceived sound quality and overall usability still need human playtesting.

Final verification on 2026-12-16 passed all 57 logic tests with `npm test`, strict TypeScript and the Vite production build with `npm run build`, and 50 Chrome browser tests with `npm run test:browser` in 1.8 minutes. The optional WebKit test was skipped because the local executable is absent. The build emits a nonfatal size warning for the main 3D chunk at 883.27 kB minified and 270.23 kB gzip. The development server returned HTTP 200 for the Autocord route.

## 2026-12-16 · Shared Autocord playtest · v0.5.5 · #001

The owner requested a shareable playtest. [Film Days Workshop](https://film-days-workshop.giftedjellyfish4.chatgpt.site) is public to anyone with the URL. The site asks crawlers to skip indexing. The link can still be forwarded. No accounts, invitations, backend or analytics were added to the game.

### Decisions and files

- `package.json`, `package-lock.json` and `src/autocord/release.ts` define the version and build counter. Increment playtestBuild once per public release. Local compiles keep the label. The [title](previews/public-playtest.png), pause screen and new F8 notebook records show the build. Older notes remain readable.
- `src/autocord/saves.ts` keeps existing fd.workshop.v1 keys and separates release numbers from save schema 1. On a build change the game snapshots recognized progress in one recovery slot. Imports validate all slots first, preview replacements, preserve unrelated orders and retain a recovery copy of existing progress. The game attempts to roll back failed writes before changing the live session.
- `src/autocord/backups.ts`, `desk.ts`, `playtest.css`, `notebook.ts` and `locales/workshop.txt` add [Local saves](previews/local-saves.png), confirmation, recovery and build labels in the existing four-language interface. Orders, receipts and practice transfer. Preferences stay on the device. Notebook pages and photos have a separate readable HTML export.
- `autocord/index.html`, `vite.playtest.config.ts` and `playtest-site/.openai/hosting.json` isolate the static Autocord build at the shared root. Only the compiled app, fonts, licenses and hosting configuration entered the Sites checkout. The original puzzle and development addresses remain unchanged. Codex assisted with implementation, tests and documentation. No new artwork or audio.
- `README.md` and `docs/DEMO_CHECKLIST.md` cover use, transfers and release checks. Run `npm run dev` and open /autocord/ locally. Reuse this Sites project and hostname on updates. Synchronize its checkout, run `npm run build:playtest` and publish the refreshed output to the existing audience. The build command only compiles locally.

### Verification

- `npm test` passed 59 tests. `tests/orders.test.ts` covers legacy saves, upgrade recovery, malformed files, simulated quota failure and preserving unrelated orders.
- `npm run build` and `npm run build:playtest` passed strict TypeScript and production builds. Vite warned about the 895 kB minified WebGL bundle, approximately 275 kB gzip. Reviewed the standalone root at 1280 × 720, Portuguese save dialog and archive contents.
- `npm run test:browser` passed 51 Chrome tests in 1.9 minutes. Optional WebKit skipped. `tests/browser/playtest.spec.ts` checks build metadata, export, invalid files, transfer of a disassembled camera to a fresh browser context and resume after a simulated update.
- Sites deployment succeeded for commit `5c1289108e153300c2ce80bcc4ae057ca6855e36`. Confirmed public access and HTTP 200 without credentials. In fresh desktop Chrome the live game started an order, retained a removed part through reload and Continue, downloaded a save and imported it successfully. No console or page errors during this check.

### Known limits

Storage is specific to the address and browser profile. Localhost and the public game require manual transfer. Clearing site data, private browsing and quota limits can erase or prevent saves, including the recovery copy. The importer accepts schema 1 files up to 2 MB. Only one previous snapshot is kept. Future incompatible formats need explicit migrations. Desktop Chrome with WebGL 2 was verified. Safari and mobile remain unverified. The game simulates repair with no camera capture.

## 2026-12-16 · Beta v0.5.6 · #002 · Live settings and About

### Decisions and files

- The title already used WebGL but the old preferences overlay obscured much of the scene. The [new Settings screen](previews/live-settings.png) dedicates a separate area to an assembled Autocord. `src/autocord/preview.ts`, `view.ts`, `workstation.ts`, `main.ts`, `desk.ts` and `notebook.ts` reuse the original rendering context, model, part materials and tools. Preview input controls an independent pose. The inert canvases return to the bench on Done or Escape. Reset lighting leaves the angle of view alone.
- Brightness, lamp position and warmth update during slider input. The taking lens demonstrates the highlight. Drag and wheel or arrows and +/− exercise sensitivity. Home resets the view. Enabling motion plays a short turn. Enabling FPS samples a short burst, then reports active frames so an idle preview can sleep. Its samples are independent of bench performance statistics.
- `settings.css`, `desk.css` and `playtest.css` keep the preview visible as smaller screens scroll the settings. Native selects retain browser keyboard navigation with matching dark fields and inset chevrons. Reviewed [Portuguese at 1024 × 700](previews/settings-small.png), 1280 × 720 and the narrow stacked layout. Open option lists follow browser conventions.
- `package.json`, `package-lock.json`, `release.ts`, `desk.ts` and `locales/workshop.txt` add the [Beta label](previews/beta-title.png), [About](previews/beta-about.png), exact author credit, public GitHub link and a translated changelog for both shared releases. No new external assets. Codex assisted with code, styling, tests and documentation.
- The requested [GitHub repository](https://github.com/mrbarkan/filmdays) had a single starter README. The source release builds on that commit. `.gitignore` separates generated builds, local reference material, dependency folders and the hosting checkout. Updated `README.md` and `docs/DEMO_CHECKLIST.md` for clean checkouts, preview controls and release checks.

### Verification and limits

- `npm test` passed all 59 tests. `npm run build` and `npm run build:playtest` both passed. Vite's existing large bundle warning remains, with the hosted game at 901 kB minified and 277 kB gzip.
- `tests/browser/playtest.spec.ts` adds coverage for the release history, credit, repository address, lens highlight, lighting, tool visibility, FPS, rotation, zoom and returning to a disassembled job. The first browser run passed 50 tests including both new scenarios. Three locale checks still expected the pre-Beta wordmark. Updated that assertion to include the badge. The optional WebKit check was skipped.
- All eight checks in the targeted rerun passed, including all three locales. Across both runs 53 distinct Chrome scenarios passed. Desktop Chrome remains the verified browser. Small-screen checks covered the Settings layout only.
- Hosted version 2 deployed on the same public URL. A clean Chrome session started AC–01 on the live #001 game, removed the leather, saved, then reloaded after deployment. Build #002 offered the prior recovery copy, displayed the correct credit and repository URL, switched to Portuguese, adjusted the preview, and resumed with one part in the tray and no page errors.

## 2026-12-16 · Beta v0.5.7 · #003 · Pointer shortcuts

- `src/autocord/pointer.ts` now binds Q Select, W Orbit, E Interact, A Pan, S Loupe and D Force in toolbar order. The shared binding table supplies keycaps, accessible shortcuts and tooltips. P, L and X are retired. Modifier overrides and single-use Force still work. Text entry and dropdown type-ahead stay independent of pointer shortcuts.
- Updated `src/autocord/main.ts`, `locales/guide.txt`, `locales/workshop.txt`, `release.ts`, `README.md` and the package manifests. All four manuals and the changelog use the new keys. No simulation, asset or save format changes.
- `npm test` passed 59 tests. Both production builds passed with the existing Vite bundle size warning. Ten targeted Playwright checks passed in desktop Chrome, including toolbar labels, shortcut dispatch, retired keys, modifiers, difficulty and localized manual flows. Updated `tests/browser/autocord.spec.ts` and `tests/browser/orders.spec.ts`. The full browser suite and WebKit were not rerun for this shortcut change.
- Verified all six keys, their visible labels and the Brazilian Portuguese instructions on the live #003 game. Existing open tabs need a reload. Bindings follow the typed letters on the active keyboard layout.

## 2026-12-16 · Beta v0.5.8 · #004 · Direct control of the Autocord

### Decisions and files

- Reviewed the player's close-up and inspected the supplied 1956 Autocord L / Autocord Seikosha MX exploded diagram for the first time. [Research notes](AUTOCORD_RESEARCH.md#front-controls--16-december-2026) separate the early drawing from the Citizen-MVL visual target. No manual images or new external assets are bundled. Codex assisted with procedural geometry, interaction code, tests and translations.
- In `src/autocord/model.ts` and the new `travel.ts`, the two grips, slots, tick marks and pointers share pivot angles. The speed and aperture scales are individually clickable in Interact. Shortened the arcs after a [macro review](previews/controls-macro.png) revealed the bridge covering the first values. Former protruding index dots are flush and stationary. The collar has a quarter turn and the center button has separate locked and unlocked travel.
- `view.ts`, `catalog.ts` and `playtest.css` capture the exact part on press and project its travel into the current view, preserving the initial grip offset. Drags stay on the same control across other parts and past end stops. E and temporary Ctrl/Command use the hand. Misses leave the view alone, the finder and back can open in place, and the release fires at most once per press. W orbits, A pans, Q uses the selected service tool. Wheel zoom is still available between gestures.
- `simulation.ts`, `main.ts` and `orders.ts` prevent wraparound and group selector steps for history and job accounting. The current setting is visible during a sweep. Direct back operations stay on the repair bench. An assembled Autocord in the parts sandbox has its own temporary pose. A missing or damaged drive component blocks the corresponding sandbox demonstration. The service camera and its saved settings remain independent. No save schema change.
- Updated the manual and hints, `locales/workshop.txt`, `release.ts`, the package manifests and `README.md`. Run `npm run dev` and open [the local Autocord](http://localhost:5173/autocord/).

### Verification and limitations

- `npm test` passed 63 tests, including new projection, mark, stop, back and gesture-accounting checks in `tests/autocord.test.ts` and `tests/orders.test.ts`. Both `npm run build` and `npm run build:playtest` passed. The existing Vite bundle size warning remains at about 909 kB minified and 280 kB gzip for the shared game.
- The full Playwright run passed 56 tests in desktop Chrome and skipped the optional WebKit check. After refining button return, sandbox motion and order accounting, all 13 targeted browser checks passed, including an additional animated press-and-hold test. `tests/browser/autocord.spec.ts` checks both selectors, undo, the collar, release, missed drags, hood, focus, W orbit and sandbox isolation. Reviewed the oblique view and both ends of the selector tracks at 1280 × 720.
- Arc lengths, detent spacing, the stop feel and the button stroke are illustrative. A steep edge-on angle compresses the available drag distance. Use W to move to a clearer view or the accessible panel controls. Seated sandbox demonstration settings reset on reload. Use Q and Remove or the exploded view to detach those controls. Safari and mobile remain unverified.
- Published [build #004](https://film-days-workshop.giftedjellyfish4.chatgpt.site) to the existing audience. In a fresh Chrome context the live game accepted both lever sweeps, a collar drag and one release. Dragging across the lens kept Macro active. Reloading restored 1 second and f/22 with no page errors.

## 2026-12-16 · Beta v0.5.9 · #005 · Optical shutter speed tester

### Player experience and implementation

- Press **M** in Repair, use **Speed tester** beside the bench test or open it from Instruments. Drag the case by its top rail. Try **Test** at 1/125, clean the shutter, then repeat with the front cover and lens still in the tray. Compare [the pulse](previews/shutter-tester.png) and [the log](previews/shutter-log.png). A successful dry cycle with the camera release also registers while the tester is open. A blocked release, displaced leaf, open back or loaded roll produces no reading. The tester does not sign off a repair.
- `src/autocord/photocell.ts` calculates a normalized light curve independent of rendering. Effective microseconds equal its integral. A fixed sequence of small timing variations makes repeated trials reproducible across saves. A sticky shutter adds a partial opening on return. Aperture changes the slope at each end. Positive error means longer than the selected time. The separate **Cycle timer** retains the stretched visual and audio interval.
- `simulation.ts` records the last 20 readings with the camera. `saves.ts` accepts earlier saves without a log and checks imported readings. Undo and redo include the measurements. The five-row summary shows the latest first, and CSV export lists them in time order.
- `tester.ts` and `tester.css` create the draggable instrument, responsive placement, reduced-motion display and accessible controls. `main.ts`, `instruments.ts` and `workstation.ts` connect it to the bench, dry tests, history and station changes. Updated `locales/workshop.txt` for all four languages, `release.ts`, both package manifests and the README.
- Codex generated the TypeScript, CSS, SVG graph, tests, translations and documentation. The case uses the existing workshop texture. The supplied photos informed the housing, button layout and two display modes. Neither photo is bundled. See [research and sources](AUTOCORD_RESEARCH.md#optical-shutter-tester--16-december-2026) for the optical model.

### Checks and limits

- Run `npm run dev` and open [the Autocord bench](http://localhost:5173/autocord/). The local route returned HTTP 200. Both `npm run build` and `npm run build:playtest` passed. Vite still warns about the main bundle size, approximately 922 kB minified and 285 kB gzip for the shared build.
- `npm test` passed 65 tests. New checks in `tests/autocord.test.ts` integrate the curve at all ten speeds for both shutter conditions and cover aperture, disassembly, blocked tests, capacity and invalid data. An extra Chrome check on the playtest build matched 20 displayed times to the downloaded CSV at f/3.5 and f/22. All four summary pages survived a reload.
- Early checks found that opening the tester focused Test, so Space could start an unintended cycle. Focus now starts on the display. Corrected a CSV rounding expectation and moved the instrument to the left on compact screens so both selector levers remain accessible. Reviewed the English and Brazilian Portuguese layouts.
- This is a simulated single-channel leaf shutter instrument. It cannot measure physical hardware or curtain travel. The time variation, shape of a stalled pulse and amber threshold above +5% are gameplay choices. The meter can cover other tools in a narrow window. Drag it clear or use the toolbar. Safari and mobile remain unverified.
- The first full Chrome run found the Space key issue. After the focus fix, `npm run test:browser` passed 60 tests with the optional WebKit check skipped. New cases in `tests/browser/playtest.spec.ts` cover manual release, speed and aperture selection, summary pages, CSV, reload, cleaning with the lens off, film checks, history, dragging and rapid repeat presses.
- Published [beta #005](https://film-days-workshop.giftedjellyfish4.chatgpt.site) to the existing audience. The first page request still served #004. A fresh Chrome session at the same address confirmed #005, measured 10,022 µs at 1/125 and 5,485 µs at 1/250 and restored both entries after reloading with no page errors.

## 2026-12-16 · Beta v0.5.10 · #006 · Idle rendering and FPS

### Decisions and files

- Measured the previous build in desktop Chrome by counting WebGL clears on the camera canvas once per display timestamp. The stationary bench already stopped requesting frames. Its meter retained the last active sample, including a reading of 57 FPS while the renderer drew zero new frames. Enabling FPS in Settings also triggered a ten-frame warm-up.
- Kept the existing on-demand renderer. It draws on the next available frame for a visual change and continues until the motion settles. No reduced-rate polling loop, active frame cap or changes to shutter timing. The last image stays visible while the renderer rests. In `src/autocord/view.ts`, hiding the document cancels the pending frame and stops the counter. Returning requests one refresh and resumes unfinished motion. Hovering over a new part still updates the pointer and name. Only visible highlights or the loupe need a 3D hover redraw. `pointer.ts` avoids redundant mode changes on blur and dialog key releases.
- `frameRate.ts` counts completed 3D frames in a rolling second. The optional text readout samples every 200 ms and stops its own timer when the history empties. It never requests a render. `preview.ts` drops the warm-up and shares the bench meter. `notebook.ts` records the current window before requesting an F8 snapshot. Old entries with no measurement still display a dash.
- `main.ts` turns off repeated live announcements for the rapidly changing number. Added a translated tooltip and changelog in `locales/workshop.txt` and `release.ts`. Updated both package manifests and the README. Codex assisted with implementation, tests, translations and documentation. No new assets or dependencies.

### Verification and limits

- Run `npm run dev` and open [the local bench](http://localhost:5173/autocord/), which returned HTTP 200. Enable **Settings → Frame rate**, rotate the camera and let it rest. Check both the preview and Repair. The counter can take about 1.2 seconds to settle to zero because it reports the preceding second. The renderer stops as soon as no work remains.
- `npm test` passed 66 tests, including a new rolling-window check in `tests/autocord.test.ts`. Both `npm run build` and `npm run build:playtest` passed. The shared build retains Vite’s size warning at about 923 kB minified, 285 kB gzip.
- The same pointer sweep with highlighting off caused 15 scene redraws before the change and zero after it. Enabling the Settings counter took one frame instead of ten. A separate 1280 × 720 Chrome check on the playtest build showed 60 FPS while dragging, 0 FPS after settling, 0 FPS in the idle F8 entry and no idle draws with the counter disabled.
- The meter reports 3D scene frames only. Interface animations, browser compositing, audio and customer timekeeping are independent. The observed frame counts come from one test environment. No battery or wattage measurements were taken. The visibility transition in the automated check is simulated. Mobile and Safari remain unverified.
- `npm run test:browser` passed 61 Chrome checks, with one optional WebKit check skipped. The new `tests/browser/playtest.spec.ts` case counts actual WebGL draws independently of the FPS label. It covers idle time, keyboard wake, hover, shutter completion, tab suspension and return.
- Published [build #006](https://film-days-workshop.giftedjellyfish4.chatgpt.site) to the existing audience. The live check initially tried to read the title-only version label after entering Repair. After checking the version on the title screen, the complete run confirmed 60 FPS during a drag, 0 FPS at rest, 0 FPS in the F8 entry and no additional idle renders with FPS hidden. No page errors.

## 2026-12-17 · Beta v0.5.11 · #007 · Master shutter interaction

- Reproduced AC–01 at 1/250 and f/3.5 with six parts in the tray. Pan consumed a click on the blades even after the toolbar said Clean was selected. The same click worked after Q. Repeated cleaning gave a generic access warning.
- In `src/autocord/pointer.ts` and `studio.css`, explicitly choosing a service tool by rack, toolbar or number restores Select. The loupe and Interact keep their internal tool changes separate. `view.ts` explains Q on a stationary Pan or Orbit click over a part. Dragging still moves the view.
- `main.ts` explains where Clean applies after the blades are exposed. `orders.ts` distinguishes residue, displaced leaves and a clean shutter in Master. No automatic diagnosis, repair, or approval. Point 07 and the 3D blades use the same one-click operation. The lens wipe remains separate. Kept the existing save format and difficulty rules.
- Updated `locales/workshop.txt`, `release.ts`, both package manifests and README. Codex assisted with code, localization, docs and tests. No new assets. Start with `npm run dev` and open [the local bench](http://localhost:5173/autocord/). The local server responded with HTTP 200.
- All 67 unit tests passed, including the new state checks in `tests/orders.test.ts`. Both production builds passed with the existing Vite chunk-size warning. The initial focused Playwright run passed nine checks and found that the rack intercepted Shift-drag. Restored pass-through while temporary modifiers are held.
- All 14 targeted Chrome tests then passed. The new `tests/browser/orders.spec.ts` case covers selecting tools after Pan, direct 3D picking with labels hidden and retesting after reload. The full browser suite, Safari and mobile were not run for this change.
- Published [#007](https://film-days-workshop.giftedjellyfish4.chatgpt.site) to the existing audience. In a fresh 1735 × 1063 Chrome session, AC–01 in Master accepted the rack brush from Pan, cleaned Point 07, restored the save after reload and reported a crisp return with all six parts still out. No page errors.

## 2026-12-17 · Beta v0.6.0 · #008 · Inspection tutorial and manuals

- The [research notes](INSPECTION.md) explain the seven general checks and their sources. Adapted the intake, assessment, estimate and repeat-test practices to the existing simulation. No customer order requires a fixed inspection sequence. The manuals are original game references, with no manufacturer drawings or real service specifications.
- Added `src/autocord/inspection.ts`. The practice camera runs the same simulation as the bench with one delayed shutter. Players inspect the exterior and glass, focus the finder, check the empty chamber and controls, measure two speeds, compare chart results and defend a diagnosis. Incorrect choices explain the contradictory evidence. Approval in this exercise shortcuts disassembly. A blade clean, exposed test and assembled retest preserve the earlier readings.
- Added `library.ts`, `library.css` and `locales/library.txt` under `src/autocord`. The illustrated library includes the general checklist, both game bodies, three lens entries, Citizen MVL, the virtual ST–01 and the original controls. The lesson uses interactive worksheet buttons instead of the full 3D bench. Its separate state lasts for the open page. Reloading starts the lesson over. One local preference remembers dismissal or entry. Customer save structure stays unchanged.
- Updated `desk.ts`, `desk.css`, `main.ts`, `saves.ts` and `locales/workshop.txt`. F1 opens the tutorial. Manual and Work order open the inspection sheet during diagnosis. Rows show eight routine checks and two extra walk-in checks using recorded intake evidence. Opening a row points to a control. The player performs the check. Customer time and history shortcuts pause while reading. Master keeps its normal evidence rules.
- Updated `release.ts`, both package manifests, README and the title, timing, sheet and Autocord screenshots in `docs/previews`. Codex assisted with research, implementation, original SVG line illustrations, four-language copy, tests and documentation. No external runtime content. For local play run `npm run dev` and visit [the Autocord bench](http://localhost:5173/autocord/). The server responded with HTTP 200.
- All 69 unit tests passed, including new coverage in `tests/orders.test.ts`. Both `npm run build` and `npm run build:playtest` passed. Vite still warns about the main playtest chunk at 966 kB minified, 303 kB gzip.
- The first full browser run showed two keyboard regressions. The tutorial invitation took focus from New game. Restored initial focus to New game or Continue. The full rerun passed 65 Chrome checks and skipped one optional WebKit check because its executable was unavailable. Added tutorial, Master sheet and localized reference coverage to `tests/browser/orders.spec.ts`.
- A subsequent finder refinement lets the trainee bring an initially blurred chart into focus. Rebuilt both targets, reran all 69 unit tests and passed five targeted Chrome checks, including both previous failures. At 1024 × 700 a separate Chrome run completed the tutorial in all four languages and checked each reference page for horizontal overflow. After a lesson interrupted a Master job, Continue restored both recorded findings and Master difficulty. Mobile and Safari remain untested. Translations have not had independent editorial review.
- Published [#008](https://film-days-workshop.giftedjellyfish4.chatgpt.site) to the existing playtest audience. The first live smoke script accidentally made Continue conditional when omitting screenshots. After correcting the script, a fresh Chrome session verified the version, completed all seven stages, opened an eight-row customer sheet and recorded one travel check. No page errors.

## 2026-12-17 · Beta v0.7.0 · #009 · Standard worksheet and optional work

- The same movable inspection sheet follows each customer job in all three difficulties. At widths below 1440 px it starts folded. It opens on the tray side to leave the rack accessible. Rows use recorded observations and point to a test without running it. The orange exclamation mark remains beside a fault after selection, with a tick added. Diagnosis feedback now distinguishes missing observations from concerns left out of the quote.
- In `src/autocord/care.ts`, `orders.ts`, `simulation.ts`, `desk.ts` and `saves.ts`, optional wear uses a separate profile per story or walk-in. Existing fault seeds, required repairs and prices are unchanged. Players inspect a mark before proposing additional work. An optional seal refresh is distinct from a required leak repair and cannot be charged twice. Proposed extras can be removed before approval. Approved extras must be finished before a successful final test and return. Receipts include selected extras and up to 300 characters of free observations. The note renders as plain text.
- `detail.ts`, `detailArt.ts`, `detail.css` and `main.ts` add the floating worksheet and interactive close-ups. `finder.ts`, `chamber.ts`, `model.ts` and `view.ts` connect the 3D finder and empty gate to the close-ups. Dust, mirror marks and the scratched screen respond to work on those parts. `foley.ts` provides synthesized cues. The animated tray breaks the lower module into six fictional layers. Partial work saves with customer jobs. Undo and redo use the bench history after leaving a close-up. The new panels are available from the keyboard. The main-menu Sandbox kit is isolated, resettable practice for the current page.
- The Autocord uses a waist-level finder, screen and mirror. See the [finder illustration](https://www.cameramanuals.org/minolta_pdf/minolta_autocord-02.pdf#page=32) and [Motoki Endo’s mirror account](https://note.com/mxtxk_photo/n/n3650d2ded021?hl=en). The loose prism is a separate practice sample only. Work areas are original interactive 2D SVG views. The puzzle models access, order, targets and refitting, with tap and keyboard alternatives to sweeping. No real chemical, calibration or disassembly instructions. The layer stack, timing, wear and credits are game inventions.
- Updated `library.ts`, `locales/library.txt`, `locales/workshop.txt`, `release.ts`, the two package manifests, README and two preview images. Codex assisted with design, code, original vector drawings, copy in four languages, documentation and tests. No new runtime dependency. For local play, run `npm run dev` and visit [the bench](http://localhost:5173/autocord/). The server returned HTTP 200.
- The first unit run found a sandbox save regression. Customer wear is now excluded from practice slots. All 71 Vitest checks then passed, including optional approval, saved progress validation, incorrect tools, assembly interlocks and collection. Both production builds passed. The shareable build still has Vite's chunk-size warning at about 997 kB minified, 315 kB gzip.
- Full Playwright run passed 67 Chrome checks with one unavailable WebKit check skipped. After adding the reference chapter and motion feedback, both builds and Vitest passed again. All 11 selected browser checks passed including the additional direct 3D picking and drag test in `tests/browser/orders.spec.ts`. `tests/orders.test.ts` covers the underlying transitions. A separate Chrome run with motion enabled completed the 15 lens actions. Safari and mobile remain unverified. The four-language copy has no independent editorial review.
- Published [#009](https://film-days-workshop.giftedjellyfish4.chatgpt.site) to the existing audience. In a fresh live Chrome session, Master opened the focusing screen and empty film gate directly from the 3D model. After reload the worksheet retained the eight standard rows, the two extra proposals and the typed work-order note. No page errors.

## 2026-12-18 · Beta v0.7.1 · #010 · Compact rack and on-demand parts tray

- In `src/autocord/workstation.ts`, reduced the 3D rack to 60% of its previous width and height on typical desktops, with a minimum scale for usable targets. The seven tools and their keyboard shortcuts still work. The rack and tray have separate visibility and picking controls. When both are hidden the furniture layer skips drawing. Settings previews only the rack.
- In `main.ts`, `desk.ts` and `studio.css`, the right-hand **Parts tray** button opens the icon slots and, where space allows, the matching 3D wells. The count stays visible. Enter and Space work, and guidance can point to the closed button. **Hide tools** only changes the rack preference. Opening and closing the tray leaves the repair, undo stack and saved inventory alone. The tray starts closed after loading or resetting a job.
- In `detail.ts` and `view.ts`, opening the tray folds the docked worksheet temporarily. Closing the tray restores the previous fold state unless the player changed it. A manually positioned sheet stays put and can overlap the tray. Labels leave room for the docked sheet and the organizers. Macro, overhead, high zoom and narrow windows use the sidebar icons for tray actions.
- Updated `locales/guide.txt`, `locales/workshop.txt`, `release.ts`, both package manifests, README and the [closed](previews/compact-bench.png) and [open](previews/compact-tray.png) screenshots. Codex assisted with code, localized copy, tests and documentation. Screenshots are captures of the game using existing models and artwork. No new third-party media, changes to the simulation or changes to the save format.
- `npm test` passed all 71 checks. `npm run build` and `npm run build:playtest` passed. Vite still reports a chunk over 500 kB. The main playtest script is 999 kB minified and 315 kB gzipped.
- Updated `tests/browser/autocord.spec.ts`, `orders.spec.ts` and `playtest.spec.ts`. The first Chrome run passed 67 checks, failed two and skipped one. One test scrolled over the smaller rack after orbiting. The other initialized a folded worksheet at 1280 px before switching to 1600 px. Moved the zoom gesture onto the canvas, waited for the zoom readout and initialized the sheet at the test width. Both focused reruns passed.
- Checked control spacing at 1024, 1280, 1440 and 1735 px and refitting in Macro in English, Brazilian Portuguese, Spanish and Japanese. An initial script reused the first language's saved bench and attempted to remove the same part twice. Repeated each language with a fresh browser profile. Safari and mobile were not verified.
- Run locally with `npm run dev` and open [the Autocord bench](http://localhost:5173/autocord/). Remove a part with Hand and open **Parts tray** to refit it. The [README](../README.md) includes setup instructions.
- The full Playwright rerun passed all 69 Chrome checks. The optional WebKit static demo was skipped because the executable was unavailable.
- Published [#010](https://film-days-workshop.giftedjellyfish4.chatgpt.site/) at the existing public address. The first live test script tried to read the title screen version after leaving it. After moving the read to the title, saved a clean test profile on #009 with AC–01's leather removed. On #010, Continue restored the part count with the tray closed. Opened the tray, refitted the leather from its 3D well, closed the tray and verified the count returned to zero and the worksheet reopened.

## 2026-12-18 · Beta v0.7.2 · #011 · Illustrated sidebar tray and folding camera controls

- Replaced the large tray on the mat and the generic slot icons with [one illustrated row in the sidebar](previews/sidebar-tray.png). `src/autocord/trayArt.ts` draws six original inline SVG miniatures with separate screw sets and condition details for the glass, covering, mismatched screw and spring. `main.ts` keeps the existing slot order, tools, guidance, part count, disabled states and keyboard actions. Opening the tray no longer changes the worksheet or calls for a 3D redraw.
- Removed the 3D tray, its labels and its pick targets from `workstation.ts`. `view.ts` still renders the small tool rack and magnified screw animation. Examine creates one rotatable model on demand from the current camera part, resetting removal transforms before centering the model. No additional 3D models are kept for tray slots.
- In `controls.ts`, `detail.ts`, `main.ts`, `studio.css` and `playtest.css`, Camera controls starts expanded and folds independently of Parts tray. The live shutter and lock status stay visible. Direct manipulation remains available. Worksheet and detail links expand the panel when the requested control needs focus. The fold state lasts for this page session. No repair logic or save schema changes.
- Updated `locales/guide.txt`, `locales/workshop.txt`, `release.ts`, both package manifests and README. Codex assisted with implementation, original SVG art, copy in four languages, tests and documentation. The preview is a capture of the game. No external media was added.
- All 71 Vitest checks passed. `npm run build` and `npm run build:playtest` both passed. Vite still warns about the large main bundle, approximately 1,001 kB minified and 316 kB gzipped for the playtest.
- In fresh Chrome sessions, checked the folded controls and open tray at 1024, 1280, 1440 and 1735 px in English, Brazilian Portuguese, Spanish and Japanese. Refitted the leather in Macro in each language. Rotated every loose part in Examine, then verified that all six remained in the tray and Camera controls stayed folded. Safari and mobile were not tested.
- To try locally, run `npm run dev` and open [the Autocord bench](http://localhost:5173/autocord/). Fold **Camera controls**, remove the front leather with Hand and open **Parts tray**. Click the leather illustration with Hand to refit it.
- Updated `tests/browser/autocord.spec.ts` and `tests/browser/orders.spec.ts` for the sidebar-only tray, keyboard toggles, physical shutter operation with the controls folded, worksheet focus, Macro, saved parts and refitting. The full Playwright run passed 69 Chrome checks. The optional WebKit demo was skipped because its executable was unavailable.
- Published [#011](https://film-days-workshop.giftedjellyfish4.chatgpt.site/) at the existing address. Loaded a test save from #010 with the front leather and set A removed. Verified both occupied slots, folded the controls, examined the screws, refitted both parts and reopened the controls to cock the shutter. The Master worksheet stayed open during automated testing and the live worksheet also stayed open.
