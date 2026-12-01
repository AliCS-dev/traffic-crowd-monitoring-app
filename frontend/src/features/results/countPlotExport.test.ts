import { expect, it } from "vitest";
import { analysisResultFixture } from "../../test/analysisResultFixture.ts";
import { countPlotSvg } from "./countPlotExport.ts";

it("keeps labels inert and exports evidence without media, local paths or filenames", () => {
  const session = analysisResultFixture();
  const className = "car & <script>untrusted</script>";
  const svg = countPlotSvg({
    session,
    sourceId: 7,
    className,
    region: "Whole frame",
    storedSamples: 1,
    end: 0,
    peak: 1,
    points: [{ id: 20, number: 0, time: 0, cellId: null, count: 0 }],
  });
  const doc = new DOMParser().parseFromString(svg, "image/svg+xml");
  expect(doc.querySelector("parsererror, script, image, a")).toBeNull();
  expect(doc.querySelector("title")?.textContent).toContain(className);
  const metadata = JSON.parse(doc.querySelector("metadata")!.textContent!);
  expect(metadata).toMatchObject({
    source_id: 7,
    session_status: session.status,
    requested_interval_seconds: null,
    grid_rows: null,
    class_filter: className,
    model: {
      evaluation_reference: session.model_profile!.evaluation_reference,
      checkpoint_sha256: session.model_profile!.checkpoint_sha256,
    },
    observations: [{ count: 0 }],
  });
  expect(svg).not.toContain(session.model_profile!.checkpoint_path);
  expect(svg).not.toContain(session.sources[0].original_filename);
  expect(doc.querySelector("circle")?.getAttribute("cx")).toBe("80");
});
