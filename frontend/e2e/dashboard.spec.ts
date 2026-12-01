import { expect, test, type Page } from "@playwright/test";
import { fileURLToPath } from "node:url";
import { readFile } from "node:fs/promises";
import {
  alertFixture,
  alertResultFixture,
} from "../src/test/alertResultFixture.ts";
import {
  gridResultFixture,
  videoResultFixture,
} from "../src/test/analysisResultFixture.ts";

const sampleImage = fileURLToPath(
  new URL("../../data/input/sample_image.jpg", import.meta.url),
);

test.beforeEach(async ({ page }) => {
  page.on("pageerror", (error) => {
    throw error;
  });
  await page.route("http://localhost:8000/api/**", (route) =>
    route.fulfill({ status: 503, json: { error: { message: "Unavailable" } } }),
  );
  await page.route("**/api/health", (route) =>
    route.fulfill({
      json: { status: "ok", service: "Test API", version: "1" },
    }),
  );
});

test("session history recovers from an unavailable API into an empty state", async ({
  page,
}) => {
  await page.goto("/sessions");
  await expect(
    page.getByRole("heading", { name: "Session history unavailable" }),
  ).toBeVisible({ timeout: 15000 });
  await page.route("**/api/analyses?*", (route) =>
    route.fulfill({
      json: {
        items: [],
        pagination: { page: 1, page_size: 20, total_items: 0, total_pages: 0 },
      },
    }),
  );
  await page.getByRole("button", { name: "Retry", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "No sessions available" }),
  ).toBeVisible();
  await checkPageWidth(page);
});

async function checkPageWidth(page: Page) {
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  const info = await page
    .getByRole("button", { name: "Application information" })
    .boundingBox();
  expect(info).not.toBeNull();
  expect(info!.x + info!.width).toBeLessThanOrEqual(page.viewportSize()!.width);
}

test("image grid stays aligned, keyboard inspection and table filters preserve alert scope", async ({
  page,
}) => {
  const result = alertResultFixture();
  const frame = result.frames[0];
  // Match the tracked sample image; these are presentation fixtures, not predictions.
  for (const { bounds } of [...frame.grid_cells, ...frame.detections]) {
    for (const key of ["x_min", "x_max"] as const) bounds[key] *= 590 / 1280;
    for (const key of ["y_min", "y_max"] as const) bounds[key] *= 332 / 720;
  }
  frame.image_width =
    frame.visual_asset!.width =
    frame.coordinate_space!.width =
      590;
  frame.image_height =
    frame.visual_asset!.height =
    frame.coordinate_space!.height =
      332;
  frame.visual_asset!.rendered_overlays = [];
  await page.route("**/api/analyses/42", (route) =>
    route.fulfill({ json: result }),
  );
  await page.route("**/api/assets/*", (route) =>
    route.fulfill({ path: sampleImage, contentType: "image/jpeg" }),
  );
  await page.goto("/analyses/42");
  const grid = page.getByRole("group", { name: "Image grid" });
  await expect(grid).toBeVisible();
  const image = page.getByRole("img", {
    name: "Detection result for junction.jpg",
  });
  const imageBox = (await image.boundingBox())!;
  expect(Math.abs(imageBox.width / imageBox.height - 590 / 332)).toBeLessThan(
    0.01,
  );
  const cell = grid.getByRole("button", {
    name: "Row 1, column 2",
    exact: true,
  });
  const cellBox = (await cell.boundingBox())!;
  expect(Math.abs(cellBox.x - imageBox.x - imageBox.width / 2)).toBeLessThan(1);
  expect(Math.abs(cellBox.width - imageBox.width / 2)).toBeLessThan(1);
  expect(Math.abs(cellBox.height - imageBox.height / 2)).toBeLessThan(1);
  await checkPageWidth(page);
  // Move the figure below the fixed toolbar before capturing its layout.
  await image.evaluate((element) => {
    element.closest("figure")!.scrollIntoView();
    window.scrollBy(0, -100);
  });
  await expect(page.locator("figure")).toHaveScreenshot("image-grid.png");
  const events = page.getByRole("region", { name: "Experimental alerts" });
  await page.getByRole("tab", { name: "Experimental alerts" }).click();
  await page
    .getByRole("combobox", { name: "Class filter" })
    .selectOption("car_or_van");
  await expect(events.getByRole("article")).toHaveCount(2);
  const inspect = events.getByRole("button", {
    name: "Inspect row 1, column 2",
  });
  await inspect.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("combobox", { name: "Grid cell" })).toHaveValue(
    "51",
  );
  await expect(page.getByRole("combobox", { name: "Grid cell" })).toBeFocused();
  await expect(
    page.getByRole("combobox", { name: "Class filter" }),
  ).toHaveValue("car_or_van");
  await events.evaluate((element) => {
    (document.activeElement as HTMLElement)?.blur();
    element.scrollIntoView();
    window.scrollBy(0, -100);
  });
  await expect(events).toHaveScreenshot("experimental-alerts.png", {
    stylePath: fileURLToPath(
      new URL("./section-screenshot.css", import.meta.url),
    ),
  });
});

