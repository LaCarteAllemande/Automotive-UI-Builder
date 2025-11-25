"use client";

import React, { useState, useEffect } from "react";
import { ComponentInterface } from "./ComponentInterface";

export const Clock: React.FC<ComponentInterface> = ({ span }) => {
  const [time, setTime] = useState(new Date());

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

  // Determine sizes based on width
  const isSmall = span?.width === 1;

  const timeSize = isSmall ? "text-5xl" : "text-7xl";
  const dateSize = isSmall ? "text-md" : "text-lg";
  const padding = isSmall ? "p-3" : "p-6";
  const tracking = isSmall ? "tracking-[0.15em]" : "tracking-[0.25em]";

  return (
    <div
      className={`
        w-full h-full rounded-xl 
        flex flex-col items-center justify-center 
        bg-black text-white border border-white/10
        ${padding}
      `}
      style={{
        gridColumnEnd: span ? `span ${span.width}` : undefined,
        gridRowEnd: span ? `span ${span.height}` : undefined,
      }}
    >
      {/* Time */}
      <div
        className={`
          font-[Digital-7]
          ${timeSize}
          ${tracking}
        `}
      >
        {formatTime(time)}
      </div>

      {/* Date */}
      <div
        className={`
          mt-3 text-white/50 font-[Digital-7] tracking-widest
          ${dateSize}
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
