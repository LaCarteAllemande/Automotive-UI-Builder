import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { refreshAccessToken } from "@/app/utils/spotifyAuth";

async function getAccessToken() {
  const store = await cookies();
  const access = store.get("spotify_access_token")?.value;
  const expiresAtStr = store.get("spotify_access_expires")?.value;
  const refresh = store.get("spotify_refresh_token")?.value;
  const expiresAt = expiresAtStr ? Number(expiresAtStr) : 0;

  if (access && Date.now() < expiresAt) return access;
  if (!refresh) throw new Error("Missing refresh token");

  const refreshed = await refreshAccessToken(refresh);
  store.set("spotify_access_token", refreshed.access_token, {
    httpOnly: true,
    sameSite: "lax",
    secure: true,
    path: "/",
    maxAge: refreshed.expires_in,
  });
  const newExpires = Date.now() + refreshed.expires_in * 1000 - 60_000;
  store.set("spotify_access_expires", String(newExpires), {
    httpOnly: true,
    sameSite: "lax",
    secure: true,
    path: "/",
    maxAge: refreshed.expires_in,
  });
  if (refreshed.refresh_token) {
    store.set("spotify_refresh_token", refreshed.refresh_token, {
      httpOnly: true,
      sameSite: "lax",
      secure: true,
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
  }
  return refreshed.access_token;
}

export async function GET() {
  try {
    const token = await getAccessToken();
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
    return new NextResponse(String(e), { status: 500 });
  }
}
