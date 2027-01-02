# Local demonstration and release checks

We checked application revision `e016982d29011231970c7c870b8931bb6d2713e7`
on 29 December 2026. This is a release candidate for a local demonstration,
not the November build used for [system timings](../evaluation/system_results_refrozen.md).
The detector did not pass its [accuracy criteria](../evaluation/final_quality_gate.md).
We count individual detections, not dense crowds or unique road users.

## Rehearsal

1. Follow the [setup guide](../local_development.md#running-the-project-locally)
   from a clean checkout. The model weights are separate from Git. Verify the
   checkpoint and prepare the local environment and Docker images before going
   offline. Keep the service on localhost.
2. Start the [GPU stack](../../README.md#run-the-application) and check
   `http://localhost:8080/api/ready`. Open the workspace at
   `http://localhost:8080`. Use a separate Compose project and port when an
   existing deployment is running. Keep the same project name to reuse results.
3. Upload [roundabout_6.png](../../data/runtime-regression/fixtures/roundabout_6.png).
   Choose two rows and three columns. We saw 27 predictions and six cells.
   Select a cell, inspect a detection, then reopen the session from history.
4. Upload [roundabout_sequence.avi](../../data/runtime-regression/fixtures/roundabout_sequence.avi)
   with the same grid and one-second sampling. We saw three samples with
   21, 24 and 30 detections. This is a sequence made from still images, not a
   recording of moving traffic. See the [fixture credits](../../data/runtime-regression/README.md).
5. For actual motion, prepare the licensed [V2 clip](../evaluation/system_scenarios.md)
   separately. At two-second sampling with the same grid, we saw 16 samples,
   442 detections across frames and 12 threshold events. Select a trend point
   and an event. These are not 442 distinct vehicles or 12 confirmed incidents.

If a new upload fails, open a completed session instead. This still needs the
API, database and media volumes. If Docker is unavailable, use the saved
screenshots and diagrams from the [user guide](../user_guide.md) and
[architecture guide](../architecture.md) in a local checkout. Identify them
as earlier captures. Do not remove the volumes or rely on a download at the
defence.

## What we verified

We built from a separate checkout on the existing WSL2 machine, with Docker
layer caching, a verified local checkpoint, new PostgreSQL 16 storage and
isolated media volumes. We ran the original main revision `cc2dcc6` first,
then rebuilt the candidate on the same volumes. This checks an upgrade, not
installation on a second machine.

| Check | Observation |
| --- | --- |
| Python tests, including a separate disposable PostgreSQL instance | 729 passed; Ruff, formatting, compilation and pip check passed |
| Frontend with Node 26.15.1 and a clean npm install | 118 unit tests passed; measurement checks, lint, formatting, types and production build passed |
| Chromium with controlled API responses | 44 passed |
| GPU regression on both revisions | Two photographs and the three-frame sequence matched the [reference](../../data/runtime-regression/baseline.json) within the declared tolerances; [candidate record](../../data/runtime-regression/latest.json) |
| Live Chromium, desktop and narrow viewport | Six checks passed: image upload, video scene and saved highway workspace on each viewport |
| After restarting the idle backend | Four checks passed: the saved image and highway session reopened on each viewport, including trend export and alert navigation |

Use the [testing guide](../testing.md) and the [saved video test](../evaluation/video_workspace_verification.md#reproduction)
to repeat these checks with the new session IDs. This is a functional check,
not a repeat of the timing experiment or a new estimate of accuracy.

## Dependency decisions

The test and measurement scripts import `httpx` directly. We declared it
alongside `httpx2` after clean CI installs on #188, #189 and #190 failed
during test collection. We kept the GPU libraries and model unchanged.

- We used Vite 8.4.6 in place of the older #188 proposal and updated parse5
  to 8.1.1. The clean npm audit reported no advisories. The Vite issue concerns
  an exposed development server; the application serves static files via Nginx.
- We applied the OpenTelemetry API 1.45.2 patch separately from #189. The
  grouped update changes PyTorch, OpenCV and Ultralytics without a new GPU
  comparison. #190 also failed browser screenshot checks. Neither group is
  included. The Node and Nginx digest proposals #154 and #153 are behind main;
  their earlier checks do not verify a combined release.
- The [Pillow advisory](https://github.com/advisories/GHSA-rr9w-vmjp-9cg9)
  had no listed patch at review. The JPEG/PNG upload code does not invoke
  ImageMath division or modulo. Keep the alert open and recheck before release.

## Before tagging

Check the reviewed merge commit, required CI, open advisories and the demo
on the presentation laptop. Retain the verified model, local images, licensed
inputs, saved results and a separate offline backup. Tag the reviewed commit,
not the November evaluation build. Never include credentials, user uploads or
the unsubmitted thesis in the source archive.
