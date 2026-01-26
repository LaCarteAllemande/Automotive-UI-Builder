import { NextResponse } from "next/server";
import { getEnv } from "@/app/utils/googleMaps";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const input = searchParams.get("input");

  if (!input) {
    return NextResponse.json(
      { error: "Missing required parameter: input" },
      { status: 400 }
    );
  }

  try {
    const apiKey = getEnv("GOOGLE_MAPS_API_KEY");
    const url = `https://maps.googleapis.com/maps/api/place/autocomplete/json?input=${encodeURIComponent(
      input
    )}&key=${apiKey}`;

    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Google Maps API error: ${response.status}`);
    }

    const data = await response.json();

    if (data.status !== "OK" && data.status !== "ZERO_RESULTS") {
      return NextResponse.json(
        { error: `Places API error: ${data.status}` },
        { status: 400 }
      );
    }

    // Map predictions to a simpler format
    interface GooglePrediction {
      description: string;
      place_id: string;
      structured_formatting?: {
        main_text?: string;
        secondary_text?: string;
      };
    }
    const suggestions = (data.predictions || []).map((prediction: GooglePrediction) => ({
      description: prediction.description,
      placeId: prediction.place_id,
      mainText: prediction.structured_formatting?.main_text || prediction.description,
      secondaryText: prediction.structured_formatting?.secondary_text || "",
    }));

    return NextResponse.json({ suggestions });
  } catch (error) {
    return NextResponse.json(
      { error: `Failed to get autocomplete suggestions: ${error}` },
      { status: 500 }
    );
  }
}

