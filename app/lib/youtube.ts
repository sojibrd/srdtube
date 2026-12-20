/**
 * YouTube Data API v3 client.
 *
 * Everything here runs in the browser: the site is a static export, so there
 * is no server to hide a key behind. The key is therefore whatever the user
 * typed, falling back to the one baked into `FALLBACK_API_KEY`.
 *
 * Cost discipline — the whole reason this file exists rather than a fetch per
 * component. `search.list` costs 100 quota units per call against a default
 * daily budget of 10,000; `videos.list` and `channels.list` cost 1 each and
 * accept up to 50 ids at once. So details are always fetched in ONE batched
 * call per page of results, never per video or per channel.
 */

import { parseDurationSeconds, toCount } from "./format";

/** Shipped so the app works before the user has a key of their own. */
export const FALLBACK_API_KEY = "AIzaSyCE-3a0xnoM8lVjmojr8TAMpaEl94mEPag";

const API = "https://www.googleapis.com/youtube/v3";

/** The API caps a page at 50 no matter what we ask for. */
export const PAGE_SIZE = 50;

export type VideoRow = {
  videoId: string;
  title: string;
  channelId: string;
  channelTitle: string;
  publishedAt: string;
  durationSeconds: number;
  views: number | null;
  likes: number | null;
  comments: number | null;
};

export type ChannelRow = {
  channelId: string;
  title: string;
  /** `null` when the channel hides it. Google rounds it to 3 figures. */
  subscribers: number | null;
  /** Every view on every video, since the channel opened. */
  views: number | null;
  videoCount: number | null;
  /** The playlist YouTube keeps of everything the channel uploaded. */
  uploadsPlaylistId: string | null;
};

/** A video found through a topic, carrying the channel behind it. */
export type TopicRow = VideoRow & { channel: ChannelRow | null };

export type Page<T> = {
  items: T[];
  nextPageToken: string | null;
  /** What the API says exists in total; not always exact for search. */
  totalResults: number;
};

/** An API failure the UI can show verbatim. */
export class YouTubeError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "YouTubeError";
  }
}

async function get<T>(
  path: string,
  params: Record<string, string | undefined>
): Promise<T> {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") query.set(key, value);
  }

  let response: Response;
  try {
    response = await fetch(`${API}/${path}?${query}`);
  } catch {
    throw new YouTubeError("Could not reach the YouTube API. Check the network.");
  }

  const body = await response.json().catch(() => null);

  if (!response.ok) {
    // Google's error body is where the useful sentence lives — a bad key, an
    // exhausted quota and a private playlist all arrive as plain HTTP errors.
    const reason = body?.error?.message ?? `Request failed (${response.status}).`;
    throw new YouTubeError(reason);
  }

  return body as T;
}

/* --- Raw response shapes (only the fields we read) ---------------------- */

type SearchResponse = {
  items: { id: { videoId?: string; channelId?: string } }[];
  nextPageToken?: string;
  pageInfo?: { totalResults?: number };
};

type PlaylistItemsResponse = {
  items: { snippet: { resourceId?: { videoId?: string } } }[];
  nextPageToken?: string;
  pageInfo?: { totalResults?: number };
};

type VideosResponse = {
  items: {
    id: string;
    snippet: {
      title: string;
      channelId: string;
      channelTitle: string;
      publishedAt: string;
    };
    contentDetails: { duration: string };
    statistics: {
      viewCount?: string;
      likeCount?: string;
      commentCount?: string;
    };
  }[];
};

type ChannelsResponse = {
  /** Absent, not empty, when none of the ids match. */
  items?: {
    id: string;
    snippet: { title: string };
    contentDetails?: { relatedPlaylists?: { uploads?: string } };
    statistics?: {
      viewCount?: string;
      subscriberCount?: string;
      hiddenSubscriberCount?: boolean;
      videoCount?: string;
    };
  }[];
};

