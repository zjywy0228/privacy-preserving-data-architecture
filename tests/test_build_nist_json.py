"""Verify mapping conversion and drift detection."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "tools"))
import build_nist_json  # noqa: E402


def _write_csv(path: Path) -> None:
    path.write_text(
        "pattern,module,nist_ai_rmf_control,nist_pf_control,nist_csf_2_control,notes,evidence_status,evidence_path\n"
        "Synthetic pattern,fhe-feature-extraction,MAP-1.1,ID.IM-P1,ID.AM-01,note text,design,README.md\n",
        encoding="utf-8",
    )


def test_convert_maps_column_names(tmp_path: Path) -> None:
    path = tmp_path / "input.csv"
    _write_csv(path)
    assert build_nist_json.convert(path) == [
        dict(
            pattern="Synthetic pattern",
            module="fhe-feature-extraction",
            nist_ai_rmf="MAP-1.1",
            nist_pf="ID.IM-P1",
            nist_csf_2="ID.AM-01",
            evidence_status="design",
            evidence_path="README.md",
        )
    ]


def test_check_fails_when_output_differs(tmp_path: Path) -> None:
    path = tmp_path / "input.csv"
    out = tmp_path / "out.json"
    _write_csv(path)
    out.write_text("[]\n", encoding="utf-8")
    assert build_nist_json.main(["--csv", str(path), "--output", str(out), "--check"]) == 1


def test_write_then_check_passes(tmp_path: Path) -> None:
    path = tmp_path / "input.csv"
    out = tmp_path / "out.json"
    _write_csv(path)
    args = ["--csv", str(path), "--output", str(out)]
    assert build_nist_json.main(args) == 0
    assert out.read_bytes().endswith(b"\n")
    assert build_nist_json.main([*args, "--check"]) == 0


def test_repository_json_is_current() -> None:
    assert build_nist_json.main(["--check"]) == 0
