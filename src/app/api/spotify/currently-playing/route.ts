import { NextResponse } from "next/server";
import {
  getSpotifyAccessToken,
  SpotifyAuthError,
} from "@/app/api/spotify/helpers";

export async function GET() {
  try {
    const token = await getSpotifyAccessToken();
    const res = await fetch(
      "https://api.spotify.com/v1/me/player/currently-playing",
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );
    if (res.status === 204) return NextResponse.json({ isPlaying: false });
    if (!res.ok)
      return new NextResponse(`Spotify API error: ${res.status}`, {
        status: res.status,
      });
    const data = await res.json();
    return NextResponse.json(data);
  } catch (e: unknown) {
    if (e instanceof SpotifyAuthError) {
      return NextResponse.json(
        { error: e.message },
        { status: e.status ?? 401 }
      );
    }
    return new NextResponse(String(e), { status: 500 });
  }
}