/**
 * The one call that turns ids into rows. Title, date, duration and all three
 * counts arrive together, so nothing else needs a second request.
 */
async function fetchVideoDetails(
  ids: string[],
  apiKey: string
): Promise<VideoRow[]> {
  if (ids.length === 0) return [];

  const data = await get<VideosResponse>("videos", {
    part: "snippet,contentDetails,statistics",
    id: ids.join(","),
    key: apiKey,
  });

  const byId = new Map<string, VideoRow>();
  for (const item of data.items) {
    byId.set(item.id, {
      videoId: item.id,
      title: item.snippet.title,
      channelId: item.snippet.channelId,
      channelTitle: item.snippet.channelTitle,
      publishedAt: item.snippet.publishedAt,
      durationSeconds: parseDurationSeconds(item.contentDetails?.duration),
      views: toCount(item.statistics?.viewCount),
      likes: toCount(item.statistics?.likeCount),
      comments: toCount(item.statistics?.commentCount),
    });
  }

  // Preserve the order the caller asked for; `videos.list` does not promise it,
  // and for a playlist the order IS the data.
  return ids.map((id) => byId.get(id)).filter((row): row is VideoRow => !!row);
}

/** The same job for channels: up to 50 ids in, rows out, 1 quota unit. */
async function fetchChannelDetails(
  ids: string[],
  apiKey: string
): Promise<ChannelRow[]> {
  if (ids.length === 0) return [];

  const data = await get<ChannelsResponse>("channels", {
    part: "snippet,statistics,contentDetails",
    id: ids.join(","),
    maxResults: String(PAGE_SIZE),
    key: apiKey,
  });

  const byId = new Map<string, ChannelRow>();
  for (const item of data.items ?? []) {
    byId.set(item.id, {
      channelId: item.id,
      title: item.snippet.title,
      subscribers: item.statistics?.hiddenSubscriberCount
        ? null
        : toCount(item.statistics?.subscriberCount),
      views: toCount(item.statistics?.viewCount),
      videoCount: toCount(item.statistics?.videoCount),
      uploadsPlaylistId: item.contentDetails?.relatedPlaylists?.uploads ?? null,
    });
  }

  return ids.map((id) => byId.get(id)).filter((row): row is ChannelRow => !!row);
}

/**
 * What YouTube itself sorts the result set by, before we ever see it.
 *
 * This is NOT the same as sorting the table: `order` decides WHICH 50 videos
 * come back out of thousands; the table only reorders the 50 in hand. There
 * is deliberately no `likeCount` here — the API rejects it (400), which is
 * why engagement is computed client-side.
 */
export type SearchOrder = "relevance" | "viewCount" | "rating" | "date";

export const SEARCH_ORDERS: { value: SearchOrder; label: string }[] = [
  { value: "relevance", label: "Relevance" },
  { value: "viewCount", label: "Views" },
  { value: "rating", label: "Rating" },
  { value: "date", label: "Upload date" },
];

export type SearchParams = {
  query: string;
  publishedAfter?: string; // YYYY-MM-DD
  publishedBefore?: string; // YYYY-MM-DD
  apiKey: string;
  pageToken?: string;
  order?: SearchOrder;
};

export async function searchVideos({
  query,
  publishedAfter,
  publishedBefore,
  apiKey,
  pageToken,
  order,
}: SearchParams): Promise<Page<VideoRow>> {
  const data = await get<SearchResponse>("search", {
    part: "snippet",
    type: "video",
    q: query,
    order,
    maxResults: String(PAGE_SIZE),
    key: apiKey,
    pageToken,
    publishedAfter: publishedAfter ? `${publishedAfter}T00:00:00Z` : undefined,
    publishedBefore: publishedBefore ? `${publishedBefore}T23:59:59Z` : undefined,
  });

  const ids = data.items
    .map((item) => item.id?.videoId)
    .filter((id): id is string => !!id);

  return {
    items: await fetchVideoDetails(ids, apiKey),
    nextPageToken: data.nextPageToken ?? null,
    totalResults: data.pageInfo?.totalResults ?? 0,
  };
}

