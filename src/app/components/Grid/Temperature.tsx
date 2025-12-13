"use client";

import React, { useEffect, useState, useRef } from "react";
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

    const [showLoadingSpinner, setShowLoadingSpinner] = useState(false);
    const loadingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

    // Show loading spinner if operation takes more than 2 seconds
    // Principle: Provide quick responses
    useEffect(() => {
        if (loading) {
            const timeout = setTimeout(() => {
                setShowLoadingSpinner(true);
            }, 2000);
            loadingTimeoutRef.current = timeout;
            return () => {
                if (loadingTimeoutRef.current) {
                    clearTimeout(loadingTimeoutRef.current);
                }
            };
        } else {
            setShowLoadingSpinner(false);
        }
    }, [loading]);

    return (
        <div
            className={`
                flex flex-col items-center justify-center w-full h-full rounded-2xl
                border border-cyan-200/10 dark:border-cyan-200/10 border-cyan-600/30
                shadow-[0_0_25px_rgba(0,255,255,0.05)] dark:shadow-[0_0_25px_rgba(0,255,255,0.05)] shadow-cyan-500/10
                bg-gradient-to-b from-white via-cyan-50/50 to-white dark:from-black dark:via-[#020617] dark:to-black
                ${isSmall ? "p-3" : "p-4"}
            `}
        >
            {/* Header - Principle: Keep information glanceable */}
            <div className="flex items-center mb-2 w-full">
                <div className="flex items-center space-x-2">
                    <div className={`w-2 h-2 rounded-full ${loading ? 'bg-yellow-500 dark:bg-yellow-400' : error ? 'bg-red-500 dark:bg-red-400' : 'bg-cyan-600 dark:bg-cyan-400'} shadow-[0_0_4px_rgba(0,255,255,0.5)] dark:shadow-[0_0_4px_rgba(0,255,255,0.5)]`}></div>
                    <span className={`${isSmall ? "text-xs" : "text-sm"} font-bold text-cyan-700 dark:text-cyan-300 tracking-wider`}>TEMPERATURE</span>
                </div>
            </div>
            <div
                className="relative w-full h-full flex items-center justify-center"
            >
                {loading ? (
                    <div className="text-center">
                        {showLoadingSpinner && (
                            <div className="mb-2">
                                <div className="inline-block w-6 h-6 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin"></div>
                            </div>
                        )}
                        <div className={`${isSmall ? "text-xs" : "text-sm"} text-cyan-700/70 dark:text-cyan-300/60`}>Loading...</div>
                    </div>
                ) : error ? (
                    <div className="text-center">
                        <div className={`${isSmall ? "text-sm" : "text-base"} font-bold text-red-400/80`}>Error</div>
                        <div className={`${isSmall ? "text-[10px]" : "text-xs"} text-red-400/60 mt-1`}>{error}</div>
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

                        {/* Temperature value - Principle: Convey tasks & states at a glance, readable in 2 seconds */}
                        <div
                            className="absolute bottom-3 text-center text-cyan-800 dark:text-cyan-300 font-bold"
                            style={{
                                fontFamily: "Digital-7, monospace",
                                fontSize: isSmall ? 24 : 36,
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
