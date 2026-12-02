# Evaluation Results Index

**Writing Chapter 5:** the [Results and Discussion handoff](../thesis/results_discussion_handoff.md)
brings together the reviewed startup, API and browser tables, screenshots and
the separate held-out detector result. It links the original records and the
command to reproduce the tables.

**After the evaluation freeze:** the [saved video workspace check](video_workspace_verification.md)
records playback, alert navigation, SVG export and interaction timings for
16- and 130-sample sessions. These checks cover PR #184, not the frozen build.

This page is the starting point for our model and application evidence. It keeps the
important decisions and metrics easy to find when we write the thesis, while
the larger generated predictions, images, training logs, and timing samples
remain outside Git.

**Current direction, 25 October:** we are prioritizing application completion
and deferring new model selection, with Ali's approval. The
[reference decision](reference_decision_v2.md) explains why the inspected labels
do not currently supply the proposed v2 reference. This does not change any
score below or turn an unfinished accuracy requirement into a pass.

Deployment checks are separate from these model metrics. The
[September 15 runtime report](../runtime_recovery.md) records a changed sample
output after dependency updates; it does not supersede the frozen quality gate.
The [quality roadmap](../../quality_roadmap.md) links the planned v2 evaluation
and accuracy work. The separate UAVDT development baseline below now has
measured results; the broader six-class v2 evaluation remains incomplete.

The [historical dataset audit](dataset_audit_v1.md) records class support,
object sizes, scene coverage and split limitations before v2 acquisition. It
describes our available evidence; it does not replace the accuracy results below.

The [v2 evaluation plan](evaluation_v2_plan.md) records the agreed daytime scope,
provisional coverage targets and new-holdout rules. It is a planning document,
not a new dataset release or a result. Historical metrics below remain unchanged.

The [v2 source inventory](source_inventory_v2.md) records candidate sources,
permission gaps, model-overlap risks and estimated review effort. It has not
established that the provisional coverage targets can be met.
Ali cannot take on the proposed annotation-review workload. The custom dataset
campaign remains on hold after the reference review; the six-class protocol
and historical gate have not been replaced or declared passed.

The [existing-annotation feasibility report](annotation_feasibility_v2.md)
records measured SDD/UAVDT annotation coverage, mirror provenance and the
ignore-region integration gap. On 10 October Ali approved the separate UAVDT
vehicle evaluation implementation. The [adapter notes](uavdt_adapter.md) record
the tested conversion and exclusion policy. The linked counts are inventory,
not accuracy scores.

The [13 October media check](uavdt_media_check.md) records nine training-image
overlays, checksums and measured class counts, plus two unresolved source-label
concerns. Its [JSON record](../../data/evaluation/uavdt_media_check.json) contains
technical evidence, not model metrics. No test images or predictions were used.

The [15 October UAVDT development protocol](uavdt_daytime_protocol.md) fixes
170 training-source frames from 17 daytime sequences and the current detector's
baseline settings. We retain native labels, including the two questioned
records, and document their uncertainty. The source-specific readiness check
authorizes a development baseline only, not the six-class quality gate or a
final holdout. Acquisition finished on 18 October: all 170 images passed the
readiness check, with 3,059 native labelled instances and 371 ignored rectangles.
The [preparation record](../../data/evaluation/uavdt_daytime_preparation.json)
retains the hashes, per-sequence counts and ten labels inside ignored regions.
These are dataset inventory figures; no new accuracy measurements have been
produced by this step.

## UAVDT Development Result

After preparation, we ran the fixed baseline on 18 October. The
[UAVDT results report](uavdt_daytime_baseline.md) records mAP50 **0.7228**,
mAP50-95 **0.4314**, macro precision **0.6347**, macro recall **0.8552** and
three-class vehicle-count NAE **0.3295**. Counts show overprediction and vary
substantially between source sequences. Median in-memory latency was
**115.20 ms** at the low AP confidence floor; this is not full-app throughput.

The [exact result record](../../data/evaluation/uavdt_daytime_baseline.json)
contains per-class metrics, sequence counts, runtime and artifact hashes.
This is agreement with native labels on development data, not a new final
quality-gate pass. No training, tuning or held-out images were used.

