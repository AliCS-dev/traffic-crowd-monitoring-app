"""Reproduce the Chapter 5 tables from the four frozen observation records."""

import argparse
import json
from pathlib import Path
from statistics import median

DATA = Path(__file__).resolve().parents[1] / "data/evaluation"
SCENARIOS = ("I1", "I2", "I3", "V1", "V2")
SERIES = ("Cold API", "Warm API", "Desktop browser", "Narrow browser")


def record(filename):
    data = json.loads((DATA / filename).read_text())
    if data["candidate"] != "proxy-recovery-2026-11-22":
        raise ValueError(f"Unexpected candidate in {filename}")
    return data


def observations(rows, scenario, phase, duration, expected, viewport=None):
    group = [
        row
        for row in rows
        if row["scenario_id"] == scenario
        and row["phase"] == phase
        and (viewport is None or row["viewport"] == viewport)
    ]
    if len(group) != expected or any(row["status"] != "completed" for row in group):
        raise ValueError(f"Incomplete series: {scenario}/{phase}/{viewport}")
    return median(row[duration] for row in group)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--plot", type=Path, help="Optional output figure (PNG or PDF)")
    args = parser.parse_args()
    lifecycle = record("system_lifecycle_refrozen_2026_11_24.json")["trials"]
    cold = record("system_cold_api_refrozen_2026_11_26.json")["observations"][
        "requests"
    ]
    warm = record("system_warm_api_refrozen_2026_11_27.json")["observations"][
        "requests"
    ]
    browser = record("system_browser_refrozen_2026_11_28.json")["attempts"]
    readiness = {"Fresh stack": [], "PostgreSQL start": [], "Backend start": []}
    services = {"postgres": "PostgreSQL start", "backend": "Backend start"}
    for trial in lifecycle:
        run = trial["observations"]
        readiness["Fresh stack"].append(run["startup"]["ready_seconds"])
        for outage in run["outages"]:
            readiness[services[outage["service"]]].append(outage["ready_seconds"])

    print(
        "| Readiness (s) | Minimum | Median | Maximum |\n| --- | ---: | ---: | ---: |"
    )
    for name, times in readiness.items():
        if len(times) != 3:
            raise ValueError(f"Expected three lifecycle observations for {name}")
        print(f"| {name} | {min(times):.3f} | {median(times):.3f} | {max(times):.3f} |")

    print(
        "\n| Scenario | "
        + " | ".join(SERIES)
        + " |\n| --- | ---: | ---: | ---: | ---: |"
    )
    timings = []
    for s in SCENARIOS:
        values = (
            observations(cold, s, "cold_process", "api_seconds", 3),
            observations(warm, s, "measured", "api_seconds", 10),
            observations(browser, s, "measured", "browser_seconds", 10, "desktop"),
            observations(browser, s, "measured", "browser_seconds", 10, "mobile"),
        )
        print(f"| {s} | " + " | ".join(f"{v:.3f}" for v in values) + " |")
        timings.append(values)

    if args.plot:
        import matplotlib.pyplot as plt

        fig, ax = plt.subplots(figsize=(7, 3.6), layout="constrained")
        for i, name in enumerate(SERIES):
            ax.scatter(
                [j + (i - 1.5) * 0.13 for j in range(len(SCENARIOS))],
                [row[i] for row in timings],
                marker=("o", "s", "^", "x")[i],
                label=name,
            )
        ax.set(yscale="log", ylabel="Median latency (seconds, log scale)")
        ax.set_xticks(range(len(SCENARIOS)), SCENARIOS)
        ax.grid(axis="y", alpha=0.25)
        ax.legend(ncol=2)
        fig.savefig(args.plot, dpi=180)
        plt.close(fig)


if __name__ == "__main__":
    main()
