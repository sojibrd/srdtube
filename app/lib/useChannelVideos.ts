"use client";

import { useCallback, useRef, useState } from "react";
import { useResults } from "./useResults";
import { fetchPlaylistPage, YouTubeError, type ChannelRow } from "./youtube";

/**
 * The channel picked from a list, and the videos it has uploaded.
 *
 * A channel's uploads are an ordinary playlist, so this costs 2 units per 50
 * videos rather than the 100 a search would. The list it was picked from
 * stays with the tool, untouched, which is what makes going back free.
 */
export function useChannelVideos(apiKey: string) {
  const [channel, setChannel] = useState<ChannelRow | null>(null);
  const picked = useRef<{ playlistId: string | null; key: string }>({
    playlistId: null,
    key: "",
  });

  const fetchPage = useCallback(async (pageToken?: string) => {
    const { playlistId, key } = picked.current;
    if (!playlistId) throw new YouTubeError("This channel has no public uploads.");
    return fetchPlaylistPage(playlistId, key, pageToken);
  }, []);

  const results = useResults(fetchPage);
  const { load, reset } = results;

  const pick = useCallback(
    (next: ChannelRow) => {
      picked.current = { playlistId: next.uploadsPlaylistId, key: apiKey };
      setChannel(next);
      void load();
    },
    [apiKey, load]
  );

  const clear = useCallback(() => {
    setChannel(null);
    reset();
  }, [reset]);

  return { channel, results, pick, clear };
}
