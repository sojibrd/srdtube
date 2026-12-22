"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import ApiKeyField from "./ApiKeyField";
import { channelColumns, channelKey } from "./channelColumns";
import ChannelVideos from "./ChannelVideos";
import LimitSlider from "./LimitSlider";
import ResultsPanel from "./ResultsPanel";
import TopicPicker from "./TopicPicker";
import { VIDEO_COLUMNS, videoKey } from "./videoColumns";
import {
  reaches,
  SUBSCRIBER_LIMITS,
  SUBSCRIBER_NAMED_LIMITS,
  uniqueBy,
  VIEW_LIMITS,
} from "../lib/limits";
import type { Topic } from "../lib/topics";
import { useApiKey } from "../lib/useApiKey";
import { useChannelVideos } from "../lib/useChannelVideos";
import { useResults } from "../lib/useResults";
import { fetchTopicPage, type ChannelRow } from "../lib/youtube";

const CHANNEL_SORT = { key: "subscribers", direction: "desc" } as const;
const VIDEO_SORT = { key: "views", direction: "desc" } as const;

type Show = "channels" | "videos";

export default function CategoriesView() {
  const { apiKey, setApiKey, effectiveKey, usingFallback } = useApiKey();

  const [topic, setTopic] = useState<Topic | null>(null);
  const [show, setShow] = useState<Show>("channels");
  const [minSubscribers, setMinSubscribers] = useState(0);
  const [minViews, setMinViews] = useState(0);
  const [minLikes, setMinLikes] = useState(0);

  const submitted = useRef({ topicId: "", key: "" });

  const fetchPage = useCallback(
    (pageToken?: string) =>
      fetchTopicPage({
        topicId: submitted.current.topicId,
        apiKey: submitted.current.key,
        pageToken,
      }),
    []
  );

  const results = useResults(fetchPage);
  const { channel, results: uploads, pick, clear } = useChannelVideos(effectiveKey);

  const columns = useMemo(() => channelColumns(pick), [pick]);

  // One search, read two ways: the videos, and the channels behind them.
  const videos = useMemo(() => uniqueBy(results.rows, videoKey), [results.rows]);
  const channels = useMemo(
    () =>
      uniqueBy(
        videos
          .map((video) => video.channel)
          .filter((row): row is ChannelRow => row !== null),
        channelKey
      ),
    [videos]
  );

  // The list of categories is taller than a phone. Without this a tap there
  // changes nothing on screen, because the answer arrives below the fold.
  const answer = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (topic) answer.current?.scrollIntoView({ block: "start" });
  }, [topic]);

  const onPickTopic = (next: Topic) => {
    setTopic(next);
    submitted.current = { topicId: next.id, key: effectiveKey };
    clear();
    void results.load();
  };

  // The API's total counts every video it could match, not these rows, and for
  // a topic it is always a round million. Saying it would only mislead.
  const shared = {
    status: results.status,
    error: results.error,
    totalResults: 0,
    hasMore: results.hasMore,
    onLoadMore: results.loadMore,
    loadMoreLabel: "Load 50 more videos",
    idleLabel: "Pick a category or sub category to fill this table.",
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="surface-panel p-5 flex flex-col gap-5">
        <TopicPicker selectedId={topic?.id ?? null} onPick={onPickTopic} />

        <div className="grid gap-5 md:grid-cols-2">
          <ApiKeyField
            value={apiKey}
            onChange={setApiKey}
            usingFallback={usingFallback}
          />
          <p className="t-caption self-center">
            Opening a category costs 102 quota units. Opening it again before
            you reload the page is free.
          </p>
        </div>
      </div>

      {channel && (
        <ChannelVideos channel={channel} results={uploads} onBack={clear} />
      )}

      {/* Hidden, not removed: going back finds the list as it was left. */}
      <div hidden={channel !== null}>
        {/* A screen tall even while fetching, so there is room to scroll the
            heading to the top before the rows arrive. */}
        <div className={`flex flex-col gap-6 ${topic ? "min-h-dvh" : ""}`}>
          {topic && (
            <div
              ref={answer}
              className="surface-panel p-5 flex flex-col gap-5 scroll-mt-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 className="t-title text-lg">{topic.label}</h2>
                <div className="segment-group" role="group" aria-label="Show">
                  <button
                    type="button"
                    className="segment cursor-pointer"
                    aria-pressed={show === "channels"}
                    onClick={() => setShow("channels")}
                  >
                    Channels
                  </button>
                  <button
                    type="button"
                    className="segment cursor-pointer"
                    aria-pressed={show === "videos"}
                    onClick={() => setShow("videos")}
                  >
                    Videos
                  </button>
                </div>
              </div>

              <div className="grid gap-5 md:grid-cols-2">
                {show === "channels" ? (
                  <LimitSlider
                    label="Subscribers"
                    value={minSubscribers}
                    limits={SUBSCRIBER_LIMITS}
                    namedLimits={SUBSCRIBER_NAMED_LIMITS}
                    onChange={setMinSubscribers}
                  />
                ) : (
                  <>
                    <LimitSlider
                      label="Views"
                      value={minViews}
                      limits={VIEW_LIMITS}
                      onChange={setMinViews}
                    />
                    <LimitSlider
                      label="Likes"
                      value={minLikes}
                      onChange={setMinLikes}
                    />
                  </>
                )}
              </div>

              <p className="t-caption">
                {show === "channels"
                  ? "The channels behind this category's most viewed videos. The limit filters what is loaded."
                  : "This category's most viewed videos. The limits filter what is loaded."}
              </p>
            </div>
          )}

          {show === "channels" ? (
            <ResultsPanel
              key="channels"
              columns={columns}
              rows={channels.filter((row) =>
                reaches(row.subscribers, minSubscribers)
              )}
              rowKey={channelKey}
              loadedCount={channels.length}
              defaultSort={CHANNEL_SORT}
              {...shared}
            />
          ) : (
            <ResultsPanel
              key="videos"
              columns={VIDEO_COLUMNS}
              rows={videos.filter(
                (row) =>
                  reaches(row.views, minViews) && reaches(row.likes, minLikes)
              )}
              rowKey={videoKey}
              loadedCount={videos.length}
              defaultSort={VIDEO_SORT}
              {...shared}
            />
          )}
        </div>
      </div>
    </div>
  );
}
