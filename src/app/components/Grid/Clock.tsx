"use client";

import React, { useState, useEffect, useRef } from "react";
import { ComponentInterface } from "../models/ComponentInterface";

export const Clock: React.FC<ComponentInterface> = () => {
  const [time, setTime] = useState(new Date());
  const [size, setSize] = useState({ width: 300, height: 150 });
  const containerRef = useRef<HTMLDivElement>(null);

  // Measure container and update size
  useEffect(() => {
    const updateSize = () => {
      if (containerRef.current) {
        const { width, height } = containerRef.current.getBoundingClientRect();
        setSize({ width, height });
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
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (d: Date) =>
    d.toLocaleTimeString("de-DE", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    });

  // Scale based on container dimensions
  const scale = Math.min(size.width / 300, size.height / 150);

  // Scaled values
  const timeFontSize = Math.max(28, 56 * scale);
  const dateFontSize = Math.max(12, 16 * scale);
  const letterSpacing = Math.max(0.1, 0.25 * scale);
  const padding = Math.max(12, 20 * scale);

  return (
    <div
      ref={containerRef}
      className="w-full h-full rounded-2xl flex flex-col items-center justify-center border border-cyan-200/10 shadow-[0_0_25px_rgba(0,255,255,0.05)] text-cyan-300 overflow-hidden"
      style={{ padding }}
    >
      {/* Time */}
      <div
        className="font-[Digital-7] drop-shadow-[0_0_8px_rgba(0,255,255,0.5)]"
        style={{
          fontSize: timeFontSize,
          letterSpacing: `${letterSpacing}em`,
          marginRight: `-${letterSpacing}em`,
        }}
      >
        {formatTime(time)}
      </div>

      {/* Date */}
      <div
        className="font-[Digital-7] text-cyan-300/60 drop-shadow-[0_0_4px_rgba(0,255,255,0.4)]"
        style={{
          fontSize: dateFontSize,
          marginTop: 8 * scale,
          letterSpacing: "0.1em",
          marginRight: "-0.1em",
        }}
      >
        {time.toLocaleDateString("en-IT", {
          weekday: "long",
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
        })}
      </div>
    </div>
  );
};
