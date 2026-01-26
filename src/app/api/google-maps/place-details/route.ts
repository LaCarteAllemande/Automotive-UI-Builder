import { NextResponse } from "next/server";
import { getEnv } from "@/app/utils/googleMaps";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const placeId = searchParams.get("placeId");

  if (!placeId) {
    return NextResponse.json(
      { error: "Missing required parameter: placeId" },
      { status: 400 }
    );
  }

  try {
    const apiKey = getEnv("GOOGLE_MAPS_API_KEY");
    const url = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${encodeURIComponent(
      placeId
    )}&fields=formatted_address,geometry&key=${apiKey}`;

    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Google Maps API error: ${response.status}`);
    }

    const data = await response.json();

    if (data.status !== "OK" || !data.result) {
      return NextResponse.json(
        { error: "Place not found" },
        { status: 404 }
      );
    }

    const result = data.result;
    return NextResponse.json({
      address: result.formatted_address,
      location: {
        lat: result.geometry.location.lat,
        lng: result.geometry.location.lng,
      },
    });
  } catch (error) {
    return NextResponse.json(
      { error: `Failed to get place details: ${error}` },
      { status: 500 }
    );
  }
}

