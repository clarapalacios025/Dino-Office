# Validation, November 7, 2026

- Five orchestration tests passed: project path containment, full three-stage handoffs with isolated file changes, engine failure propagation, process cancellation, and dirty/concurrent task rejection.
- Real Codex integration passed using a disposable Git repository. Backend created math.mjs and one node:test test. Frontend inspected the handoff without inventing UI work. Reviewer independently ran node --test: one passed, zero failed, and reported untested numeric edge cases. Changes existed only in the working copy.
- HTTP checks: local state returned four Git projects; a task request without the session token returned 403; local Three.js module returned 200.
- Browser: WebGL rendered all three animated characters, coding engine showed connected, desktop and narrow layouts inspected, no console errors.

The real sample validates the connection and basic workflow. It does not establish that arbitrary projects will build successfully or that reviews catch every bug. Dependency setup and external service access remain subject to the coding engine's permissions.

## Character animation update

- Rebuilt character proportions, visible eyes and complete blinking eye groups, warm blush and cream back spikes. Articulated arms, feet, head, and tapered tail animate independently.
- Browser verified Wave, Walk, Dance, and Spin enter the requested modes, rendered frames change, and no console errors appear. Desktop and phone layouts include accessible text animation buttons. Reduced-motion preference disables character movement.

## Shared office update

Browser verified three green dinosaurs move between different positions, cubicle selection opens the right role, the meeting table opens its description, and the task shortcut is present. No task is running during the visual check, and the office accurately shows break status. No browser console errors. The underlying coding pipeline is unchanged; its real integration test is documented above.

## Office furniture polish

Rebuilt cubicles with framed fabric panels, L-shaped worktops, drawer units, detailed monitors and keyboard keys, task lights, and five-spoke wheeled chairs. Added carpet tiles, rounded furniture edges, coffee-station cabinetry and espresso machine, open shelving, and a wall clock. Reduced scene overexposure and enlarged office characters. Selecting a workstation smoothly focuses the camera; reset restores the room. Browser verified cubicle selection, close view, reset, and no console errors. Task runner code was not changed.

## Turntable reference recording

Inspected five frames of Clara’s 30.55-second reference video from front, side, and back. Used it as a structural reference, without importing the original model: hip-based leg pivots, fuller thighs, and a longer tail attached to the lower back. Kept the current green materials, eyes, snout, smile, blush, cream belly, and prop-free design. Browser verified walking and spinning modes and no console errors.

## Office-focused refinement after Clara’s feedback

Scoped changes to office scene and its wayfinding labels; dinosaur models were preserved. Unified the cubicles with slim silver trim, gray woven panels, contoured charcoal seating, tighter floor proportions, slatted blinds, lower exposure and daylight shadows. Added distinct monitor previews and pointed-leaf plants, and reduced floating label styling. Browser verified cubicle selection and close view with no console errors.

## Any-project support

Seven runner tests pass, including new project creation and persistence, external non-Git folders, uncommitted source files, exclusion of dependency/credential folders and symlinks, original-source isolation, stage failures, and overlapping-task prevention. Browser successfully created and selected a disposable project, then imported and selected a non-Git folder outside the default workspace. Both temporary entries and folders were removed afterward. Snapshotting replaces the former clean-Git-worktree requirement.

## Calculator size-error diagnosis

The selected parent workspace contained 797 MB across 637 files, while the calculator idea itself was small. New tasks now default to a new project, with a name field, and automatic discovery omits the parent container when separate repositories are available. Oversized-folder messages explain that this is a file-copy limit and recommend a fresh project or a more specific folder. Preparation failures remain in history. A cancellation race during stage setup was fixed. All nine runner tests pass.

The bubble gum calculator then completed all three real dinosaur stages. Independent reviewer: 12 tests passed. Actual browser validation covered buttons, keyboard decimals and backspace, contextual percentages, error recovery, long-number fit, 390 px layout and console health. The verified project was saved under `.projects/bubble-gum-calculator` and packaged as `bubble-gum-calculator.zip`.


## Python backend migration, November 18, 2026

The active backend is now server.py, team.py, and practice.py. The JavaScript backend and its orchestration tests were superseded. Seven Python checks passed, covering the real predefined lesson, project isolation, omission of credentials/dependencies/symlinks, errors, cancellation, concurrent-task rejection, recovery, and HTTP protection. Five office simulation regressions pass, including a full three-minute circulation run. The visible VS Code browser completed the predefined Python lesson through all three stages: five generated unit tests plus the terminal interface check passed. Custom AI execution is optional and was not validated against a live provider during this migration.
