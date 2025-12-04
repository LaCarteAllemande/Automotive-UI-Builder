import React, { useCallback, useEffect, useState } from "react";
import { ComponentInterface } from "../models/ComponentInterface";

type CurrentlyPlaying = {
  is_playing?: boolean;
  item?: {
    name?: string;
    artists?: { name: string }[];
    album?: { images?: { url: string }[] };
  };
};

type PlayerAction = "play" | "pause" | "next" | "previous";

const LOGIN_BASE = process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "");

export const Spotify: React.FC<ComponentInterface> = ({ span }) => {
  const [data, setData] = useState<CurrentlyPlaying | null>(null);
  const [loading, setLoading] = useState(true);
  const [needsAuth, setNeedsAuth] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<PlayerAction | null>(null);

  const fetchPlayback = useCallback(async () => {
    try {
      const res = await fetch("/api/spotify/currently-playing", {
        cache: "no-store",
        credentials: "include",
      });

      if (res.status === 401) {
        setNeedsAuth(true);
        setData(null);
        return;
      }

      if (res.status === 403) {
        const text = await res.text();
        throw new Error(
          text ||
            "Spotify denied playback data. Ensure you granted all permissions."
        );
      }

      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || "Failed to fetch current playback");
      }

      const json = await res.json();
      setNeedsAuth(false);
      setData(json);
      setError(null);
    } catch (err) {
      if (!needsAuth) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load Spotify playback"
        );
      }
    } finally {
      setLoading(false);
    }
  }, [needsAuth]);

  const handleControl = useCallback(
    async (action: PlayerAction) => {
      setError(null);
      setActionLoading(action);
      try {
        const res = await fetch("/api/spotify/player", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ action }),
          credentials: "include",
        });

        if (res.status === 401) {
          setNeedsAuth(true);
          setData(null);
          return;
        }

        if (res.status === 403) {
          const payload = await res.json().catch(() => ({}));
          throw new Error(
            payload.error ||
              "Spotify denied control. Make sure you granted playback control permissions and have an active device."
          );
        }

        if (!res.ok) {
          const payload = await res.json().catch(() => ({}));
          throw new Error(payload.error || "Spotify action failed");
        }

        await fetchPlayback();
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Unable to control playback"
        );
      } finally {
        setActionLoading(null);
      }
    },
    [fetchPlayback]
  );

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      if (!mounted) return;
      await fetchPlayback();
    };

    load();
    const id = setInterval(fetchPlayback, 10_000);

    return () => {
      mounted = false;
      clearInterval(id);
    };
  }, [fetchPlayback]);

  const handleLogin = () => {
    const base =
      LOGIN_BASE && LOGIN_BASE.length > 0
        ? LOGIN_BASE
        : window.location.origin;
    window.location.href = `${base}/api/spotify/login`;
  };

  const isPlaying = Boolean(data?.is_playing);
  const mainAction: PlayerAction = isPlaying ? "pause" : "play";
  const mainIcon = isPlaying ? "⏸" : "▶";

  const isSmall = span?.height === 1;

  return (
    <div 
      className={`
        h-full w-full rounded-2xl
        flex flex-col justify-between
        border border-cyan-200/10 dark:border-cyan-200/10 border-cyan-600/30
        shadow-[0_0_25px_rgba(0,255,255,0.05)] dark:shadow-[0_0_25px_rgba(0,255,255,0.05)] shadow-cyan-500/10
        bg-gradient-to-b from-white via-cyan-50/50 to-white dark:from-black dark:via-[#020617] dark:to-black
        text-cyan-700 dark:text-cyan-300
        ${isSmall ? "p-3" : "p-4"}
        relative
      `}
    >
      {needsAuth ? (
        <div className="flex flex-1 flex-col items-center justify-center text-center space-y-4">
          <div className="text-xl font-semibold text-cyan-800 dark:text-cyan-300 drop-shadow-[0_0_8px_rgba(0,255,255,0.5)] dark:drop-shadow-[0_0_8px_rgba(0,255,255,0.5)]">
            Spotify not connected
          </div>
          <p className="text-sm text-cyan-700/80 dark:text-cyan-300/60">
            Log in to sync with your Spotify account and control playback.
          </p>
          <button
            onClick={handleLogin}
            className="px-4 py-2 rounded-full bg-cyan-500/30 dark:bg-cyan-500/20 border border-cyan-600/50 dark:border-cyan-300/30 text-cyan-900 dark:text-cyan-300 font-semibold hover:bg-cyan-500/50 dark:hover:bg-cyan-500/30 hover:border-cyan-700 dark:hover:border-cyan-300/50 transition-colors shadow-[0_0_10px_rgba(0,255,255,0.2)] dark:shadow-[0_0_10px_rgba(0,255,255,0.2)]"
          >
            Log in to Spotify
          </button>
        </div>
      ) : (
        <>
          {/* Album Art */}
          <div className={`w-full aspect-square rounded-xl overflow-hidden ${isSmall ? "mb-2" : "mb-3"} border border-cyan-400/30 dark:border-cyan-200/10 shadow-[0_0_15px_rgba(0,255,255,0.1)] dark:shadow-[0_0_15px_rgba(0,255,255,0.1)]`}>
            {data?.item?.album?.images?.[0]?.url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={data.item.album.images[0].url}
                alt="Album Art"
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-neutral-200/50 dark:bg-neutral-800/50" />
            )}
          </div>

          {/* Track Info */}
          <div className="flex flex-col">
            <span className={`${isSmall ? "text-xs" : "text-sm"} font-semibold truncate text-cyan-800 dark:text-cyan-300 drop-shadow-[0_0_4px_rgba(0,255,255,0.4)] dark:drop-shadow-[0_0_4px_rgba(0,255,255,0.4)]`}>
              {loading ? "Loading..." : data?.item?.name ?? "Not Playing"}
            </span>
            <span className={`${isSmall ? "text-[10px]" : "text-xs"} text-cyan-700/80 dark:text-cyan-300/60 truncate mt-1`}>
              {data?.item?.artists?.map((a) => a.name).join(", ") ?? ""}
            </span>
          </div>

          {/* Error Message */}
          {error && (
            <div className={`mt-2 ${isSmall ? "text-[10px]" : "text-xs"} text-red-400/80 truncate`}>{error}</div>
          )}

          {/* Player Controls */}
          <div className={`flex items-center justify-between ${isSmall ? "mt-2" : "mt-3"}`}>
            <button
              className="text-cyan-700/70 dark:text-cyan-300/60 hover:text-cyan-800 dark:hover:text-cyan-300 transition disabled:opacity-50 disabled:cursor-not-allowed hover:drop-shadow-[0_0_4px_rgba(0,255,255,0.5)] dark:hover:drop-shadow-[0_0_4px_rgba(0,255,255,0.5)]"
              onClick={() => handleControl("previous")}
              disabled={actionLoading !== null}
            >
              ⏮
            </button>
            <button
              className="bg-cyan-500/30 dark:bg-cyan-500/20 border border-cyan-600/50 dark:border-cyan-300/30 hover:bg-cyan-500/50 dark:hover:bg-cyan-500/30 hover:border-cyan-700 dark:hover:border-cyan-300/50 text-cyan-900 dark:text-cyan-300 rounded-full w-8 h-8 flex items-center justify-center text-lg font-bold disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-[0_0_10px_rgba(0,255,255,0.2)] dark:shadow-[0_0_10px_rgba(0,255,255,0.2)]"
              onClick={() => handleControl(mainAction)}
              disabled={actionLoading !== null}
            >
              {actionLoading === mainAction ? "…" : mainIcon}
            </button>
            <button
              className="text-cyan-700/70 dark:text-cyan-300/60 hover:text-cyan-800 dark:hover:text-cyan-300 transition disabled:opacity-50 disabled:cursor-not-allowed hover:drop-shadow-[0_0_4px_rgba(0,255,255,0.5)] dark:hover:drop-shadow-[0_0_4px_rgba(0,255,255,0.5)]"
              onClick={() => handleControl("next")}
              disabled={actionLoading !== null}
            >
              ⏭
            </button>
          </div>
        </>
      )}
    </div>
  );
};
