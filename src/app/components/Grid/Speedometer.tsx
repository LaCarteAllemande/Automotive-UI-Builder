"use client";

import React, { useEffect, useState } from "react";
import { ComponentInterface } from "../models/ComponentInterface";

interface SpeedometerProps extends ComponentInterface {
  maxSpeed?: number;
}

export const Speedometer: React.FC<SpeedometerProps> = ({ span, maxSpeed = 200 }) => {
  const [speed, setSpeed] = useState(0);

  // Example: animate speed randomly
  // Principle: Provide timely, accurate driving information
  useEffect(() => {
    const interval = setInterval(() => {
      setSpeed(Math.floor(Math.random() * maxSpeed));
    }, 2000);
    return () => clearInterval(interval);
  }, [maxSpeed]);

  const isSmall = span?.width === 1 || span?.height === 1;
  const sizePx = isSmall ? 180 : 450;
  const radius = sizePx / 2;

  const minAngle = -120;
  const maxAngle = 120;
  const needleAngle = (speed / maxSpeed) * (maxAngle - minAngle) + minAngle;

  const majorTicks = 5;
  const minorTicks = 4;
  const totalTicks = majorTicks * minorTicks + 1;

  return (
    <div
      className="flex flex-col items-center justify-center w-full h-full rounded-2xl border border-cyan-200/10 dark:border-cyan-200/10 border-cyan-600/30 shadow-[0_0_25px_rgba(0,255,255,0.05)] dark:shadow-[0_0_25px_rgba(0,255,255,0.05)] shadow-cyan-500/10 bg-gradient-to-b from-white via-cyan-50/50 to-white dark:from-black dark:via-[#020617] dark:to-black"
    >
      {/* Header - Principle: Keep information glanceable */}
      <div className="flex items-center mb-2 mt-2">
        <div className="flex items-center space-x-2">
          <div className="w-2 h-2 rounded-full bg-cyan-600 dark:bg-cyan-400 shadow-[0_0_4px_rgba(0,255,255,0.5)] dark:shadow-[0_0_4px_rgba(0,255,255,0.5)]"></div>
          <span className={`${isSmall ? "text-xs" : "text-sm"} font-bold text-cyan-700 dark:text-cyan-300 tracking-wider`}>SPEED</span>
        </div>
      </div>
      <div className="relative rounded-full mb-24" style={{ width: sizePx, height: radius + 20 }}>
        {/* Tick marks */}
        {Array.from({ length: totalTicks }).map((_, i) => {
          const angle = -120 + (i * 240) / (totalTicks - 1);
          const isMajor = i % minorTicks === 0;
          const tickLength = isMajor ? (isSmall ? 12 : 20) : (isSmall ? 6 : 10);
          const tickWidth = isMajor ? 3 : 1.5;

          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: "50%",
                bottom: 10,
                width: tickWidth,
                height: tickLength,
                background: "rgba(0,200,255,0.9)",
                boxShadow: "0 0 6px rgba(0,200,255,0.6)",
                transformOrigin: "bottom center",
                transform: `rotate(${angle}deg) translateY(-${radius - tickLength}px)`,
                borderRadius: 2,
              }}
            />
          );
        })}

        {/* Needle with smooth transition */}
        <div
          style={{
            position: "absolute",
            left: "50%",
            bottom: 5,
            width: isSmall ? 3 : 4,
            height: radius * 0.9,
            background: "rgba(255,0,80,0.9)",
            transformOrigin: "bottom center",
            transform: `rotate(${needleAngle}deg)`,
            borderRadius: 3,
            boxShadow: "0 0 10px rgba(255,0,80,0.7)",
            transition: "transform 0.8s ease-out", // ✅ smooth rotation
          }}
        />

        {/* Center pivot */}
        <div
          style={{
            position: "absolute",
            left: "50%",
            bottom: 0,
            transform: "translateX(-50%) translateY(0)",
            width: isSmall ? 12 : 16,
            height: isSmall ? 12 : 16,
            borderRadius: "50%",
            background: "rgba(0,200,255,1)",
            boxShadow: "0 0 10px rgba(0,200,255,0.8)",
          }}
        />

        {/* Digital readout - Principle: Convey tasks & states at a glance, readable in 2 seconds */}
        <div
          className="absolute w-full text-center"
          style={{
            bottom: -40,
            fontFamily: "Digital-7, monospace",
            color: "rgba(6, 182, 212, 0.9)",
            fontSize: isSmall ? 20 : 28,
            letterSpacing: "2px",
            fontWeight: "bold",
            textShadow: "0 0 8px rgba(0,255,255,0.5)",
          }}
        >
          {speed} km/h
        </div>
      </div>
    </div>
  );
};
