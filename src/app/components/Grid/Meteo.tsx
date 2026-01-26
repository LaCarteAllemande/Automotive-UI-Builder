"use client";

import React, { useState, useEffect, useRef } from "react";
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

const getWeatherIcon = (icon: string): React.ReactNode => {
  // Map OpenWeather icon codes to SVG icons
  if (icon.includes("01")) {
    // Clear sky
    return (
      <svg
        className="w-16 h-16"
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <circle cx="32" cy="32" r="12" fill="rgba(255,255,255,0.95)" />
        <circle cx="32" cy="32" r="10" fill="rgba(255,220,0,0.8)" />
      </svg>
    );
  } else if (
    icon.includes("02") ||
    icon.includes("03") ||
    icon.includes("04")
  ) {
    // Clouds
    return (
      <svg
        className="w-16 h-16"
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <g fill="white" opacity="0.95">
          {icon.includes("02") && (
            <circle cx="50" cy="20" r="6" fill="rgba(255,255,255,0.95)" />
          )}
          <path
            d="M20 36a8 8 0 0 1 8-8h1a12 12 0 1 1 0 24H20a8 8 0 0 1 0-16z"
            fill="rgba(255,255,255,0.9)"
          />
        </g>
      </svg>
    );
  } else if (icon.includes("09") || icon.includes("10")) {
    // Rain
    return (
      <svg
        className="w-16 h-16"
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <g fill="white" opacity="0.95">
          <path
            d="M20 36a8 8 0 0 1 8-8h1a12 12 0 1 1 0 24H20a8 8 0 0 1 0-16z"
            fill="rgba(255,255,255,0.9)"
          />
        </g>
        <g
          stroke="rgba(173,216,230,0.8)"
          strokeWidth="1.5"
          strokeLinecap="round"
        >
          <line x1="28" y1="44" x2="28" y2="50" />
          <line x1="36" y1="44" x2="36" y2="50" />
          <line x1="44" y1="44" x2="44" y2="50" />
        </g>
      </svg>
    );
  } else if (icon.includes("11")) {
    // Thunderstorm
    return (
      <svg
        className="w-16 h-16"
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <g fill="white" opacity="0.95">
          <path
            d="M20 36a8 8 0 0 1 8-8h1a12 12 0 1 1 0 24H20a8 8 0 0 1 0-16z"
            fill="rgba(255,255,255,0.9)"
          />
        </g>
        <path
          d="M32 38 L38 44 L34 44 L36 52 L28 44 L32 44 Z"
          fill="rgba(255,255,0,0.9)"
        />
      </svg>
    );
  } else if (icon.includes("13")) {
    // Snow
    return (
      <svg
        className="w-16 h-16"
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <g fill="white" opacity="0.95">
          <path
            d="M20 36a8 8 0 0 1 8-8h1a12 12 0 1 1 0 24H20a8 8 0 0 1 0-16z"
            fill="rgba(255,255,255,0.9)"
          />
        </g>
        <circle cx="28" cy="48" r="2" fill="rgba(255,255,255,0.9)" />
        <circle cx="36" cy="48" r="2" fill="rgba(255,255,255,0.9)" />
        <circle cx="44" cy="48" r="2" fill="rgba(255,255,255,0.9)" />
      </svg>
    );
  } else if (icon.includes("50")) {
    // Mist/Fog
    return (
      <svg
        className="w-16 h-16"
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <g fill="white" opacity="0.6">
          <ellipse cx="20" cy="36" rx="12" ry="6" />
          <ellipse cx="32" cy="40" rx="10" ry="5" />
          <ellipse cx="44" cy="36" rx="8" ry="4" />
        </g>
      </svg>
    );
  } else {
    // Default cloud
    return (
      <svg
        className="w-16 h-16"
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <g fill="white" opacity="0.95">
          <path
            d="M20 36a8 8 0 0 1 8-8h1a12 12 0 1 1 0 24H20a8 8 0 0 1 0-16z"
            fill="rgba(255,255,255,0.9)"
          />
        </g>
      </svg>
    );
  }
};

