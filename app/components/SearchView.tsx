"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import ApiKeyField from "./ApiKeyField";
import LimitSlider from "./LimitSlider";
import ResultsPanel from "./ResultsPanel";
import { VIDEO_COLUMNS, videoKey } from "./videoColumns";
import {
  LIKE_LIMITS,
  LIKE_NAMED_LIMITS,
  reaches,
  uniqueBy,
  VIEW_LIMITS,
} from "../lib/limits";
import { useApiKey } from "../lib/useApiKey";
import { useResults } from "../lib/useResults";
import {
  SEARCH_ORDERS,
  searchVideos,
  type SearchOrder,
} from "../lib/youtube";

/** Engagement, best first — the reason this tool exists. */
const DEFAULT_SORT = { key: "engagement", direction: "desc" } as const;

export default function SearchView() {
  const { apiKey, setApiKey, effectiveKey, usingFallback } = useApiKey();

  const [query, setQuery] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [order, setOrder] = useState<SearchOrder>("relevance");
  const [minViews, setMinViews] = useState(0);
  const [minLikes, setMinLikes] = useState(0);

  // The submitted values, frozen at submit time. Typing in the form after a
  // search must not change what "Load more" asks for.
  const submitted = useRef({
    query: "",
    from: "",
    to: "",
    key: "",
    order: "relevance" as SearchOrder,
  });

  const fetchPage = useCallback(
    (pageToken?: string) =>
      searchVideos({
        query: submitted.current.query,
        publishedAfter: submitted.current.from || undefined,
        publishedBefore: submitted.current.to || undefined,
        apiKey: submitted.current.key,
        order: submitted.current.order,
        pageToken,
      }),
    []
  );

  const results = useResults(fetchPage);
  const loaded = useMemo(() => uniqueBy(results.rows, videoKey), [results.rows]);
  const rows = loaded.filter(
    (row) => reaches(row.views, minViews) && reaches(row.likes, minLikes)
  );

  const onSubmit = (event: React.FormEvent) => {
    event.preventDefault();

    submitted.current = {
      query: query.trim(),
      from,
      to,
      key: effectiveKey,
      order,
    };
    void results.load();
  };

  return (
    <div className="flex flex-col gap-6">
      <form className="surface-panel p-5 flex flex-col gap-5" onSubmit={onSubmit}>
        <div className="grid gap-5 md:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label className="t-label" htmlFor="query">
              Search
            </label>
            <input
              id="query"
              type="text"
              className="input"
              placeholder="Keywords (optional)"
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
            <label className="t-label" htmlFor="from">
              Uploaded from
            </label>
            <input
              id="from"
              type="date"
              className="input"
              value={from}
              max={to || undefined}
              onChange={(event) => setFrom(event.target.value)}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="t-label" htmlFor="order">
              YouTube order
            </label>
            <select
              id="order"
              className="input"
              value={order}
              onChange={(event) => setOrder(event.target.value as SearchOrder)}
            >
              {SEARCH_ORDERS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <p className="t-caption">
              Decides which 50 videos YouTube returns — not how the table below
              is sorted.
            </p>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="t-label" htmlFor="to">
              Uploaded to
            </label>
            <input
              id="to"
              type="date"
              className="input"
              value={to}
              min={from || undefined}
              onChange={(event) => setTo(event.target.value)}
            />
          </div>

          <LimitSlider
            label="Views"
            value={minViews}
            limits={VIEW_LIMITS}
            onChange={setMinViews}
          />

          <LimitSlider
            label="Likes"
            value={minLikes}
            limits={LIKE_LIMITS}
            namedLimits={LIKE_NAMED_LIMITS}
            onChange={setMinLikes}
          />
        </div>

        <p className="t-caption">
          Limits filter the videos already loaded — YouTube cannot search by
          views or likes.
        </p>

        <div className="flex items-center gap-3">
          <button
            type="submit"
            className="control control--primary px-4 py-2"
            disabled={results.status === "loading"}
          >
            Search
          </button>
          <p className="t-caption">A search costs 100 quota units.</p>
        </div>
      </form>

      <ResultsPanel
        columns={VIDEO_COLUMNS}
        rows={rows}
        rowKey={videoKey}
        loadedCount={loaded.length}
        status={results.status}
        error={results.error}
        totalResults={results.totalResults}
        hasMore={results.hasMore}
        onLoadMore={results.loadMore}
        idleLabel="Search for videos to fill this table."
        defaultSort={DEFAULT_SORT}
      />
    </div>
  );
}