The [20 October saved-prediction review](uavdt_error_review.md) explains why we
cannot treat every disagreement as a detector mistake. M0207 has visible
vehicles without reference boxes, and selected bus/truck cases raise label
semantics concerns. An overlapping duplicate and unmatched references also
remain. No scores or labels changed; source verification comes before tuning.

The [24 October publisher source check](uavdt_source_audit.md) then confirmed
that all 34 baseline annotation files and the 20 selected M0207/M0402 images
match publisher-hosted files. The checked discrepancies are not explained by
a different mirror copy or local pairing. Label completeness and semantics
remain unresolved; this is source verification, not an accuracy improvement.

Application limits and preliminary resource budgets are recorded separately in
the [operational safeguards guide](../operational_safeguards.md). Its upload,
video and memory measurements do not change the model-quality results below.

## Application System Results

**Current candidate:** the [replacement collection](system_results_refrozen.md)
uses the [24 November freeze](system_refreeze.md), after PR #174 fixed proxy
recovery. We are repeating every final phase rather than combining versions.

On 24 November, the replacement lifecycle phase completed all **45 analyses**,
**30 saved-session comparisons** and **264 media-hash comparisons**. Median
fresh-stack, PostgreSQL-start and backend-start readiness times were **13.436 s**,
**0.493 s** and **1.996 s**, respectively, with three observations each. These
exclude first inference and are not end-to-end analysis latency.

On 26 November, [cold-process API collection](cold_api_refrozen.md) completed
all **15 cold trials** and **five setup analyses**, with no failures. Median
first-request times were **2.536 s**, **2.540 s**, **2.758 s**, **2.987 s** and
**16.703 s** for I1, I2, I3, V1 and V2, respectively (three observations each).
All **15 saved-session comparisons** and **132 media-hash comparisons** matched.
The report retains the longer I1 observation and separates request timing from
restart, stage and memory measures.

On 27 November, [warm API collection](warm_api_refrozen.md) completed all
**50 measured requests** and **five warm-ups**, with no failures. Median API
times were **0.138 s**, **0.114 s**, **0.256 s**, **0.574 s** and **15.831 s**
for I1, I2, I3, V1 and V2, respectively (ten observations each). All 55 analyses
had complete stage evidence and all **392 resource readings** were available.
The report gives separate stage/throughput tables, the high cgroup-memory
observation and its interpretation limits, and the startup interruption before
collection.

