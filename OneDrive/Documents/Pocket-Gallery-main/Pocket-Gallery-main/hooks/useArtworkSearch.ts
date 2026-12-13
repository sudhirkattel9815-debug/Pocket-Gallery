import { useCallback, useEffect, useRef, useState } from "react";
import { Artwork, searchArtworks } from "../api/museum";

export type SearchStatus =
  | "idle"
  | "loading"
  | "loadingMore"
  | "success"
  | "empty"
  | "error";

const PAGE_SIZE = 12;

export function useArtworkSearch() {
  const [lastQuery, setLastQuery] = useState("");
  const [items, setItems] = useState<Artwork[]>([]);
  const [total, setTotal] = useState(0);
  const [status, setStatus] = useState<SearchStatus>("idle");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loadMoreErrorMsg, setLoadMoreErrorMsg] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const runSearch = useCallback(
    async (query: string, skip = 0, append = false) => {
      const trimmed = query.trim();
      if (!trimmed) {
        abortRef.current?.abort();
        setLastQuery("");
        setItems([]);
        setTotal(0);
        setErrorMsg(null);
        setLoadMoreErrorMsg(null);
        setStatus("idle");
        return;
      }

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setLastQuery(trimmed);
      if (append) {
        setLoadMoreErrorMsg(null);
      } else {
        setErrorMsg(null);
        setLoadMoreErrorMsg(null);
      }
      setStatus(append ? "loadingMore" : "loading");

      try {
        const result = await searchArtworks(
          trimmed,
          skip,
          PAGE_SIZE,
          controller.signal
        );
        if (controller.signal.aborted) return;

        setTotal(result.total);
        setItems((prev) => {
          if (!append) return result.items;
          const existingIds = new Set(prev.map((x) => x.id));
          const uniqueNext = result.items.filter((x) => !existingIds.has(x.id));
          return [...prev, ...uniqueNext];
        });
        setLoadMoreErrorMsg(null);
        setStatus(
          result.items.length === 0 && !append ? "empty" : "success"
        );
      } catch (err) {
        if (
          controller.signal.aborted ||
          (err instanceof Error && err.name === "AbortError")
        ) {
          return;
        }
        if (append) {
          // Load More असफल हुँदा पहिले आएका items सुरक्षित राख्ने
          setStatus("success");
          setLoadMoreErrorMsg(
            "Could not load more artworks. Check connection and try again."
          );
        } else {
          setStatus("error");
          setErrorMsg("Could not load artworks. Please try again.");
        }
      }
    },
    []
  );

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const hasMore = items.length < total;

  return {
    lastQuery,
    items,
    total,
    status,
    errorMsg,
    loadMoreErrorMsg,
    hasMore,
    search: (q: string) => runSearch(q, 0, false),
    loadMore: () => {
      if (lastQuery && status !== "loadingMore" && status !== "loading") {
        runSearch(lastQuery, items.length, true);
      }
    },
  };
}