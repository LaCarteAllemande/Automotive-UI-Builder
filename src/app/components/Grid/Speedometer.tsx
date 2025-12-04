"use client";

import React, { useEffect, useState } from "react";
import { ComponentInterface } from "../models/ComponentInterface";

interface SpeedometerProps extends ComponentInterface {
  maxSpeed?: number;
}

export const Speedometer: React.FC<SpeedometerProps> = ({ span, maxSpeed = 200 }) => {
  const [speed, setSpeed] = useState(0);

  // Example: animate speed randomly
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
      className="flex items-center  justify-center w-full h-full "
    >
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

        {/* Digital readout */}
        <div
          className="absolute w-full text-center"
          style={{
            bottom: -40,
            fontFamily: "monospace",
            color: "white",
            fontSize: isSmall ? 16 : 20,
            letterSpacing: "2px",
          }}
        >
          {speed} km/h
        </div>
      </div>
    </div>
  );
};
