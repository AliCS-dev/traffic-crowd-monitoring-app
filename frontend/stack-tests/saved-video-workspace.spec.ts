import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";
import type { MonitoringSessionResult } from "../src/api/analysisResults.ts";
import { orderedVideoFrames } from "../src/features/results/frameNavigation.ts";

// Read-only check for a completed gridded video with at least one stored alert.
const sessionId = process.env.SAVED_VIDEO_SESSION_ID;
test.skip(
  !sessionId,
  "Set SAVED_VIDEO_SESSION_ID to an existing representative session.",
);
test("reopens, navigates and exports a real saved video", async ({
  page,
  request,
}, testInfo) => {
  const url = `/api/analyses/${sessionId}`;
  const response = await request.get(url);
  expect(response.ok()).toBe(true);
  const result: MonitoringSessionResult = await response.json();
  const frames = orderedVideoFrames(result.frames);
  expect(result.status).toBe("completed");
  expect(frames.length).toBeGreaterThan(2);
  const target = frames[Math.floor(frames.length / 2)];
  const cell = target.grid_cells[0];
  const eventFrame = frames.find((f) => f.alerts.length)!;
  expect(eventFrame).toBeDefined();
  const event = eventFrame.alerts[0];
  const picker = page.getByLabel("Sampled frame", { exact: true });
  const image = page.getByRole("img", { name: /^Detection result for / });
  const times: Record<string, number> = {};
  const start = performance.now();
  await page.goto(`/analyses/${result.id}`);
  const ready = async (position: number) => {
    const frame = frames[position];
    await expect(picker).toHaveValue(String(frame.id));
    await expect(image).toHaveAttribute("src", frame.source_asset!.url);
    await expect(image).toBeVisible();
    await expect(
      page
        .getByRole("group", { name: "Detection overlays" })
        .getByRole("button"),
    ).toHaveCount(frame.detections.length);
  };
  await ready(0);
  times.open_ms = Math.round(performance.now() - start);
  await page.getByRole("button", { name: "Play sampled frames" }).click();
  await ready(1);
  await page.getByRole("button", { name: "Pause sampled playback" }).click();
  const beforeTrend = performance.now();
  await page.getByText("Sampled count trends", { exact: true }).click();
  const trend = page.getByRole("region", { name: "Sampled counts" });
  const points = trend
    .getByRole("group", { name: "Object count by source time" })
    .getByRole("button");
  await expect(points).toHaveCount(frames.length);
  times.open_trends_ms = Math.round(performance.now() - beforeTrend);
  await trend.getByLabel("Trend class").selectOption("car_or_van");
  await trend
    .getByLabel("Trend region")
    .selectOption(`${cell.row_index}:${cell.column_index}`);
  const point = points
    .filter({ visible: true })
    .nth(Math.floor(frames.length / 2));
  const beforeSelect = performance.now();
  await point.press("Enter");
  await ready(Math.floor(frames.length / 2));
  await expect(page.getByLabel("Grid cell", { exact: true })).toHaveValue(
    String(cell.id),
  );
  times.point_to_scene_ms = Math.round(performance.now() - beforeSelect);
  await trend.getByRole("button", { name: "Export count plot" }).click();
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Confirm and download" }).click();
  const download = await downloadPromise;
  const source = await readFile((await download.path())!, "utf8");
  const metadata = await page.evaluate(
    (svg) =>
      JSON.parse(
        new DOMParser()
          .parseFromString(svg, "image/svg+xml")
          .querySelector("metadata")!.textContent!,
      ),
    source,
  );
  expect(metadata.session_id).toBe(result.id);
  expect(metadata.model.checkpoint_sha256).toBe(
    result.model_profile!.checkpoint_sha256,
  );
  expect(metadata.observations).toEqual(
    frames.map((f) => {
      const c = f.grid_cells.find(
        (c) =>
          c.row_index === cell.row_index &&
          c.column_index === cell.column_index,
      )!;
      return {
        frame_id: f.id,
        frame_number: f.frame_number,
        grid_cell_id: c.id,
        source_seconds: f.frame_timestamp_seconds,
        count:
          c.summaries.find((s) => s.object_class === "car_or_van")
            ?.object_count ?? 0,
      };
    }),
  );
  await page.getByText("Video alert timeline", { exact: true }).click();
  const beforeAlert = performance.now();
  await page
    .getByRole("button", { name: new RegExp(`\\(#${event.id}\\)`) })
    .click();
  await expect(
    page
      .getByRole("article", { name: event.alert_type, exact: true })
      .filter({ hasText: `Record ${event.id}` }),
  ).toBeFocused();
  await expect(picker).toHaveValue(String(eventFrame.id));
  times.alert_to_record_ms = Math.round(performance.now() - beforeAlert);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  console.log(
    JSON.stringify({
      session: result.id,
      viewport: testInfo.project.name,
      repeat: testInfo.repeatEachIndex,
      samples: frames.length,
      detections: frames.reduce((n, f) => n + f.detections.length, 0),
      events: frames.reduce((n, f) => n + f.alerts.length, 0),
      payload_bytes: (await response.body()).length,
      ...times,
    }),
  );
});
