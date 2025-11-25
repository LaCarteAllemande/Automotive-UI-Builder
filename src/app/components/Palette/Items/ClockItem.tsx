"use client";

import React, { useState, useEffect } from "react";
import { ItemInterface } from "./ItemInterface";

export const ClockItem: React.FC<ItemInterface> = ({ }) => {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  const isSmall = true;
  const padding = isSmall ? "p-3" : "p-6";
  const tracking = isSmall ? "tracking-[0.15em]" : "tracking-[0.25em]";
  return (
<div
      className={`
        w-full h-full rounded-xl 
        flex flex-col items-center justify-center 
        bg-black text-white border border-white/10
        p-6
      `}
    >
      {/* Time */}
      <div
        className={`
          font-[Digital-7]
          text-2xl
          ${tracking}
        `}
      >
        {formatTime(time)}
      </div>

      {/* Date */}
      <div
        className={`
          mt-1 text-white/50 font-[Digital-7] tracking-widest
          text-xs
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

