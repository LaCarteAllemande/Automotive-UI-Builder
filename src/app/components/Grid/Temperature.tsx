"use client";

import React, { useEffect, useState } from "react";
import { ComponentInterface } from "../models/ComponentInterface";

interface WeatherData {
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

interface TemperatureGaugeProps extends ComponentInterface {
    minTemp?: number;
    maxTemp?: number;
}

export const Temperature: React.FC<TemperatureGaugeProps> = ({
    span,
    minTemp = -20,
    maxTemp = 50,
}) => {
    const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let mounted = true;

        const fetchWeatherData = async () => {
            try {
                // Get current location
                const position = await new Promise<GeolocationPosition>((resolve, reject) => {
                    navigator.geolocation.getCurrentPosition(resolve, reject, {
                        enableHighAccuracy: true,
                        timeout: 10000,
                        maximumAge: 60000,
                    });
                });

                const location = {
                    lat: position.coords.latitude,
                    lng: position.coords.longitude,
                };

                // Fetch weather data
                const response = await fetch(`/api/weather?lat=${location.lat}&lng=${location.lng}`);
                const data = await response.json();

                if (response.ok) {
                    if (mounted) {
                        setWeatherData(data);
                        setError(null);
                    }
                } else {
                    if (mounted) {
                        setError(data.error || "Failed to fetch weather");
                    }
                }
            } catch (err) {
                if (mounted) {
                    setError(err instanceof Error ? err.message : "Failed to get location");
                }
            } finally {
                if (mounted) setLoading(false);
            }
        };

        fetchWeatherData();

        // Update every 5 minutes
        const interval = setInterval(fetchWeatherData, 300000);

        return () => {
            mounted = false;
            clearInterval(interval);
        };
    }, []);

    const isSmall = span?.width === 1;
    const temp = weatherData?.temp ?? 20; // Use weather data or default

    // Map temperature to fill %
    const fillPercent = ((temp - minTemp) / (maxTemp - minTemp)) * 100;

    return (
        <div
            className={`
                flex items-center justify-center w-full h-full rounded-2xl
                border border-cyan-200/10 dark:border-cyan-200/10 border-cyan-600/30
                shadow-[0_0_25px_rgba(0,255,255,0.05)] dark:shadow-[0_0_25px_rgba(0,255,255,0.05)] shadow-cyan-500/10
                bg-gradient-to-b from-white via-cyan-50/50 to-white dark:from-black dark:via-[#020617] dark:to-black
            `}
        >
            <div
                className="relative w-full h-full flex items-center justify-center"
            >
                {loading ? (
                    <div className="text-center">
                        <div className={`${isSmall ? "text-xs" : "text-sm"} text-cyan-700/70 dark:text-cyan-300/60`}>Loading...</div>
                    </div>
                ) : error ? (
                    <div className="text-center">
                        <div className={`${isSmall ? "text-xs" : "text-sm"} text-red-600/90 dark:text-red-400/80`}>Error</div>
                        <div className={`${isSmall ? "text-[10px]" : "text-xs"} text-red-600/70 dark:text-red-400/60 mt-1`}>{error}</div>
                    </div>
                ) : (
                    <>
                        {/* Temperature tube */}
                        <div
                            className={`${span?.height === 2 ? "w-2/5" : "w-1/5"} relative h-4/5 rounded-full overflow-hidden border border-cyan-400/40 dark:border-cyan-200/20 shadow-[0_0_15px_rgba(0,255,255,0.1)] dark:shadow-[0_0_15px_rgba(0,255,255,0.1)]`}
                        >
                            {/* fill level */}
                            <div
                                className={
                                    "absolute bottom-0 left-0 w-full border-t transition-all duration-1000 " +
                                    (temp < 0
                                        ? "bg-cyan-500/30 dark:bg-cyan-500/20"
                                        : temp < 25
                                            ? "bg-cyan-500/50 dark:bg-cyan-500/40"
                                            : "bg-cyan-600/70 dark:bg-cyan-500/60")
                                }
                                style={{
                                    height: `${fillPercent}%`,
                                    transition: "height 1.2s ease-out, background 0.6s ease",
                                }}
                            />
                        </div>

                        {/* Temperature value */}
                        <div
                            className="absolute bottom-3 text-center text-cyan-800 dark:text-cyan-300"
                            style={{
                                fontFamily: "Digital-7, monospace",
                                fontSize: isSmall ? 18 : 28,
                                letterSpacing: "2px",
                                textShadow: "0 0 8px rgba(0,255,255,0.5)",
                            }}
                        >
                            {temp.toFixed(1)}°C
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};
