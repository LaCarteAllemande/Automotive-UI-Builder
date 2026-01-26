"use client";

import React, { useEffect, useState, useRef } from "react";
import { ComponentInterface } from "../models/ComponentInterface";

interface FuelGaugeProps extends ComponentInterface {
  maxFuel?: number; // maximum fuel level
}

export const FuelGauge: React.FC<FuelGaugeProps> = ({
  span,
  maxFuel = 100,
}) => {
  const [fuel, setFuel] = useState(maxFuel);
  const [size, setSize] = useState(200);
  const containerRef = useRef<HTMLDivElement>(null);

  // Measure container and update size
  useEffect(() => {
    const updateSize = () => {
      if (containerRef.current) {
        const { width, height } = containerRef.current.getBoundingClientRect();
        // totalHeight = size * 0.675 (gaugeHeight + labelHeight)
        // To fit in container: size <= height / 0.675 ≈ height * 1.4
        const maxSizeFromHeight = height * 1.4;
        const maxSizeFromWidth = width * 0.9;
        const newSize = Math.min(maxSizeFromWidth, maxSizeFromHeight);
        setSize(Math.max(80, newSize));
      }
    };

    updateSize();
    const resizeObserver = new ResizeObserver(updateSize);
    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }
    return () => resizeObserver.disconnect();
  }, []);

  // simulate fuel consumption
  useEffect(() => {
    const interval = setInterval(() => {
      setFuel((prev) => Math.max(0, prev - Math.random() * 5));
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const isVerySmall = span?.width === 1 && span?.height === 1;
  const isTallNarrow = span?.width === 1 && span?.height === 2;
  const isSmall = span?.width === 1 || span?.height === 1;
  const sizePx = isVerySmall ? 100 : isTallNarrow ? 140 : isSmall ? 160 : 280;
  const radius = sizePx / 2;

  const minAngle = -120;
  const maxAngle = 120;
  const needleAngle = (fuel / maxFuel) * (maxAngle - minAngle) + minAngle;

  const majorTicks = 5;
  const totalTicks = majorTicks;

  const gaugeHeight = radius + 10 * scale;
  const labelHeight = 25 * scale;
  const totalHeight = gaugeHeight + labelHeight;

  return (
    <div
      ref={containerRef}
      className="flex flex-col items-center justify-center w-full h-full overflow-hidden rounded-2xl border border-cyan-200/10 dark:border-cyan-200/10 border-cyan-600/30 shadow-[0_0_25px_rgba(0,255,255,0.05)] dark:shadow-[0_0_25px_rgba(0,255,255,0.05)] shadow-cyan-500/10 bg-gradient-to-b from-white via-cyan-50/50 to-white dark:from-black dark:via-[#020617] dark:to-black overflow-hidden"
    >
      <div
        className={`flex items-center shrink-0 ${isVerySmall ? "mb-1 mt-1" : isTallNarrow ? "mb-1 mt-1" : "mb-2 mt-2"}`}
      >
        <div className="flex items-center space-x-2">
          <div
            className={`${isVerySmall || isTallNarrow ? "w-1.5 h-1.5" : "w-2 h-2"} rounded-full ${fuel < 20 ? "bg-red-500 dark:bg-red-400" : fuel < 40 ? "bg-yellow-500 dark:bg-yellow-400" : "bg-cyan-600 dark:bg-cyan-400"} shadow-[0_0_4px_rgba(0,255,255,0.5)] dark:shadow-[0_0_4px_rgba(0,255,255,0.5)]`}
          ></div>
          <span
            className={`${isVerySmall ? "text-[10px]" : isTallNarrow ? "text-[11px]" : isSmall ? "text-xs" : "text-sm"} font-bold text-cyan-700 dark:text-cyan-300 tracking-wider`}
          >
            FUEL
          </span>
        </div>
      </div>
      <div
        className="relative flex-shrink-0"
        style={{
          width: sizePx,
          height: radius + (isVerySmall ? 10 : isTallNarrow ? 15 : 20),
          marginBottom: isVerySmall ? 6 : isTallNarrow ? 10 : isSmall ? 16 : 24,
        }}
      >
        {/* Tick marks */}
        {Array.from({ length: totalTicks }).map((_, i) => {
          const angle = -120 + (i * 240) / (totalTicks - 1);
          const tickLength = isVerySmall
            ? 5
            : isTallNarrow
              ? 8
              : isSmall
                ? 10
                : 16;
          const tickWidth = isVerySmall ? 1.5 : isTallNarrow ? 1.5 : 2;

          // Make the 2 leftmost ticks red
          const isLeftWarning = i === 0 || i === 1;
          const color = isLeftWarning
            ? "rgba(255,0,80,0.9)"
            : "rgba(0,50,200,0.9)";
          const shadow = isLeftWarning
            ? "0 0 6px rgba(255,0,80,0.6)"
            : "0 0 6px rgba(0,50,200,0.6)";

          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: "50%",
                bottom: 10 * scale,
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
            bottom: isVerySmall ? 3 : isTallNarrow ? 5 : 8,
            width: isVerySmall ? 2 : isTallNarrow ? 2 : isSmall ? 2.5 : 3,
            height: radius * 0.8,
            background: "rgba(0,50,200,0.9)",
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
            width: isVerySmall ? 6 : isTallNarrow ? 8 : isSmall ? 12 : 16,
            height: isVerySmall ? 6 : isTallNarrow ? 8 : isSmall ? 12 : 16,
            borderRadius: "50%",
            background: "rgba(0,50,200,1)",
            boxShadow: "0 0 10px rgba(0,50,200,0.8)",
          }}
        />

        <div
          className="absolute w-full text-center"
          style={{
            bottom: isVerySmall
              ? -22
              : isTallNarrow
                ? -28
                : isSmall
                  ? -35
                  : -50,
            fontFamily: "Digital-7, monospace",
            color:
              fuel < 20 ? "rgba(239, 68, 68, 0.9)" : "rgba(6, 182, 212, 0.9)",
            fontSize: isVerySmall ? 14 : isTallNarrow ? 18 : isSmall ? 22 : 32,
            letterSpacing: isVerySmall ? "1px" : "2px",
            fontWeight: "bold",
            textShadow:
              fuel < 20
                ? "0 0 8px rgba(239, 68, 68, 0.5)"
                : "0 0 8px rgba(0,255,255,0.5)",
          }}
        >
          {fuel.toFixed(0)}%
        </div>
        {!isVerySmall && !isTallNarrow && (
          <>
            <div
              style={{
                position: "absolute",
                bottom: isSmall ? -22 : -30,
                left: "10%",
                color: "rgba(239, 68, 68, 0.8)",
                fontWeight: "bold",
                fontSize: isSmall ? 10 : 18,
                fontFamily: "monospace",
              }}
            >
              E
            </div>
            <div
              style={{
                position: "absolute",
                bottom: isSmall ? -22 : -30,
                left: "50%",
                transform: "translateX(-50%)",
                color: "rgba(6, 182, 212, 0.8)",
                fontWeight: "bold",
                fontSize: isSmall ? 10 : 18,
                fontFamily: "monospace",
              }}
            >
              ½
            </div>
            <div
              style={{
                position: "absolute",
                bottom: isSmall ? -22 : -30,
                right: "10%",
                color: "rgba(6, 182, 212, 0.8)",
                fontWeight: "bold",
                fontSize: isSmall ? 10 : 18,
                fontFamily: "monospace",
              }}
            >
              F
            </div>
          </>
        )}
      </div>
    </div>
  );
};
