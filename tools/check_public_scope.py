"""Check tracked files for local paths and private key headers."""

from __future__ import annotations

import subprocess
import sys
from dataclasses import dataclass
from pathlib import Path

# Check every tracked path, including binary assets.
LOCAL_PATHS = (".tmp/", ".claude/", "artifacts/", "planning/previews/", "planning/status.md")
DISALLOWED_TERMS = ("-----begin " + "private key-----", "-----begin " + "openssh private key-----")


@dataclass(frozen=True)
class ScopeHit:
    path: str
    line: int
    term: str


def tracked_files(repository: Path) -> list[Path]:
    """Return tracked files including extensionless files."""
    completed = subprocess.run(
        ["git", "ls-files", "-z"],
        cwd=repository,
        check=True,
        capture_output=True,
    )
    paths = completed.stdout.decode("utf-8").split("\0")
    return [repository / path for path in paths if path]


def scan_paths(paths: list[Path], repository: Path) -> list[ScopeHit]:
    """Find disallowed terms in relative paths and UTF-8 text content."""
    hits: list[ScopeHit] = []
    for path in paths:
        relative = path.relative_to(repository).as_posix()
        relative_lower = relative.lower()
        if relative_lower.startswith(LOCAL_PATHS) or any(
            part == ".env" or part.startswith(".env.") for part in relative_lower.split("/")
        ):
            hits.append(ScopeHit(relative, 0, "local file"))
        if path.is_symlink() or not path.is_file():
            hits.append(ScopeHit(relative, 0, "unsupported entry"))
            continue
        try:
            lines = path.read_text(encoding="utf-8").splitlines()
        except UnicodeDecodeError:
            continue
        for line_number, line in enumerate(lines, start=1):
            line_lower = line.lower()
            for term in DISALLOWED_TERMS:
                if term in line_lower:
                    hits.append(ScopeHit(relative, line_number, term))
    return hits


def main() -> int:
    repository = Path(__file__).resolve().parent.parent
    hits = scan_paths(tracked_files(repository), repository)
    if not hits:
        print("OK    checked tracked paths and key headers.")
        return 0

    for hit in hits:
        location = f"{hit.path}:{hit.line}" if hit.line else hit.path
        print(f"ERROR {location}: publication check {hit.term!r}", file=sys.stderr)
    print(f"FAIL  found {len(hits)} public-scope violation(s).", file=sys.stderr)
    return 1


if __name__ == "__main__":
    sys.exit(main())
