"use client";

import React, { useEffect, useState, useRef } from "react";
import { ComponentInterface } from "../models/ComponentInterface";

interface SpeedometerProps extends ComponentInterface {
  maxSpeed?: number;
}

export const Speedometer: React.FC<SpeedometerProps> = ({
  span,
  maxSpeed = 200,
}) => {
  const [speed, setSpeed] = useState(0);
  const [size, setSize] = useState(200);
  const containerRef = useRef<HTMLDivElement>(null);

  // Measure container and update size
  useEffect(() => {
    const updateSize = () => {
      if (containerRef.current) {
        const { width, height } = containerRef.current.getBoundingClientRect();
        // Use the smaller dimension to ensure it fits, leave room for the readout
        const availableHeight = height - 40; // Reserve space for km/h text
        const newSize = Math.min(width * 0.9, availableHeight * 1.6);
        setSize(Math.max(100, newSize)); // Minimum size of 100px
      }
    };

    updateSize();
    const resizeObserver = new ResizeObserver(updateSize);
    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }
    return () => resizeObserver.disconnect();
  }, []);

  // Animate speed randomly
  useEffect(() => {
    const interval = setInterval(() => {
      setSpeed(Math.floor(Math.random() * maxSpeed));
    }, 2000);
    return () => clearInterval(interval);
  }, [maxSpeed]);

  const isVerySmall = span?.width === 1 && span?.height === 1;
  const isSmall = span?.width === 1 || span?.height === 1;
  const sizePx = isVerySmall ? 100 : isSmall ? 160 : 450;
  const radius = sizePx / 2;

  const minAngle = -120;
  const maxAngle = 120;
  const needleAngle = (speed / maxSpeed) * (maxAngle - minAngle) + minAngle;

  const majorTicks = 5;
  const minorTicks = 4;
  const totalTicks = majorTicks * minorTicks + 1;

  const gaugeHeight = radius + 10 * scale; // Half-circle height
  const readoutHeight = 30 * scale; // Space for km/h text
  const totalHeight = gaugeHeight + readoutHeight;

  return (
    <div
      ref={containerRef}
      className="flex flex-col items-center justify-center w-full h-full rounded-2xl border border-cyan-200/10 dark:border-cyan-200/10 border-cyan-600/30 shadow-[0_0_25px_rgba(0,255,255,0.05)] dark:shadow-[0_0_25px_rgba(0,255,255,0.05)] shadow-cyan-500/10 bg-gradient-to-b from-white via-cyan-50/50 to-white dark:from-black dark:via-[#020617] dark:to-black overflow-hidden"
    >
      <div
        className={`flex items-center shrink-0 ${isVerySmall ? "mb-1 mt-1" : "mb-2 mt-2"}`}
      >
        <div className="flex items-center space-x-2">
          <div
            className={`${isVerySmall ? "w-1.5 h-1.5" : "w-2 h-2"} rounded-full bg-cyan-600 dark:bg-cyan-400 shadow-[0_0_4px_rgba(0,255,255,0.5)] dark:shadow-[0_0_4px_rgba(0,255,255,0.5)]`}
          ></div>
          <span
            className={`${isVerySmall ? "text-[10px]" : isSmall ? "text-xs" : "text-sm"} font-bold text-cyan-700 dark:text-cyan-300 tracking-wider`}
          >
            SPEED
          </span>
        </div>
      </div>
      <div
        className="relative rounded-full flex-shrink-0"
        style={{
          width: sizePx,
          height: radius + (isVerySmall ? 10 : 20),
          marginBottom: isVerySmall ? 8 : isSmall ? 16 : 24,
        }}
      >
        {/* Tick marks */}
        {Array.from({ length: totalTicks }).map((_, i) => {
          const angle = -120 + (i * 240) / (totalTicks - 1);
          const isMajor = i % minorTicks === 0;
          const tickLength = isMajor
            ? isVerySmall
              ? 6
              : isSmall
                ? 10
                : 20
            : isVerySmall
              ? 3
              : isSmall
                ? 5
                : 10;
          const tickWidth = isMajor
            ? isVerySmall
              ? 2
              : 3
            : isVerySmall
              ? 1
              : 1.5;

          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: "50%",
                bottom: isVerySmall ? 5 : 10,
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
            bottom: isVerySmall ? 3 : 5,
            width: isVerySmall ? 2 : isSmall ? 3 : 4,
            height: radius * 0.85,
            background: "rgba(255,0,80,0.9)",
            transformOrigin: "bottom center",
            transform: `rotate(${needleAngle}deg)`,
            borderRadius: 3,
            boxShadow: "0 0 10px rgba(255,0,80,0.7)",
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
            width: isVerySmall ? 8 : isSmall ? 12 : 16,
            height: isVerySmall ? 8 : isSmall ? 12 : 16,
            borderRadius: "50%",
            background: "rgba(0,200,255,1)",
            boxShadow: "0 0 10px rgba(0,200,255,0.8)",
          }}
        />

        <div
          className="text-center"
          style={{
            bottom: isVerySmall ? -25 : isSmall ? -35 : -40,
            fontFamily: "Digital-7, monospace",
            color: "rgba(6, 182, 212, 0.9)",
            fontSize: isVerySmall ? 16 : isSmall ? 20 : 32,
            letterSpacing: isVerySmall ? "1px" : "2px",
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
