import { NextResponse } from "next/server";
import { getWeatherByLocation } from "@/app/utils/weather";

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
    const weatherData = await getWeatherByLocation({
      lat: parseFloat(lat),
      lng: parseFloat(lng),
    });

    return NextResponse.json(weatherData);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to fetch weather" },
      { status: 500 }
    );
  }
}
