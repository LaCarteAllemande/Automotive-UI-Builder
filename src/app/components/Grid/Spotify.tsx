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

export const Spotify: React.FC<ComponentInterface> = () => {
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

  return (
    <div className="h-full bg-[#121212] text-white rounded-2xl border border-white/10 p-4 flex flex-col justify-between shadow-lg relative">
      {needsAuth ? (
        <div className="flex flex-1 flex-col items-center justify-center text-center space-y-4">
          <div className="text-xl font-semibold">Spotify not connected</div>
          <p className="text-sm text-gray-400">
            Log in to sync with your Spotify account and control playback.
          </p>
          <button
            onClick={handleLogin}
            className="px-4 py-2 rounded-full bg-green-500 text-black font-semibold hover:bg-green-400 transition-colors"
          >
            Log in to Spotify
          </button>
        </div>
      ) : (
        <>
          {/* Album Art */}
          <div className="w-full aspect-square rounded-xl overflow-hidden mb-3">
            {data?.item?.album?.images?.[0]?.url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={data.item.album.images[0].url}
                alt="Album Art"
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-neutral-800" />
            )}
          </div>

          {/* Track Info */}
          <div className="flex flex-col">
            <span className="text-sm font-semibold truncate">
              {loading ? "Loading..." : data?.item?.name ?? "Not Playing"}
            </span>
            <span className="text-xs text-gray-400 truncate">
              {data?.item?.artists?.map((a) => a.name).join(", ") ?? ""}
            </span>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mt-2 text-xs text-red-400 truncate">{error}</div>
          )}

          {/* Player Controls */}
          <div className="flex items-center justify-between mt-3">
            <button
              className="text-gray-400 hover:text-white transition disabled:opacity-50 disabled:cursor-not-allowed"
              onClick={() => handleControl("previous")}
              disabled={actionLoading !== null}
            >
              ⏮
            </button>
            <button
              className="bg-green-500 hover:bg-green-400 text-black rounded-full w-8 h-8 flex items-center justify-center text-lg font-bold disabled:opacity-50 disabled:cursor-not-allowed"
              onClick={() => handleControl(mainAction)}
              disabled={actionLoading !== null}
            >
              {actionLoading === mainAction ? "…" : mainIcon}
            </button>
            <button
              className="text-gray-400 hover:text-white transition disabled:opacity-50 disabled:cursor-not-allowed"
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
