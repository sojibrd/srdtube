"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import ApiKeyField from "./ApiKeyField";
import { channelColumns, channelKey } from "./channelColumns";
import ChannelVideos from "./ChannelVideos";
import LimitSlider from "./LimitSlider";
import ResultsPanel from "./ResultsPanel";
import {
  reaches,
  SUBSCRIBER_LIMITS,
  SUBSCRIBER_NAMED_LIMITS,
  uniqueBy,
} from "../lib/limits";
import { useApiKey } from "../lib/useApiKey";
import { useChannelVideos } from "../lib/useChannelVideos";
import { useResults } from "../lib/useResults";
import { searchChannels } from "../lib/youtube";

const DEFAULT_SORT = { key: "subscribers", direction: "desc" } as const;

export default function ChannelsView() {
  const { apiKey, setApiKey, effectiveKey, usingFallback } = useApiKey();

  const [query, setQuery] = useState("");
  const [minSubscribers, setMinSubscribers] = useState(0);

  const submitted = useRef({ query: "", key: "" });

  const fetchPage = useCallback(
    (pageToken?: string) =>
      searchChannels({
        query: submitted.current.query,
        apiKey: submitted.current.key,
        pageToken,
      }),
    []
  );

  const results = useResults(fetchPage);
  const { channel, results: videos, pick, clear } = useChannelVideos(effectiveKey);

  const columns = useMemo(() => channelColumns(pick), [pick]);
  const loaded = useMemo(() => uniqueBy(results.rows, channelKey), [results.rows]);
  const rows = loaded.filter((row) => reaches(row.subscribers, minSubscribers));

  const onSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!query.trim()) return;

    submitted.current = { query: query.trim(), key: effectiveKey };
    clear();
    void results.load();
  };

  return (
    <div className="flex flex-col gap-6">
      <form className="surface-panel p-5 flex flex-col gap-5" onSubmit={onSubmit}>
        <div className="grid gap-5 md:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label className="t-label" htmlFor="channel-query">
              Search channels
            </label>
            <input
              id="channel-query"
              type="text"
              className="input"
              placeholder="Keywords"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>

          <ApiKeyField
            value={apiKey}
            onChange={setApiKey}
            usingFallback={usingFallback}
          />

          <div className="flex flex-col gap-1.5">
            <LimitSlider
              label="Subscribers"
              value={minSubscribers}
              limits={SUBSCRIBER_LIMITS}
              namedLimits={SUBSCRIBER_NAMED_LIMITS}
              onChange={setMinSubscribers}
            />
            <p className="t-caption">
              Filters the channels already loaded — YouTube cannot search by
              subscribers.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="submit"
            className="control control--primary px-4 py-2"
            disabled={!query.trim() || results.status === "loading"}
          >
            Search
          </button>
          <p className="t-caption">A search costs 101 quota units.</p>
        </div>
      </form>

      {channel && (
        <ChannelVideos channel={channel} results={videos} onBack={clear} />
      )}

      {/* Hidden, not removed: going back finds the list as it was left. */}
      <div hidden={channel !== null}>
        <ResultsPanel
          columns={columns}
          rows={rows}
          rowKey={channelKey}
          loadedCount={loaded.length}
          status={results.status}
          error={results.error}
          totalResults={results.totalResults}
          hasMore={results.hasMore}
          onLoadMore={results.loadMore}
          idleLabel="Search for channels to fill this table."
          defaultSort={DEFAULT_SORT}
        />
      </div>
    </div>
  );
}
