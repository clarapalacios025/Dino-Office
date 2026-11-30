# Dino Team — Python edition

Run `python3 server.py` in the VS Code terminal, then open http://127.0.0.1:4832/ in the VS Code browser. Python 3.9+ and Git are required. No pip packages, Node server, or Codex installation is required to run the app and its Python lesson. The bundled Three.js graphics are already included.

In VS Code, Terminal → Run Task → **Run Dino Team (Python)** starts the server. Stop it with Control+C in its terminal. You can also double-click **Open Dino Team.command**.

## Start reading here

| File | What it does |
| --- | --- |
| `server.py` | Receives browser requests and sends responses. |
| `team.py` | Opens projects, makes working copies, runs the three roles, and saves reports. |
| `practice.py` | Holds a predefined Python lesson with real files and tests. |
| `public/app.js` | Connects browser buttons and reports to Python. |
| `public/office.js` | Draws the office and coordinates movement and chair animations. |

## Watch the dinos work

Choose **Run a Python practice task**. Moss creates `addition.py` and five tests. Pip adds `main.py`, a terminal interface that imports the same calculation function. Pebble runs the tests and checks that entering 2 and 3 prints 5.0. This is a predefined teaching example, not AI-generated code. Each stage pauses 25 seconds so you can follow the animation; cancellation interrupts the pause.

The report gives the working-copy folder. Open it in VS Code to read the lesson files, and run `python3 main.py` there. Original projects remain unchanged. Existing task history is retained.

## Custom tasks and optional AI

Writing new code from an arbitrary description still requires an AI connection. None is installed, selected, or called by default. Custom task submission remains disabled until a connection is configured. The Python lesson runs without one.

For an existing, already-installed provider, set `DINO_ENGINE=codex` or `DINO_ENGINE=copilot` and set `DINO_CODEX` or `DINO_COPILOT` to its executable path before starting Python. Python handles the server and orchestration in either case. Provider account limits and permissions apply. No provider credentials are sent to the browser, and the service listens on this computer only.

## Working copies

Projects are registered in `.runs/projects.json`; new projects live in `.projects/`. Each task creates an isolated snapshot under `.runs/<task-id>/workspace`. Dependency folders, common credential folders, environment files, and symlinks are omitted. The copy limit is 500 MB or 20,000 files. No automatic merging, publishing, or deployment occurs. Read the review report before using changes.

The former `server.mjs`, `runner.mjs`, and `projects.mjs` were replaced by Python. Browser JavaScript remains necessary for the 3D graphics. The old Node service may still occupy port 4831 until its original terminal is stopped; the Python edition uses 4832.

## Tests

Run `python3 -m unittest discover -s test -p 'test_*.py' -v` for the Python backend checks. These cover actual lesson execution, isolation, omitted files, failure propagation, cancellation, overlapping tasks, saved history, explicit AI configuration, HTTP routes, and request protection. Optional animation regression tests use `node --test test/office-traffic.test.mjs`; Node is only needed for those tests, not to run the app.

Third-party graphics: Three.js 0.180.0, MIT license, included under `public/vendor/` with its license. No browser network download is needed.
