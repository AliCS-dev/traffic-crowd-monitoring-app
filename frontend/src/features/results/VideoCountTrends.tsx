import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  IconButton,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { Download } from "lucide-react";
import { apiClient } from "../../api/client.ts";
import type {
  GridCellResult,
  ProcessedFrameResult,
} from "../../api/analysisResults.ts";
import { formatVideoTime } from "./frameNavigation.ts";
import { gridCellLabel } from "./gridGeometry.ts";
import { formatLabel } from "./resultFormatting.ts";
import { countPlotSvg, type PlotSession } from "./countPlotExport.ts";

function regionKey(cell: GridCellResult) {
  return `${cell.row_index}:${cell.column_index}`;
}

export function VideoCountTrends({
  session,
  frames,
  selectedId,
  onSelect,
}: {
  session: PlotSession;
  frames: ProcessedFrameResult[];
  selectedId: number;
  onSelect: (id: number, cellId: number | null) => void;
}) {
  const [objectClass, setObjectClass] = useState("");
  const [region, setRegion] = useState("");
  const [exportOpen, setExportOpen] = useState(false);
  const sessionId = session.id;
  const job = useQuery({
    queryKey: ["analyses", "videos", sessionId],
    queryFn: ({ signal }) => apiClient.getVideoJob(sessionId, signal),
    retry: false,
  });
  const { classes, cells } = useMemo(() => {
    const names = new Set<string>();
    const regions = new Map<string, GridCellResult>();
    for (const frame of frames) {
      for (const summary of frame.frame_summaries)
        names.add(summary.object_class);
      for (const cell of frame.grid_cells) {
        regions.set(regionKey(cell), cell);
        for (const summary of cell.summaries) names.add(summary.object_class);
      }
    }
    return {
      classes: [...names].sort(),
      cells: [...regions.values()].sort(
        (a, b) => a.row_index - b.row_index || a.column_index - b.column_index,
      ),
    };
  }, [frames]);
  const points = useMemo(
    () =>
      frames.flatMap((frame) => {
        const time = frame.frame_timestamp_seconds;
        if (time === null) return [];
        const cell = region
          ? frame.grid_cells.find((cell) => regionKey(cell) === region)
          : undefined;
        const summaries = region ? cell?.summaries : frame.frame_summaries;
        if (!summaries) return [];
        if (!region && !summaries.length && frame.detections.length) return [];
        const count = summaries.reduce(
          (sum, row) =>
            sum +
            (!objectClass || row.object_class === objectClass
              ? row.object_count
              : 0),
          0,
        );
        return [
          {
            id: frame.id,
            cellId: cell?.id ?? null,
            number: frame.frame_number,
            time,
            count,
          },
        ];
      }),
    [frames, objectClass, region],
  );
  const end = frames.reduce(
    (max, frame) => Math.max(max, frame.frame_timestamp_seconds ?? 0),
    0,
  );
  const peak = points.reduce((max, p) => Math.max(max, p.count), 1);
  const selectedPoint = points.find((point) => point.id === selectedId);
  function downloadPlot() {
    const cell = cells.find((item) => regionKey(item) === region);
    const svg = countPlotSvg({
      session,
      job: job.data,
      sourceId: frames[0].input_source_id,
      className: objectClass || null,
      region: cell ? gridCellLabel(cell) : "Whole frame",
      storedSamples: frames.length,
      points,
      peak,
      end,
    });
    const url = URL.createObjectURL(
      new Blob([svg], { type: "image/svg+xml;charset=utf-8" }),
    );
    const link = document.createElement("a");
    link.href = url;
    const area = cell
      ? `row-${cell.row_index + 1}-col-${cell.column_index + 1}`
      : "frame";
    link.download = `session-${sessionId}-${(objectClass || "all").replace(/[^a-z0-9_-]/gi, "_")}-${area}-counts.svg`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setExportOpen(false);
  }
  const fieldProps = {
    select: true,
    fullWidth: true,
    size: "small" as const,
    slotProps: { select: { native: true }, inputLabel: { shrink: true } },
  };
  return (
    <Stack
      component="section"
      aria-label="Sampled counts"
      spacing={1.5}
      sx={{ maxWidth: 780, py: 1 }}
    >
      <Stack direction={{ xs: "column", sm: "row" }} spacing={1}>
        <TextField
          {...fieldProps}
          label="Trend class"
          value={objectClass}
          onChange={(event) => setObjectClass(event.target.value)}
        >
          <option value="">All classes</option>
          {classes.map((name) => (
            <option key={name} value={name}>
              {formatLabel(name)}
            </option>
          ))}
        </TextField>
        <TextField
          {...fieldProps}
          label="Trend region"
          value={region}
          onChange={(event) => setRegion(event.target.value)}
        >
          <option value="">Whole frame</option>
          {cells.map((cell) => (
            <option key={regionKey(cell)} value={regionKey(cell)}>
              {gridCellLabel(cell)}
            </option>
          ))}
        </TextField>
      </Stack>
      <Typography variant="body2">
        Requested interval:{" "}
        {job.data
          ? `${job.data.sampling_interval_seconds} s`
          : job.isPending
            ? "Loading"
            : "Unavailable"}{" "}
        | Plotted: {points.length} of {frames.length} stored samples
        {job.data &&
          frames.length < job.data.sampled_frames_total &&
          ` | ${job.data.sampled_frames_total} samples planned`}
      </Typography>
      {points.length > 0 ? (
        <Box
          role="group"
          aria-label="Object count by source time"
          sx={{ px: 2 }}
        >
          <Typography variant="caption">Objects per sampled frame</Typography>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: "4ch minmax(0, 1fr)",
              columnGap: 1,
            }}
          >
            <Stack sx={{ justifyContent: "space-between", alignItems: "end" }}>
              <small>{peak}</small>
              <small>0</small>
            </Stack>
            <Box
              sx={{
                height: 120,
                position: "relative",
                borderBottom: 1,
                borderLeft: 1,
                borderColor: "divider",
                my: 1,
              }}
            >
              {points.map((point) => {
                const selected = point.id === selectedId;
                const label = `Frame ${point.number}, ${formatVideoTime(point.time)}: ${point.count} objects`;
                return (
                  <Box
                    key={point.id}
                    component="button"
                    type="button"
                    title={label}
                    aria-label={label}
                    aria-pressed={selected}
                    onClick={() => onSelect(point.id, point.cellId)}
                    sx={{
                      position: "absolute",
                      left: `${end ? (point.time / end) * 100 : 0}%`,
                      bottom: `${(point.count / peak) * 100}%`,
                      transform: "translate(-50%, 50%)",
                      width: 20,
                      height: 20,
                      p: 0,
                      border: 0,
                      bgcolor: "transparent",
                      cursor: "pointer",
                      "&::after": {
                        content: '""',
                        display: "block",
                        m: "auto",
                        width: selected ? 12 : 8,
                        height: selected ? 12 : 8,
                        borderRadius: selected ? 0 : "50%",
                        bgcolor: selected ? "text.primary" : "primary.main",
                      },
                    }}
                  />
                );
              })}
            </Box>
            <Stack
              direction="row"
              sx={{ gridColumn: 2, justifyContent: "space-between" }}
            >
              <Typography variant="caption">0 s</Typography>
              <Typography variant="caption">Source time</Typography>
              <Typography variant="caption">{end} s</Typography>
            </Stack>
          </Box>
          <Typography variant="body2" sx={{ mt: 1 }}>
            {selectedPoint
              ? `Frame ${selectedPoint.number} at ${formatVideoTime(selectedPoint.time)}: ${selectedPoint.count} ${selectedPoint.count === 1 ? "object" : "objects"}`
              : "Selected frame: no plotted observation"}
          </Typography>
        </Box>
      ) : (
        <Typography variant="body2">
          No timed samples available for this region.
        </Typography>
      )}
      <Stack
        direction="row"
        sx={{ alignItems: "center", justifyContent: "space-between", gap: 1 }}
      >
        <Typography variant="caption" color="text.secondary">
          Points are stored observations. Gaps are not zero counts.
        </Typography>
        <Tooltip title="Export count plot (SVG)">
          <span>
            <IconButton
              aria-label="Export count plot"
              disabled={!points.length || job.isPending}
              onClick={() => setExportOpen(true)}
            >
              <Download size={18} aria-hidden />
            </IconButton>
          </span>
        </Tooltip>
      </Stack>
      <Dialog
        open={exportOpen}
        onClose={() => setExportOpen(false)}
        aria-labelledby="plot-export-title"
      >
        <DialogTitle id="plot-export-title">Export count plot</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Confirm that you have permission to export these counts. The SVG
            includes the selected series, session references and recorded
            settings, but no video frames.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setExportOpen(false)}>Cancel</Button>
          <Button
            onClick={downloadPlot}
            disabled={!points.length}
            startIcon={<Download size={16} />}
          >
            Confirm and download
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
