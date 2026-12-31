"""The visa application guide data and static page."""

from __future__ import annotations

import json
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
VISA = ROOT / "visa"
DATA = json.loads((VISA / "data" / "guides.json").read_text(encoding="utf-8"))


def guides() -> list[dict]:
    return DATA["guides"]


class VisaGuideDataTest(unittest.TestCase):
    def test_guides_have_bilingual_disclaimer_and_required_regions(self):
        self.assertTrue(DATA["disclaimer_zh"].strip())
        self.assertTrue(DATA["disclaimer_en"].strip())
        ids = {g["id"] for g in guides()}
        self.assertGreaterEqual(len(ids), 3)
        self.assertTrue({"us", "ca", "uk", "eu", "au", "nz", "jp", "kr", "hk", "sg", "cn", "my", "th", "ae", "id", "vn", "ph", "tr", "kh", "lk", "mv", "np", "la"} <= ids, ids)
        self.assertEqual(len(ids), len(guides()), "duplicate guide ids")

    def test_new_destination_guides_have_official_portals(self):
        by_id = {g["id"]: g for g in guides()}
        expected = {
            "mv": ("马尔代夫签证", "Maldives visa", ("immigration.gov.mv", "imuga.immigration.gov.mv")),
            "np": ("尼泊尔签证", "Nepal visa", ("immigration.gov.np", "nepaliport.immigration.gov.np")),
            "la": ("老挝签证", "Laos visa", ("laoevisa.gov.la", "immigration.gov.la")),
        }
        for rid, (title_zh, title_en, hosts) in expected.items():
            guide = by_id[rid]
            self.assertEqual(guide["title_zh"], title_zh)
            self.assertEqual(guide["title_en"], title_en)
            self.assertEqual(guide["tags"], ["visit", "study", "work", "family"])
            urls = " ".join(link["url"] for link in guide["official_links"])
            for host in hosts:
                self.assertIn(host, urls, rid)
            if rid == "np":
                self.assertIn("徒步", guide["faq"][1]["q_zh"])

    def test_developed_destination_deep_service(self):
        by_id = {g["id"]: g for g in guides()}
        expected = {
            "us": "DS-160",
            "ca": "IRCC",
            "uk": "eVisa",
            "eu": "90/180",
            "au": "Genuine Student",
            "nz": "INZ",
            "jp": "COE",
            "kr": "签证申请中心",
        }
        for rid, keyword in expected.items():
            deep = by_id[rid].get("deep_service")
            self.assertIsInstance(deep, dict, rid)
            for key in ("title_zh", "title_en", "intro_zh", "intro_en"):
                self.assertTrue(deep.get(key), (rid, key))
            self.assertGreaterEqual(len(deep.get("sections", [])), 4, rid)
            for sec in deep["sections"]:
                self.assertTrue(sec.get("title_zh") and sec.get("title_en"), (rid, sec))
                self.assertGreaterEqual(len(sec.get("items", [])), 3, (rid, sec))
                for item in sec["items"]:
                    self.assertTrue(item.get("zh") and item.get("en"), (rid, item))
            self.assertGreaterEqual(len(deep.get("reminders", [])), 2, rid)
            for reminder in deep["reminders"]:
                self.assertTrue(reminder.get("zh") and reminder.get("en"), (rid, reminder))
            self.assertIn(keyword, json.dumps(deep, ensure_ascii=False), rid)

    def test_every_guide_has_official_sources_and_core_sections(self):
        from pipeline.site import all_meta

        metas = all_meta()
        for g in guides():
            rid = g["id"]
            region_id = g.get("region_id")
            if region_id is None:
                self.assertIn(rid, {"hk", "sg", "cn", "my", "th", "ae", "id", "vn", "ph", "tr", "kh", "lk", "mv", "np", "la"}, rid)
            else:
                self.assertEqual(rid, region_id, rid)
                self.assertIn(region_id, metas, rid)
                self.assertTrue(metas[region_id]["public"], rid)
            for key in ("title_zh", "title_en", "subtitle_zh", "subtitle_en",
                        "summary_zh", "summary_en", "updated_zh", "updated_en"):
                self.assertTrue(str(g.get(key, "")).strip(), f"{rid}: {key}")
            self.assertTrue(g.get("official_links"), rid)
            tags = g.get("tags")
            self.assertIsInstance(tags, list, f"{rid}: tags")
            self.assertTrue(tags, f"{rid}: tags empty")
            self.assertEqual(len(tags), len(set(tags)), f"{rid}: duplicate tags")
            self.assertTrue(set(tags) <= {"visit", "study", "work", "family", "skilled", "documents"}, (rid, tags))
            for link in g["official_links"]:
                self.assertTrue(link.get("url", "").startswith("https://"), (rid, link))
                self.assertTrue(link.get("label_zh") and link.get("label_en"), (rid, link))
            for link in g.get("extended_links", []):
                self.assertFalse(link.get("url", "").startswith(("http://", "https://")), (rid, link))
                self.assertTrue(link.get("label_zh") and link.get("label_en"), (rid, link))
                self.assertTrue((VISA / link["url"]).resolve().is_relative_to(VISA.resolve()), (rid, link))
                self.assertTrue((VISA / link["url"]).is_file(), (rid, link))
                if link.get("source_url"):
                    self.assertTrue(link["source_url"].startswith("https://"), (rid, link))
                    self.assertTrue(link.get("source_label_zh") and link.get("source_label_en"), (rid, link))
            for section in ("eligibility", "types", "steps", "documents", "after_arrival", "faq", "notes"):
                self.assertTrue(g.get(section), f"{rid}: {section}")
            for key in ("fees", "timing"):
                self.assertTrue(g.get(key, {}).get("zh") and g.get(key, {}).get("en"), (rid, key))
            appt = g.get("appointment")
            self.assertTrue(appt, f"{rid}: appointment")
            for key in ("districts_zh", "districts_en", "booking_zh", "booking_en", "notes_zh", "notes_en"):
                self.assertTrue(appt.get(key), (rid, key))
            offices = g.get("china_offices")
            if offices:
                self.assertTrue(offices.get("note_zh") and offices.get("note_en"), rid)
                self.assertTrue(offices.get("verified"), rid)
                self.assertTrue(offices.get("offices"), rid)
                for office in offices["offices"]:
                    for key in ("city_zh", "city_en", "name_zh", "name_en",
                                "type_zh", "type_en", "address_zh", "address_en", "url"):
                        self.assertTrue(office.get(key), (rid, key))
                    self.assertTrue(office["url"].startswith("https://"), (rid, office))
            for item in g["eligibility"] + g["after_arrival"]:
                self.assertTrue(item.get("zh") and item.get("en"), rid)
            for step in g["steps"]:
                for key in ("title_zh", "title_en", "detail_zh", "detail_en"):
                    self.assertTrue(step.get(key), (rid, key))
            for doc in g["documents"]:
                for key in ("name_zh", "name_en", "detail_zh", "detail_en"):
                    self.assertTrue(doc.get(key), (rid, key))
            for item in g["faq"]:
                for key in ("q_zh", "q_en", "a_zh", "a_en"):
                    self.assertTrue(item.get(key), (rid, key))
            for note in g["notes"]:
                self.assertTrue(note.get("zh") and note.get("en"), rid)
        by_id = {g["id"]: g for g in guides()}
        self.assertTrue({"visit", "study", "work"} <= set(by_id["us"]["tags"]))
        self.assertTrue({"study", "work", "skilled"} <= set(by_id["hk"]["tags"]))
        self.assertTrue({"study", "work", "skilled"} <= set(by_id["sg"]["tags"]))
        self.assertEqual(by_id["cn"]["tags"], ["documents"])
        self.assertTrue({"visit", "study", "work", "family"} <= set(by_id["ae"]["tags"]))
        for rid in ("id", "vn", "ph", "tr", "kh", "lk", "mv", "np", "la"):
            self.assertTrue({"visit", "study", "work", "family"} <= set(by_id[rid]["tags"]))
        self.assertEqual(by_id["hk"].get("university_country"), "Hong Kong SAR China")
        self.assertEqual(by_id["sg"].get("university_country"), "Singapore")
        self.assertIsNone(by_id["cn"].get("plan_region"))
        self.assertFalse(by_id["cn"].get("show_universities"))
        self.assertEqual(by_id["my"].get("university_country"), "Malaysia")
        self.assertTrue(by_id["my"].get("show_universities"))
        for rid in ("th", "ae", "id", "vn", "ph", "tr", "kh", "lk", "mv", "np", "la"):
            self.assertIsNone(by_id[rid].get("plan_region"))
            self.assertFalse(by_id[rid].get("show_universities"))
        invite = by_id["us"].get("invitation_letters")
        self.assertIsInstance(invite, dict)
        for key in ("title_zh", "title_en", "intro_zh", "intro_en"):
            self.assertTrue(invite.get(key), key)
        self.assertGreaterEqual(len(invite.get("groups", [])), 4)
        invite_names = []
        for group in invite["groups"]:
            self.assertTrue(group.get("title_zh") and group.get("title_en"), group)
            self.assertTrue(group.get("items"), group)
            for item in group["items"]:
                for base in ("name", "city", "dates", "note"):
                    self.assertTrue(item.get(f"{base}_zh") and item.get(f"{base}_en"), (base, item))
                self.assertTrue(item.get("url", "").startswith("https://"), item)
                invite_names.append(item["name_en"])
        joined = " | ".join(invite_names)
        for expected in ("CES", "NAMM Show", "Display Week", "IBS", "AHR Expo", "AAPEX",
                         "Seafood Expo North America", "Sweets & Snacks Expo", "Global Pet Expo",
                         "Hardlines Supplier Event", "OTC", "BIO", "EASA",
                         "NVIDIA GTC", "AI & Big Data Expo North America", "AI DevWorld",
                         "ACM CHI", "IEEE ICC", "SXSW", "AWS re:Invent", "SUPERZOO",
                         "Petfood Forum", "Natural Products Expo West", "Summer Fancy Food Show",
                         "National Restaurant Association Show", "Las Vegas Market (Winter)",
                         "Las Vegas Market (Summer)", "NY NOW (Winter)", "NY NOW (Summer)",
                         "Toy Fair New York", "The Inspired Home Show"):
            self.assertIn(expected, joined)
        self.assertGreaterEqual(len(invite_names), 32)
        rich_items = []
        for group in invite["groups"]:
            for item in group["items"]:
                if item.get("status_zh"):
                    for base in ("status", "apply", "lead"):
                        self.assertTrue(item.get(f"{base}_zh") and item.get(f"{base}_en"), (base, item))
                    rich_items.append(item)
        self.assertEqual(len(rich_items), 22)
        joined_apply = " ".join(item["apply_en"] for item in rich_items)
        for email in ("enquiries@techexevent.com", "info@devnetwork.com",
                      "expowest@newhope.com", "registration@andmore.com"):
            self.assertIn(email, joined_apply)
        joined_urls = " ".join(item["url"] for group in invite["groups"] for item in group["items"])
        for host in ("ces.tech", "nvidia.com/gtc", "aidevworld.com", "chi2027.acm.org",
                     "sxsw.com", "expowest.com", "lasvegasmarket.com", "nynow.com",
                     "toyfairny.com", "convention.bio.org", "easa.com/convention"):
            self.assertIn(host, joined_urls)
        self.assertTrue(invite.get("reminders"))
        for reminder in invite["reminders"]:
            self.assertTrue(reminder.get("zh") and reminder.get("en"), reminder)

        ap = by_id["us"].get("administrative_processing")
        self.assertIsInstance(ap, dict)
        for key in ("title_zh", "title_en", "summary_zh", "summary_en"):
            self.assertTrue(ap.get(key), key)
        self.assertIn("221(g)", ap["title_zh"])
        self.assertGreaterEqual(len(ap.get("sections", [])), 4)
        ap_titles = " ".join(sec.get("title_zh", "") for sec in ap["sections"])
        for expected in ("基本流程", "技术背景", "时间与结果", "邀请函"):
            self.assertIn(expected, ap_titles)
        for sec in ap["sections"]:
            self.assertTrue(sec.get("title_zh") and sec.get("title_en"), sec)
            self.assertTrue(sec.get("items"), sec)
            for item in sec["items"]:
                self.assertTrue(item.get("zh") and item.get("en"), item)
        samples = ap.get("sample_answers")
        self.assertTrue(samples and samples.get("note_zh") and samples.get("note_en"))
        self.assertGreaterEqual(len(samples.get("items", [])), 2)
        for sample in samples["items"]:
            for key in ("title_zh", "title_en", "en", "zh"):
                self.assertTrue(sample.get(key), key)
        self.assertIn("AI DevWorld", samples["items"][0]["en"])
        self.assertIn("不得虚假陈述", samples["note_zh"])

        purposes = by_id["us"].get("b1b2_purposes")
        self.assertTrue(purposes)
        for key in ("title_zh", "title_en", "intro_zh", "intro_en"):
            self.assertTrue(purposes.get(key), key)
        self.assertGreaterEqual(len(purposes.get("groups", [])), 2)
        for group in purposes["groups"]:
            self.assertTrue(group.get("title_zh") and group.get("title_en"), group)
            self.assertTrue(group.get("items"), group)
            for item in group["items"]:
                self.assertTrue(item.get("zh") and item.get("en"), item)
        self.assertTrue(purposes.get("reminders"))
        for reminder in purposes["reminders"]:
            self.assertTrue(reminder.get("zh") and reminder.get("en"), reminder)

        letter = by_id["us"].get("student_leave_letter")
        self.assertTrue(letter)
        for key in ("title_zh", "title_en", "intro_zh", "intro_en", "template_en", "template_zh"):
            self.assertTrue(letter.get(key), key)
        self.assertIn("To: U.S. Consulate General", letter["template_en"])
        self.assertIn("学校公章", letter["template_zh"])
        self.assertTrue(letter.get("tips"))
        for tip in letter["tips"]:
            self.assertTrue(tip.get("zh") and tip.get("en"), tip)
        self.assertTrue((VISA / "data" / "universities.json").is_file())

        portals = by_id["eu"].get("country_portals")
        self.assertTrue(portals)
        self.assertEqual(len({p["id"] for p in portals}), len(portals))
        for portal in portals:
            for key in ("id", "name_zh", "name_en", "notes_zh", "notes_en", "links"):
                self.assertTrue(portal.get(key), (portal.get("id"), key))
            self.assertTrue(portal["links"], portal["id"])
            for link in portal["links"]:
                self.assertTrue(link.get("url", "").startswith("https://"), link)
                self.assertTrue(link.get("label_zh") and link.get("label_en"), link)

    def test_page_is_self_contained_and_has_disclaimer(self):
        page = (VISA / "index.html").read_text(encoding="utf-8")
        script = (VISA / "visa.js").read_text(encoding="utf-8")
        css = (VISA / "visa.css").read_text(encoding="utf-8")
        self.assertIn('src="visa.js"', page)
        self.assertIn('href="visa.css"', page)
        self.assertIn('fetch("data/guides.json")', script)
        self.assertIn('id="disclaimer"', page)
        self.assertIn('id="guide-search"', page)
        self.assertIn('id="guide-tag-filter"', page)
        self.assertIn('id="guide-region-filter"', page)
        self.assertIn('id="search-results"', page)
        self.assertIn('id="compare-tray"', page)
        self.assertIn('id="compare-view"', page)
        for backup_id in ("backup-export", "backup-import", "backup-file", "backup-status", "backup-preview"):
            self.assertIn(f'id="{backup_id}"', page)
        self.assertIn('<script src="local-backup.js"></script>', page)
        self.assertIn('<script src="timeline-ics.js"></script>', page)
        self.assertNotIn("innerHTML", script)
        self.assertNotIn("<script src=\"http", page)
        for needle in (".guide-layout", ".official-link", "@media"):
            self.assertIn(needle, css)

    def test_region_pages_get_home_and_world_links(self):
        from pipeline.site import rewrite_home_links

        with tempfile.TemporaryDirectory() as tmp:
            dest = Path(tmp)
            page = dest / "index.html"
            page.write_text('<div class="tb-buttons"><button id="btn-share"></button></div>', encoding="utf-8")
            rewrite_home_links(dest)
            rewrite_home_links(dest)
            doc = page.read_text(encoding="utf-8")
            self.assertEqual(doc.count('id="btn-world"'), 1)
            self.assertIn('id="btn-home"', doc)
            self.assertIn('href="../world/"', doc.split('id="btn-world"')[1].split(">")[0])
            self.assertIn('href="../"', doc.split('id="btn-home"')[1].split(">")[0])
            self.assertIn('data-zh="世界总图"', doc)
            self.assertIn('data-en="Home"', doc)

    def test_region_pages_get_a_visa_guide_link(self):
        from pipeline.site import rewrite_visa_link

        for rid, expected in (("ca", "../visa/?guide=ca"), ("jp", "../visa/?guide=jp"), ("afr", "../visa/")):
            with tempfile.TemporaryDirectory() as tmp:
                dest = Path(tmp)
                page = dest / "index.html"
                page.write_text('<div class="tb-buttons"><button id="btn-share"></button></div>', encoding="utf-8")
                rewrite_visa_link(dest, {"id": rid})
                doc = page.read_text(encoding="utf-8")
                self.assertIn('id="btn-visa"', doc)
                self.assertIn(f'href="{expected}"', doc)
                self.assertIn("Visa guide", doc)

    def test_assembler_copies_visa_and_landing_links_it(self):
        from pipeline import package, site

        with tempfile.TemporaryDirectory() as tmp:
            out = Path(tmp)
            dest = site.assemble_visa(out)
            self.assertTrue((dest / "index.html").is_file())
            self.assertTrue((dest / "visa.css").is_file())
            self.assertTrue((dest / "visa.js").is_file())
            self.assertTrue((dest / "plan.html").is_file())
            self.assertTrue((dest / "plan.css").is_file())
            self.assertTrue((dest / "plan.js").is_file())
            self.assertTrue((dest / "local-backup.js").is_file())
            self.assertTrue((dest / "timeline-ics.js").is_file())
            self.assertTrue((dest / "data" / "guides.json").is_file())
            self.assertTrue((dest / "data" / "plan.json").is_file())
            self.assertTrue((dest / "files" / "VisitTheUSA.pdf").is_file())
            site.write_landing(out, list(site.all_meta().values()))
            landing = (out / "index.html").read_text(encoding="utf-8")
            self.assertIn('href="./visa/"', landing)
            self.assertIn("Visa guides", landing)

        self.assertIn("visa", package.SOURCE_ITEMS)
        source_files = {
            f.relative_to(ROOT).as_posix()
            for f in package._files(ROOT, package.SOURCE_ITEMS, package.SKIP_PATHS)
        }
        self.assertIn("visa/data/plan.json", source_files)
        self.assertNotIn("visa/files/VisitTheUSA.pdf", source_files)
        self.assertNotIn("visa/files/us/i-765.pdf", source_files)

        # The release is split into site zip + source zip + PDF; the PDF stays out of both zips.
        pdf_rel = ("visa", "files", "VisitTheUSA.pdf")
        self.assertEqual(package.SITE_ZIP, "theworldisflatagain-site.zip")
        self.assertEqual(package.SOURCE_ZIP, "theworldisflatagain-source.zip")
        self.assertIn(pdf_rel, package.SKIP_PATHS)
        self.assertIn(pdf_rel, package.SITE_SKIP_PATHS)
        with tempfile.TemporaryDirectory() as tmp:
            base = Path(tmp)
            (base / "visa" / "files").mkdir(parents=True)
            (base / "visa" / "data").mkdir(parents=True)
            (base / "visa" / "files" / "VisitTheUSA.pdf").write_bytes(b"pdf")
            (base / "visa" / "data" / "guides.json").write_text("{}", encoding="utf-8")
            site_names = {
                f.relative_to(base).as_posix()
                for f in package._files(base, ["."], package.SITE_SKIP_PATHS)
            }
            self.assertEqual(site_names, {"visa/data/guides.json"})
        live = (ROOT / "tools" / "check_live.py").read_text(encoding="utf-8")
        self.assertIn('"/visa/"', live)
        self.assertIn('"/visa/data/guides.json"', live)
        world = (ROOT / "world" / "index.html").read_text(encoding="utf-8")
        self.assertIn('href="../visa/"', world)

    def test_planning_check_data_and_page(self):
        plan = json.loads((VISA / "data" / "plan.json").read_text(encoding="utf-8"))
        self.assertTrue(plan["disclaimer_zh"].strip())
        self.assertTrue(plan["disclaimer_en"].strip())
        self.assertEqual(set(plan["regions"]), {"ca", "au", "uk", "nz", "jp", "kr", "us", "hk", "sg", "eu"})
        self.assertEqual({o["id"] for o in plan["questions"]["region"]["options"]}, set(plan["regions"]))
        for rid, region in plan["regions"].items():
            goals = {p["goal"] for p in region["pathways"]}
            self.assertEqual(goals, {"study", "work", "skilled", "family"}, rid)
            graduate = region.get("graduate_routes")
            self.assertTrue(graduate and graduate.get("title_zh") and graduate.get("title_en"), f"{rid}: graduate title")
            self.assertTrue(graduate.get("note_zh") and graduate.get("note_en"), f"{rid}: graduate note")
            steps = graduate.get("steps") or []
            self.assertGreaterEqual(len(steps), 2, rid)
            self.assertEqual(len({s["id"] for s in steps}), len(steps), f"{rid}: duplicate graduate step ids")
            for step in steps:
                for key in ("id", "title_zh", "title_en", "summary_zh", "summary_en"):
                    self.assertTrue(step.get(key), (rid, key))
                self.assertTrue(step.get("official_url", "").startswith("https://"), (rid, step.get("id")))
            for p in region["pathways"]:
                self.assertTrue(p["official_url"].startswith("https://"), (rid, p["id"]))
                self.assertTrue(p["title_zh"] and p["title_en"], (rid, p["id"]))
                self.assertTrue(p["summary_zh"] and p["summary_en"], (rid, p["id"]))
                self.assertTrue(p["verify_zh"] and p["verify_en"], (rid, p["id"]))
                self.assertTrue(p["signals"], (rid, p["id"]))
                for signal in p["signals"]:
                    self.assertIn(signal["field"], plan["questions"], (rid, p["id"]))
                    self.assertTrue(signal["note_zh"] and signal["note_en"], (rid, p["id"]))
        page = (VISA / "plan.html").read_text(encoding="utf-8")
        script = (VISA / "plan.js").read_text(encoding="utf-8")
        self.assertIn('src="plan.js"', page)
        self.assertIn('href="plan.css"', page)
        self.assertIn('fetch("data/plan.json")', script)
        self.assertIn('id="plan-copy"', page)
        self.assertIn('id="plan-export-md"', page)
        self.assertIn('id="plan-export-html"', page)
        self.assertIn('id="print-summary"', page)
        self.assertIn("buildResultSummaryText", script)
        self.assertIn("buildResultSummaryMarkdown", script)
        self.assertIn("buildResultSummaryHtml", script)
        self.assertIn("copyResultSummary", script)
        self.assertIn("exportPlanSummary", script)
        self.assertNotIn("innerHTML", script)
        plan_css = (VISA / "plan.css").read_text(encoding="utf-8")
        self.assertIn("@media print", plan_css)
        self.assertIn(".print-summary", plan_css)
        self.assertIn('href="plan.html"', (VISA / "index.html").read_text(encoding="utf-8"))
        self.assertIn("compareSection", script)
        self.assertIn("renderGraduate", script)
        self.assertIn('qp.get("region")', script)
        visa_js = (VISA / "visa.js").read_text(encoding="utf-8")
        self.assertIn("fetch(\"data/universities.json\")", visa_js)
        self.assertIn("twifa.checklist.v1.", visa_js)
        self.assertIn("twifa.timeline.v1.", visa_js)
        self.assertIn("computeTimeline", visa_js)
        self.assertIn("renderPortals", visa_js)
        self.assertIn("renderAppointment", visa_js)
        self.assertIn("renderChinaOffices", visa_js)
        self.assertIn("china_offices", visa_js)
        self.assertIn("chinaOfficeReportUrl", visa_js)
        self.assertIn("source_url", visa_js)
        self.assertIn("extended-item", visa_js)
        self.assertIn("buildToc", visa_js)
        self.assertIn("searchHits", visa_js)
        self.assertIn("renderSearch", visa_js)
        self.assertIn("appendHighlighted", visa_js)
        self.assertIn("buildChecklistMarkdown", visa_js)
        self.assertIn("buildChecklistHtml", visa_js)
        self.assertIn("downloadMarkdown", visa_js)
        self.assertIn("downloadHtml", visa_js)
        self.assertIn("escapeHtml", visa_js)
        self.assertIn("window.print()", visa_js)
        self.assertIn("downloadText", visa_js)
        self.assertIn("Blob", visa_js)
        self.assertIn('plan.html?region=', visa_js)
        self.assertIn('qp.get("q")', visa_js)
        self.assertIn('qp.get("tag")', visa_js)
        self.assertIn("syncSearchUrl", visa_js)
        self.assertIn("syncFilterUrl", visa_js)
        self.assertIn("renderTagFilter", visa_js)
        self.assertIn("matchesFilters", visa_js)
        self.assertIn("guideTags", visa_js)
        self.assertIn('qp.get("compare")', visa_js)
        self.assertIn("renderCompare", visa_js)
        self.assertIn("renderCompareTray", visa_js)
        self.assertIn("toggleCompare", visa_js)
        self.assertIn("syncCompareUrl", visa_js)
        self.assertIn("buildCompareText", visa_js)
        self.assertIn("copyCompareSummary", visa_js)
        self.assertIn("compare-open", visa_js)
        self.assertIn("TWIFABackup", visa_js)
        self.assertIn("exportBackup", visa_js)
        self.assertIn("renderBackupPreview", visa_js)
        self.assertIn("applyPendingImport", visa_js)
        self.assertIn("handleBackupFile", visa_js)
        self.assertIn("pendingImport", visa_js)
        self.assertIn("timelineIcs", visa_js)
        self.assertIn("TWIFATimelineIcs", visa_js)
        self.assertIn("timeline-ics-btn", visa_js)
        self.assertIn("localIsoDate", visa_js)
        self.assertIn("invitation_letters", visa_js)
        self.assertIn("invitationSite", visa_js)
        self.assertIn("invite-site", visa_js)
        self.assertIn("renderInvitationLetters", visa_js)
        self.assertIn("renderDeepService", visa_js)
        self.assertIn("deepService", visa_js)
        self.assertIn("localField", visa_js)
        self.assertIn("administrative_processing", visa_js)
        self.assertIn("renderAdministrativeProcessing", visa_js)
        self.assertIn("b1b2_purposes", visa_js)
        self.assertIn("renderB1B2Purposes", visa_js)
        self.assertIn("student_leave_letter", visa_js)
        self.assertIn("renderStudentLeaveLetter", visa_js)
        self.assertIn("index.html?tag=", script)
        self.assertIn("goalGuideLink", script)
        self.assertNotIn("innerHTML", visa_js)
        visa_css = (VISA / "visa.css").read_text(encoding="utf-8")
        self.assertIn("@media print", visa_css)
        self.assertIn(".timeline-panel", visa_css)
        self.assertIn(".guide-toc", visa_css)
        self.assertIn(".search-result", visa_css)
        self.assertIn(".tag-filter", visa_css)
        self.assertIn(".tag-chip", visa_css)
        self.assertIn(".gb-tags", visa_css)
        self.assertIn(".compare-view", visa_css)
        self.assertIn(".compare-tray", visa_css)
        self.assertIn(".compare-table", visa_css)
        self.assertIn(".compare-pick", visa_css)
        self.assertIn("body.compare-open .guide-layout", visa_css)
        self.assertIn(".backup-box", visa_css)
        self.assertIn(".backup-preview", visa_css)
        self.assertIn(".timeline-actions", visa_css)
        self.assertIn(".invite-grid", visa_css)
        self.assertIn(".invite-site", visa_css)
        self.assertIn(".deep-service", visa_css)
        self.assertIn(".invite-card", visa_css)
        self.assertIn(".sample-box", visa_css)
        self.assertIn(".template-box", visa_css)

    def test_purpose_filter_is_linked_from_landing(self):
        from pipeline import site

        with tempfile.TemporaryDirectory() as tmp:
            out = Path(tmp)
            site.write_landing(out, list(site.all_meta().values()))
            landing = (out / "index.html").read_text(encoding="utf-8")
            for tag in ("visit", "study", "work", "family", "skilled", "documents"):
                self.assertIn(f'href="./visa/?tag={tag}"', landing)
            self.assertIn("签证快速筛选", landing)
            self.assertIn("Visa quick filters", landing)
            self.assertIn(f'data-zh="{len(guides())} 个指南"', landing)
            self.assertIn(f'data-en="{len(guides())} guides"', landing)

    def test_landing_and_region_links_show_guide_updates(self):
        from pipeline import site

        updates = site.visa_guide_updates()
        self.assertTrue(updates)
        date = site.guide_update_date(guides()[0])
        self.assertRegex(date, r"^\d{4}-\d{2}-\d{2}$")
        self.assertEqual(updates["us"], date)
        latest = max(site.guide_update_date(g) for g in guides() if site.guide_update_date(g))

        with tempfile.TemporaryDirectory() as tmp:
            out = Path(tmp)
            site.write_landing(out, list(site.all_meta().values()))
            landing = (out / "index.html").read_text(encoding="utf-8")
            self.assertIn(f'data-updated="{date}"', landing)
            self.assertIn(f'data-zh="指南更新：{date}"', landing)
            self.assertIn(f'data-en="Guide updated: {date}"', landing)
            self.assertIn(f'data-zh="最近更新：{latest}"', landing)
            self.assertIn(f'data-en="Last updated: {latest}"', landing)
            self.assertIn(".card .u", site.LANDING_CSS)

            page = out / "index.html"
            page.write_text('<div class="tb-buttons"><button id="btn-share"></button></div>', encoding="utf-8")
            site.rewrite_visa_link(out, {"id": "ca"})
            doc = page.read_text(encoding="utf-8")
            self.assertIn(f"Visa application guides · updated {updates['ca']}", doc)
            page.write_text('<div class="tb-buttons"><button id="btn-share"></button></div>', encoding="utf-8")
            site.rewrite_visa_link(out, {"id": "afr"})
            self.assertIn('title="Visa application guides"', page.read_text(encoding="utf-8"))


if __name__ == "__main__":
    unittest.main()
