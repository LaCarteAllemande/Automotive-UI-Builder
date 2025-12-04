import { NextResponse } from "next/server";
import { getEnv } from "@/app/utils/googleMaps";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const address = searchParams.get("address");

  if (!address) {
    return NextResponse.json(
      { error: "Missing required parameter: address" },
      { status: 400 }
    );
  }

  try {
    const apiKey = getEnv("GOOGLE_MAPS_API_KEY");
    const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(
      address
    )}&key=${apiKey}`;

    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Google Maps API error: ${response.status}`);
    }

    const data = await response.json();

    if (data.status !== "OK" || !data.results.length) {
      return NextResponse.json({ error: "Address not found" }, { status: 404 });
    }

    const result = data.results[0];
    return NextResponse.json({
      address: result.formatted_address,
      location: {
        lat: result.geometry.location.lat,
        lng: result.geometry.location.lng,
      },
    });
  } catch (error) {
    return NextResponse.json(
      { error: `Failed to geocode address: ${error}` },
      { status: 500 }
    );
  }
}
