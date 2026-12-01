import type { MonitoringSessionResult } from "../../api/analysisResults.ts";
import type { VideoAnalysisJobResponse } from "../../api/types.ts";

export type PlotSession = Pick<
  MonitoringSessionResult,
  "id" | "status" | "started_at" | "model_profile"
>;
interface PlotInput {
  session: PlotSession;
  job?: VideoAnalysisJobResponse;
  sourceId: number;
  className: string | null;
  region: string;
  storedSamples: number;
  end: number;
  peak: number;
  points: readonly {
    id: number;
    cellId: number | null;
    number: number;
    time: number;
    count: number;
  }[];
}

export function countPlotSvg({
  session,
  job,
  sourceId,
  className,
  region,
  storedSamples,
  end,
  peak,
  points,
}: PlotInput) {
  const ns = "http://www.w3.org/2000/svg";
  const doc = document.implementation.createDocument(ns, "svg", null);
  const svg = doc.documentElement;
  svg.setAttribute("viewBox", "0 0 800 440");
  svg.setAttribute("width", "800");
  svg.setAttribute("height", "440");
  svg.setAttribute("font-family", "sans-serif");
  svg.setAttribute("fill", "#202826");
  function add(
    tag: string,
    attrs: Record<string, string | number>,
    value?: string,
  ) {
    const node = doc.createElementNS(ns, tag);
    for (const [key, val] of Object.entries(attrs))
      node.setAttribute(key, String(val));
    if (value !== undefined) node.textContent = value;
    svg.appendChild(node);
  }
  const model = session.model_profile;
  const evidence = `/api/analyses/${session.id}`;
  const series = `${className ?? "All classes"} | ${region}`;
  add("title", {}, `Sampled counts, session ${session.id}: ${series}`);
  add(
    "desc",
    {},
    "Stored observations by source time. Each point is one sample. Gaps are not zero counts.",
  );
  add(
    "metadata",
    {},
    JSON.stringify({
      schema_version: 1,
      session_id: session.id,
      session_status: session.status,
      session_started_at: session.started_at,
      source_id: sourceId,
      result_reference: evidence,
      job_reference: `/api/analyses/videos/${session.id}`,
      class_filter: className,
      region,
      stored_samples: storedSamples,
      planned_samples: job?.sampled_frames_total ?? null,
      requested_interval_seconds: job?.sampling_interval_seconds ?? null,
      grid_rows: job?.grid_rows ?? null,
      grid_columns: job?.grid_columns ?? null,
      model: model
        ? {
            profile_id: model.profile_id,
            model_id: model.model_id,
            confidence: model.confidence,
            checkpoint_sha256: model.checkpoint_sha256,
            image_size: model.image_size,
            scale_factor: model.scale_factor,
            max_detections: model.max_detections,
            numeric_precision: model.numeric_precision,
            device: model.device,
            evaluation_reference: model.evaluation_reference,
            quality_gate_status: model.quality_gate_status,
            runtime_source_sha256:
              model.runtime_provenance?.source_sha256 ?? null,
          }
        : null,
      observations: points.map((p) => ({
        frame_id: p.id,
        frame_number: p.number,
        source_seconds: p.time,
        grid_cell_id: p.cellId,
        count: p.count,
      })),
    }),
  );
  add("rect", { width: 800, height: 440, fill: "white" });
  const label = (
    x: number,
    y: number,
    value: string,
    size = 15,
    anchor = "start",
  ) => add("text", { x, y, "font-size": size, "text-anchor": anchor }, value);
  label(30, 34, `Sampled object counts | Session ${session.id}`, 23);
  label(30, 60, series.length > 78 ? series.slice(0, 75) + "..." : series);
  label(30, 93, "Objects per sample");
  add("path", { d: "M 80 110 V 284 H 755", fill: "none", stroke: "#56615f" });
  label(67, 117, String(peak), 14, "end");
  label(67, 288, "0", 14, "end");
  label(80, 309, "0", 14, "middle");
  if (end > 0) label(755, 309, String(Number(end.toFixed(3))), 14, "middle");
  label(418, 309, "Source time (s)", 15, "middle");
  for (const point of points) {
    add("circle", {
      cx: 80 + (end > 0 ? (point.time / end) * 675 : 0),
      cy: 284 - (point.count / peak) * 174,
      r: 4,
      fill: "#00776c",
    });
  }
  label(
    30,
    350,
    `Status: ${session.status} | Plotted: ${points.length}/${storedSamples} stored samples | Requested interval: ${job ? job.sampling_interval_seconds + " s" : "unrecorded"}`,
  );
  label(30, 379, `Evidence: ${evidence} | Input source ${sourceId}`);
  label(
    30,
    408,
    "Per-frame detections, not unique objects. Gaps are not zero counts.",
    14,
  );
  return new XMLSerializer().serializeToString(doc);
}
