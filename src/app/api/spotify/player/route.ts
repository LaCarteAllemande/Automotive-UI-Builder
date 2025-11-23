import { NextResponse } from "next/server";
import {
  getSpotifyAccessToken,
  SpotifyAuthError,
} from "@/app/api/spotify/helpers";

const ACTION_ENDPOINTS = {
  play: {
    method: "PUT",
    url: "https://api.spotify.com/v1/me/player/play",
  },
  pause: {
    method: "PUT",
    url: "https://api.spotify.com/v1/me/player/pause",
  },
  next: {
    method: "POST",
    url: "https://api.spotify.com/v1/me/player/next",
  },
  previous: {
    method: "POST",
    url: "https://api.spotify.com/v1/me/player/previous",
  },
} as const;

type PlayerAction = keyof typeof ACTION_ENDPOINTS;

export async function POST(request: Request) {
  try {
    const { action }: { action?: PlayerAction } = await request.json();
    if (!action || !(action in ACTION_ENDPOINTS)) {
      return NextResponse.json(
        { error: "Invalid action" },
        { status: 400 }
      );
    }

    const token = await getSpotifyAccessToken();
    const endpoint = ACTION_ENDPOINTS[action];

    const response = await fetch(endpoint.url, {
      method: endpoint.method,
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    if (response.status === 401) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (response.status === 403) {
      const errorText = await response.text();
      return NextResponse.json(
        {
          error:
            errorText ||
            "Spotify denied control (ensure Premium + modify scope).",
        },
        { status: 403 }
      );
    }

    if (!response.ok && response.status !== 204) {
      const errorText = await response.text();
      return NextResponse.json(
        { error: errorText || "Spotify API error" },
        { status: response.status }
      );
    }

    return NextResponse.json({ success: true });
  } catch (e: unknown) {
    if (e instanceof SpotifyAuthError) {
      return NextResponse.json(
        { error: e.message },
        { status: e.status ?? 401 }
      );
    }
    return NextResponse.json(
      { error: e instanceof Error ? e.message : String(e) },
      { status: 500 }
    );
  }
}

