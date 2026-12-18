"""Build the static pages of myhometeacher.co.za.

Source lives in src/:
  src/partials/   head, header, footer, sprite (shared by every page)
  src/sections/   reusable content blocks
  src/pages/      one file per page; may include sections with {{> name}}

Run from the project root:  python tools/build.py
Writes index.html, about.html, ... into the project root.
"""
import hashlib, html as htmlesc, pathlib, re

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / "src"

PAGES = {
    "index": {
        "en": "My Home Teacher | CAPS-Aligned Homeschooling, Grades R–9 | Afrikaans & English",
        "af": "My Home Teacher | KABV-belynde Tuisonderrig, Graad R–9 | Afrikaans & Engels",
        "desc": "My Home Teacher: CAPS-aligned homeschool curriculum provider for Grades R–9, taught by a qualified, SACE-registered teacher. 100% online, in Afrikaans & English.",
    },
    "about": {
        "en": "About Us | My Home Teacher — Teacher Goosen, CAPS-Aligned, Honest",
        "af": "Oor Ons | My Home Teacher — Juffrou Goosen, KABV-belyn, Eerlik",
        "desc": "Meet Teacher Goosen, a qualified SACE-registered teacher. Why there is no 'accredited' Grade R–9 provider in South Africa, and what My Home Teacher is and is not.",
    },
    "how-it-works": {
        "en": "How It Works | My Home Teacher — Watch, Do, Show Us",
        "af": "Hoe Dit Werk | My Home Teacher — Kyk, Doen, Wys Ons",
        "desc": "Pre-recorded CAPS-aligned lessons, Google Classroom workbooks, marked work, term reports and independent Grade 3, 6 & 9 assessments.",
    },
    "fees": {
        "en": "Fees | My Home Teacher — From R750 per month, No Hidden Costs",
        "af": "Fooie | My Home Teacher — Vanaf R750 per maand, Geen Versteekte Koste",
        "desc": "Grade R–3 R750, Grade 4–6 R850, Grade 7–9 R950 per month. Once-off R500 enrolment. Department of Education registration is free.",
    },
    "ged": {
        "en": "GED Support Tutor | My Home Teacher — Live Online GED Lessons",
        "af": "GED Ondersteuningsonderrig | My Home Teacher — Lewendige Aanlyn GED-lesse",
        "desc": "Live, face-to-face online GED tutoring in all 4 subjects, with mock tests and a study plan. We are not GED.com.",
    },
    "contact": {
        "en": "Contact | My Home Teacher — WhatsApp 062 257 9987",
        "af": "Kontak | My Home Teacher — WhatsApp 062 257 9987",
        "desc": "WhatsApp or call 062 257 9987, or email info@, registration@ or finance@myhometeacher.co.za. Message TEACHER for a free trial week.",
    },
}


def read(p):
    return (SRC / p).read_text(encoding="utf-8")


def render(name, meta):
    body = read(f"pages/{name}.html")
    body = re.sub(r"\{\{>\s*([\w-]+)\s*\}\}", lambda m: read(f"sections/{m.group(1)}.html"), body)
    header = read("partials/header.html")
    # mark the active nav link
    header = header.replace(f'href="{name}.html" class="nav-link"', f'href="{name}.html" aria-current="page" class="nav-link is-active"')
    html = (
        read("partials/head.html")
        .replace("{{title}}", htmlesc.escape(meta["en"]))
        .replace("{{title_af}}", htmlesc.escape(meta["af"]))
        .replace("{{desc}}", htmlesc.escape(meta["desc"]))
        .replace("{{page}}", name)
        .replace("{{canonical}}", "" if name == "index" else f"{name}.html")
        + read("partials/sprite.html")
        + header
        + "<main>\n" + body + "</main>\n"
        + read("partials/footer.html")
    )
    # cache-bust CSS/JS so returning visitors get the latest files
    for asset in ("styles.css", "main.js", "hero3d.js"):
        v = hashlib.md5((ROOT / asset).read_bytes()).hexdigest()[:8]
        html = html.replace(f'"{asset}"', f'"{asset}?v={v}"')
    (ROOT / f"{name}.html").write_text(html, encoding="utf-8", newline="\n")
    print("built", f"{name}.html")


if __name__ == "__main__":
    for n, m in PAGES.items():
        render(n, m)
