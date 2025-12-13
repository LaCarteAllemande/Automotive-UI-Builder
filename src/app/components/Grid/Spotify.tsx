import React, { useCallback, useEffect, useState, useRef } from "react";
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
  const [showLoadingSpinner, setShowLoadingSpinner] = useState(false);
  const [interactionFeedback, setInteractionFeedback] = useState<string | null>(null);
  const loadingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const feedbackTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const fetchPlayback = useCallback(async () => {
    try {
      // Show loading spinner if operation takes more than 2 seconds
      // Principle: Provide quick responses
      const loadingTimeout = setTimeout(() => {
        setShowLoadingSpinner(true);
      }, 2000);

      const res = await fetch("/api/spotify/currently-playing", {
        cache: "no-store",
        credentials: "include",
      });

      if (res.status === 401) {
        setNeedsAuth(true);
        setData(null);
        clearTimeout(loadingTimeout);
        setShowLoadingSpinner(false);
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
      
      clearTimeout(loadingTimeout);
      setShowLoadingSpinner(false);
    } catch (err) {
      if (!needsAuth) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load Spotify playback"
        );
      }
      setShowLoadingSpinner(false);
    } finally {
      setLoading(false);
    }
  }, [needsAuth]);

  const handleControl = useCallback(
    async (action: PlayerAction) => {
      // Immediate visual feedback (< 0.25s) - Principle: Provide quick responses
      const actionNames: Record<PlayerAction, string> = {
        play: "Playing...",
        pause: "Pausing...",
        next: "Next track...",
        previous: "Previous track...",
      };
      setInteractionFeedback(actionNames[action]);
      if (feedbackTimeoutRef.current) {
        clearTimeout(feedbackTimeoutRef.current);
      }
      feedbackTimeoutRef.current = setTimeout(() => {
        setInteractionFeedback(null);
      }, 250);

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
        setInteractionFeedback(null);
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
    // Update every 10 seconds for current playback info
    // Principle: Provide timely, accurate information
    const id = setInterval(fetchPlayback, 10_000);

    return () => {
      mounted = false;
      clearInterval(id);
      if (loadingTimeoutRef.current) {
        clearTimeout(loadingTimeoutRef.current);
      }
      if (feedbackTimeoutRef.current) {
        clearTimeout(feedbackTimeoutRef.current);
      }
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
      {/* Header */}
      <div className={`flex items-center ${isSmall ? "mb-2" : "mb-3"}`}>
        <div className="flex items-center space-x-2">
          <div className={`w-2 h-2 rounded-full ${loading ? 'bg-yellow-500 dark:bg-yellow-400' : error ? 'bg-red-500 dark:bg-red-400' : needsAuth ? 'bg-gray-500 dark:bg-gray-400' : 'bg-cyan-600 dark:bg-cyan-400'} shadow-[0_0_4px_rgba(0,255,255,0.5)] dark:shadow-[0_0_4px_rgba(0,255,255,0.5)]`}></div>
          <span className={`${isSmall ? "text-sm" : "text-base"} font-bold text-cyan-700 dark:text-cyan-300 tracking-wider`}>SPOTIFY</span>
        </div>
      </div>

      {/* Interaction Feedback - Principle: Provide quick responses */}
      {interactionFeedback && (
        <div className={`${isSmall ? "text-xs" : "text-sm"} text-cyan-600 dark:text-cyan-400 mb-2 text-center transition-opacity duration-200`}>
          {interactionFeedback}
        </div>
      )}

      {needsAuth ? (
        <div className="flex flex-1 flex-col items-center justify-center text-center space-y-4">
          {showLoadingSpinner && (
            <div className="mb-2">
              <div className="inline-block w-6 h-6 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
          )}
          <div className={`${isSmall ? "text-base" : "text-lg"} font-semibold text-cyan-800 dark:text-cyan-300`}>
            Spotify not connected
          </div>
          <p className={`${isSmall ? "text-xs" : "text-sm"} text-cyan-700/80 dark:text-cyan-300/60`}>
            Log in to sync with your Spotify account and control playback.
          </p>
          <button
            onClick={handleLogin}
            className={`${isSmall ? "px-5 py-2.5 text-sm" : "px-6 py-3 text-base"} rounded-lg bg-cyan-500/40 dark:bg-cyan-500/30 border-2 border-cyan-600/60 dark:border-cyan-400/50 text-cyan-900 dark:text-cyan-100 font-bold hover:bg-cyan-500/60 dark:hover:bg-cyan-500/40 hover:border-cyan-700 dark:hover:border-cyan-400 active:scale-95 transition-all shadow-lg shadow-cyan-500/20`}
            aria-label="Log in to Spotify"
          >
            Log in to Spotify
          </button>
        </div>
      ) : (
        <>
          {/* Album Art - Principle: Keep information glanceable */}
          <div className={`w-full aspect-square rounded-xl overflow-hidden ${isSmall ? "mb-2" : "mb-3"} border border-cyan-400/30 dark:border-cyan-200/10 shadow-[0_0_15px_rgba(0,255,255,0.1)] dark:shadow-[0_0_15px_rgba(0,255,255,0.1)]`}>
            {loading && showLoadingSpinner ? (
              <div className="w-full h-full bg-neutral-200/50 dark:bg-neutral-800/50 flex items-center justify-center">
                <div className="w-8 h-8 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin"></div>
              </div>
            ) : data?.item?.album?.images?.[0]?.url ? (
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

          {/* Track Info - Principle: Convey tasks & states at a glance, readable in 2 seconds */}
          <div className="flex flex-col mb-3">
            <span className={`${isSmall ? "text-sm" : "text-lg"} font-bold truncate text-cyan-900 dark:text-cyan-100 leading-tight`}>
              {loading ? "Loading..." : data?.item?.name ?? "Not Playing"}
            </span>
            <span className={`${isSmall ? "text-xs" : "text-sm"} text-cyan-700/80 dark:text-cyan-300/70 truncate mt-1`}>
              {data?.item?.artists?.map((a) => a.name).join(", ") ?? ""}
            </span>
          </div>

          {/* Error Message */}
          {error && (
            <div className={`mb-2 ${isSmall ? "text-[10px]" : "text-xs"} text-red-400/80 truncate text-center`}>{error}</div>
          )}

          {/* Player Controls - Principle: Use one-handed gestures, Make buttons large and easy to click */}
          <div className={`flex items-center justify-center gap-4 ${isSmall ? "mt-2" : "mt-3"}`}>
            <button
              className={`${isSmall ? "w-10 h-10 text-lg" : "w-12 h-12 text-xl"} text-cyan-700/80 dark:text-cyan-300/70 hover:text-cyan-900 dark:hover:text-cyan-100 bg-cyan-100/50 dark:bg-cyan-500/10 border border-cyan-400/40 dark:border-cyan-300/20 rounded-full flex items-center justify-center transition-all disabled:opacity-50 disabled:cursor-not-allowed hover:bg-cyan-200/50 dark:hover:bg-cyan-500/20 active:scale-95`}
              onClick={() => handleControl("previous")}
              disabled={actionLoading !== null}
              aria-label="Previous track"
            >
              ⏮
            </button>
            <button
              className={`${isSmall ? "w-14 h-14 text-2xl" : "w-16 h-16 text-3xl"} bg-cyan-500/40 dark:bg-cyan-500/30 border-2 border-cyan-600/60 dark:border-cyan-400/50 hover:bg-cyan-500/60 dark:hover:bg-cyan-500/40 hover:border-cyan-700 dark:hover:border-cyan-400 text-cyan-900 dark:text-cyan-100 rounded-full flex items-center justify-center font-bold disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-95 shadow-lg shadow-cyan-500/20 dark:shadow-cyan-500/10`}
              onClick={() => handleControl(mainAction)}
              disabled={actionLoading !== null}
              aria-label={isPlaying ? "Pause" : "Play"}
            >
              {actionLoading === mainAction ? "…" : mainIcon}
            </button>
            <button
              className={`${isSmall ? "w-10 h-10 text-lg" : "w-12 h-12 text-xl"} text-cyan-700/80 dark:text-cyan-300/70 hover:text-cyan-900 dark:hover:text-cyan-100 bg-cyan-100/50 dark:bg-cyan-500/10 border border-cyan-400/40 dark:border-cyan-300/20 rounded-full flex items-center justify-center transition-all disabled:opacity-50 disabled:cursor-not-allowed hover:bg-cyan-200/50 dark:hover:bg-cyan-500/20 active:scale-95`}
              onClick={() => handleControl("next")}
              disabled={actionLoading !== null}
              aria-label="Next track"
            >
              ⏭
            </button>
          </div>
        </>
      )}
    </div>
  );
};
