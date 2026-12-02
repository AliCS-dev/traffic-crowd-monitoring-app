# Saved video workspace: live verification

On 2 December 2026 we reopened two real saved analyses in the merged video
workspace (`c3045b3`, PR #184). We used a separate local Compose project
(`traffic-verify-117`) with its own PostgreSQL and media volumes, a frontend
built from the merge and the existing `traffic-eval-5cbd433-backend:local`
image. We did not change the frozen evaluation stack or repeat its protocol.

Both sessions used the same [V2 daytime highway clip](system_scenarios.md),
2-by-3 grid and VisDrone-trained YOLO26m on the RTX 5060 Laptop GPU. We saved
session 1 at a requested two-second interval (16 samples, 442 detections, 12
alerts) and session 2 at 0.25 seconds (130 samples, 3,723 detections, 108
alerts). The stored timestamps, not the requested interval, determine the
position of each point. Both sets of alerts were whole-frame thresholds; we
did not lower thresholds to produce a grid event.

## What we checked

Chromium reopened each session in a fresh browser context, played to the next
sample and paused. We checked the selected media URL and overlay count against
the API, chose a car/van trend for a grid cell, and opened its middle sample
with the keyboard. Every exported SVG observation matched the corresponding
stored timestamp, frame ID, cell ID and count, including zero counts. The model
hash and session reference also matched. Selecting a recorded alert opened
its frame and focused its rule record. Neither viewport overflowed horizontally.
The [fixture-based browser checks](../../frontend/e2e/dashboard.spec.ts) cover
grid-scoped and legacy alerts that this particular clip did not produce.

## Interaction times

Median milliseconds, three consecutive runs per row (desktop 1440x1000,
narrow 320x900, both on the same laptop). All 12 runs passed.

| Samples | Viewport | Open saved scene | Open trends | Trend point to scene | Alert to record |
| ---: | --- | ---: | ---: | ---: | ---: |
| 16 | Desktop | 933 | 93 | 408 | 305 |
| 16 | Narrow | 653 | 81 | 328 | 275 |
| 130 | Desktop | 985 | 93 | 320 | 281 |
| 130 | Narrow | 979 | 96 | 296 | 294 |

These are elapsed times around Playwright actions and assertions. Opening
ends when the first saved image is visible and the expected overlay count is
present. Opening trends ends when the stored points are available. The final
two columns end when the correct scene and cell, or alert and frame, are
selected. Timings include driver and assertion overhead. The test read the
session through the API before opening it in the browser: these are not cold
starts. They are not inference timings, physical paint measurements, device
benchmarks or results from a participant usability study. Do not pool them
with the frozen Chapter 5 results.

The browser fetches one session detail response, not paged frame data. Its
decoded body was 125,158 and 1,023,478 bytes respectively, excluding images.
New jobs on this stack admit at most 300 samples with a default ceiling of
100,000 detections. Those are admission limits, not guarantees about response
bytes, legacy data or performance at the maximum. Chart job settings are
requested on demand. Controlled [cancellation tests](../../frontend/src/pages/ResultsPage.test.tsx)
verify that unmounting aborts pending detail and job fetches; this does not
cancel backend inference.

## Reproduction

[Raw observations](../../data/evaluation/video_workspace_117.csv) |
[Read-only browser test](../../frontend/stack-tests/saved-video-workspace.spec.ts).
From `frontend/`, point the test at a running deployment of the merged frontend
and a completed, timed, gridded video session with car/van summaries and a
recorded alert. Repeat with the larger session ID. The test does not submit
new jobs or change the saved results.

```bash
STACK_BASE_URL=http://127.0.0.1:8091 SAVED_VIDEO_SESSION_ID=1 \
  npm run test:stack -- saved-video-workspace --repeat-each=3
```
