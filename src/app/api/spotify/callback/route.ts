import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { exchangeCodeForTokens, getEnv } from "@/app/utils/spotifyAuth";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const error = searchParams.get("error");

  if (error) {
    return new NextResponse(`Spotify auth error: ${error}`, { status: 400 });
  }

  if (!code || !state) {
    return new NextResponse("Missing code or state", { status: 400 });
  }

  const cookieStore = await cookies();
  const storedState = cookieStore.get("spotify_oauth_state")?.value;
  const verifier = cookieStore.get("spotify_pkce_verifier")?.value;
  if (!storedState || state !== storedState || !verifier) {
    return new NextResponse("Invalid state or missing verifier", {
      status: 400,
    });
  }

  try {
    const tokens = await exchangeCodeForTokens(code, verifier);
    const expiresAt = Date.now() + tokens.expires_in * 1000 - 60_000; // 1 min leeway
    const isProduction = process.env.NODE_ENV === "production";

    cookieStore.set("spotify_access_token", tokens.access_token, {
      httpOnly: true,
      sameSite: "lax",
      secure: isProduction,
      path: "/",
      maxAge: tokens.expires_in,
    });
    if (tokens.refresh_token) {
      cookieStore.set("spotify_refresh_token", tokens.refresh_token, {
        httpOnly: true,
        sameSite: "lax",
        secure: isProduction,
        path: "/",
        maxAge: 60 * 60 * 24 * 30,
      });
    }
    cookieStore.set("spotify_access_expires", String(expiresAt), {
      httpOnly: true,
      sameSite: "lax",
      secure: isProduction,
      path: "/",
      maxAge: tokens.expires_in,
    });

    // Clear temp cookies
    cookieStore.delete("spotify_oauth_state");
    cookieStore.delete("spotify_pkce_verifier");

    const postLoginRedirect = getEnv("SPOTIFY_POST_LOGIN_REDIRECT") || "/";
    return NextResponse.redirect(new URL(postLoginRedirect, request.url));
  } catch (e: unknown) {
    return new NextResponse(`Token exchange failed: ${e}`, { status: 500 });
  }
}
