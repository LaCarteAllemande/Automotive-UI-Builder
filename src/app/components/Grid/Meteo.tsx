"use client";

import React, { useEffect, useState, useMemo } from "react";
import { ComponentInterface } from "../models/ComponentInterface";

export const MeteorologicalComponent: React.FC<ComponentInterface> = ({ span }) => {
  const [temp, setTemp] = useState<number | null>(null);
  const [humidity, setHumidity] = useState<number | null>(null);
  const [wind, setWind] = useState<number | null>(null);
  const [condition, setCondition] = useState<string>("Loading...");
  const [loading, setLoading] = useState(true);

  const compact = useMemo(() => span?.height === 1, [span]);

  useEffect(() => {
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        try {
          const { latitude, longitude } = coords;

          const res = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true&hourly=relative_humidity_2m`
          );

          const data = await res.json();
          const current = data.current_weather;
          const humidityVal = data.hourly.relative_humidity_2m[0];

          setTemp(current.temperature);
          setWind(current.windspeed);
          setHumidity(humidityVal);
          setCondition(mapWeatherCode(current.weathercode));
        } catch (err) {
          console.error("Weather fetch error:", err);
          setCondition("Unavailable");
        }

        setLoading(false);
      },
      () => {
        setCondition("Location Denied");
        setLoading(false);
      }
    );
  }, []);

  function mapWeatherCode(code: number): string {
    const map: Record<number, string> = {
      0: "Clear",
      1: "Mostly Clear",
      2: "Partly Cloudy",
      3: "Overcast",
      45: "Foggy",
      48: "Rime Fog",
      51: "Light Drizzle",
      61: "Rain",
      71: "Snow",
      80: "Showers",
    };
    return map[code] ?? "Weather";
  }

  return (
    <div
      className="
        h-full p-3 rounded-xl 
        bg-gradient-to-b from-black/20 via-slate-900/20 to-slate-950/20 
        text-white select-none 
        shadow-[0_0_20px_rgba(0,180,255,0.05)]
        border border-white/10
        relative overflow-hidden
      "
    >
      {/* Background grid */}
      <div
        className="absolute inset-0 opacity-[0.08] pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(#fff 0.5px,transparent 1px),linear-gradient(90deg,#fff 1px,transparent 0.5px)",
          backgroundSize: "34px 34px",
        }}
      />
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="text-xs tracking-widest text-white/70">WEATHER</div>
        <div className="text-base font-light text-cyan-300">
          {loading || temp === null ? "--°C" : `${temp}°C`}
        </div>
      </div>

      {/* FULL MODE (normal height) */}
      {!compact && (
        <div className="relative flex flex-col h-full z-10">



          {/* Icon */}
          <div className="flex-1 flex flex-col items-center justify-center">
            <svg
              className="w-16 h-16 mb-2"
              viewBox="0 0 64 64"
              fill="none"
              stroke="white"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="42" cy="18" r="6" stroke="rgba(0,200,255,0.8)" />
              <path
                d="M22 38c0-5 4-9 9-9h1c7 0 13 6 13 13s-6 13-13 13H22c-5 0-9-4-9-9s4-8 9-8z"
                stroke="rgba(255,255,255,0.85)"
              />
            </svg>

            {/* Sparkline */}
            <svg className="w-28 h-8 opacity-90" viewBox="0 0 100 30" preserveAspectRatio="none">
              <polyline
                fill="none"
                stroke="rgba(0,180,255,0.7)"
                strokeWidth="2"
                strokeLinecap="round"
                points="0,18 20,12 40,14 60,8 80,10 100,6"
              />
            </svg>
          </div>

          {/* Footer */}
          <div className="mt-3 grid grid-cols-2 gap-3 text-xs">

            <div className="flex flex-col">
              <span className="text-white/50">Condition</span>
              <span className="text-sm text-cyan-300">
                {loading ? "Loading..." : condition}
              </span>
            </div>

            <div className="flex flex-col text-right">
              <span className="text-white/50">Humidity</span>
              <span className="text-sm text-cyan-300">
                {humidity === null ? "--" : `${humidity}%`}
              </span>
            </div>

            {/* Wind */}
            <div className="col-span-2 flex items-center justify-between mt-1 text-xs">
              <div className="flex items-center gap-2 text-white/70">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.4">
                  <path d="M3 12h3l3 9 4-18 3 9h4" />
                </svg>
                <span>Wind</span>
              </div>

              <div className="text-sm text-cyan-300">
                {wind === null ? "--" : `${wind} km/h`}
              </div>
            </div>

          </div>

        </div>
      )}

      {/* COMPACT MODE */}
      {compact && (
        <div className="relative flex  h-full items-center justify-around z-10 px-1 ">
          <div className="flex items-center justify-center  h-full">
                      {/* Mini icon */}
          <svg
            className="w-28 h-28 opacity-90"
            viewBox="0 0 64 64"
            fill="none"
            stroke="white"
            strokeWidth="1.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="42" cy="18" r="6" stroke="rgba(0,200,255,0.8)" />
            <path
              d="M22 38c0-5 4-9 9-9h1c7 0 13 6 13 13s-6 13-13 13H22c-5 0-9-4-9-9s4-8 9-8z"
              stroke="rgba(255,255,255,0.85)"
            />
          </svg>
          </div>


          {/* Compact info strip */}
          <div className="col-span-2  h-full flex flex-col   justify-center items-center  ml-8">

            <div className="flex flex-col text-left w-full">
              <span className="text-white/40">Temp</span>
              <span className="text-cyan-300 ml-2">{temp ?? "--"}°C</span>
            </div>

            <div className="flex flex-col text-left  w-full">
              <span className="text-white/40">Hum</span>
              <span className="text-cyan-300 ml-2">{humidity ?? "--"}%</span>
            </div>

            <div className="flex flex-col text-left  w-full">
              <span className="text-white/40">Wind</span>
              <span className="text-cyan-300 ml-2">{wind ?? "--"} km/h</span>
            </div>

          </div>

        </div>
      )}
    </div>
  );
};
