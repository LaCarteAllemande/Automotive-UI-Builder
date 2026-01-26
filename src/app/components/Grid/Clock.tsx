"use client";

import React, { useState, useEffect, useRef } from "react";
import { ComponentInterface } from "../models/ComponentInterface";

export const Clock: React.FC<ComponentInterface> = ({ span }) => {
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
  const isSmall = span?.width === 1;

  const timeSize = isSmall ? "text-4xl" : "auto-text-primary";
  const dateSize = isSmall ? "text-base" : "auto-text-secondary";
  const padding = isSmall ? "p-3" : "p-6";
  const tracking = isSmall ? "tracking-[0.2em]" : "tracking-[0.35em]";

  return (
    <div
      ref={containerRef}
      className={`
        w-full h-full rounded-2xl
        flex flex-col items-center justify-center
        border border-cyan-200/10 dark:border-cyan-200/10 border-cyan-600/30
        shadow-[0_0_25px_rgba(0,255,255,0.05)] dark:shadow-[0_0_25px_rgba(0,255,255,0.05)] shadow-cyan-500/10
        bg-gradient-to-b from-white via-cyan-50/50 to-white dark:from-black dark:via-[#020617] dark:to-black
        text-cyan-700 dark:text-cyan-300
        ${padding}
      `}
    >
      {/* Header - Principle: Keep information glanceable */}
      <div className="absolute top-3 left-4 flex items-center space-x-2">
        <div className="w-2 h-2 rounded-full bg-cyan-600 dark:bg-cyan-400 shadow-[0_0_4px_rgba(0,255,255,0.5)] dark:shadow-[0_0_4px_rgba(0,255,255,0.5)]"></div>
        <span
          className={`${isSmall ? "text-xs" : "text-sm"} font-bold text-cyan-700 dark:text-cyan-300 tracking-wider`}
        >
          CLOCK
        </span>
      </div>

      {/* Time - Principle: Convey tasks & states at a glance, readable in 2 seconds */}
      <div
        className={`
          font-[Digital-7] ${timeSize} ${tracking} font-bold
          text-cyan-800 dark:text-cyan-300
          drop-shadow-[0_0_8px_rgba(0,255,255,0.5)]
        `}
      >
        {formatTime(time)}
      </div>

      {/* Date - Secondary info */}
      <div
        className={`
          mt-3 font-[Digital-7] ${dateSize} tracking-widest
          text-cyan-700/70 dark:text-cyan-300/60
          drop-shadow-[0_0_4px_rgba(0,255,255,0.4)]
        `}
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
