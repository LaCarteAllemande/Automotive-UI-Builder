import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  buildAuthUrl,
  generateCodeChallenge,
  generateCodeVerifier,
} from "@/app/utils/spotifyAuth";

export async function GET() {
  const state = Math.random().toString(36).slice(2);
  const verifier = generateCodeVerifier();
  const challenge = await generateCodeChallenge(verifier);
  const isProduction = process.env.NODE_ENV === "production";

  const cookieStore = await cookies();
  cookieStore.set("spotify_pkce_verifier", verifier, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: isProduction,
    maxAge: 600,
  });
  cookieStore.set("spotify_oauth_state", state, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: isProduction,
    maxAge: 600,
  });

  const url = buildAuthUrl({ state, codeChallenge: challenge });
  return NextResponse.redirect(url);
}
