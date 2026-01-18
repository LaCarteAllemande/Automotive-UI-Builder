"use client";

import React, { useEffect, useState, useRef } from "react";
import { ComponentInterface } from "../models/ComponentInterface";

interface SpeedometerProps extends ComponentInterface {
  maxSpeed?: number;
}

export const Speedometer: React.FC<SpeedometerProps> = ({ maxSpeed = 200 }) => {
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

  const radius = size / 2;
  const scale = size / 200; // Base scale factor (200px is our reference size)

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
      className="flex items-center justify-center w-full h-full"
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
            const isMajor = i % minorTicks === 0;
            const tickLength = (isMajor ? 16 : 8) * scale;
            const tickWidth = (isMajor ? 3 : 1.5) * scale;

            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: "50%",
                  bottom: 10 * scale,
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
              bottom: 5 * scale,
              width: 4 * scale,
              height: radius * 0.9,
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
              transform: "translateX(-50%)",
              width: 14 * scale,
              height: 14 * scale,
              borderRadius: "50%",
              background: "rgba(0,200,255,1)",
              boxShadow: "0 0 10px rgba(0,200,255,0.8)",
            }}
          />
        </div>

        {/* Digital readout */}
        <div
          className="text-center"
          style={{
            fontFamily: "monospace",
            color: "white",
            fontSize: Math.max(12, 18 * scale),
            letterSpacing: "2px",
            marginTop: 8 * scale,
          }}
        >
          {speed} km/h
        </div>
      </div>
    </div>
  );
};
