#!/usr/bin/env python3
"""Chen 'Run by: <ID>' va ISO timestamp vao HTML report (that, khong pha).

Playwright HTML reporter: chen banner vao index.html.
Allure: ghi environment.properties (Run.by / Run.at) va chen banner neu co index.html.

Vi du:
    python stamp_report.py --report-dir reports/fr-01-login/chromium --student-id 25127001
"""

import argparse
import html
import re
import sys
from datetime import datetime, timezone
from pathlib import Path

MARKER = "data-automation-testing-stamp"
BANNER_TMPL = (
    '<div {marker} style="position:relative;z-index:9999;background:#1f2937;color:#fff;'
    'padding:8px 12px;font:14px/1.4 sans-serif;">'
    "Run by: {run_by} | Run at: {iso}</div>"
)


def banner_for(run_by: str, iso: str) -> str:
    return BANNER_TMPL.format(
        marker=MARKER,
        run_by=html.escape(run_by, quote=True),
        iso=html.escape(iso, quote=True),
    )


def strip_old_banner(text: str) -> str:
    pattern = re.compile(rf'<div[^>]*{re.escape(MARKER)}[^>]*>.*?</div>\s*', re.DOTALL | re.IGNORECASE)
    return pattern.sub("", text)


def inject_into_index(index_path: Path, banner: str, force: bool) -> bool:
    if not index_path.exists():
        return False
    text = index_path.read_text(encoding="utf-8", errors="replace")
    if MARKER in text and not force:
        print(f"SKIP  {index_path} (da co stamp; dung --force de thay)")
        return False
    text = strip_old_banner(text)
    body = re.search(r"<body[^>]*>", text, re.IGNORECASE)
    if body:
        pos = body.end()
        text = text[:pos] + "\n" + banner + text[pos:]
    else:
        text = banner + "\n" + text
    index_path.write_text(text, encoding="utf-8")
    print(f"STAMP {index_path}")
    return True


def stamp_allure(report_dir: Path, run_by: str, iso: str, force: bool) -> int:
    env = report_dir / "environment.properties"
    lines = []
    if env.exists() and not force:
        existing = env.read_text(encoding="utf-8", errors="replace").splitlines()
        lines = [line for line in existing if not line.startswith(("Run.by=", "Run.at="))]
    lines += [f"Run.by={run_by}", f"Run.at={iso}"]
    env.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"STAMP {env}")
    return 1 + int(inject_into_index(report_dir / "index.html", banner_for(run_by, iso), force))


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--report-dir", required=True, help="Thu muc chua index.html")
    parser.add_argument("--student-id", required=True, help="ID hien thi trong report")
    parser.add_argument("--reporter", choices=["playwright", "allure"], default="playwright")
    parser.add_argument("--iso", help="ISO timestamp; mac dinh lay thoi gian hien tai UTC")
    parser.add_argument("--force", action="store_true", help="Thay stamp cu")
    args = parser.parse_args()

    report_dir = Path(args.report_dir).resolve()
    if not report_dir.is_dir():
        print(f"ERROR: khong tim thay thu muc {report_dir}", file=sys.stderr)
        return 1

    iso = args.iso or datetime.now(timezone.utc).isoformat(timespec="seconds")
    banner = banner_for(args.student_id, iso)

    if args.reporter == "allure":
        count = stamp_allure(report_dir, args.student_id, iso, args.force)
    else:
        count = int(inject_into_index(report_dir / "index.html", banner, args.force))
        if count == 0:
            print(
                f"WARNING: khong tim thay index.html trong {report_dir}; "
                "hay kiem tra lai outputFolder cua reporter.",
                file=sys.stderr,
            )

    if count:
        print(f"Xong: Run by: {args.student_id} | Run at: {iso}")
        return 0
    return 1


if __name__ == "__main__":
    raise SystemExit(main())
