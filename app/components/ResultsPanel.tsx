"use client";

import ResultsTable, { type Column, type SortState } from "./ResultsTable";

/**
 * Everything below a tool's form: the error line, the count, the table, and
 * the button that spends quota on the next page.
 *
 * `rows` is what to show. A tool that filters also passes `loadedCount`, how
 * many rows it had before the filter — an empty table then says that nothing
 * loaded SO FAR passes, which is not the same as nothing existing.
 */
export default function ResultsPanel<T>({
  columns,
  rows,
  rowKey,
  loadedCount = rows.length,
  status,
  error,
  totalResults,
  hasMore,
  onLoadMore,
  loadMoreLabel = "Load 50 more",
  idleLabel,
  defaultSort,
}: {
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  loadedCount?: number;
  status: "idle" | "loading" | "more" | "ready" | "error";
  error: string | null;
  totalResults: number;
  hasMore: boolean;
  onLoadMore: () => void;
  loadMoreLabel?: string;
  idleLabel: string;
  defaultSort?: SortState;
}) {
  if (status === "error") {
    return (
      <div className="callout callout--alert p-4">
        <p className="t-label">Request failed</p>
        <p className="t-body mt-1">{error}</p>
      </div>
    );
  }

  if (status === "loading") {
    return <p className="t-label px-1 py-6">Fetching…</p>;
  }

  const filtered = rows.length !== loadedCount;

  let emptyLabel = idleLabel;
  if (filtered) emptyLabel = `None of the ${loadedCount} loaded reach this limit.`;
  else if (status === "ready") emptyLabel = "Nothing matched.";

  return (
    <div className="flex flex-col gap-4">
      {rows.length > 0 && (
        <div className="flex items-center justify-between gap-4">
          <p className="t-label">
            {filtered ? `${rows.length} of ${loadedCount}` : rows.length} loaded
            {!filtered && totalResults > rows.length ? ` of about ${totalResults.toLocaleString("en-US")}` : ""}
          </p>
          <p className="t-caption">Click a column heading to sort.</p>
        </div>
      )}

      <ResultsTable
        columns={columns}
        rows={rows}
        rowKey={rowKey}
        defaultSort={defaultSort}
        emptyLabel={emptyLabel}
      />

      {hasMore && (
        <button
          type="button"
          className="control px-4 py-2 self-start"
          onClick={onLoadMore}
          disabled={status === "more"}
        >
          {status === "more" ? "Loading…" : loadMoreLabel}
        </button>
      )}
    </div>
  );
}
