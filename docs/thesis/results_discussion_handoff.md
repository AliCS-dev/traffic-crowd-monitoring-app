# Chapter 5: Results and Discussion

**Writing handoff, 29 November 2026.** We evaluated two different things:
whether the application delivers and preserves the detector's results, and
whether those detections agree with reference annotations. A correctly drawn
box can still have the wrong class. Keep those questions in separate sections.
The numbers below come from the [24 November freeze](../evaluation/system_refreeze.md);
the detector scores come from the separate held-out evaluation.

## 5.1 Application correctness and recovery

**Table 1. Time to API readiness, in seconds; three observations per row.**
Fresh startup includes creating containers and empty volumes, initializing the
database and applying migrations. It excludes image builds and first inference.
For the two service rows we started an already stopped service and waited for
readiness through Nginx. These are not total outage durations.

| Readiness (s) | Minimum | Median | Maximum |
| --- | ---: | ---: | ---: |
| Fresh stack | 13.242 | 13.436 | 13.470 |
| PostgreSQL start | 0.481 | 0.493 | 0.519 |
| Backend start | 1.988 | 1.996 | 2.179 |

The key result is not just that the API came back: all **30 saved-session
comparisons and 264 JPEG comparisons** matched after the idle outages, and new
analyses succeeded. Cite the [lifecycle results](../evaluation/system_results_refrozen.md#startup-and-recovery)
and [observations](../../data/evaluation/system_lifecycle_refrozen_2026_11_24.json).
Use the [workflow test matrix](../testing.md) for grid counts, threshold alerts,
history, invalid inputs and interrupted jobs. Those controlled tests are not
real-GPU mid-job recovery timings, and a threshold alert is not proof of congestion.

## 5.2 Time from submission to result

**Table 2. Median latency in seconds, by input and timing boundary.** Cold API
is the first request after backend restart and readiness (three observations).
Warm API and both browser columns have ten measured submissions per cell after
one excluded warm-up. I1 and I2 are different roundabout images, with and without
a grid respectively; I3 is a larger traffic-circle image. V1 is a synthetic
three-frame sequence; V2 is a natural-motion highway clip with 16 sampled frames.

| Scenario | Cold API | Warm API | Desktop browser | Narrow browser |
| --- | ---: | ---: | ---: | ---: |
| I1 | 2.536 | 0.138 | 0.261 | 0.276 |
| I2 | 2.540 | 0.114 | 0.252 | 0.260 |
| I3 | 2.758 | 0.256 | 0.503 | 0.478 |
| V1 | 2.987 | 0.574 | 1.194 | 1.195 |
| V2 | 16.703 | 15.831 | 16.057 | 16.045 |

The API timer ends at the image response or first completed video-status poll
(250 ms interval). The browser timer starts at the click and ends at a decoded
image with stable, checked overlays; video uses one-second polling and the first
sampled frame. **Do not subtract these medians to estimate rendering time.**
For V2 the warm API median was 15.831 s, while the median detector stage across
its 16 frames was 0.855 s. Detector time alone does not explain the user's wait;
the experiment does not isolate a single bottleneck.

**Figure 1.** Pair the [desktop I1 screenshot](../images/measurements/final-I1-desktop.png)
with the [narrow V1 screenshot](../images/measurements/final-V1-narrow.png).
All 60 measured image scenes were fully in view at readiness, but none of the
40 video scenes was. These are examples **after scrolling**, not screenshots of
the precise moment the timer stopped. Caption credit: *Traffic Images Captured
from UAVs*, Ghisler, Sanchez-Soriano and Bemposta Rosende, CC BY 4.0; we added
the interface, boxes and grid ([source and licence](../../data/runtime-regression/README.md)).

For the appendix or defence, the [latency plot](../images/measurements/system-latency-medians.png)
shows Table 2 on a logarithmic seconds scale. Use the
[cold](../evaluation/cold_api_refrozen.md), [warm](../evaluation/warm_api_refrozen.md)
and [browser](../evaluation/browser_results_refrozen.md) reports for ranges,
individual observations and screenshots. Put the detailed stage, throughput
and memory tables in the appendix: V2's warm batch processed **1.003 sampled
frames/s**, not source-video FPS. Cgroup memory reached **8634.0 MiB observed**;
it includes file-backed memory and is not the Python heap or an exact peak.

## 5.3 Detection quality

Use the [held-out detector table](../evaluation/final_quality_gate.md), not the
230 application analyses, for accuracy. Road-vehicle-total normalized absolute
error (NAE) was **0.2116**, meeting that counting criterion. Macro recall
was **0.4866**, mAP50 **0.4731**, and person NAE **0.9943**. The detector
**failed the overall gate**; dense-crowd counting is unsupported. If discussing
the [UAVDT vehicle baseline](../evaluation/uavdt_daytime_baseline.md), label it
three-class development evidence, not a replacement six-class held-out test.

## 5.4 Failure and limitations

The [previous candidate's cold attempt](../evaluation/cold_api_attempt.md) had
ten completed cold trials, one client-visible HTTP 502 during video polling
and four unattempted trials. The saved job later completed; the client trial
still failed. We [changed the proxy](../evaluation/proxy_recovery.md), froze a
new candidate, and collected **all four phases** again. Do not pool candidates
or claim a measured speedup from that fix.

All 230 planned analyses completed on the replacement: **45 lifecycle + 20 cold
(five seeds) + 55 warm (five warm-ups) + 110 browser (ten warm-ups)**. This is
protocol completion, not 230 independent scenes or a production reliability
rate. Retain the 8.514 s cold I1 observation and the pre-run WSL mount
interruptions. One laptop, five inputs, sequential fixed order, uncleared host
caches and shared GPU limit generalization. At n=3 and n=10 empirical p95 is
the observed maximum. The narrow layout ran on the same laptop, not a phone.

## Reproduction and review

From the repository root, `python scripts/report_system_results.py` reproduces
both tables directly from the tracked phase observations, without Docker or
the raw media. With Matplotlib installed, add
`--plot docs/images/measurements/system-latency-medians.png` to regenerate the
figure. To repeat the experiments rather than just the tables, follow the
[ordered protocol](../evaluation/system_evaluation_plan.md#repetitions-and-reporting)
and [licensed input records](../evaluation/system_scenarios.md); original
large inputs and generated outputs are not distributed with Git.

Review for [#79](https://github.com/AliCS-dev/traffic-crowd-monitoring-app/issues/79):
all four phase records identify the same freeze; 149 locally retained artifact
hashes matched their recorded values (10 lifecycle, 9 cold, 12 warm, 118
browser). Tables were recalculated from the individual observations, not
copied from earlier summaries. The [results index](../evaluation/results_index.md)
links the dated evidence. This handoff supports writing Chapter 5; it is not
the finished LaTeX chapter or an independent academic review.
