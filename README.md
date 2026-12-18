# Film Days: Workshop

**[Play Film Days Workshop online](https://film-days-workshop.giftedjellyfish4.chatgpt.site)** · Desktop beta · v0.7.2 · #011. Anyone with the link can play without an account.

[Open the 3D repair workshop](http://localhost:5173/autocord/) or [play the original Workshop puzzle](http://localhost:5173/). See **Play locally on this Mac** below to start the server.

Made with Codex by MrBarkan · [Source code](https://github.com/mrbarkan/filmdays)

![Film Days Workshop live camera settings](docs/previews/live-settings.png)

## Local edition · Olympus Trip 35

Run `npm run dev` and open the [workshop](http://localhost:5173/autocord/). Choose **New game → Olympus Trip 35** or use the Trip 35 shortcut on the title screen. The public #011 link above still points to the Autocord release.

Try **TR–02 · The missing flag** on Apprentice. Choose **Dim** and **Test shutter**, then repeat in **Daylight**. In automatic mode the red warning should appear and stop the shutter in low light. Compare both readings, choose a diagnosis and request approval. Click the front ring and blades on the model or use the equivalent service buttons. Refit the ring, repeat both tests and return the camera. [See the repaired flag](docs/previews/trip-35.png).

**TR–01** shows a light leak on the daylight print. **TR–03** uses a meter needle and an underexposed print. Drag or use arrows to rotate, use the wheel or +/− to zoom and press Home to reset the view. Esc returns to work orders. Continue and Local saves include the new jobs. The three Trip guidance levels change prompts and hints. Parts are protected in all three.

## Playtest edition · Autocord

Choose [About](docs/previews/beta-about.png) beside the build number to see the changelog, credits and repository link. The Beta badge marks the playtest release.

Use a desktop browser with WebGL 2 and a mouse or trackpad. The [title screen](docs/previews/beta-title.png) shows the build in the lower right. Please include it with feedback. F8 records it in each new notebook entry.

**Moving progress**. Open [Local saves](docs/previews/local-saves.png) on the title screen and choose **Download save**. At the new address or in another browser, choose **Local saves → Import save**, review the listed slots and confirm **Replace matching saves**. This works between localhost and the shared playtest. Orders, receipts and practice transfer. Settings stay on the device. Use **Export notebook** separately to keep a readable copy of notes and photos.

**After updates**. Reopen the same address in the same browser profile and use **Continue**. The game keeps one recovery copy of existing progress when the release changes or you replace progress by importing. Choose **Local saves → Restore previous save** to review it. Clearing site data or closing a private browsing session can erase both copies. Save a file first.

Choose **English**, **Português (Brasil)**, **Español** or **日本語** at the top right. You can also switch in **Film Days → Settings** without leaving a job. Search the sandbox using translated part names, English names or IDs.

- **F8** or **+ F8** adds a [workbench print](docs/previews/playtest-notebook.png) on the left of a new two-page spread. Type on the right. Press **Done** or **Esc** to go back. **Notebook** reopens your latest entry. Use its arrows to review and edit older pages. A shortcut appears on the title screen after you save your first entry.
- **Session details** includes the camera state, work order, stage, recent actions, panel, language and frame statistics. The photo shows the 3D work surface. Menus and the surrounding interface are excluded. No webcam, film exposure, uploads or tracking.
- **Export notebook** saves one self-contained HTML file with all current pages, photos and expandable details. Open the file in a browser to read it. Review its contents before sharing. Clearing site data deletes the browser copy. If storage is unavailable, export before closing the tab.
- In **Select** (Q), double-click a part on the 3D model to zoom to that point. Home resets the view. After removing a part, choose **Parts tray → [Examine](docs/previews/playtest-part.png)** on the right to rotate it. Select another from the drop-down and press Esc when finished. Nothing gets refitted by looking at it.
- [Settings](docs/previews/settings-small.png) gives you a live Autocord to try while adjusting the lamp, tools and pointer sensitivity. Drag to rotate, scroll to zoom, or focus the camera and use the arrow keys, +, − and Home. The assembled preview leaves your repair and viewing angle alone. The taking lens shows the selected highlight. Settings includes **None**, **Ice blue** and **Classic amber** for part highlighting, independent rotation and wheel sensitivity, and optional FPS. Enable **Frame rate** to see how many 3D frames were drawn in the last second. **0 FPS** means the scene is at rest. Drag the camera or run a shutter test to see the rate rise. This power saving works with the counter on or off.
- Start **Sandbox → Faults** from the main menu. Select a mechanism and **Add fault** to damage a working part. Move the travel slider to check the result, replace the affected component or use **Restore camera** to repair and refit the selected model in one step. Undo works here.
- For a full repair exercise choose any combination of the ten Autocord conditions in **Faults** and select **Start repair**. An empty selection gives you a working camera. This replaces the current practice repair, keeping the two assembly models and customer saves separate. To repeat it, return to Sandbox and choose the conditions again.

## Play the Workshop

New to inspection? Choose **[Inspection tutorial](docs/previews/library-title.png)** on your first visit. Work through a practice complaint, [compare shutter readings](docs/previews/library-timing.png), choose a diagnosis and repeat the original test. You can skip the invitation. Press **F1** or select **Repair manuals → Inspection tutorial** to return. The lesson uses a separate camera. Closing it keeps your place until you reload the page.

During diagnosis, open **Work order → [Inspection sheet](docs/previews/library-sheet.png)** or **Manual**. Pick any unchecked row to find the control, then perform the check. A tick means the check passed. An exclamation mark identifies a concern. The sheet keeps your original observations after service. You can inspect in any order, including in Master.

Read the [general inspection routine and research](docs/INSPECTION.md). The in-game manuals also cover the [Autocord](docs/previews/library-auto.png), both its lenses, the Citizen MVL shutter, the FD-001, its fixed lens and the ST–01 tester. **Bench controls** contains the original control reference.

Start with [New game](docs/previews/sprint4-menu.png). At the [service desk](docs/previews/sprint4-walk-in.png), read the customer’s note, pick a difficulty and choose **Receive camera**. The three story orders and the rotating walk-in slot all use the Minolta Autocord. Theo’s **Out of register** is a short first job. Rosa’s **The silent click** covers the full repair and Mei’s **A second too late** rewards looking beyond the reported symptom.

| Difficulty | Finding parts and selecting tools | Damage on customer cameras |
| --- | --- | --- |
| Apprentice | Named points, step-by-step instructions and tool prompts. | Protected |
| Technician | Inspect a numbered point to reveal its name. Ask for a hint twice for more detail. Choose tools yourself. | One damaged part at a time, with focus overtravel protected |
| Master | Numbered points, service notes and inspection feedback. Identify parts and choose tools independently. | All simulated damage types and focus overtravel enabled |

1. Explore the [bench](docs/previews/sprint5-bench.png). Try a test or inspect any accessible part. You can start repairs whenever you like.
2. Open **Work order** in the Repair panel. Compare the customer’s complaint with your findings. [Select the faults](docs/previews/sprint5-notes.png) and choose **Prepare estimate**. A wrong diagnosis can be revised.
3. Check the itemized service prices in fictional credits, then choose **Request approval**. The customer approves a correct estimate. There are no real transactions.
4. Complete service and reassembly. Run **Final bench test** after approval, with no damaged or loose parts and an empty, closed chamber. You can also test earlier.
5. Choose **Return camera**, then **Return to customer**. The receipt shows the customer’s response, bench time, action count, hints and approved credits. Use **Work orders** to pick the next job or **Replay** to restart with a new difficulty.

### Optional work and the detail bench

- In every difficulty, drag the grip on the [inspection sheet](docs/previews/detail-worksheet.png) to move it. Click its heading to fold or unfold it. On smaller screens it starts folded. **○** means unchecked, **✓** means passed, **!** means a concern, and **! ✓** means the concern is in your diagnosis.
- Before sending an estimate, open the empty back in **Film transport**. Click the film gate with **Select** or choose **Detail bench → Interior clean**. Inspect a dust patch and choose **Add to estimate** if you want to offer the service. Check the finder screen and mirror with the hood open. **Other findings** on the work order is a free note that appears on the receipt.
- Only approved extras affect collection. For interior dust use **Blower** on loose particles, then **Brush** on the remaining marks. Drag across them or focus each mark and press Enter. For a [lens overhaul](docs/previews/detail-lens.png), remove the taking lens to the tray. Lift the six simulated pieces, treat the marked elements and refit the pieces from 06 to 01. Cleaning the outer glass is a separate task.
- Use **Sandbox → Detail bench** from the main menu to practice all five services and the loose training prism without affecting any job. Practice progress lasts for the open page. The Autocord uses a mirror. Consult **Manual → 05 · Optional work** for more help.

### Investigating a customer camera

Try **AC–03 · A second too late** in Technician. Press **T** for a dry shutter cycle, then **I** for [Instruments](docs/previews/sprint5-timer.png). On the cycle timer, the dashed green trace shows the expected result and orange shows your measurement. Measurements are game values.

| Test | What to look for |
| --- | --- |
| Cycle timer | Compare the interval between the two clicks with the reference. The milliseconds describe the slowed animation. Changing Speed or exposing the shutter changes the interval. |
| [Speed tester](docs/previews/shutter-tester.png) | Compare the simulated light pulse with the selected speed in microseconds. A sticky shutter leaves a tail on the graph. |
| Speed dial | Turn the dial one stop. A missing click produces a flat trace. |
| Travel gauge | Move the lever toward its near stop without forcing it. Compare how far it gets with full travel. |
| [Far and near targets](docs/previews/sprint5-chart.png) | Check focus and vertical framing separately. Fit the lens and secure the cover first. |
| Loupe | Click a part under magnification to inspect it. Press Q to leave. The Inspect tool and part labels work from the keyboard too. |
| [Film transport](docs/previews/sprint5-film.png) | On a walk-in, turn the crank and test the empty, latched back. Each sensor stays blank until checked. Repeat the test after fitting a replacement. |

Healthy findings help rule things out. Your first observations stay in **Work order** and the customer report after service. Each proposed repair needs supporting evidence. You can also discover problems by handling the camera or doing the work before writing the estimate. Before approval, T tests shutter return only. After approval, T checks the whole assembled camera. Apprentice and Technician also get a service checklist at that point. Master keeps it hidden until sign-off.

### Measuring shutter speed

In **Repair**, press **M** or choose **Speed tester**. Drag the instrument by its top edge to keep the camera controls in reach. Leave the chamber empty and the back closed.

1. Use **Slower** or **Faster** to set the camera to 1/125. Press the orange **Test** button, or cock the shutter, unlock it and press the camera release.
2. Compare the green pulse with the dashed reference. At 1/125 the target is 8,000 µs. A reading of 10,000 µs would mean 1/100, or +25% longer than expected.
3. Run the same test after cleaning. You can keep the lens and front cover in the tray. Refit the cover to change speeds. The final bench test is separate.
4. Choose **[Log](docs/previews/shutter-log.png)** to see the latest 20 readings for this camera, newest first. **CSV** downloads them in chronological order. Choose **Trace** to return to the graph. Press **M** to put the tester away.

### Walk-in repairs

Choose **New game → AC–04**. Shuffle the note or enter a case number from 1 to 9999 and press Enter or **Preview**. Try **327** for a camera with all three new problems. Each case has two to five faults. The owner describes only some symptoms. The same number recreates the same starting camera, even at a different difficulty.

- In **Film transport**, try the crank and check the light seal with the chamber empty and the back latched. If a test reveals a fault, open the empty back to use the service buttons. Close the back and repeat the affected checks. **Reset film** only clears the practice roll and its progress.
- Check under the front covering for evidence of past repairs. Inspect set A and use **Replace** on the removed set if its hardware is mismatched.
- Walk-ins have nine checks. The story and practice cases retain their original six. You can explore and repair in any order, but collection requires an approved estimate and a final assembled test.

One walk-in is saved at a time. **Continue** resumes an unfinished job and **Start over** repeats that case after confirmation. After collection, **Replay** repeats the same number and **Next walk-in** previews another. Receiving a new walk-in replaces the previous walk-in receipt. The three story saves and practice are independent.

### Camera lighting

Drag the model to see reflections move across the two different [glass surfaces](docs/previews/sprint4-glass.png). Open **Film Days → Settings** to move the lamp or adjust brightness and warmth. The original 3D model uses simulated studio lighting and optical effects. Detail depends on your graphics hardware. The browser can run the simulator locally without downloading camera models, photos or lighting assets.

### Menu and saves

Click **Film Days** at the top left or press **Escape** from Select in Repair to pause. **Settings** adjusts the lamp brightness, position and color, as well as motion, sound and the tool rack. Click the difficulty name on the bench to switch at any time. Changing difficulty keeps existing damage and progress.

Each order autosaves separately in this browser at the current site address. **Continue** opens the latest unfinished job. **New game** lists every order, including saved jobs and receipts. Reloading restores the camera, tray, film, selected tool, station, diagnosis, estimate, difficulty and progress after you choose the job. The view recenters, open panels close and undo history starts fresh. Use the same browser and port. Clearing site data removes saves. **Session only** indicates that saving to disk is unavailable.

**Sandbox** from the title opens a separate practice save. Its Repair tab retains the original free bench with Assist and Rosa’s optional diagnostic exercise. The Sandbox tab within a customer job also has independent assemblies within that job. Preferences and the mat color apply across jobs.

## Minolta Autocord · AC–01

Rosa brought in her father’s camera. The selector has stopped clicking, the slow shutter sounds wrong and her close portraits keep losing the top of the shop sign. Her letter, the test traces and the parts you uncover are clues to different problems. Service the camera, preserve its original finish and return a written record of the work.

### Try the camera first

Start anywhere in **Repair**. Click **Camera controls** to collapse or expand the panel. The shutter and lock status stay visible while you operate the camera directly. Choosing a worksheet check that needs a hidden control reopens the panel and focuses that control. Apprentice and practice **Assist** suggest a route. You can change modes without losing work.

- **[Open finder](docs/previews/autocord-upright.png)** unfolds the hood and looks down at a [mirrored test chart](docs/previews/autocord-sharp.png). Move Focus to find the sharpest point. Compare the [distance scale](docs/previews/autocord-trim.png) with the chart’s 10 ft reference before and after alignment. Home shows the camera with the hood open. **Look down** returns to the glass.
- Try **Press release** while locked. Turn the collar or use **Unlock release**. The side crank or **Cock shutter** winds the empty camera. Cocking and unlocking work in either order. The button runs a dry mechanical cycle. Cock again to repeat. With a practice roll, use Film transport to wind and return the crank. The same release then tests the frame interlock.
- Change **Speed** and **Iris** in the panel, or click the small setting levers or [windows](docs/previews/autocord-window.png) to step through the markings. Listen for a missing click. Compare a slow and fast return. The demo stretches timing so you can see and hear the difference. The simulated camera never takes a picture.

### Service the camera

Choosing a tool from the rack, toolbar or number keys switches back to **Select**. In Master, with the lower lens in the tray, press **4** and click the exposed blades inside the lower brass ring or **Point 07**. One click cleans the blades. Clicking **Lens** in the tray cleans the glass separately. Press **T** to test shutter return before reassembly.

Open **Rosa’s report** for the customer’s observations. After a dry cycle or bench test, reopen it for a visual and audible timing comparison. The shutter can be tested immediately. There is no mandatory first inspection or test.

Select a tool and click a part or its label. You can start with cleaning, replace the [worn leather](docs/previews/autocord-edge.png) or work on the mechanism first. Covered parts still need physical access. **Macro** centers the lower lens or shutter. **Hide labels** clears the view. In practice, selecting Inspect on the exposed shutter opens an optional diagnosis exercise.

**Test shutter** or **T** runs a shutter-only dry cycle whenever any parts are in the tray. Leave the practice chamber empty and latched. Try it in **Macro** with the lower lens removed, even with the detent out. Compare the delayed return with the [cleaned shutter](docs/previews/autocord-leaves.png). This check works independently of the release lock. To try the lock itself, use the camera controls. Reassemble for a complete bench test.

The [compact tool rack](docs/previews/compact-bench.png) sits on the left. **Hide tools** and **Show tools** control just the rack. You can always use the bottom toolbar or keys **1–7** in Repair. With motion on, Driver shows a [magnified view](docs/previews/autocord-screw.png) of each screw turning.

Click **Parts tray** to open the [illustrated tray](docs/previews/sidebar-tray.png) in the right sidebar. Removed parts appear in color. Choose a tool and click the illustration to use it, including in Macro. **Examine** opens a rotatable 3D view of loose parts. Opening the tray leaves the inspection sheet in place. The part count stays visible when the tray is closed. Resuming a job keeps the removed parts and starts with the tray closed.

Use **Replace** on worn parts in the tray, then use their removal tools to refit them. Check focus and parallax on the optical bench once the drive moves freely and the cover is secure. Complete the six checks, empty the tray and chamber, close the back and run **Final bench test**. In practice, **Service report** shows the return note.

### 3D tools

Open the [simulator](http://localhost:5173/autocord/) on a desktop browser with WebGL 2. The [workbench](docs/previews/autocord.png) has a pointer toolbar on the left. The seven swatches above the camera select studio grey, green cutting mat, blue silicone mat, graphite grid, white, grey or black. The browser remembers the surface when local storage is available.

| Key or gesture | Action |
| --- | --- |
| Q / W | Select a part or drag to turn the camera / orbit without operating a control |
| Shift-drag or middle button / A | Pan temporarily / keep Pan active |
| Hold ⌘ or Ctrl / E | Interact temporarily / keep Interact active |
| Hold Option or Alt / S | Use the [moving loupe](docs/previews/autocord-magnified.png) temporarily / keep it active. Scroll for 1.5× to 8× |
| D, then click | Apply force once. Damage can block movement or a service test. Use Replace or Undo |
| ⌘ or Ctrl + Z | Undo the last change. Add Shift to redo. A continuous lever drag counts as one change |
| 1–7 / T | Pick a repair tool / test the shutter or run the approved bench test |
| M | Open or close the shutter speed tester in Repair |
| Home on the model | Recenter the view. The button between − and + does the same |

In practice, **Assist** toggles the next step, highlighted tools and component explanations. With Assist off or in Master, dragging the stiff lever far beyond its stop can bend the arm. View navigation and tool changes do not consume undo steps. History spans the stations until you reload, restart a customer job or leave for the main menu.

With **[E · Interact](docs/previews/controls-macro.png)**, drag the red shutter speed or silver aperture lever along the lens rim. Up gives a slower speed or a wider aperture. Tap a mark to set it directly. Drag the release collar a quarter turn, then press the center. The camera stays in place even if your hand slips off a control. Use **W** to orbit and **A** to pan. Select **Q** to use a specific repair tool.

### Sandbox

1. Choose **Sandbox** at the top. The camera menu above the part list switches between the Autocord (374 parts) and [FD-001 · Silent Click](docs/previews/autocord-silent.png) (69 parts). Both keep their own changes. Rosa’s repair stays separate.
2. Click a part, search by name or ID, or spread the [exploded view](docs/previews/autocord-exploded.png). Press **I** or double-click a row to see the selected part alone. Use **Show all** to return.
3. Press **E** and drag a component out. On the assembled Autocord, E operates seated controls. Use **Q** and **Remove** to lift one of those parts. Click it again to refit it, or use **Remove** / **Refit** or Delete. **Force** deforms a selected part or cracks its glass. Use the Damaged filter to find it and **Replace** to restore it.
4. Choose a mechanism in the bottom bar, select **Show mechanism** and move the slider below the menu. Try the [focus drive](docs/previews/autocord-path-focus.png), [shutter](docs/previews/autocord-path-shutter.png) or winder. Silent Click has a trigger link, film advance and aperture. Remove a drive part and try the slider again to identify the interruption.
5. **Disassemble all** lays out a [parts tray](docs/previews/autocord-strip.png). **See body** and **See tray** switch between seated and removed parts. **Refit all** returns the parts to their seats and preserves damage. **Check assembly** reports missing and damaged pieces.

Part counts refer to the modeled game components. Engravings, teeth and surface details travel with their parent parts. The sandbox allows unrestricted access and simplifies fit, damage and replacement. It has no measured factory tolerances or real repair procedures.

### Mechanical checks

Repair, Focus drive and Film transport share one Autocord. Sandbox has separate assemblies. Switch at the top of the screen or press Escape to return to **Repair**. The practice roll is optional. It leaves Rosa’s six checks unchanged.

- **[Focus drive](docs/previews/autocord-helicoid.png)** opens a temporary cutaway. Drag the lever, move the slider or use the two stops. Watch the orange index on the rotating brass collar and the moving carrier. **Front** and **Threads** change the angle. Turn the cutaway off to see the assembled exterior. In Repair, removing the taking lens exposes the drive and adds a slider on the mat. The stiff drive stops at 55% in this case. Lubricating it in Repair restores the rest of the travel. The optical alignment check remains separate.
- **[Film transport](docs/previews/autocord-roll.png)** starts empty. Try a free turn of the crank. Open the back, move the empty spool down, load a 120 practice roll, then drag the leader down or select **Thread leader**. Wind twice to line up the start arrows with the red dots and close the back.
- In the **[Crank view](docs/previews/autocord-winder.png)** drag the handle clockwise to its stop and back again, click it once for each stroke or use the shelf buttons. A second advance should be locked. **Test interlock** releases the mechanism for another cycle. **[Show film path](docs/previews/autocord-transport.png)** temporarily hides the closed back so you can see the paper advance. After position 12, release the lock, wind off the tail, open the back and remove the roll.
- Before running a repair bench test, empty the camera and close the back. **Reset film** does both at any time and keeps all service work. The header’s **Reset** restarts the service case and both sandbox assemblies after confirmation.

Every gesture has a button or keyboard alternative. Assist highlights the next transport control. Use a desktop browser with WebGL 2. Drag to rotate, scroll to zoom and use the center button between − and + to recover the starting view. With the model focused, arrow keys rotate, +/− zoom and Home recenters. Use **1–7** for tools, **T** to test, Tab and Enter to activate buttons, arrows for sliders and Escape to close panels. Sound and motion are optional. The game has no photography mode and needs no Blender, Unreal Engine or webcam.

Read [Inside the Autocord](docs/AUTOCORD_RESEARCH.md) for the sources, assembly relationships and differences between models. The game combines a Type I exterior study with a simplified repair puzzle. Its fictional service actions and measurements must never be used as instructions for a real camera.

[Customer letter](docs/previews/autocord-letter.png) · [Exterior detail](docs/previews/autocord-detail.png) · [Lens close-up](docs/previews/autocord-lenses.png) · [Cleaning](docs/previews/autocord-glass.png) · [Opened mechanism](docs/previews/autocord-open.png) · [Loupe](docs/previews/autocord-magnified.png) · [Diagnosis](docs/previews/autocord-diagnosis.png) · [Alignment](docs/previews/autocord-alignment.png) · [Return note](docs/previews/autocord-release.png)

## Workshop · repair puzzle

Milestone 2 adds illustrated parts, motion and synthesized sound to the desktop browser puzzle. In **FD-001 · The Silent Click**, a customer’s camera has lost its click. Inspect it, confirm the symptom, find the displaced part, put everything back and run the final test.

The camera, its parts and their relationships are fictional. This is a game with no real camera repair instructions.

[View the workbench](docs/previews/m2-workshop.png) · [View the opened camera](docs/previews/m2-link.png)

## Play locally

Install Node.js 24 with npm. From a terminal, run the following commands for a fresh checkout. If you already have this project open with dependencies installed, run just `npm run dev` in the project directory.

```sh
git clone https://github.com/mrbarkan/filmdays.git
cd filmdays
npm ci
npm run dev
```

Open the **Local** address printed by Vite, usually [http://localhost:5173/](http://localhost:5173/). Add `autocord/` to the end for the [3D simulator](http://localhost:5173/autocord/). Leave Terminal running while you play. Press **Control+C** in Terminal to stop the server you started.

Package installation requires internet access. After installation the game runs locally without internet access. Serve the app over local HTTP, since double-clicking the HTML file does not load the modules correctly.

## Workshop controls

**Inspect** starts selected. Click the camera body or lens, then try **Test click**. The first failed test is part of the puzzle. Follow the prompt on the mat and watch the bottom bar for the result of each action.

| Input | What it does |
| --- | --- |
| Click or Tab / Shift+Tab, then Enter or Space | Select a tool or activate a camera part, occupied tray slot or other control |
| 1 · Inspect | Examine the camera or the exposed link |
| 2 · Release | Move a lock to the tray or refit it from the tray |
| 3 · Hand | Lift the cover or return it from the tray |
| 4 · Adjust | Fit the inspected link to its matching outline |
| T · Test click | Check the current assembly |
| Guided mode | Toggle prompts and highlights without losing progress |
| Sound | Turn the synthesized effects on or off, including the click test |
| Motion | Turn part transfers and small interaction animations on or off |
| Restart | Start over after confirmation. Escape cancels the confirmation. |

Use a desktop window around 1280×720 or larger. No precise dragging is required. The whole case works with sound and motion off. Sound starts with the first relevant action. Motion starts off when your system requests reduced motion. You can enable it manually for that session. The browser remembers your sound and motion settings when local storage is available. Reloading the page starts the case over.

## Verification and production build

Run from the project directory. The browser tests use the latest **built** files, so build first. Stop any manually started Vite preview for this project before running the browser tests.

```sh
npm run test
npm run build
npm run test:browser
```

For an optional local performance sample, leave the development server running at port 5173 and run `node tests/bench-performance.mjs` in another terminal. It uses fresh browser contexts and measures animation frame intervals, storage writes and service-panel updates.

Playwright uses Google Chrome when installed at the standard macOS path. Otherwise install the matching Chromium browser once with `npx playwright install chromium`. The suite starts and stops a local preview on 127.0.0.1 port 4174. It also writes front and interior screenshots at three desktop sizes under `test-results/` for visual review.

For a standalone Autocord build, use `npm run build:playtest`. Serve the generated `playtest-site/dist` directory as a static site. This command does not publish anything.

To try the production build separately, run `npm run preview` after building and open the printed Local address. The same two paths work there. The build in `dist/` includes relative asset URLs, fonts and licenses. There is no backend, analytics, account or external generation service.

Use the [local demo checklist](docs/DEMO_CHECKLIST.md) for a short pre-playtest review. See [the development log](docs/DEV_LOG.md) for scope, architecture, asset provenance and verification results. The [spec](docs/POC_SPEC.md) and [roadmap](docs/ROADMAP.md) distinguish M1 from later features.
