import { useMemo, useState } from "react";
import { Box, Button, Pagination, Stack, Typography } from "@mui/material";
import { Crosshair } from "lucide-react";
import type { ProcessedFrameResult } from "../../api/analysisResults.ts";
import { formatVideoTime } from "./frameNavigation.ts";
import { gridCellLabel } from "./gridGeometry.ts";

const PAGE_SIZE = 8;

export function VideoAlertNavigator({
  frames,
  onSelect,
}: {
  frames: ProcessedFrameResult[];
  onSelect: (frameId: number, cellId: number | null, eventId: number) => void;
}) {
  const [page, setPage] = useState(1);
  const events = useMemo(
    () =>
      frames.flatMap((frame) =>
        frame.alerts.map((event) => ({ frame, event })),
      ),
    [frames],
  );
  const pages = Math.ceil(events.length / PAGE_SIZE);
  const current = Math.min(page, Math.max(1, pages));
  const offset = (current - 1) * PAGE_SIZE;
  return (
    <Stack spacing={1} sx={{ py: 1 }}>
      {!events.length && (
        <Typography variant="body2">
          No experimental alerts recorded in the stored samples.
        </Typography>
      )}
      {events.slice(offset, offset + PAGE_SIZE).map(({ frame, event }) => {
        const cell =
          event.scope === "grid_cell"
            ? frame.grid_cells.find((item) => item.id === event.grid_cell_id)
            : undefined;
        const scope = cell
          ? gridCellLabel(cell)
          : event.scope === "frame"
            ? "Whole frame"
            : event.scope === "grid_cell"
              ? "Grid cell unavailable"
              : "Scope not recorded";
        return (
          <Button
            key={event.id}
            variant="text"
            startIcon={<Crosshair size={16} aria-hidden />}
            onClick={() => onSelect(frame.id, cell?.id ?? null, event.id)}
            sx={{
              alignSelf: "stretch",
              justifyContent: "flex-start",
              textAlign: "left",
              overflowWrap: "anywhere",
            }}
          >
            <Box component="span">
              {event.alert_type || "Rule not recorded"} (#{event.id})
              <Typography
                component="span"
                variant="caption"
                color="text.secondary"
                sx={{ display: "block" }}
              >
                Frame {frame.frame_number} |{" "}
                {formatVideoTime(frame.frame_timestamp_seconds)} | {scope}
              </Typography>
            </Box>
          </Button>
        );
      })}
      {pages > 1 && (
        <Pagination
          aria-label="Video alert pages"
          page={current}
          count={pages}
          size="small"
          siblingCount={0}
          onChange={(_, value) => setPage(value)}
        />
      )}
    </Stack>
  );
}
