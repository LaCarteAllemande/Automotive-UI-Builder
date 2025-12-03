"use client";

import React, { useState, useEffect } from "react";
import { ItemInterface } from "../../models/ItemInterface";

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

  return (
<div
      className={`
        w-full h-full rounded-xl 
        flex flex-col items-center justify-center 
        border border-cyan-200/10 shadow-[0_0_25px_rgba(0,255,255,0.05)] bg-black/30
        p-6 
      `}
    >
      {/* Time */}
      <div
        className={`
          font-[Digital-7]
          text-2xl

          text-cyan-300
          text-center
          tracking-[0.15em]
        `}
      >
        {formatTime(time)}
      </div>

    </div>
  );
};

