export interface Location {
  lat: number;
  lng: number;
}

export interface WeatherData {
  temp: number;
  feelsLike: number;
  condition: string;
  description: string;
  humidity: number;
  windSpeed: number;
  windDirection: number;
  pressure: number;
  visibility: number;
  icon: string;
  city: string;
  country: string;
}

export function getEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing environment variable: ${name}`);
  }
  return value;
}

export async function getWeatherByLocation(location: Location): Promise<WeatherData> {
  const apiKey = getEnv("OPENWEATHER_API_KEY");
  const url = `https://api.openweathermap.org/data/2.5/weather?lat=${location.lat}&lon=${location.lng}&units=metric&appid=${apiKey}`;
  
  const response = await fetch(url);
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(`OpenWeather API error: ${errorData.message || response.statusText}`);
  }
  
  const data = await response.json();
  
  return {
    temp: Math.round(data.main.temp),
    feelsLike: Math.round(data.main.feels_like),
    condition: data.weather[0].main,
    description: data.weather[0].description,
    humidity: data.main.humidity,
    windSpeed: Math.round(data.wind.speed * 3.6), // Convert m/s to km/h
    windDirection: data.wind.deg || 0,
    pressure: data.main.pressure,
    visibility: data.visibility ? Math.round(data.visibility / 1000) : 0, // Convert to km
    icon: data.weather[0].icon,
    city: data.name,
    country: data.sys.country,
  };
}
