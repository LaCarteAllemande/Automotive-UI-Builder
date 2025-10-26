import { NextResponse } from "next/server";
import { reverseGeocode } from "@/app/utils/googleMaps";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const lat = searchParams.get("lat");
  const lng = searchParams.get("lng");

  if (!lat || !lng) {
    return NextResponse.json(
      { error: "Missing required parameters: lat, lng" },
      { status: 400 }
    );
  }

  try {
    const address = await reverseGeocode({
      lat: parseFloat(lat),
      lng: parseFloat(lng),
    });

    return NextResponse.json({ address });
  } catch (error) {
    return NextResponse.json(
      { error: `Failed to reverse geocode: ${error}` },
      { status: 500 }
    );
  }
}
