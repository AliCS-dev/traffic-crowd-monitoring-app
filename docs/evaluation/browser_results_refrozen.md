# Browser Results

[Results index](results_index.md) | [Measurement method](browser_readiness.md) | [Machine-readable observations](../../data/evaluation/system_browser_refrozen_2026_11_28.json)

On 28 November we timed how long a user waits after clicking **Start analysis**
for the result image to decode and the overlays to settle. For video this is
the first sampled frame, not playback of the whole clip. All **100 measured
submissions** and **10 warm-ups** completed without a retry. Every completed
scene matched its saved result, including detection boxes and grid geometry
within one CSS pixel. This tests whether the interface displays the detector's
output correctly, not whether the detector classified the objects correctly.

## Desktop

Times are seconds at 1440 by 1000. Each row contains ten observations after
one excluded warm-up. The last column counts how often the **whole image**
was within the viewport when the timer stopped, before any scrolling.

| Input | Minimum | Median | Maximum / empirical p95 | Fully in view |
| --- | ---: | ---: | ---: | ---: |
| I1: roundabout image with grid | 0.246 | 0.261 | 0.295 | 10/10 |
| I2: roundabout image without grid | 0.229 | 0.252 | 0.291 | 10/10 |
| I3: larger traffic-circle image | 0.395 | 0.503 | 0.556 | 10/10 |
| V1: three-frame fixture | 1.193 | 1.194 | 1.227 | 0/10 |
| V2: natural-motion highway clip | 15.916 | 16.057 | 17.490 | 0/10 |

## Narrow Viewport

The same workstation and Chromium installation ran the second batch at 320 by
900. This is a narrow layout measurement, not a phone hardware benchmark.

| Input | Minimum | Median | Maximum / empirical p95 | Fully in view |
| --- | ---: | ---: | ---: | ---: |
| I1: roundabout image with grid | 0.260 | 0.276 | 0.310 | 10/10 |
| I2: roundabout image without grid | 0.243 | 0.260 | 0.277 | 10/10 |
| I3: larger traffic-circle image | 0.446 | 0.478 | 0.560 | 10/10 |
| V1: three-frame fixture | 1.193 | 1.195 | 1.228 | 0/10 |
| V2: natural-motion highway clip | 15.814 | 16.045 | 17.261 | 0/10 |

**Readiness and visibility differ.** Every measured video scene was ready
without its entire image fitting on screen. The screenshots below show the
first measured I1 desktop and V1 narrow results **after** scrolling to the
scene, not the screen position when the timer stopped.

![Desktop result for the roundabout image with grid](../images/measurements/final-I1-desktop.png)

![First sampled frame of the short video in the narrow layout](../images/measurements/final-V1-narrow.png)

Source imagery: *Traffic Images Captured from UAVs*, Ghisler, Sanchez-Soriano
and Bemposta Rosende, CC BY 4.0 ([source and licence](../../data/runtime-regression/README.md)).
The screenshots add the application interface, detections and grid. The V1
fixture repeats still frames; only V2 is a natural-motion video in these tables.

## Conditions and Limits

The [24 November freeze](system_refreeze.md) was unchanged. Clean runner
`e198db5` used Node 26.12.1, Playwright 1.65.0 and Chromium 158.0.8127.18.
Docker Desktop initially reported the retained backend stopped (exit 127,
missing WSL bind mount). Starting that same container once restored it before
collection; the five saved baselines and all 44 media hashes matched. No
containers or volumes were replaced. The desktop I1 warm-up took 3.710 s;
like every warm-up it is recorded but excluded from the tables.

Ali confirmed mains power and no heavy CPU/GPU work. Ten unrelated containers
were running. Before the run, Docker stats reported 402.9 MiB for the idle
backend, and three GPU readings each reported 405 MiB used and 0% utilization.
Docker reported 4 KiB less memory than at freeze. These are preparation
observations, not peak memory measurements or proof of exclusive GPU access.
The production build and measurement-rule test finished before timed submissions.

Each submission used a fresh browser context. File selection and form entry
were outside the timer; upload, processing, the application's one-second video
status polling, navigation, decoding and overlay layout were inside. The timer
does not measure physical screen paint. Desktop ran first, so order and cache
effects limit comparisons between sizes. With ten observations per row,
nearest-rank p95 equals the maximum. We do not subtract the separate
[warm API medians](warm_api_refrozen.md) to estimate rendering cost.

## Evidence

The tracked observations retain individual timings, viewport flags, request
and session IDs, served-file hashes and checksums for the full results, scenes
and screenshots. Original JSON, CSV, screenshot files and the runner's manifest
are in `data/output/system-measurements/refrozen-browser-2026-11-28/`; preflight
and packaging records are in `refrozen-browser-preflight-2026-11-28/` alongside
it. The earlier unsuccessful cold attempt is separate. All four phases have now
been collected; issue #79 remains open for the final cross-phase evidence review.
