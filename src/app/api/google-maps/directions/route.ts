import { NextResponse } from "next/server";
import { getDirections, parseDirectionsResponse } from "@/app/utils/googleMaps";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const originLat = searchParams.get("originLat");
  const originLng = searchParams.get("originLng");
  const destLat = searchParams.get("destLat");
  const destLng = searchParams.get("destLng");

  if (!originLat || !originLng || !destLat || !destLng) {
    return NextResponse.json(
      {
        error:
          "Missing required parameters: originLat, originLng, destLat, destLng",
      },
      { status: 400 }
    );
  }

  try {
    const directions = await getDirections(
      { lat: parseFloat(originLat), lng: parseFloat(originLng) },
      { lat: parseFloat(destLat), lng: parseFloat(destLng) }
    );

    const navigationData = parseDirectionsResponse(directions);

    if (!navigationData) {
      return NextResponse.json({ error: "No route found" }, { status: 404 });
    }

    return NextResponse.json(navigationData);
  } catch (error) {
    return NextResponse.json(
      { error: `Failed to get directions: ${error}` },
      { status: 500 }
    );
  }
}
