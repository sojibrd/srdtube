"use client";

import type { Column } from "./ResultsTable";
import { channelUrl, formatCount } from "../lib/format";
import type { ChannelRow } from "../lib/youtube";

export const channelKey = (row: ChannelRow) => row.channelId;

/** A hidden count sorts below every real one rather than as a zero. */
const countColumn = (
  key: "subscribers" | "views" | "videoCount",
  label: string
): Column<ChannelRow> => ({
  key,
  label,
  align: "end",
  sortValue: (row) => row[key] ?? -1,
  cell: (row) => formatCount(row[key]),
});

/**
 * The channel table. Its name is a button, not a link: picking a channel
 * shows its videos here, and the way out to YouTube has its own column.
 */
export function channelColumns(
  onPick: (channel: ChannelRow) => void
): Column<ChannelRow>[] {
  return [
    {
      key: "title",
      label: "Channel",
      sortValue: (row) => row.title.toLowerCase(),
      cell: (row) => (
        <button type="button" className="t-link" onClick={() => onPick(row)}>
          {row.title}
        </button>
      ),
    },
    countColumn("subscribers", "Subscribers"),
    countColumn("views", "Total views"),
    countColumn("videoCount", "Videos"),
    {
      key: "youtube",
      label: "YouTube",
      cell: (row) => (
        <a
          className="t-link"
          href={channelUrl(row.channelId)}
          target="_blank"
          rel="noreferrer"
          aria-label={`Open ${row.title} on YouTube`}
        >
          Open
        </a>
      ),
    },
  ];
}
