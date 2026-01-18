"use client";

import React, { useEffect, useState, useRef } from "react";
import { ComponentInterface } from "../models/ComponentInterface";

interface FuelGaugeProps extends ComponentInterface {
  maxFuel?: number; // maximum fuel level
}

export const FuelGauge: React.FC<FuelGaugeProps> = ({ maxFuel = 100 }) => {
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
      setFuel(prev => Math.max(0, prev - Math.random() * 5));
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const radius = size / 2;
  const scale = size / 200; // Base scale factor (200px is our reference size)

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
      className="flex items-center justify-center w-full h-full overflow-hidden"
    >
      <div
        className="flex flex-col items-center justify-center"
        style={{ width: size, height: totalHeight }}
      >
        {/* Gauge container */}
        <div className="relative" style={{ width: size, height: gaugeHeight }}>
          {/* Tick marks */}
          {Array.from({ length: totalTicks }).map((_, i) => {
            const angle = -120 + (i * 240) / (totalTicks - 1);
            const tickLength = 12 * scale;
            const tickWidth = 2 * scale;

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
              bottom: 5 * scale,
              width: 3 * scale,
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
              transform: "translateX(-50%)",
              width: 14 * scale,
              height: 14 * scale,
              borderRadius: "50%",
              background: "rgba(0,50,200,1)",
              boxShadow: "0 0 10px rgba(0,50,200,0.8)",
            }}
          />
        </div>

        {/* Labels E, ½, F */}
        <div
          className="relative w-full"
          style={{ height: labelHeight }}
        >
          <div
            style={{
              position: "absolute",
              top: 2 * scale,
              left: "10%",
              color: "red",
              fontWeight: "bold",
              fontSize: Math.max(10, 16 * scale),
              fontFamily: "monospace",
            }}
          >
            E
          </div>
          <div
            style={{
              position: "absolute",
              top: 2 * scale,
              left: "50%",
              transform: "translateX(-50%)",
              color: "white",
              fontWeight: "bold",
              fontSize: Math.max(10, 16 * scale),
              fontFamily: "monospace",
            }}
          >
            ½
          </div>
          <div
            style={{
              position: "absolute",
              top: 2 * scale,
              right: "10%",
              color: "white",
              fontWeight: "bold",
              fontSize: Math.max(10, 16 * scale),
              fontFamily: "monospace",
            }}
          >
            F
          </div>
        </div>
      </div>
    </div>
  );
};