test("sampled video navigation follows timestamps and handles missing images", async ({
  page,
}) => {
  const result = videoResultFixture();
  result.frames.forEach((frame) => {
    frame.visual_asset = null;
    frame.output_asset_id = null;
  });
  await page.route("**/api/analyses/42", (route) =>
    route.fulfill({ json: result }),
  );
  await page.goto("/analyses/42");
  await expect(
    page.getByRole("combobox", { name: "Sampled frame" }),
  ).toHaveValue("20");
  await expect(
    page.getByRole("button", { name: "Previous sampled frame" }),
  ).toBeDisabled();
  await page.getByRole("button", { name: "Next sampled frame" }).click();
  await expect(
    page.getByRole("combobox", { name: "Sampled frame" }),
  ).toHaveValue("21");
  await expect(
    page.getByText("Result image unavailable", { exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Next sampled frame" }).click();
  await expect(
    page.getByRole("combobox", { name: "Sampled frame" }),
  ).toHaveValue("22");
  await expect(
    page.getByRole("button", { name: "Next sampled frame" }),
  ).toBeDisabled();
  const timeline = page.getByRole("slider", { name: "Sampled frame timeline" });
  const play = page.getByRole("button", { name: "Play sampled frames" });
  await page.clock.install();
  await play.click();
  await expect(timeline).toHaveValue("0");
  await page.clock.fastForward(1000);
  await expect(timeline).toHaveAttribute(
    "aria-valuetext",
    "Sample 2, 00:00:02.500",
  );
  await page.getByRole("button", { name: "Pause sampled playback" }).click();
  await page.clock.fastForward(2000);
  await expect(timeline).toHaveValue("1");
  await play.click();
  await page.clock.fastForward(1000);
  await expect(timeline).toHaveValue("2");
  await expect(play).toBeVisible();
  await play.click();
  await timeline.press("ArrowRight");
  await page.clock.fastForward(2000);
  await expect(
    page.getByRole("combobox", { name: "Sampled frame" }),
  ).toHaveValue("21");
  await expect(play).toBeVisible();
  await checkPageWidth(page);
});

test("count trends link timed samples and frame-specific grid cells without filling gaps", async ({
  page,
}) => {
  const result = videoResultFixture();
  const first = result.frames.find((f) => f.id === 20)!;
  const last = result.frames.find((f) => f.id === 22)!;
  first.grid_cells = gridResultFixture().frames[0].grid_cells;
  last.grid_cells = first.grid_cells.map((cell) => ({
    ...cell,
    id: cell.id + 200,
    summaries: [],
  }));
  last.frame_timestamp_seconds = 10;
  result.frames.push({
    ...last,
    id: 23,
    frame_number: 300,
    frame_timestamp_seconds: null,
  });
  await page.route("**/api/analyses/42", (route) =>
    route.fulfill({ json: result }),
  );
  await page.route("**/api/analyses/videos/42", (route) =>
    route.fulfill({
      json: { sampling_interval_seconds: 2.5, sampled_frames_total: 6 },
    }),
  );
  await page.goto("/analyses/42");
  await page.getByText("Sampled count trends", { exact: true }).click();
  const trend = page.getByRole("region", { name: "Sampled counts" });
  await expect(trend).toContainText("Requested interval: 2.5 s");
  await expect(trend).toContainText("3 of 4 stored samples");
  await expect(trend).toContainText("6 samples planned");
  await trend.getByLabel("Trend class").selectOption("truck");
  await expect(
    trend.getByRole("button", { name: /00:00:02.500: 21 objects/ }),
  ).toBeVisible();
  await trend.getByLabel("Trend region").selectOption("0:1");
  await trend.getByLabel("Trend class").selectOption("person");
  await expect(
    trend
      .getByRole("group", { name: "Object count by source time" })
      .getByRole("button"),
  ).toHaveCount(2);
  await expect(
    trend.getByRole("button", { name: /00:00:00.000: 2 objects/ }),
  ).toBeVisible();
  const point = trend.getByRole("button", { name: /00:00:10.000: 0 objects/ });
  await point.focus();
  await point.press("Enter");
  await expect(point).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByLabel("Sampled frame", { exact: true })).toHaveValue(
    "22",
  );
  await expect(page.getByLabel("Grid cell", { exact: true })).toHaveValue(
    "251",
  );
  const exportPlot = trend.getByRole("button", { name: "Export count plot" });
  await exportPlot.click();
  await page.getByRole("button", { name: "Cancel", exact: true }).click();
  await exportPlot.click();
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Confirm and download" }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe(
    "session-42-person-row-1-col-2-counts.svg",
  );
  const svg = await readFile((await download.path())!, "utf8");
  const evidence = await page.evaluate((source) => {
    const doc = new DOMParser().parseFromString(source, "image/svg+xml");
    return {
      points: doc.querySelectorAll("circle").length,
      metadata: JSON.parse(doc.querySelector("metadata")!.textContent!),
    };
  }, svg);
  expect(evidence.points).toBe(2);
  expect(evidence.metadata).toMatchObject({
    session_id: 42,
    requested_interval_seconds: 2.5,
    stored_samples: 4,
    planned_samples: 6,
    region: "Row 1, column 2",
    observations: [
      { frame_id: 20, grid_cell_id: 51, count: 2 },
      { frame_id: 22, grid_cell_id: 251, count: 0 },
    ],
  });
  await checkPageWidth(page);
});

test("video alerts jump to the exact paged record without guessing missing regions", async ({
  page,
}) => {
  const result = videoResultFixture();
  const frame = result.frames.find((item) => item.id === 22)!;
  for (const sample of result.frames) sample.alerts = [];
  frame.frame_timestamp_seconds = null;
  frame.grid_cells = gridResultFixture().frames[0].grid_cells;
  frame.alerts = Array.from({ length: 9 }, (_, index) =>
    alertFixture({ id: 700 + index, alert_type: `rule-${index}` }),
  );
  Object.assign(frame.alerts[0], { scope: "grid_cell", grid_cell_id: 51 });
  Object.assign(frame.alerts[8], { scope: null, grid_cell_id: 51 });
  await page.route("**/api/analyses/42", (route) =>
    route.fulfill({ json: result }),
  );
  await page.goto("/analyses/42");
  await page.getByText("Video alert timeline", { exact: true }).click();
  await page.getByRole("button", { name: "Play sampled frames" }).click();
  const target = page.getByRole("button", {
    name: /rule-0 .*Time unavailable.*Row 1, column 2/,
  });
  await target.focus();
  await target.press("Enter");
  await expect(
    page.getByRole("article", { name: "rule-0", exact: true }),
  ).toBeFocused();
  await expect(page.getByLabel("Sampled frame", { exact: true })).toHaveValue(
    "22",
  );
  await expect(page.getByLabel("Grid cell", { exact: true })).toHaveValue("51");
  await expect(
    page.getByRole("button", { name: "Play sampled frames" }),
  ).toBeVisible();
  await page
    .getByRole("navigation", { name: "Video alert pages" })
    .getByRole("button", { name: "Go to page 2" })
    .click();
  await page
    .getByRole("button", { name: /rule-8 .*Scope not recorded/ })
    .click();
  await expect(
    page.getByRole("article", { name: "rule-8", exact: true }),
  ).toBeFocused();
  await expect(page.getByLabel("Grid cell", { exact: true })).toHaveValue("");
  await checkPageWidth(page);
});

test("unavailable service keeps mobile navigation and information accessible", async ({
  page,
}) => {
  await page.route("**/api/health", (route) => route.abort());
  await page.goto("/analyses");
  await expect(
    page.getByText("Backend unavailable", { exact: true }),
  ).toBeVisible({ timeout: 15000 });
  await checkPageWidth(page);
  await expect(page.locator("header")).toHaveScreenshot(
    "unavailable-header.png",
  );
  await page.getByRole("button", { name: "Application information" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
});