On 28 November, the [browser results: desktop and narrow tables](browser_results_refrozen.md)
completed the last collection phase: **100 measured submissions and 10 warm-ups**
with no failures. At both sizes, image medians were below 0.51 s, the short
video median was about 1.19 s, and the longer clip median was about 16.05 s.
All measured image scenes fitted in view at readiness; no measured video scene
was wholly in view. The linked screenshots show the scenes after scrolling.
The [29 November cross-phase review](../thesis/results_discussion_handoff.md#reproduction-and-review) reconciles all four phases.

### Previous Candidate

The [earlier system-results page](system_results.md) retains the previous
candidate's observations. On 19 November, all three frozen lifecycle trials
completed: 45 analyses, 30 saved-session comparisons and 264 matching media
hash comparisons. Median fresh-stack readiness was **13.056 s**; median
PostgreSQL and backend start-to-ready times were **0.495 s** and **5.049 s**.
Each measure has only three observations. These boundaries exclude first
inference and are not end-to-end user latency.

The [21 November cold-process attempt](cold_api_attempt.md) stopped after ten
completed trials and one failed video-status polling sequence; four cold trials
and the V2 setup request were not attempted. The later saved video was available,
but the client-visible 502 remains a failure. Partial timings and original
artifact hashes are retained. The [22 November proxy-recovery record](proxy_recovery.md)
documents the fix and its checks. Ali approved recollecting **all final phases**
under a new candidate, including lifecycle; these earlier results remain
separate. No warm or browser results were collected for that earlier candidate.

## Application Evaluation Preparation

The [19 November system freeze](system_freeze.md) identifies the exact
application, container images, hardware and settings for final measurements.
All 721 Python tests passed with PostgreSQL enabled, along with 115 frontend
unit tests, six measurement-rule tests, 40 browser checks, four live GPU checks
and the unchanged five-frame regression. The linked record also retains the
new dependency-alert decision. These are software-gate results, not accuracy
scores or completed final performance tables.

The [13 November dependency decision](release_dependency_review.md) records
Ali's agreement to retain current versions for evaluation, the three deferred
PRs and their review limits. The
[scenario verification record](../../data/evaluation/system_scenario_verification.json)
retains the earlier incomplete attempts and both successful compatibility runs,
with hashes of the original local artifacts. The updated frontend completed
20 live submissions; five saved sessions and 44 JPEG assets were checked, and
the unchanged GPU regression passed. These are not final performance results.

The [12 November input preparation](system_scenarios.md) records the five
candidate scenarios, the licensed natural-motion video, source checksums and
the agreed bounded recovery scope. The collection order is now fixed in the
plan. This is preparation, not a new accuracy or final performance result.

The [system evaluation plan](system_evaluation_plan.md), prepared on 28 October,
identifies the merged application candidate, timing boundaries, repetitions,
media choices and evidence requirements for #79. All four final phases are now
recorded above. The [measurement guide](system_measurements.md)
links the warm runner, its stage boundaries and the 29 October development
verification record. The later dated entries below add the other measurement
paths and media preparation; they are not pooled with the frozen collection.
The [4 November workflow review](../testing.md) now records the #26 coverage matrix,
repeated correctness checks and merge protection. Those checks are not final
performance measurements and do not close #79.
The [workspace verification](../scene_workspace_verification.md) records the
completed interface checks; they do not replace final evaluation or change the
historical model results below.

The [7 November restart verification](system_restarts.md) adds graceful backend
restart, first-request and saved-result timing. Its
[machine-readable record](../../data/evaluation/system_restart_verification.json)
includes six completed trials, the separate initial incomplete attempt and
artifact hashes. The small development timing table is not a final performance
result and must not be combined with the warm verification run.

The [9 November browser verification](browser_readiness.md) records submission
to decoded scene readiness, with overlay checks and desktop/narrow screenshots.
Its [tracked evidence](../../data/evaluation/browser_readiness_verification.json)
retains six warm-ups and twelve measured attempts. These are tooling checks,
not final performance results, physical-paint timings or mobile-device tests.
The lifecycle check below adds startup and controlled idle-outage evidence;
the 12 November entry records the subsequent media decisions.

The [10 November lifecycle verification](stack_lifecycle.md) measures fresh-stack
startup with already-local images and controlled PostgreSQL/backend outages.
The [tracked record](../../data/evaluation/stack_lifecycle_verification.json)
retains the first incomplete attempt and corrected run. The latter completed
nine analyses and six saved-result comparisons, with unchanged media hashes.
These single observations are not final repeated measurements or proof of
recovery from a crash during an active job.

## Current Final Result

The selected VisDrone YOLO26m model **failed the final held-out quality gate**.
It passed road-vehicle counting and runtime, but it did not meet the required
detection recall, average precision, or dense-crowd counting accuracy.

| Final held-out measure | Value | Gate result |
| --- | ---: | --- |
| Macro precision | 0.6158 | Conditional |
| Macro recall | 0.4866 | Fail |
| mAP50 | 0.4731 | Fail |
| mAP50-95 | 0.1816 | Fail |
| Person NAE | 0.9943 | Fail |
| Road-vehicle-total NAE | 0.2116 | Pass |
| Median in-memory latency | 71.04 ms | Pass |

The full interpretation, per-class tables, scene breakdown, confidence
intervals, runtime, error review, limitations, and artifact hashes are in the
[final quality-gate report](final_quality_gate.md). A compact machine-readable
copy is stored in `data/evaluation/final_quality_gate.json`.

## Dense-Crowd Follow-Up

We evaluated one dedicated point-based crowd counter after the detector failed
on dense aerial scenes. P2PNet reduced same-image DLR person NAE from `0.9962`
to `0.7275`, but it remained above the predeclared defer limit of `0.70`.
We therefore rejected this checkpoint for application integration.

| Held-out DLR measure | YOLO | P2PNet |
| --- | ---: | ---: |
| Predicted / reference people | 336 / 88,140 | 24,016 / 88,140 |
| MAE, people/image | 6,271.71 | 4,580.29 |
| NAE | 0.9962 | 0.7275 |
| NAE 95% interval | 0.9879-0.9999 | 0.6322-0.8251 |

The [dedicated crowd-counting result](dedicated_crowd_counting_result.md)
contains the protocol, runtime, interpretation, limitations, and explicit
decision. Exact compact evidence is in
`data/evaluation/dedicated_crowd_counting.json`.

The application consumes that tracked decision through `app/crowd_analysis.py`.
New stored sessions and API results report dense-crowd analysis as unsupported,
with a null count and no active crowd model. This prevents an empty list of
ordinary person detections from being interpreted as a measured crowd of zero.

## Evidence Map

| Question | Main record |
| --- | --- |
| Did a runtime update change development outputs? | [Runtime provenance and regression](../runtime_provenance.md) |
| What did we decide to measure and why? | [Evaluation protocol](evaluation_protocol.md) |
| Which data did we use, and under what licences? | [Dataset card](dataset_card.md) |
| What coverage is missing before evaluation v2? | [Historical dataset audit](dataset_audit_v1.md) |
| What are we planning for v2, and what still needs approval? | [V2 evaluation plan](evaluation_v2_plan.md) |
| Which new sources are suitable, and how much review might they need? | [V2 source inventory](source_inventory_v2.md) |
| What do existing SDD/UAVDT annotations actually support? | [Annotation feasibility](annotation_feasibility_v2.md) |
| What is fixed for the separate UAVDT vehicle baseline? | [UAVDT development protocol](uavdt_daytime_protocol.md) |
| What did the fixed UAVDT development baseline measure? | [UAVDT baseline results](uavdt_daytime_baseline.md) |
| What explains the UAVDT prediction disagreements? | [Saved-prediction review](uavdt_error_review.md) |
| Do the questioned inputs match the publisher's release? | [Publisher source check](uavdt_source_audit.md) |
| Why are new model-selection experiments deferred? | [Reference decision and refined UAVDT inspection](reference_decision_v2.md) |
| How did we annotate and check the data? | [Annotation guide](annotation_guide.md) |
| How did the original general model perform? | [Baseline selection](baseline_selection.md) |
| Which aerial models did we compare? | [Aerial model decision](aerial_model_decision.md) |
| Did fine-tuning help? | [Fine-tuning pilot](fine_tuning_pilot.md) |
| What was frozen before final testing? | [Final model freeze](final_model_freeze.md) |
| What did the untouched held-out test show? | [Final quality gate](final_quality_gate.md) |
| Did a dedicated counter solve dense crowds? | [Crowd-counting result](dedicated_crowd_counting_result.md) |

## Thesis Use

For the **Materials and Methods** chapter, we can use the protocol, dataset
card, annotation workflow, model selection, split controls, and reproducibility
settings. For **System Design and Implementation**, we can describe the
evaluation modules, saved-run format, checksums, and report generation. For
**Results and Discussion**, the final quality-gate report supplies the tables,
scene comparison, uncertainty, error cases, and limitations.
The UAVDT report adds a separate development comparison; its scores should not
be mixed with the historical held-out table or described as a model improvement.

We should not copy every value into several documents. This index and the final
report are the maintained reference; the LaTeX chapter can cite selected values
and explain what they mean for the research questions.

## Local Generated Artifacts

When present, the complete local evidence is under:

```text
data/evaluation/derived/runs/                 Quantitative runs and provenance
data/evaluation/derived/error_analysis/       Error cases and contact sheets
data/evaluation/derived/final_reports/         Final plots and compact evidence
data/evaluation/derived/uavdt_daytime_runs/    UAVDT development run and predictions
data/evaluation/derived/uavdt_error_review/    UAVDT local comparison images and cases
data/evaluation/derived/uavdt_source_audit/    Publisher comparison and transfer records
data/evaluation/derived/training/              Fine-tuning datasets and logs
```

These directories are intentionally ignored by Git. Their important identities
are retained through configuration files, compact tracked records, run IDs, and
SHA-256 hashes in the reports.
