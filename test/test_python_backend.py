"""Run with: python3 -m unittest discover -s test -p 'test_*.py' -v"""
import json
import os
import sys
import tempfile
import threading
import unittest
import urllib.error
import urllib.request
from pathlib import Path
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from team import Team
from server import make_server


class PythonBackendTests(unittest.TestCase):
    def setUp(self):
        self.environment = patch.dict(os.environ, {"DINO_ENGINE": ""})
        self.environment.start()
        self.temporary = tempfile.TemporaryDirectory()
        self.home = Path(self.temporary.name) / "dino-team"
        self.home.mkdir()
        self.team = Team(self.home, practice_seconds=0)

    def tearDown(self):
        self.team.close()
        self.temporary.cleanup()
        self.environment.stop()

    def finish(self):
        self.team.worker.join(timeout=10)
        self.assertFalse(self.team.worker.is_alive())
        return self.team.state()["jobs"][0]

    def test_real_python_practice_and_original_isolation(self):
        self.team.request("/api/practice", {})
        job = self.finish()
        self.assertEqual(job["status"], "ready", job.get("error"))
        self.assertEqual([s["status"] for s in job["stages"]], ["done"] * 3)
        self.assertIn("Ran 5 tests", job["stages"][2]["log"][0])
        self.assertIn("Answer: 5.0", job["stages"][2]["log"][1])
        self.assertTrue((Path(job["workspace"]) / "addition.py").is_file())
        self.assertFalse((Path(job["project"]) / "addition.py").exists())

    def test_snapshot_skips_credentials_dependencies_and_symlinks(self):
        project = self.team.new_project("Keep Original")
        folder = Path(project["path"])
        (folder / "notes.txt").write_text("uncommitted work")
        (folder / ".env").write_text("PRIVATE=example")
        (folder / "node_modules").mkdir()
        (folder / "node_modules" / "ignored").write_text("dependency")
        (folder / "outside").symlink_to(self.home / "team-private")
        target = self.home / "copy"
        self.team.snapshot(folder, target)
        self.assertEqual((target / "notes.txt").read_text(), "uncommitted work")
        for name in (".env", "node_modules", "outside"):
            self.assertFalse((target / name).exists())
        with self.assertRaises(ValueError):
            self.team.snapshot(folder, folder / "nested-copy")

    def test_failure_stops_the_handoff_chain(self):
        with patch("practice.run_lesson", side_effect=ValueError("Lesson failed")):
            self.team.request("/api/practice", {})
            job = self.finish()
        self.assertEqual(job["status"], "failed")
        self.assertEqual([s["status"] for s in job["stages"]], ["failed", "waiting", "waiting"])
        self.assertIn("Lesson failed", job["error"])

    def test_cancel_and_overlapping_tasks(self):
        self.team.practice_seconds = 30
        job = self.team.request("/api/practice", {})
        with self.assertRaises(ValueError):
            self.team.request("/api/practice", {})
        self.team.stop(job["id"])
        self.assertEqual(self.finish()["status"], "cancelled")

    def test_recovery_and_persisted_projects(self):
        project = self.team.new_project("Saved Project")
        with self.assertRaises(ValueError):
            self.team.new_project("Saved Project")
        folder = self.team.storage / "interrupted-example"
        folder.mkdir()
        (folder / "job.json").write_text(json.dumps({
            "id": "interrupted-example", "status": "running", "created": "2026",
            "stages": [{"role": "backend", "status": "running"}],
        }))
        recovered = Team(self.home)
        self.assertIn(project, recovered.projects())
        self.assertEqual(recovered.jobs[0]["status"], "interrupted")
        self.assertEqual(recovered.jobs[0]["stages"][0]["status"], "interrupted")

    def test_custom_task_requires_explicit_ai_connection(self):
        project = self.team.new_project("Custom Task")
        with self.assertRaisesRegex(ValueError, "AI connection"):
            self.team.start(project["path"], "Build a project")
        self.assertFalse(self.team.health()["connected"])
        self.assertEqual(self.team.jobs, [])

    def test_local_http_routes_assets_and_request_protection(self):
        server = make_server(0, self.team)
        worker = threading.Thread(target=server.serve_forever, daemon=True)
        worker.start()
        base = f"http://127.0.0.1:{server.server_port}"
        try:
            with urllib.request.urlopen(base + "/api/state") as response:
                state = json.load(response)
            with urllib.request.urlopen(base + "/api/health") as response:
                self.assertEqual(json.load(response)["backend"], "python")
            for route in ("/", "/app.js", "/office.js", "/vendor/three.js", "/vendor/three.core.js"):
                with urllib.request.urlopen(base + route) as response:
                    self.assertEqual(response.status, 200)
                    self.assertGreater(len(response.read()), 20)
            for headers in ({}, {"X-Dino-Token": state["token"], "Origin": "https://unrelated.example"}):
                request = urllib.request.Request(base + "/api/practice", data=b"{}", headers=headers)
                with self.assertRaises(urllib.error.HTTPError) as error:
                    urllib.request.urlopen(request)
                self.assertEqual(error.exception.code, 403)
            request = urllib.request.Request(base + "/api/practice", data=b"{}",
                                            headers={"X-Dino-Token": state["token"]})
            with urllib.request.urlopen(request) as response:
                self.assertEqual(response.status, 201)
            self.assertEqual(self.finish()["status"], "ready")
            with self.assertRaises(urllib.error.HTTPError) as error:
                urllib.request.urlopen(base + "/team.py")
            self.assertEqual(error.exception.code, 404)
        finally:
            server.shutdown()
            server.server_close()
            worker.join(timeout=5)


if __name__ == "__main__":
    unittest.main()
