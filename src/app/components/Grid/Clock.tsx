"use client";

import React, { useState, useEffect } from "react";
import { ComponentInterface } from "../models/ComponentInterface";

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

  const isSmall = span?.width === 1;

  const timeSize = isSmall ? "text-5xl" : "text-7xl";
  const dateSize = isSmall ? "text-md" : "text-lg";
  const padding = isSmall ? "p-3" : "p-6";
  const tracking = isSmall ? "tracking-[0.2em]" : "tracking-[0.35em]";

  return (
    <div
      className={`
        w-full h-full rounded-2xl
        flex flex-col items-center justify-center
        border border-cyan-200/10 shadow-[0_0_25px_rgba(0,255,255,0.05)] 
        text-cyan-300 
        ${padding}
      `}
    >
      {/* Time */}
      <div
        className={`
          font-[Digital-7] ${timeSize} ${tracking}
          drop-shadow-[0_0_8px_rgba(0,255,255,0.5)]
        `}
      >
        {formatTime(time)}
      </div>

      {/* Date */}
      <div
        className={`
          mt-3 font-[Digital-7] ${dateSize} tracking-widest
          text-cyan-300/60 drop-shadow-[0_0_4px_rgba(0,255,255,0.4)]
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