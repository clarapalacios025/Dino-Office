"""A predefined Python lesson that creates real files and runs real tests.

This is a teaching example, not an AI assistant pretending to write new code.
"""

import subprocess
import sys

ADDITION_SOURCE = '''"""Moss: the reusable calculation."""
import math


def add(first, second):
    if isinstance(first, bool) or isinstance(second, bool):
        raise ValueError("Enter numbers, not True or False.")
    if not isinstance(first, (int, float)) or not isinstance(second, (int, float)):
        raise ValueError("Both values must be numbers.")
    if not math.isfinite(first) or not math.isfinite(second):
        raise ValueError("Both values must be finite.")
    result = first + second
    if not math.isfinite(result):
        raise ValueError("The result is too large.")
    return result
'''

INTERFACE_SOURCE = '''"""Pip: a small terminal interface that reuses Moss's function."""
from addition import add


def main():
    try:
        first = float(input("First number: "))
        second = float(input("Second number: "))
        print("Answer:", add(first, second))
    except ValueError as error:
        print("Please try again:", error)


if __name__ == "__main__":
    main()
'''

TEST_SOURCE = '''import unittest
from addition import add


class AdditionTests(unittest.TestCase):
    def test_positive_numbers(self):
        self.assertEqual(add(2, 3), 5)

    def test_negative_numbers(self):
        self.assertEqual(add(-5, 2), -3)

    def test_decimal_numbers(self):
        self.assertAlmostEqual(add(0.1, 0.2), 0.3)

    def test_invalid_values(self):
        for invalid in (float("inf"), float("nan"), "2", True):
            with self.assertRaises(ValueError):
                add(invalid, 1)

    def test_overflow(self):
        with self.assertRaises(ValueError):
            add(1e308, 1e308)


if __name__ == "__main__":
    unittest.main()
'''


def run_lesson(role, folder):
    """Each dino has one clear responsibility."""
    if role == "backend":
        (folder / "addition.py").write_text(ADDITION_SOURCE)
        (folder / "test_addition.py").write_text(TEST_SOURCE)
        return "Moss created addition.py and five tests. Pip can import add().", []
    if role == "frontend":
        (folder / "main.py").write_text(INTERFACE_SOURCE)
        return "Pip created main.py. Run python3 main.py to enter two numbers.", []
    result = subprocess.run([sys.executable, "-m", "unittest", "-v"], cwd=folder,
                            capture_output=True, text=True, timeout=20)
    log = result.stdout + result.stderr
    if result.returncode:
        raise ValueError("Practice tests failed:\n" + log)
    # Exercise the actual terminal interface as well as its helper.
    interface = subprocess.run([sys.executable, "main.py"], cwd=folder, input="2\n3\n",
                               capture_output=True, text=True, timeout=10)
    if interface.returncode or "Answer: 5.0" not in interface.stdout:
        raise ValueError("The terminal interface check failed.")
    return ("Pebble ran five unit tests and checked the terminal interface: all passed. "
            "This is a predefined Python practice project; custom AI tasks are separate.",
            [log, interface.stdout])