export const MeteorologicalComponent: React.FC<ComponentInterface> = ({
  span,
}) => {
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showLoadingSpinner, setShowLoadingSpinner] = useState(false);
  const loadingTimeoutRef = React.useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    let mounted = true;

    const fetchWeatherData = async () => {
      try {
        // Show loading spinner if operation takes more than 2 seconds
        // Principle: Provide quick responses
        const loadingTimeout = setTimeout(() => {
          if (mounted) setShowLoadingSpinner(true);
        }, 2000);

        // Get current location
        const position = await new Promise<GeolocationPosition>(
          (resolve, reject) => {
            navigator.geolocation.getCurrentPosition(resolve, reject, {
              enableHighAccuracy: true,
              timeout: 10000,
              maximumAge: 30000, // Reduced for more current data
            });
          },
        );

        const location = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };

        const response = await fetch(
          `/api/weather?lat=${location.lat}&lng=${location.lng}`,
        );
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

        clearTimeout(loadingTimeout);
        if (mounted) setShowLoadingSpinner(false);
      } catch (err) {
        if (mounted) {
          setError(
            err instanceof Error ? err.message : "Failed to get location",
          );
          setShowLoadingSpinner(false);
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchWeatherData();

    // Update every 5 minutes - Principle: Provide timely, accurate information
    const interval = setInterval(fetchWeatherData, 300000);

    return () => {
      mounted = false;
      clearInterval(interval);
      if (loadingTimeoutRef.current) {
        clearTimeout(loadingTimeoutRef.current);
      }
    };
  }, []);

  const formatCondition = (condition: string) => {
    return condition
      .split(" ")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(" ");
  };

  const isSmall = span?.height === 1;

  return (
    <div
      className={`
        h-full w-full rounded-2xl
        flex flex-col
        border border-cyan-200/10 dark:border-cyan-200/10 border-cyan-600/30
        shadow-[0_0_25px_rgba(0,255,255,0.05)] dark:shadow-[0_0_25px_rgba(0,255,255,0.05)] shadow-cyan-500/10
        bg-gradient-to-b from-white via-cyan-50/50 to-white dark:from-black dark:via-[#020617] dark:to-black
        text-cyan-700 dark:text-cyan-300
        select-none relative group
        ${isSmall ? "p-3" : "p-4"}
      `}
      aria-label="Weather Component"
      style={{
        gridColumnEnd: span ? `span ${span.width}` : undefined,
        gridRowEnd: span ? `span ${span.height}` : undefined,
      }}
    >
      <div className="flex flex-col h-full">
        {/* Header - Principle: Keep information glanceable */}
        <div className={`flex items-center ${isSmall ? "mb-1" : "mb-2"}`}>
          <div className="flex items-center space-x-2">
            <div
              className={`w-2 h-2 rounded-full ${loading ? "bg-yellow-500 dark:bg-yellow-400" : error ? "bg-red-500 dark:bg-red-400" : "bg-cyan-600 dark:bg-cyan-400"} shadow-[0_0_4px_rgba(0,255,255,0.5)] dark:shadow-[0_0_4px_rgba(0,255,255,0.5)]`}
            ></div>
            <span
              className={`${isSmall ? "text-xs" : "text-sm"} font-bold text-cyan-700 dark:text-cyan-300 tracking-wider`}
            >
              WEATHER
            </span>
          </div>
        </div>

        {/* Main content - Principle: Convey tasks & states at a glance */}
        <div className="flex-1 flex flex-col justify-center items-center">
          {loading ? (
            <div className="text-center">
              {showLoadingSpinner && (
                <div className="mb-2">
                  <div className="inline-block w-6 h-6 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin"></div>
                </div>
              )}
              <div
                className={`${isSmall ? "text-xs" : "text-sm"} text-cyan-700/70 dark:text-cyan-300/60`}
              >
                Loading weather...
              </div>
            </div>
          ) : error ? (
            <div className="text-center">
              <div
                className={`${isSmall ? "text-sm" : "text-base"} font-bold text-red-400/80`}
              >
                Error
              </div>
              <div
                className={`${isSmall ? "text-[10px]" : "text-xs"} text-red-400/60 mt-1`}
              >
                {error}
              </div>
            </div>
          ) : weatherData ? (
            <>
              <div
                className={`${isSmall ? "text-2xl" : "auto-text-primary"} font-bold font-[Digital-7] text-cyan-800 dark:text-cyan-300 mb-2 tracking-wider`}
              >
                {weatherData.temp}°C
              </div>

              {/* Weather icon */}
              <div className={isSmall ? "mb-1" : "mb-2"}>
                {getWeatherIcon(weatherData.icon)}
              </div>

              <div
                className={`${isSmall ? "text-base" : "auto-text-secondary"} font-semibold text-cyan-800/90 dark:text-cyan-300/80 mb-1 tracking-wider`}
              >
                {formatCondition(weatherData.description)}
              </div>

              {/* Location - Tertiary info */}
              <div className="text-sm text-cyan-700/70 dark:text-cyan-300/60">
                {weatherData.city}, {weatherData.country}
              </div>
            </>
          ) : null}
        </div>

        {/* footer stats */}
        {weatherData && !isSmall && (
          <div
            className={`mt-3 grid grid-cols-2 gap-2 ${isSmall ? "text-[10px]" : "text-xs"}`}
          >
            <div className="flex flex-col">
              <span className="text-cyan-700/70 dark:text-cyan-300/60">
                Condition
              </span>
              <span
                className={`font-medium ${isSmall ? "text-xs" : "text-sm"} text-cyan-800 dark:text-cyan-300`}
              >
                {formatCondition(weatherData.condition)}
              </span>
            </div>
            <div className="flex flex-col text-right">
              <span className="text-cyan-700/70 dark:text-cyan-300/60">
                Humidity
              </span>
              <span
                className={`font-medium ${isSmall ? "text-xs" : "text-sm"} text-cyan-800 dark:text-cyan-300 font-[Digital-7]`}
              >
                {weatherData.humidity}%
              </span>
            </div>

            <div className="col-span-2 mt-1 flex items-center justify-between text-cyan-800/90 dark:text-cyan-300/80">
              <div className="flex items-center gap-2">
                <svg
                  className="w-4 h-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M3 12h3l3 9 4-18 3 9h4" />
                </svg>
                <span>Wind</span>
              </div>
              <div className="font-medium font-[Digital-7]">
                {weatherData.windSpeed} km/h
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
