#!/usr/bin/env python3
"""Xuat commit log cac commit co doi file spec (.spec.ts / .spec.js).

Chi cac commit nay moi duoc tinh vao so luong toi thieu 8.
Vi du:
    python generate_commit_log.py --repo <repo> --out automation-testing-outputs/commit-log.txt
"""

import argparse
import subprocess
import sys
from pathlib import Path

MIN_SPEC_COMMITS = 8
PATHSPECS = ["*.spec.ts", "*.spec.js"]


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--repo", default=".", help="Duong dan den repo git")
    parser.add_argument("--out", required=True, help="File text dau ra")
    parser.add_argument("--since", help="Gioi han tu ngay, truyen cho git log")
    args = parser.parse_args()

    repo = Path(args.repo).resolve()
    cmd = [
        "git", "-C", str(repo), "log",
        "--date=iso-strict",
        "--pretty=format:%h%x09%ad%x09%an%x09%s",
    ]
    if args.since:
        cmd.append(f"--since={args.since}")
    cmd.append("--")
    cmd.extend(PATHSPECS)

    proc = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace")
    if proc.returncode != 0:
        print(f"ERROR: git log that bai: {proc.stderr.strip()}", file=sys.stderr)
        return 1

    lines = [line.rstrip() for line in proc.stdout.splitlines() if line.strip()]
    out = Path(args.out).resolve()
    out.parent.mkdir(parents=True, exist_ok=True)

    header = (
        "# Git commit log - test-script commits\n"
        f"# repo: {repo}\n"
        "# criteria: chi commit doi .spec.ts / .spec.js duoc tinh\n"
        f"# count: {len(lines)}\n\n"
    )
    out.write_text(header + "\n".join(lines) + ("\n" if lines else ""), encoding="utf-8")
    print(f"WROTE {out} ({len(lines)} spec commits)")

    if len(lines) < MIN_SPEC_COMMITS:
        print(
            f"WARNING: chi co {len(lines)} commit spec, can toi thieu {MIN_SPEC_COMMITS}. "
            "Hay chia nho commit cua cac buoc 2-3, dung tao commit trong.",
            file=sys.stderr,
        )
        return 2
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
