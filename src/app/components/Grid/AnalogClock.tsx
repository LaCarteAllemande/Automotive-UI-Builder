"use client";

import React, { useEffect, useState } from "react";
import { ComponentInterface } from "../models/ComponentInterface";

export const AnalogClock: React.FC<ComponentInterface> = ({ span }) => {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const seconds = now.getSeconds();
  const minutes = now.getMinutes();
  const hours = now.getHours();

  const secondDeg = seconds * 6;
  const minuteDeg = minutes * 6 + seconds * 0.1;
  const hourDeg = (hours % 12) * 30 + minutes * 0.5;

  // Slightly larger sizes
  const isSmall = span?.width === 1 || span?.height === 1;
  const sizePx = isSmall ? 140 : 360; // Increased
  const sizeClass = isSmall ? "w-[140px] h-[140px]" : "w-[360px] h-[360px]";

  return (
    <div
      className="flex flex-col items-center justify-center w-full h-full rounded-2xl border border-cyan-200/10 dark:border-cyan-200/10 border-cyan-600/30 shadow-[0_0_25px_rgba(0,255,255,0.05)] dark:shadow-[0_0_25px_rgba(0,255,255,0.05)] shadow-cyan-500/10 bg-gradient-to-b from-white via-cyan-50/50 to-white dark:from-black dark:via-[#020617] dark:to-black"
    >
      {/* Header - Principle: Keep information glanceable */}
      <div className="flex items-center mb-2 mt-2">
        <div className="flex items-center space-x-2">
          <div className="w-2 h-2 rounded-full bg-cyan-600 dark:bg-cyan-400 shadow-[0_0_4px_rgba(0,255,255,0.5)] dark:shadow-[0_0_4px_rgba(0,255,255,0.5)]"></div>
          <span className={`${isSmall ? "text-xs" : "text-sm"} font-bold text-cyan-700 dark:text-cyan-300 tracking-wider`}>ANALOG CLOCK</span>
        </div>
      </div>
      <div
        className={`relative ${sizeClass} rounded-full flex items-center justify-center`}
        style={{
          minWidth: `${sizePx}px`,
          minHeight: `${sizePx}px`,
          background:
            "radial-gradient(circle at 50% 50%, rgba(255,255,255,0), rgba(0,0,0,0))",
          backdropFilter: "blur(6px)",
        }}
      >
        {/* glowing outer halo */}
        <div
          className="absolute inset-0 rounded-full"
          style={{
            boxShadow:
              "0 0 25px rgba(255,255,255,0.1), inset 0 0 20px rgba(255,255,255,0)",
            border: "1px solid rgba(255,255,255,0.75)",
          }}
        />


        {/* hour hand */}
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            width: isSmall ? 8 : 12,
            height: `${sizePx * 0.28}px`,
            transform: `translateX(-50%) translateY(-100%) rotate(${hourDeg}deg)`,
            transformOrigin: "50% 100%",
            borderRadius: 10,
            background: "rgba(255,255,255,1)",
            boxShadow: "0 0 14px rgba(255,200,255,0.6)",
          }}
        />

        {/* minute hand */}
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            width: isSmall ? 6 : 12,
            height: `${sizePx * 0.38}px`,
            transform: `translateX(-50%) translateY(-100%) rotate(${minuteDeg}deg)`,
            transformOrigin: "50% 100%",
            borderRadius: 10,
            background: "rgba(255,255,255,1)",
            boxShadow: "0 0 14px rgba(255,200,255,0.6)",
          }}
        />

        {/* second hand */}
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            width: isSmall ? 3 : 4,
            height: `${sizePx * 0.45}px`,
            transform: `translateX(-50%) translateY(-100%) rotate(${secondDeg}deg)`,
            transformOrigin: "50% 100%",
            borderRadius: 2,
            background: "rgba(255,0,80,0.9)",
            boxShadow: "0 0 12px rgba(255,0,80,0.9)",
          }}
        />

        {/* glowing center pin */}
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            transform: "translate(-50%, -50%)",
            width: isSmall ? 10 : 14,
            height: isSmall ? 10 : 14,
            borderRadius: 9999,
            background: "rgba(255,255,255,1)",
            boxShadow: "0 0 14px rgba(255,255,255,0.8)",
          }}
        />
      </div>
    </div>
  );
};
