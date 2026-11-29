import subprocess
import sys
from pathlib import Path

import pytest

from scripts.report_system_results import observations


def test_published_tables_match_observations():
    root = Path(__file__).resolve().parents[1]
    output = subprocess.check_output(
        [sys.executable, root / "scripts/report_system_results.py"], text=True
    )
    handoff = (root / "docs/thesis/results_discussion_handoff.md").read_text()
    tables = output.strip().split("\n\n")
    assert len(tables) == 2
    assert all(table in handoff for table in tables)


@pytest.mark.parametrize("rows", [[], [{"status": "failed"}]])
def test_missing_or_failed_observation_is_not_a_success(rows):
    series = [dict(row, scenario_id="I1", phase="measured") for row in rows]
    with pytest.raises(ValueError, match="Incomplete series"):
        observations(series, "I1", "measured", "api_seconds", 1)
