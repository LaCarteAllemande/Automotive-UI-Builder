"use client";

import React, { useEffect, useState, useRef } from "react";
import { ComponentInterface } from "../models/ComponentInterface";

export const AnalogClock: React.FC<ComponentInterface> = () => {
  const [now, setNow] = useState(new Date());
  const [size, setSize] = useState(200);
  const containerRef = useRef<HTMLDivElement>(null);

  // Measure container and update size
  useEffect(() => {
    const updateSize = () => {
      if (containerRef.current) {
        const { width, height } = containerRef.current.getBoundingClientRect();
        // Use the smaller dimension to ensure the clock fits as a circle
        const newSize = Math.min(width, height) * 0.9;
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

  const scale = size / 200; // Base scale factor (200px is our reference size)

  return (
    <div
      ref={containerRef}
      className="flex items-center justify-center w-full h-full text-white rounded-xl overflow-hidden"
    >
      <div
        className="relative rounded-full flex items-center justify-center"
        style={{
          width: size,
          height: size,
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
            width: 10 * scale,
            height: size * 0.28,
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
            width: 8 * scale,
            height: size * 0.38,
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
            width: 3 * scale,
            height: size * 0.45,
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
            width: 12 * scale,
            height: 12 * scale,
            borderRadius: 9999,
            background: "rgba(255,255,255,1)",
            boxShadow: "0 0 14px rgba(255,255,255,0.8)",
          }}
        />
      </div>
    </div>
  );
};
