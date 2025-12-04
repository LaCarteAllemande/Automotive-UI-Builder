"use client";

import React, { useEffect, useState } from "react";
import { ComponentInterface } from "../models/ComponentInterface";

interface FuelGaugeProps extends ComponentInterface {
  maxFuel?: number; // maximum fuel level
}

export const FuelGauge: React.FC<FuelGaugeProps> = ({ span, maxFuel = 100 }) => {
  const [fuel, setFuel] = useState(maxFuel);

  // simulate fuel consumption
  useEffect(() => {
    const interval = setInterval(() => {
      setFuel(prev => Math.max(0, prev - Math.random() * 5));
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const isSmall = span?.width === 1;
  const sizePx = isSmall ? 180 : 280;
  const radius = sizePx / 2;

  const minAngle = -120;
  const maxAngle = 120;
  const needleAngle = (fuel / maxFuel) * (maxAngle - minAngle) + minAngle;

  const majorTicks = 5;
  const totalTicks = majorTicks;

  return (
    <div
      className="flex items-center justify-center w-full h-full"
    >
      <div
        className="relative w-full mb-24"
        style={{ width: sizePx, height: radius + 20 }}
      >

        {/* Tick marks */}
        {Array.from({ length: totalTicks }).map((_, i) => {
          const angle = -120 + (i * 240) / (totalTicks - 1);
          const tickLength = isSmall ? 10 : 16;
          const tickWidth = 2;

          // Make the 2 leftmost ticks red
          const isLeftWarning = i === 0 || i === 1;
          const color = isLeftWarning ? "rgba(255,0,80,0.9)" : "rgba(0,50,200,0.9)";
          const shadow = isLeftWarning
            ? "0 0 6px rgba(255,0,80,0.6)"
            : "0 0 6px rgba(0,50,200,0.6)";

          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: "50%",
                bottom: 0,
                width: tickWidth,
                height: tickLength,
                background: color,
                boxShadow: shadow,
                transformOrigin: "bottom center",
                transform: `rotate(${angle}deg) translateY(-${radius - tickLength}px)`,
                borderRadius: 2,
              }}
            />
          );
        })}

        {/* Needle */}
        <div
          style={{
            position: "absolute",
            left: "50%",
            bottom: 8,
            width: isSmall ? 2.5 : 3,
            height: radius * 0.8,
            background: "rgba(0,50,200,0.9)", // deep blue needle
            transformOrigin: "bottom center",
            transform: `rotate(${needleAngle}deg)`,
            borderRadius: 3,
            boxShadow: "0 0 10px rgba(0,50,200,0.7)",
            transition: "transform 0.8s ease-out",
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
            background: "rgba(0,50,200,1)",
            boxShadow: "0 0 10px rgba(0,50,200,0.8)",
          }}
        />

        {/* Labels E, ½, F */}
        <div
          style={{
            position: "absolute",
            bottom: -30,
            left: "10%",
            color: "red",
            fontWeight: "bold",
            fontSize: isSmall ? 12 : 22,
            fontFamily: "monospace",
          }}
        >
          E
        </div>
        <div
          style={{
            position: "absolute",
            bottom: -30,
            left: "50%",
            transform: "translateX(-50%)",
            color: "white",
            fontWeight: "bold",
            fontSize: isSmall ? 12 : 22,
            fontFamily: "monospace",
          }}
        >
          ½
        </div>
        <div
          style={{
            position: "absolute",
            bottom: -30,
            right: "10%",
            color: "white",
            fontWeight: "bold",
            fontSize: isSmall ? 12 : 22,
            fontFamily: "monospace",
          }}
        >
          F
        </div>
      </div>
    </div>
  );
};
