#!/usr/bin/env python3
"""
SpellSpark Site Integrity Checks
Runs locally (python3 tests/check_site.py) and automatically in GitHub Actions.
"""
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
errors = []


def check(condition, message):
    if not condition:
        errors.append(message)
        print(f"FAIL: {message}")
    else:
        print(f"PASS: {message}")


def read(rel_path):
    full = os.path.join(ROOT, rel_path)
    if not os.path.isfile(full):
        return None
    with open(full, "r", encoding="utf-8") as f:
        return f.read()


def main():
    required_files = [
        "index.html",
        "styles.css",
        "favicon.svg",
        "js/safety.js",
        "js/audio.js",
        "js/games.js",
        "js/app.js",
    ]
    for rel in required_files:
        check(os.path.isfile(os.path.join(ROOT, rel)), f"Required file exists: {rel}")

    html = read("index.html") or ""

    # 1. Verify critical UI IDs exist in index.html
    required_ids = [
        "btnStudentMode",
        "btnTeacherMode",
        "btnSpellingList",
        "btnSoundToggle",
        "btnDyslexiaToggle",
        "btnOpenShop",
        "starShopModal",
        "spellingListModal",
        "safetyModal",
        "shareLinkInput",
        "btnCopyHyperlink",
        "btnCopyShareLink",
        "btnEmailParents",
        "pinForm",
        "bulkWordsInput",
        "wordFileInput",
    ]
    for el_id in required_ids:
        check(f'id="{el_id}"' in html, f'HTML contains required element id="{el_id}"')

    # 2. Verify favicon, CSP, and GoatCounter analytics are present
    check('href="favicon.svg"' in html, "Favicon link points to favicon.svg")
    check("Content-Security-Policy" in html, "Content-Security-Policy meta tag is present")
    check("alizarosansky.goatcounter.com/count" in html, "GoatCounter analytics script is present")

    # 3. Verify all local script/stylesheet references resolve to real files
    for attr, path in re.findall(r'(src|href)="([^"]+)"', html):
        if path.startswith(("http://", "https://", "#", "mailto:", "data:")):
            continue
        clean = path.split("?")[0].split("#")[0]
        check(
            os.path.isfile(os.path.join(ROOT, clean)),
            f"Local {attr} target exists: {clean}",
        )

    # 4. Verify live GitHub Pages URL is configured for shareable links
    app_js = read("js/app.js") or ""
    check(
        "https://alizarosansky.github.io/spelling-practice/" in app_js,
        "PUBLIC_SITE_URL points to live GitHub Pages site",
    )

    # 5. Verify Star Shop has all 5 categories
    for cat in ("hats:", "buddies:", "pets:", "themes:", "confetti:"):
        check(cat in app_js, f"Star Shop defines category {cat}")

    # 6. Verify audio module has local voice selection and userInitiated support
    audio_js = read("js/audio.js") or ""
    check("pickBestEnglishVoice" in audio_js, "Audio module selects a local English voice")
    check("userInitiated" in audio_js, "Audio module supports userInitiated clicks")

    print("\n" + "=" * 50)
    if errors:
        print(f"FAILED: {len(errors)} check(s) failed.")
        sys.exit(1)
    print("ALL SITE INTEGRITY CHECKS PASSED!")


if __name__ == "__main__":
    main()
