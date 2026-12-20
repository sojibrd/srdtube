"use client";

import { useEffect, useRef } from "react";
import ResultsPanel from "./ResultsPanel";
import { VIDEO_COLUMNS, videoKey } from "./videoColumns";
import type { useChannelVideos } from "../lib/useChannelVideos";
import type { ChannelRow } from "../lib/youtube";

/** What a picked channel has uploaded, and the way back to its list. */
export default function ChannelVideos({
  channel,
  results,
  onBack,
}: {
  channel: ChannelRow;
  results: ReturnType<typeof useChannelVideos>["results"];
  onBack: () => void;
}) {
  // Picked from far down a list, the heading would open above the screen.
  const section = useRef<HTMLElement>(null);
  useEffect(() => {
    section.current?.scrollIntoView({ block: "nearest" });
  }, [channel]);

  return (
    <section ref={section} className="flex flex-col gap-4 scroll-mt-4">
      <div className="flex flex-wrap items-center gap-4">
        <button type="button" className="control px-4 py-2" onClick={onBack}>
          Back to channels
        </button>
        <h2 className="t-title text-lg">{channel.title}</h2>
      </div>

      {/* No default sort: uploads arrive newest first, and that order is data. */}
      <ResultsPanel
        columns={VIDEO_COLUMNS}
        rows={results.rows}
        rowKey={videoKey}
        status={results.status}
        error={results.error}
        totalResults={results.totalResults}
        hasMore={results.hasMore}
        onLoadMore={results.loadMore}
        idleLabel="Pick a channel to see its videos."
      />
    </section>
  );
}
