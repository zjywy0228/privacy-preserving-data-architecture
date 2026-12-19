"""Generate the dashboard control mapping from the repository CSV."""

import argparse
import csv
import json
import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
DEFAULT_CSV = REPO_ROOT / "docs/compliance/nist-control-mapping.csv"
DEFAULT_OUTPUT = REPO_ROOT / "docs/assets/data/nist-mapping.json"


def convert(csv_path: Path) -> list[dict[str, str]]:
    """Select dashboard fields in CSV order and normalize whitespace."""
    with csv_path.open(encoding="utf-8", newline="") as handle:
        return [
            {
                "pattern": row["pattern"].strip(),
                "module": row["module"].strip(),
                "nist_ai_rmf": row["nist_ai_rmf_control"].strip(),
                "nist_pf": row["nist_pf_control"].strip(),
                "nist_csf_2": row["nist_csf_2_control"].strip(),
                "evidence_status": (row.get("evidence_status") or "").strip(),
                "evidence_path": (row.get("evidence_path") or "").strip(),
            }
            for row in csv.DictReader(handle)
        ]


def render(items: list[dict[str, str]]) -> str:
    """Serialize a stable, readable UTF-8 mapping."""
    return json.dumps(items, indent=2, ensure_ascii=False) + "\n"


def main(argv: list[str] | None = None) -> int:
    """Write the JSON mapping or check it for drift."""
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--csv", type=Path, default=DEFAULT_CSV)
    parser.add_argument("--output", type=Path, default=DEFAULT_OUTPUT)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args(argv)
    contents = render(convert(args.csv))
    if args.check:
        if not args.output.is_file() or args.output.read_text(encoding="utf-8") != contents:
            print(
                "nist-mapping.json is out of date; run python tools/build_nist_json.py",
                file=sys.stderr,
            )
            return 1
        print("[PASS] nist-mapping.json matches the CSV")
        return 0
    args.output.write_bytes(contents.encode("utf-8"))
    return 0


if __name__ == "__main__":
    sys.exit(main())
