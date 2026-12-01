# Using the Application

[Documentation index](README.md)

We use the browser to submit aerial media, inspect the results and return to
previous analyses. This walkthrough follows a real image run through the local
application. The scene-first workspace keeps the media, interactive layers and
selected-object details together.

The screenshots use an attributed development image from *Traffic images
captured from UAVs*. The boxes are model predictions, not reference annotations.
The [screenshot record](images/user-guide/README.md) gives the source, application
version and capture details.

## Start with an Image

With the application running, open <http://localhost:8080> and choose the
workspace. A different `FRONTEND_PORT` changes that address; the documentation
capture used port 8083. The [Compose guide](compose_stack.md) covers first setup.

1. Choose **Image** and select a JPG or PNG file.
2. Give the session a name so it is easy to recognise later.
3. Enable **Divide the scene into a grid** to compare image regions. We use
   two rows and three columns in this example.
4. Select **Start analysis**. When processing finishes, the browser opens the
   saved result.

![Image submission form with a roundabout image selected and a two-by-three grid configured](images/user-guide/workspace.png)

*The submission form sets the media and grid layout. Model settings come from
the backend's recorded profile, not from this form.*

## Inspect the Result

The result page keeps whole-image counts separate from counts for a selected
cell. Selecting a cell on the image or in **Grid cell** changes the cell table.
The **Grid overlay** switch hides the grid without changing stored results.

![Roundabout result with interactive boxes, a selected grid cell and its stored counts](images/user-guide/image-result.png)

*We can compare one part of the scene with the complete image. The warning above
the result remains visible because this detector failed its quality gate.*

**Class filter** changes the interactive boxes and matching records. We can
hide detection or grid layers, zoom, fit the image, and switch to the hand tool
to pan. Selecting a box or a detection row opens its class, confidence and
coordinates in the inspector. Selecting a grid cell shows its stored summaries.

**Display confidence** hides lower-scoring records; it does not rerun the model,
recover detections below the original inference threshold, or recalculate stored
summaries and alerts. Matching records and the all-class stored total are shown
separately. The tabs below the scene contain detections, stored counts and
experimental alerts. Older sessions retain a labelled annotated preview whose
baked-in boxes cannot be hidden or filtered.

On a narrow screen, the inspector sits below the scene:

![Mobile analysis workspace with the real roundabout result](images/user-guide/image-result-mobile.png)

Further down, the page records the model used and the dense-crowd decision:

![Dense-crowd analysis shown as unsupported alongside the recorded model information](images/user-guide/model-status.png)

*Unsupported crowd counting is not a measured count of zero. Successful
processing and model accuracy are different things.*

## Reopen a Saved Analysis

Open **Sessions**, find the session name and use its arrow button.
The application retrieves the saved result; it does not run the detector again.

![Session history containing the completed documentation image analysis](images/user-guide/session-history.png)

*Session history connects the submitted file, processing status and stored
result. Session IDs and dates will differ on another installation.*

## Try a Video

The same workspace accepts MP4, AVI, MOV and MKV files in **Video** mode.
The **Sampling interval** sets the time between analysed frames. After
submission, the browser reports the background job's progress.

On a completed video result, **Play** steps through one stored sample per
second and stops at the last sample. This is not the original video: if we
analysed a frame every five seconds, two consecutive samples can be five
seconds apart in the recording. The timestamp, scene and counts refer to the
selected sample. The timeline, frame picker and previous/next arrows pause
playback when we move to another sample. Counts describe that frame, not the
number of distinct road users across the video.

**Sampled count trends** plots counts against the timestamps in the recording.
We can compare a class across the whole frame or at the same grid row and
column in each sample. Selecting a point pauses playback and opens that frame
and, for a cell count, its grid cell. A point at zero means no objects of the
selected class were counted there. A frame without a timestamp or without the
chosen cell has no point. The requested sampling interval comes from the saved
video job; if it is unavailable, the chart still shows the recorded observations.

The download icon in **Sampled count trends** exports the current class and
region as an SVG. Only export counts you have permission to use. The figure
contains no video frames. Its footer identifies the saved session and source;
the SVG's `metadata` element also records the plotted frame and cell IDs,
timestamps, counts, sampling settings, and model evidence when available.
Unrecorded settings are null. Keep the original SVG alongside any PDF or PNG
used in the thesis: conversion can discard this metadata. Cite the input source
separately. Exporting a figure does not grant permission to publish it.

The **Video alert timeline** lists experimental threshold events in sampled-frame
order. Selecting one pauses playback and opens the stored rule record on its
original frame. Grid events also select their recorded cell when it is available.
If the scope or cell is missing, the frame opens without a selected region.
An event without a source timestamp remains identifiable by its frame number.

## Reading the Results Carefully

| What the application shows | What it means |
| --- | --- |
| Processing completed | The processing job finished, not that every prediction is correct |
| Object count | The number of detections recorded for that class and frame |
| Grid-cell count | Detections assigned by box centre to a region in image coordinates |
| Confidence | A model score, not a guarantee that the label is correct |
| Experimental threshold event | A predicted count met a configured software threshold |
| Dense-crowd analysis unsupported | No accepted crowd-counting method is active; there is no crowd estimate |

Grid cells have no ground-area calibration, so these are not counts per square
metre. An event does not establish congestion, overcrowding or an emergency.
Actual accuracy measurements belong in the
[evaluation results index](evaluation/results_index.md), not in these screenshots.

## When Something Goes Wrong

- **Service unavailable:** check the application containers and `/api/ready` as
  described in the [Compose guide](compose_stack.md). A running frontend alone
  does not mean the database and detector are ready.
- **File rejected:** check its format and the limits shown in the form. Limits
  come from the API and may differ between installations.
- **Video job failed:** read its message and check session history before
  submitting again. Interrupted jobs do not resume automatically after restart.
- **Result image unavailable:** stored counts may still be readable. Database
  records and media files are separate, so both need to be retained.

Closing the browser or stopping an upload does not guarantee cancellation of
server work already accepted. The API has no video-job cancellation endpoint.
