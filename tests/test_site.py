"""Site integrity: every link, image, data file and GitHub path referenced by the site must exist."""
import json
import re
import shutil
import subprocess
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[1]
DATA = (ROOT / "data.js").read_text(encoding="utf-8")
LINK = re.compile(r"https://github\.com/([\w-]+)/([\w.-]+)")
REPOS = {"mfe-portfolio-research", "option-pricing-engine", "limit-order-book", "ml-stat-arb-pairs", "uncertainty-aware-ml-finance"}


def json_const(name):
    return json.loads(re.search(rf"const {name} = (\[.*?\n\]);", DATA, re.S).group(1))


PROJECTS, NOTES, CATEGORIES = json_const("PROJECTS"), json_const("NOTES"), json.loads(re.search(r"const CATEGORIES = (\[.*?\]);", DATA).group(1))


def test_local_references_in_html_exist():
    for page in ROOT.glob("*.html"):
        for ref in re.findall(r'(?:href|src)="([^"]+)"', page.read_text(encoding="utf-8")):
            if ref.startswith(("http", "mailto:", "#", "data:")):
                continue
            assert (ROOT / re.split(r"[?#]", ref)[0]).exists(), f"{page.name} references missing {ref}"


def test_github_links_point_at_the_project_repositories():
    links = LINK.findall(DATA)
    assert len([m for m in links if m[1] in REPOS]) > 10
    assert {m[1] for m in links} <= REPOS | {"pragna5236.github.io"} or all(m[1] in REPOS for m in links if "/" not in m[1])
    assert len({m[0] for m in links if m[1] in REPOS}) == 1, "one GitHub username everywhere"
    assert "/mfe-portfolio/" not in DATA, "old single-repository links must be gone"

def test_project_data_is_consistent():
    ids = [p["id"] for p in PROJECTS]
    assert len(ids) == len(set(ids))
    for p in PROJECTS:
        assert p["category"] in CATEGORIES, p["id"]
        assert {"title", "summary", "tags", "details", "story", "stats"} <= p.keys(), p["id"]
        assert set(p["story"]) == {"problem", "method", "result", "limitation", "next"}, p["id"]
        for f in [p.get("thumb")] + [i["src"] for i in p.get("images", [])]:
            assert f is None or (ROOT / f).exists(), f
        for t in p.get("tables", []):
            assert all(len(r) == len(t["head"]) for r in t["rows"]), (p["id"], t["title"])
        for link in p.get("links", []):
            assert len(link) == 2
        it = p.get("interactive")
        if it and it.get("csv"):
            header = (ROOT / it["csv"]).read_text().splitlines()[0].split(",")
            assert all(s["key"] in header for s in it["series"]), p["id"]
    assert {c for c in CATEGORIES} == {p["category"] for p in PROJECTS}, "every category should hold a project"


def test_notes_exist():
    for n in NOTES:
        assert (ROOT / n["file"]).exists() and (ROOT / n["file"]).read_text(encoding="utf-8").startswith("# ")


@pytest.mark.skipif(shutil.which("node") is None, reason="node not installed")
def test_javascript_files_parse():
    for f in ("theme.js", "data.js", "main.js", "interactive.js", "live.js"):
        subprocess.run(["node", "--check", str(ROOT / f)], check=True)


def test_cv_link_is_only_shown_when_the_file_exists():
    cv = re.search(r'cv: "([^"]*)"', DATA).group(1)
    assert cv == "" or (ROOT / cv).exists(), f"SITE.cv points to missing file {cv}"
    assert "cv.pdf" not in re.sub(r"//.*", "", DATA).replace('cv: ""', "") or (ROOT / "cv.pdf").exists()
