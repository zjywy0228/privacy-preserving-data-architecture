"""Tests for the NIST control-mapping validator and JSON report."""

from __future__ import annotations

import csv
import json
import sys
from pathlib import Path

REPO_ROOT = Path(__file__).parent.parent
sys.path.insert(0, str(REPO_ROOT / "tools"))

from validate_control_mapping import DEFAULT_CSV, main, validate, write_json_report  # noqa: E402

FIELDNAMES = [
    "pattern",
    "module",
    "nist_ai_rmf_control",
    "nist_pf_control",
    "nist_csf_2_control",
]


def _write_csv(path: Path, **overrides: str) -> None:
    row = {
        "pattern": "Encrypted processing",
        "module": "fhe-feature-extraction/federated",
        "nist_ai_rmf_control": "MANAGE-2.2",
        "nist_pf_control": "CT.DP-P1",
        "nist_csf_2_control": "PR.DS-01",
    }
    row.update(overrides)
    with path.open("w", encoding="utf-8", newline="") as handle:
        writer = csv.DictWriter(handle, fieldnames=FIELDNAMES)
        writer.writeheader()
        writer.writerow(row)


def test_report_represents_success_without_machine_specific_timestamp(tmp_path: Path) -> None:
    source = tmp_path / "mapping.csv"
    destination = tmp_path / "nested" / "report.json"
    _write_csv(source)

    result = validate(source, min_rows=1)
    write_json_report(result, Path("docs/compliance/mapping.csv"), 1, destination)
    report = json.loads(destination.read_text(encoding="utf-8"))

    assert report == {
        "schema_version": "1.0",
        "source": "docs/compliance/mapping.csv",
        "status": "pass",
        "minimum_rows": 1,
        "row_count": 1,
        "error_count": 0,
        "warning_count": 0,
        "errors": [],
        "warnings": [],
    }


def test_report_includes_structured_validation_errors(tmp_path: Path) -> None:
    source = tmp_path / "mapping.csv"
    destination = tmp_path / "report.json"
    _write_csv(source, nist_pf_control="not-a-control")

    result = validate(source, min_rows=2)
    write_json_report(result, source, 2, destination)
    report = json.loads(destination.read_text(encoding="utf-8"))

    assert report["status"] == "fail"
    assert report["row_count"] == 1
    assert report["error_count"] == 2
    assert {error["column"] for error in report["errors"]} == {
        "nist_pf_control",
        "row_count",
    }


def test_cli_writes_report_on_success(tmp_path: Path) -> None:
    source = tmp_path / "mapping.csv"
    destination = tmp_path / "report.json"
    _write_csv(source)

    exit_code = main(
        [
            "--csv",
            str(source),
            "--min-rows",
            "1",
            "--report-json",
            str(destination),
            "--quiet",
        ]
    )

    assert exit_code == 0
    assert json.loads(destination.read_text(encoding="utf-8"))["status"] == "pass"


def test_cli_writes_report_before_returning_failure(tmp_path: Path) -> None:
    source = tmp_path / "mapping.csv"
    destination = tmp_path / "report.json"
    _write_csv(source, nist_ai_rmf_control="")

    exit_code = main(
        [
            "--csv",
            str(source),
            "--min-rows",
            "1",
            "--report-json",
            str(destination),
            "--quiet",
        ]
    )

    assert exit_code == 1
    report = json.loads(destination.read_text(encoding="utf-8"))
    assert report["status"] == "fail"
    assert report["errors"][0]["column"] == "nist_ai_rmf_control"


def test_repository_mapping_rows_match_header_width() -> None:
    """Every row in the committed CSV has the same column count as the header."""
    csv_path = REPO_ROOT / "docs" / "compliance" / "nist-control-mapping.csv"
    with csv_path.open(encoding="utf-8", newline="") as handle:
        reader = csv.reader(handle)
        header = next(reader)
        for line_number, row in enumerate(reader, start=2):
            assert len(row) == len(header), (
                f"line {line_number} has {len(row)} fields, expected {len(header)}"
            )


def _write_evidence_csv(path: Path, status: str, evidence_path: str) -> None:
    _write_csv(path)
    with path.open(encoding="utf-8", newline="") as handle:
        row = next(csv.DictReader(handle))
    with path.open("w", encoding="utf-8", newline="") as handle:
        writer = csv.DictWriter(
            handle, fieldnames=FIELDNAMES + ["evidence_status", "evidence_path"]
        )
        writer.writeheader()
        writer.writerow(dict(row, evidence_status=status, evidence_path=evidence_path))


def test_tested_row_with_existing_test_file_passes(tmp_path: Path) -> None:
    path = tmp_path / "mapping.csv"
    _write_evidence_csv(path, "tested", "tests/test_dp_trainer.py")
    assert validate(path, min_rows=1, require_evidence=True).ok


def test_unknown_evidence_status_fails(tmp_path: Path) -> None:
    path = tmp_path / "mapping.csv"
    _write_evidence_csv(path, "verified", "README.md")
    assert any(e.column == "evidence_status" for e in validate(path, 1, True).errors)


def test_tested_row_outside_tests_fails(tmp_path: Path) -> None:
    path = tmp_path / "mapping.csv"
    for evidence in ("README.md", "tests/../README.md"):
        _write_evidence_csv(path, "tested", evidence)
        assert any("tests/" in e.message for e in validate(path, 1, True).errors)


def test_missing_evidence_path_fails(tmp_path: Path) -> None:
    path = tmp_path / "mapping.csv"
    for evidence in ("", "docs/nonexistent-evidence.md"):
        _write_evidence_csv(path, "design", evidence)
        assert any(e.column == "evidence_path" for e in validate(path, 1, True).errors)


def test_require_evidence_rejects_missing_columns(tmp_path: Path) -> None:
    path = tmp_path / "mapping.csv"
    _write_csv(path)
    assert any(e.column == "header" for e in validate(path, 1, True).errors)


def test_repository_mapping_has_evidence_for_every_row() -> None:
    assert validate(DEFAULT_CSV, min_rows=46, require_evidence=True).ok
