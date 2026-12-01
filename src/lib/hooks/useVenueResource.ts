"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ApiError } from "@/lib/api/client";
import { useAuth } from "@/providers/auth-provider";

type Options = {
  /** Silent poll interval in ms. Pauses when the tab is hidden. */
  pollIntervalMs?: number;
};

export function useVenueResource<T>(
  enabled: boolean,
  loader: (token: string) => Promise<T>,
  deps: unknown[] = [],
  options: Options = {},
) {
  const { getToken, mockMode } = useAuth();
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(Boolean(enabled));
  const [error, setError] = useState<string | null>(null);
  const inFlight = useRef(false);
  const pollIntervalMs = options.pollIntervalMs;

  const reload = useCallback(
    async (opts?: { silent?: boolean }) => {
      if (!enabled) {
        setLoading(false);
        return;
      }
      if (inFlight.current) return;
      inFlight.current = true;
      if (!opts?.silent) {
        setLoading(true);
        setError(null);
      }
      try {
        const token = await getToken();
        if (!token && !mockMode) {
          throw new ApiError("Not signed in", 401);
        }
        const result = await loader(token ?? "mock");
        setData(result);
        if (opts?.silent) setError(null);
      } catch (err) {
        if (!opts?.silent) {
          setError(
            err instanceof ApiError || err instanceof Error
              ? err.message
              : "Something went wrong",
          );
        }
      } finally {
        inFlight.current = false;
        if (!opts?.silent) setLoading(false);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [enabled, getToken, mockMode, ...deps],
  );

  useEffect(() => {
    void reload();
  }, [reload]);

  useEffect(() => {
    if (!enabled || !pollIntervalMs || pollIntervalMs < 5_000) return;

    const tick = () => {
      if (typeof document !== "undefined" && document.hidden) return;
      void reload({ silent: true });
    };

    const id = window.setInterval(tick, pollIntervalMs);
    const onVisibility = () => {
      if (!document.hidden) tick();
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [enabled, pollIntervalMs, reload]);

  return { data, loading, error, reload, setData };
}