/**
 * Channels whose name or description matches a keyword.
 *
 * No `order` is offered: for channels the API accepts `viewCount` but does
 * not honour it — a test returned 20-subscriber and 800k-subscriber channels
 * side by side. Relevance is the only order that means something here.
 */
export async function searchChannels({
  query,
  apiKey,
  pageToken,
}: {
  query: string;
  apiKey: string;
  pageToken?: string;
}): Promise<Page<ChannelRow>> {
  const data = await get<SearchResponse>("search", {
    part: "snippet",
    type: "channel",
    q: query,
    maxResults: String(PAGE_SIZE),
    key: apiKey,
    pageToken,
  });

  const ids = data.items
    .map((item) => item.id?.channelId)
    .filter((id): id is string => !!id);

  return {
    items: await fetchChannelDetails(ids, apiKey),
    nextPageToken: data.nextPageToken ?? null,
    totalResults: data.pageInfo?.totalResults ?? 0,
  };
}

/**
 * Pages already paid for, kept until the site is reloaded. Browsing topics is
 * clicking back and forth, and each click would otherwise cost 102 units
 * again. Promises are stored, so a double click shares one request.
 */
const topicPages = new Map<string, Promise<Page<TopicRow>>>();

/**
 * A topic's most viewed videos, each with its channel.
 *
 * The channels come from the videos on purpose. Searching a topic for
 * channels directly returns them in no useful order — 0 of 10 had a million
 * subscribers, against 26 of 37 found this way — and one search then fills
 * both the channel list and the video list.
 */
export function fetchTopicPage({
  topicId,
  apiKey,
  pageToken,
}: {
  topicId: string;
  apiKey: string;
  pageToken?: string;
}): Promise<Page<TopicRow>> {
  const cacheKey = `${topicId}|${pageToken ?? ""}`;
  const cached = topicPages.get(cacheKey);
  if (cached) return cached;

  const request = requestTopicPage(topicId, apiKey, pageToken);
  topicPages.set(cacheKey, request);
  // A failure is not a page: forget it, so the next click asks again.
  request.catch(() => topicPages.delete(cacheKey));
  return request;
}

async function requestTopicPage(
  topicId: string,
  apiKey: string,
  pageToken?: string
): Promise<Page<TopicRow>> {
  const data = await get<SearchResponse>("search", {
    part: "snippet",
    type: "video",
    topicId,
    order: "viewCount",
    maxResults: String(PAGE_SIZE),
    key: apiKey,
    pageToken,
  });

  const videoIds = data.items
    .map((item) => item.id?.videoId)
    .filter((id): id is string => !!id);
  const videos = await fetchVideoDetails(videoIds, apiKey);

  const channelIds = [...new Set(videos.map((video) => video.channelId))];
  const channels = await fetchChannelDetails(channelIds, apiKey);
  const byId = new Map(channels.map((channel) => [channel.channelId, channel]));

  return {
    items: videos.map((video) => ({
      ...video,
      channel: byId.get(video.channelId) ?? null,
    })),
    nextPageToken: data.nextPageToken ?? null,
    totalResults: data.pageInfo?.totalResults ?? 0,
  };
}

export async function fetchPlaylistPage(
  playlistId: string,
  apiKey: string,
  pageToken?: string
): Promise<Page<VideoRow>> {
  const data = await get<PlaylistItemsResponse>("playlistItems", {
    part: "snippet",
    playlistId,
    maxResults: String(PAGE_SIZE),
    key: apiKey,
    pageToken,
  });

  const ids = data.items
    .map((item) => item.snippet?.resourceId?.videoId)
    .filter((id): id is string => !!id);

  return {
    items: await fetchVideoDetails(ids, apiKey),
    nextPageToken: data.nextPageToken ?? null,
    totalResults: data.pageInfo?.totalResults ?? 0,
  };
}
