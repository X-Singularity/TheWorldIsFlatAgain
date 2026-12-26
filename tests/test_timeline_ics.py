"""Shared .ics timeline export helper for /visa/ and /yqbao/."""

from __future__ import annotations

import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ICS = ROOT / "visa" / "timeline-ics.js"


class TimelineIcsTest(unittest.TestCase):
    def test_shared_script_contract(self):
        script = ICS.read_text(encoding="utf-8")
        for needle in (
            "BEGIN:VCALENDAR",
            "VERSION:2.0",
            "PRODID:",
            "CALSCALE:GREGORIAN",
            "METHOD:PUBLISH",
            "X-WR-CALNAME:",
            '"BEGIN:VEVENT"',
            "DTSTAMP:",
            "DTSTART;VALUE=DATE:",
            "DTEND;VALUE=DATE:",
            "SUMMARY:",
            "DESCRIPTION:",
            "END:VEVENT",
            "END:VCALENDAR",
            "function escapeText",
            "function foldLine",
            "function filename",
            "window.TWIFATimelineIcs",
            "visa-timeline-",
        ):
            self.assertIn(needle, script)
        self.assertIn('replace(/\\\\/g, "\\\\\\\\")', script)
        self.assertIn('replace(/;/g, "\\\\;")', script)
        self.assertIn('replace(/,/g, "\\\\,")', script)
        self.assertIn("> 75", script)
        self.assertNotIn("innerHTML", script)
        self.assertNotIn("fetch(", script)

    def test_pages_load_and_ship_the_shared_helper(self):
        from pipeline import site

        visa_index = (ROOT / "visa" / "index.html").read_text(encoding="utf-8")
        yqbao_index = (ROOT / "yqbao" / "index.html").read_text(encoding="utf-8")
        self.assertIn('<script src="timeline-ics.js"></script>', visa_index)
        self.assertIn('<script src="../visa/timeline-ics.js"></script>', yqbao_index)
        sw = (ROOT / "yqbao" / "sw.js").read_text(encoding="utf-8")
        self.assertIn('VERSION = "yqbao-v15"', sw)
        self.assertIn('"../visa/timeline-ics.js"', sw)
        live = (ROOT / "tools" / "check_live.py").read_text(encoding="utf-8")
        self.assertIn('"/visa/timeline-ics.js"', live)

        with tempfile.TemporaryDirectory() as tmp:
            out = Path(tmp)
            dest = site.assemble_visa(out)
            self.assertTrue((dest / "timeline-ics.js").is_file())
            self.assertTrue((out / "visa" / "timeline-ics.js").is_file())


if __name__ == "__main__":
    unittest.main()
