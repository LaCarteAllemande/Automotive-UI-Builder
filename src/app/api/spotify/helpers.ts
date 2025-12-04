import { cookies } from "next/headers";
import { refreshAccessToken } from "@/app/utils/spotifyAuth";

const isProduction = process.env.NODE_ENV === "production";

export class SpotifyAuthError extends Error {
  status: number;

  constructor(message: string, status = 401) {
    super(message);
    this.name = "SpotifyAuthError";
    this.status = status;
  }
}

export async function getSpotifyAccessToken() {
  const store = await cookies();
  const access = store.get("spotify_access_token")?.value;
  const expiresAtStr = store.get("spotify_access_expires")?.value;
  const refresh = store.get("spotify_refresh_token")?.value;
  const expiresAt = expiresAtStr ? Number(expiresAtStr) : 0;

  if (access && Date.now() < expiresAt) return access;
  if (!refresh) {
    throw new SpotifyAuthError("Missing refresh token", 401);
  }

  const refreshed = await refreshAccessToken(refresh);

  store.set("spotify_access_token", refreshed.access_token, {
    httpOnly: true,
    sameSite: "lax",
    secure: isProduction,
    path: "/",
    maxAge: refreshed.expires_in,
  });

  const newExpires = Date.now() + refreshed.expires_in * 1000 - 60_000;
  store.set("spotify_access_expires", String(newExpires), {
    httpOnly: true,
    sameSite: "lax",
    secure: isProduction,
    path: "/",
    maxAge: refreshed.expires_in,
  });

  if (refreshed.refresh_token) {
    store.set("spotify_refresh_token", refreshed.refresh_token, {
      httpOnly: true,
      sameSite: "lax",
      secure: isProduction,
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
  }

  return refreshed.access_token;
}

