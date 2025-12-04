// Google Maps API utilities
export interface Location {
  lat: number;
  lng: number;
}

export interface RouteStep {
  instruction: string;
  distance: string;
  duration: string;
}

export interface NavigationData {
  currentLocation: Location;
  destination: Location;
  nextStep: RouteStep;
  eta: string;
  distance: string;
  isNavigating: boolean;
}

// Google Maps API response types
interface GoogleMapsRoute {
  legs: Array<{
    start_location: Location;
    end_location: Location;
    steps: Array<{
      html_instructions: string;
      distance: { text: string; value: number };
      duration: { text: string; value: number };
    }>;
    distance: { text: string; value: number };
    duration: { text: string; value: number };
  }>;
}

interface GoogleMapsDirectionsResponse {
  routes: GoogleMapsRoute[];
  status: string;
}

export function getEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing required env var: ${name}`);
  return value;
}

// Get current location using browser geolocation
export async function getCurrentLocation(): Promise<Location> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("Geolocation is not supported"));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
      },
      (error) => {
        reject(new Error(`Geolocation error: ${error.message}`));
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000,
      }
    );
  });
}

// Get directions from Google Maps API
export async function getDirections(
  origin: Location,
  destination: Location
): Promise<GoogleMapsDirectionsResponse> {
  const apiKey = getEnv("GOOGLE_MAPS_API_KEY");
  const url = `https://maps.googleapis.com/maps/api/directions/json?origin=${origin.lat},${origin.lng}&destination=${destination.lat},${destination.lng}&key=${apiKey}`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Google Maps API error: ${response.status}`);
  }

  return response.json();
}

// Get reverse geocoding (coordinates to address)
export async function reverseGeocode(location: Location): Promise<string> {
  const apiKey = getEnv("GOOGLE_MAPS_API_KEY");
  const url = `https://maps.googleapis.com/maps/api/geocode/json?latlng=${location.lat},${location.lng}&key=${apiKey}`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Google Maps API error: ${response.status}`);
  }

  const data = await response.json();
  return data.results[0]?.formatted_address || "Unknown location";
}

// Parse Google Maps directions response
export function parseDirectionsResponse(data: GoogleMapsDirectionsResponse): NavigationData | null {
  // Check if the response has routes and is successful
  if (!data.routes || !data.routes.length || data.routes.length === 0) {
    return null;
  }

  const route = data.routes[0];
  if (!route.legs || !route.legs.length) {
    return null;
  }

  const leg = route.legs[0];
  if (!leg.steps || !leg.steps.length) {
    return null;
  }

  const step = leg.steps[0];

  return {
    currentLocation: {
      lat: leg.start_location.lat,
      lng: leg.start_location.lng,
    },
    destination: {
      lat: leg.end_location.lat,
      lng: leg.end_location.lng,
    },
    nextStep: {
      instruction: step.html_instructions.replace(/<[^>]*>/g, ""), // Strip HTML tags
      distance: step.distance.text,
      duration: step.duration.text,
    },
    eta: leg.duration.text,
    distance: leg.distance.text,
    isNavigating: true,
  };
}
